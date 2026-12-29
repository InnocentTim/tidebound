class_name AuthClient
extends Node

const SUPABASE_URL: String = "https://pkfeqekujvqiyfqqzado.supabase.co"
const SUPABASE_KEY: String = "sb_publishable_ajdm9MgvnA0zd2-Kk7Ue2Q_AyHDN9HR"
const AUTH_CACHE_PATH: String = "user://tidebound_iso_auth.json"

signal auth_succeeded(session: Dictionary)
signal auth_failed(error_message: String)

var _http: HTTPRequest = null
var _pending_action: String = ""
var _pending_email: String = ""

func _ready() -> void:
	_http = HTTPRequest.new()
	_http.timeout = 12.0
	add_child(_http)
	_http.request_completed.connect(_on_request_completed)

func load_saved_session() -> Dictionary:
	if not FileAccess.file_exists(AUTH_CACHE_PATH):
		return {}
	var f: FileAccess = FileAccess.open(AUTH_CACHE_PATH, FileAccess.READ)
	if f == null:
		return {}
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	f.close()
	if typeof(parsed) == TYPE_DICTIONARY:
		return parsed as Dictionary
	return {}

func save_session(session: Dictionary) -> void:
	var f: FileAccess = FileAccess.open(AUTH_CACHE_PATH, FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify(session))
		f.close()

func clear_session() -> void:
	if FileAccess.file_exists(AUTH_CACHE_PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(AUTH_CACHE_PATH))

func sign_in(email: String, password: String) -> void:
	var clean_email: String = email.strip_edges().to_lower()
	if clean_email.is_empty() or not clean_email.contains("@"):
		auth_failed.emit("Please enter a valid email address.")
		return
	if password.length() < 6:
		auth_failed.emit("Password must be at least 6 characters.")
		return
	_pending_action = "signin"
	_pending_email = clean_email
	var url: String = SUPABASE_URL + "/auth/v1/token?grant_type=password"
	var headers: PackedStringArray = PackedStringArray([
		"apikey: " + SUPABASE_KEY,
		"Content-Type: application/json"
	])
	var body: String = JSON.stringify({
		"email": clean_email,
		"password": password
	})
	var err: int = _http.request(url, headers, HTTPClient.METHOD_POST, body)
	if err != OK:
		auth_failed.emit("Network request could not start (code %d). Try Guest Mode." % err)

func sign_up(email: String, password: String) -> void:
	var clean_email: String = email.strip_edges().to_lower()
	if clean_email.is_empty() or not clean_email.contains("@"):
		auth_failed.emit("Please enter a valid email address.")
		return
	if password.length() < 6:
		auth_failed.emit("Password must be at least 6 characters.")
		return
	_pending_action = "signup"
	_pending_email = clean_email
	var url: String = SUPABASE_URL + "/auth/v1/signup"
	var headers: PackedStringArray = PackedStringArray([
		"apikey: " + SUPABASE_KEY,
		"Content-Type: application/json"
	])
	var body: String = JSON.stringify({
		"email": clean_email,
		"password": password
	})
	var err: int = _http.request(url, headers, HTTPClient.METHOD_POST, body)
	if err != OK:
		auth_failed.emit("Network request could not start (code %d). Try Guest Mode." % err)

func sign_in_guest() -> void:
	var session: Dictionary = {
		"mode": "guest",
		"user_id": "guest_local",
		"email": "Guest Adventurer",
		"access_token": ""
	}
	save_session(session)
	auth_succeeded.emit(session)

func _on_request_completed(result: int, response_code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
	if result != HTTPRequest.RESULT_SUCCESS:
		auth_failed.emit("Could not reach Tidebound server. Check internet or use Guest Mode.")
		return
	var text: String = body.get_string_from_utf8()
	var parsed: Variant = JSON.parse_string(text)
	var data: Dictionary = {}
	if typeof(parsed) == TYPE_DICTIONARY:
		data = parsed as Dictionary

	if response_code >= 200 and response_code < 300:
		var access_token: String = str(data.get("access_token", ""))
		var user_dict: Dictionary = {}
		if data.has("user") and typeof(data["user"]) == TYPE_DICTIONARY:
			user_dict = data["user"] as Dictionary
		var uid: String = str(user_dict.get("id", data.get("id", "")))
		var mail: String = str(user_dict.get("email", data.get("email", _pending_email)))
		if uid.is_empty():
			uid = "sb_" + str(abs(mail.hash()))
		var session: Dictionary = {
			"mode": "supabase",
			"user_id": uid,
			"email": mail,
			"access_token": access_token
		}
		save_session(session)
		auth_succeeded.emit(session)
		return

	var err_msg: String = str(data.get("error_description", data.get("msg", data.get("message", ""))))
	if err_msg.is_empty():
		err_msg = "Login failed (HTTP %d)." % response_code
	auth_failed.emit(err_msg)
