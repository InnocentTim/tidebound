#!/usr/bin/env python3
"""Minimal OpenRouter image generation helper using $PH_OPENROUTER_API_KEY (never printed)."""

import argparse
import base64
import json
import mimetypes
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

API_URL = "https://openrouter.ai/api/v1/chat/completions"
DEFAULT_MODEL = "google/gemini-nano-banana-3"


def file_to_data_url(path: Path) -> str:
    mime, _ = mimetypes.guess_type(str(path))
    if not mime:
        mime = "image/png"
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def extract_image_bytes(resp: dict) -> tuple[bytes, str]:
    choices = resp.get("choices") or []
    if not choices:
        raise ValueError(f"No choices in response keys={list(resp.keys())}")
    msg = choices[0].get("message") or {}

    # Standard OpenRouter chat image output format
    images = msg.get("images") or []
    for img in images:
        url = ""
        if isinstance(img, dict):
            iu = img.get("image_url")
            if isinstance(iu, dict):
                url = str(iu.get("url") or "")
            elif isinstance(iu, str):
                url = iu
            elif isinstance(img.get("url"), str):
                url = img["url"]
        if url.startswith("data:"):
            header, b64 = url.split(",", 1)
            return base64.b64decode(b64), header

    # Fallback: multimodal content array
    content = msg.get("content")
    if isinstance(content, list):
        for part in content:
            if not isinstance(part, dict):
                continue
            iu = part.get("image_url")
            if isinstance(iu, dict) and str(iu.get("url") or "").startswith("data:"):
                header, b64 = iu["url"].split(",", 1)
                return base64.b64decode(b64), header
            inline = part.get("inline_data") or part.get("inlineData")
            if isinstance(inline, dict) and inline.get("data"):
                mime = str(inline.get("mime_type") or inline.get("mimeType") or "image/png")
                return base64.b64decode(inline["data"]), f"data:{mime};base64"

    raise ValueError(f"No image data returned. message keys={list(msg.keys())}, content preview={str(content)[:240]}")


def main() -> int:
    ap = argparse.ArgumentParser(description="Generate pixel-art sprite via OpenRouter.")
    ap.add_argument("--prompt", required=True, help="Image generation prompt")
    ap.add_argument("--out", required=True, help="Output PNG file path")
    ap.add_argument("--ref", help="Optional reference image path (image-to-image)")
    ap.add_argument("--model", default=DEFAULT_MODEL, help=f"OpenRouter model ID (default: {DEFAULT_MODEL})")
    ap.add_argument("--aspect-ratio", default="1:1", help="Optional aspect ratio hint (e.g. 1:1, 4:3)")
    ap.add_argument("--timeout", type=int, default=120, help="HTTP timeout seconds")
    args = ap.parse_args()

    api_key = os.environ.get("PH_OPENROUTER_API_KEY", "").strip()
    if not api_key:
        print(json.dumps({"error": "PH_OPENROUTER_API_KEY is not set"}))
        return 1

    content: list | str
    if args.ref:
        ref_path = Path(args.ref)
        if not ref_path.is_file():
            print(json.dumps({"error": f"Reference file not found: {ref_path}"}))
            return 1
        content = [
            {"type": "text", "text": args.prompt},
            {"type": "image_url", "image_url": {"url": file_to_data_url(ref_path)}},
        ]
    else:
        content = args.prompt

    payload: dict = {
        "model": args.model,
        "modalities": ["image", "text"],
        "messages": [{"role": "user", "content": content}],
    }
    if args.aspect_ratio:
        payload["image_config"] = {"aspect_ratio": args.aspect_ratio}

    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        API_URL,
        data=body,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://github.com/InnocentTim/tidebound",
            "X-Title": "Tidebound Sprite Pipeline",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=args.timeout) as r:
            raw_resp = r.read().decode("utf-8")
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")[:500]
        print(json.dumps({"error": f"HTTP {e.code}", "detail": err_body, "model": args.model}))
        return 1
    except Exception as e:
        print(json.dumps({"error": str(e), "model": args.model}))
        return 1

    data = json.loads(raw_resp)
    try:
        img_bytes, header = extract_image_bytes(data)
    except Exception as e:
        usage = data.get("usage") or {}
        print(json.dumps({"error": str(e), "model": data.get("model", args.model), "usage": usage}))
        return 1

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    # Save normalized PNG if Pillow is available, else raw bytes
    try:
        from io import BytesIO
        from PIL import Image
        im = Image.open(BytesIO(img_bytes)).convert("RGBA")
        im.save(out_path, format="PNG")
        size = list(im.size)
    except Exception:
        out_path.write_bytes(img_bytes)
        size = None

    usage = data.get("usage") or {}
    cost = usage.get("cost")
    result = {
        "ok": True,
        "model": data.get("model", args.model),
        "out": str(out_path),
        "bytes": out_path.stat().st_size,
        "size": size,
        "header": header,
        "cost_usd": cost,
        "usage": {
            "prompt_tokens": usage.get("prompt_tokens"),
            "completion_tokens": usage.get("completion_tokens"),
            "total_tokens": usage.get("total_tokens"),
        },
    }
    print(json.dumps(result))
    return 0


if __name__ == "__main__":
    sys.exit(main())
