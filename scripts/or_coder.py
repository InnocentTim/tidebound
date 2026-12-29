#!/usr/bin/env python3
"""Lightweight CLI helper to offload heavy Tidebound coding tasks to OpenRouter.

Uses Antigravity's proxy-swapped Network Secret placeholder ($PH_OPENROUTER_API_KEY)
or $OPENROUTER_API_KEY from the environment—never hardcodes or logs an API key.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

DEFAULT_MODEL = "anthropic/claude-opus-5.5"
FAST_MODEL = "deepseek/deepseek-v4.1-flash-1214"
KEY_URL = "https://openrouter.ai/api/v1/key"
CHAT_URL = "https://openrouter.ai/api/v1/chat/completions"

DEFAULT_SYSTEM_PROMPT = (
    "You are a senior Godot 4 / GDScript architect working on Tidebound Iso. "
    "Write clean, idiomatic, typed GDScript 4 code compatible with Godot 4.x and Android exports. "
    "When returning multiple files, wrap each complete file exactly as:\n"
    "=== FILE: path/to/file.gd ===\n"
    "<full file contents>\n"
    "=== END FILE ===\n"
    "Do not omit code with placeholders or ellipses."
)

FILE_BLOCK_RE = re.compile(
    r"^=== FILE:\s*(.+?)\s*===\r?\n(.*?)\r?\n=== END FILE ===\s*$",
    re.MULTILINE | re.DOTALL,
)


def _get_auth_headers() -> dict[str, str]:
    token = os.environ.get("PH_OPENROUTER_API_KEY") or os.environ.get("OPENROUTER_API_KEY")
    if not token:
        raise RuntimeError(
            "Missing OpenRouter token env var: expected PH_OPENROUTER_API_KEY or OPENROUTER_API_KEY."
        )
    return {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }


def _http_json(
    url: str,
    method: str = "GET",
    payload: dict | None = None,
    timeout: int = 300,
) -> tuple[int, dict]:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(
        url,
        data=data,
        headers=_get_auth_headers(),
        method=method,
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            status = resp.status
            body = resp.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        status = exc.code
        body = exc.read().decode("utf-8", errors="replace")
    try:
        parsed = json.loads(body)
    except json.JSONDecodeError:
        parsed = {"raw": body}
    return status, parsed


def check_key(timeout: int) -> int:
    status, data = _http_json(KEY_URL, method="GET", timeout=timeout)
    print(f"HTTP {status}")
    if status == 200 and isinstance(data, dict) and isinstance(data.get("data"), dict):
        info = data["data"]
        summary = {
            "label": info.get("label"),
            "limit": info.get("limit"),
            "limit_remaining": info.get("limit_remaining"),
            "usage": info.get("usage"),
            "expires_at": info.get("expires_at"),
        }
        print(json.dumps(summary, indent=2))
        return 0
    print(json.dumps(data, indent=2))
    return 1


def _read_text_arg(inline: str | None, file_path: str | None, label: str) -> str | None:
    if inline is not None and file_path is not None:
        raise ValueError(f"Specify only one of --{label} or --{label}-file.")
    if file_path is not None:
        if file_path == "-":
            return sys.stdin.read()
        return Path(file_path).read_text(encoding="utf-8")
    if inline == "-":
        return sys.stdin.read()
    return inline


def _build_user_message(task: str, file_paths: list[str]) -> str:
    parts: list[str] = []
    if file_paths:
        parts.append("## Context Files\n")
        for raw_path in file_paths:
            path = Path(raw_path)
            if not path.is_file():
                raise FileNotFoundError(f"Context file not found: {raw_path}")
            content = path.read_text(encoding="utf-8")
            parts.append(f"=== FILE: {raw_path} ===\n{content}\n=== END FILE ===\n")
    parts.append("## Task\n")
    parts.append(task.strip())
    return "\n".join(parts)


def _extract_files(content: str, extract_dir: Path) -> list[Path]:
    root = extract_dir.resolve()
    written: list[Path] = []
    for match in FILE_BLOCK_RE.finditer(content):
        rel = match.group(1).strip()
        file_body = match.group(2)
        if not rel or rel.startswith("/") or "\\" in rel:
            raise ValueError(f"Refusing unsafe output path in model response: {rel!r}")
        dest = (root / rel).resolve()
        if dest == root or root not in dest.parents:
            raise ValueError(f"Refusing path outside --extract-dir: {rel!r}")
        dest.parent.mkdir(parents=True, exist_ok=True)
        # Strip surrounding single markdown fence if the model wrapped the file content.
        fence_match = re.match(r"^```[^\n]*\r?\n(.*?)\r?\n```\s*$", file_body, re.DOTALL)
        if fence_match:
            file_body = fence_match.group(1)
        if not file_body.endswith("\n"):
            file_body += "\n"
        dest.write_text(file_body, encoding="utf-8")
        written.append(dest)
    return written


def _print_usage(model: str, resp: dict) -> None:
    usage = resp.get("usage") or {}
    used_model = resp.get("model") or model
    prompt_tokens = usage.get("prompt_tokens")
    completion_tokens = usage.get("completion_tokens")
    total_tokens = usage.get("total_tokens")
    details = usage.get("completion_tokens_details") or {}
    reasoning_tokens = details.get("reasoning_tokens", 0)
    finish_reason = (resp.get("choices") or [{}])[0].get("finish_reason")
    cost = usage.get("cost")
    cost_str = f"${cost:.6f}" if isinstance(cost, (int, float)) else str(cost)
    print(
        f"[openrouter] model={used_model} prompt_tokens={prompt_tokens} "
        f"completion_tokens={completion_tokens} reasoning_tokens={reasoning_tokens} "
        f"total_tokens={total_tokens} finish={finish_reason} cost={cost_str}",
        file=sys.stderr,
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Offload coding tasks to OpenRouter using $PH_OPENROUTER_API_KEY."
    )
    parser.add_argument(
        "--check-key",
        action="store_true",
        help="Verify OpenRouter key metadata via GET /api/v1/key and exit.",
    )
    parser.add_argument(
        "--fast",
        action="store_true",
        help=f"Use fast model ({FAST_MODEL}) instead of {DEFAULT_MODEL}.",
    )
    parser.add_argument(
        "--model",
        default=None,
        help="Explicit OpenRouter model ID override.",
    )
    parser.add_argument(
        "--system",
        default=None,
        help="Inline system prompt (or '-' for stdin).",
    )
    parser.add_argument(
        "--system-file",
        default=None,
        help="Path to file containing system prompt (or '-' for stdin).",
    )
    parser.add_argument(
        "--task",
        default=None,
        help="Inline coding task prompt (or '-' for stdin).",
    )
    parser.add_argument(
        "--task-file",
        default=None,
        help="Path to file containing coding task prompt (or '-' for stdin).",
    )
    parser.add_argument(
        "--files",
        nargs="*",
        default=[],
        help="Repo file paths to attach as context.",
    )
    parser.add_argument(
        "--out",
        default=None,
        help="Write raw assistant response to this path instead of stdout.",
    )
    parser.add_argument(
        "--extract-dir",
        default=None,
        help="Extract '=== FILE: <relpath> === ... === END FILE ===' blocks into this directory.",
    )
    parser.add_argument(
        "--max-tokens",
        type=int,
        default=16384,
        help="Maximum completion tokens (default: 16384).",
    )
    parser.add_argument(
        "--temperature",
        type=float,
        default=0.2,
        help="Sampling temperature (default: 0.2).",
    )
    parser.add_argument(
        "--timeout",
        type=int,
        default=300,
        help="HTTP request timeout in seconds (default: 300).",
    )
    parser.add_argument(
        "--reasoning-effort",
        choices=["none", "minimal", "low", "medium", "high", "auto"],
        default="auto",
        help="Reasoning effort (default: auto -> 'none' for --fast, 'low' otherwise).",
    )
    return parser


def main() -> int:
    args = build_parser().parse_args()

    try:
        if args.check_key:
            return check_key(args.timeout)

        system_prompt = _read_text_arg(args.system, args.system_file, "system")
        if system_prompt is None:
            system_prompt = DEFAULT_SYSTEM_PROMPT

        task = _read_text_arg(args.task, args.task_file, "task")
        if not task:
            print("Error: provide --task or --task-file (or use --check-key).", file=sys.stderr)
            return 2

        model = args.model or (FAST_MODEL if args.fast else DEFAULT_MODEL)
        user_message = _build_user_message(task, args.files)
        effort = args.reasoning_effort
        if effort == "auto":
            effort = "none" if args.fast else "low"

        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
            "max_tokens": args.max_tokens,
            "temperature": args.temperature,
            "reasoning": {"effort": effort},
            "usage": {"include": True},
        }

        status, resp = _http_json(CHAT_URL, method="POST", payload=payload, timeout=args.timeout)
        if status != 200:
            print(f"OpenRouter HTTP {status}: {json.dumps(resp, indent=2)}", file=sys.stderr)
            return 1

        choices = resp.get("choices") or []
        if not choices or "message" not in choices[0]:
            print(f"Unexpected OpenRouter response: {json.dumps(resp, indent=2)}", file=sys.stderr)
            return 1

        content = choices[0]["message"].get("content") or ""
        _print_usage(model, resp)

        if args.out:
            out_path = Path(args.out)
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_text(content, encoding="utf-8")
            print(f"[openrouter] wrote response to {out_path}", file=sys.stderr)

        if args.extract_dir:
            written = _extract_files(content, Path(args.extract_dir))
            print(
                f"[openrouter] extracted {len(written)} file(s) to {args.extract_dir}",
                file=sys.stderr,
            )
            for p in written:
                print(f"  - {p}", file=sys.stderr)

        if not args.out:
            sys.stdout.write(content)
            if content and not content.endswith("\n"):
                sys.stdout.write("\n")

        return 0
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
