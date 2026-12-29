class_name TouchControls
extends Control
## Reusable Android touchscreen + Samsung DeX (mouse / keyboard / gamepad) input
## controller for Tidebound Iso.
##
## The node covers the full screen but uses MOUSE_FILTER_IGNORE, so it never
## blocks HUD buttons. All pointer input is read in `_input()` and filtered
## against `blocked_controls` and `modal_active`. Touches that land on HUD
## controls never start the thumbstick and never trigger tap-to-move.

signal world_tapped(screen_pos: Vector2)
signal act_pressed()
signal attack_pressed()
signal dash_pressed()
signal fish_down()
signal fish_up()

const MOUSE_POINTER_ID: int = -100
const GAMEPAD_STICK_DEADZONE: float = 0.2
const LEFT_ZONE_MAX_X_RATIO: float = 0.42
const LEFT_ZONE_MIN_Y_RATIO: float = 0.28
const RING_GRAB_SCALE: float = 1.35
const IDLE_ALPHA: float = 0.26
const ACTIVE_ALPHA: float = 0.58
const KNOB_RADIUS_RATIO: float = 0.42
const KNOB_RETURN_SPEED: float = 18.0

const COLOR_RING: Color = Color(0.96, 0.93, 0.85, 1.0)
const COLOR_RING_FILL: Color = Color(0.10, 0.16, 0.22, 1.0)
const COLOR_CHEVRON: Color = Color(0.98, 0.95, 0.86, 1.0)
const COLOR_CHEVRON_HOT: Color = Color(1.0, 0.82, 0.42, 1.0)
const COLOR_KNOB: Color = Color(0.99, 0.95, 0.84, 1.0)
const COLOR_KNOB_RIM: Color = Color(0.89, 0.70, 0.32, 1.0)
const COLOR_KNOB_SHADOW: Color = Color(0.05, 0.08, 0.12, 1.0)

@export var enabled: bool = true:
	set(value):
		enabled = value
		if not enabled:
			reset()
		_request_redraw()

## Interactive HUD panels / buttons (set by main.gd). Touches on these never
## start the virtual thumbstick and never emit `world_tapped`.
var blocked_controls: Array[Control] = []

@export var modal_active: bool = false:
	set(value):
		modal_active = value
		if modal_active:
			reset()
		_request_redraw()

@export var fishing_active: bool = false:
	set(value):
		fishing_active = value
		if fishing_active:
			_end_joystick()
		_request_redraw()

@export var joy_deadzone: float = 0.14
@export var joy_max_radius: float = 68.0
@export var tap_max_dist: float = 20.0
@export var tap_max_time: float = 0.28

## Recomputed in `_update_anchor()` from the viewport size.
var thumb_anchor: Vector2 = Vector2(128.0, 565.0)

# Virtual thumbstick state.
var _joy_touch_id: int = -1
var _joy_origin: Vector2 = Vector2.ZERO
var _joy_pos: Vector2 = Vector2.ZERO
var _joy_vec: Vector2 = Vector2.ZERO
var _joy_active: bool = false

# Candidate tap state.
var _tap_id: int = -1
var _tap_start_pos: Vector2 = Vector2.ZERO
var _tap_start_time: float = 0.0
var _tap_moved: bool = false

# Mouse fallback state (DeX / desktop).
var _mouse_active: bool = false

# Visual-only smoothing for the knob offset (relative to ring center).
var _knob_visual_offset: Vector2 = Vector2.ZERO
var _was_drawn_active: bool = false
var _needs_redraw: bool = true


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	z_index = 20
	focus_mode = Control.FOCUS_NONE
	var vp: Viewport = get_viewport()
	if vp != null and not vp.size_changed.is_connected(_update_anchor):
		vp.size_changed.connect(_update_anchor)
	_update_anchor()
	_request_redraw()


func _notification(what: int) -> void:
	match what:
		NOTIFICATION_APPLICATION_FOCUS_OUT, NOTIFICATION_WM_WINDOW_FOCUS_OUT, NOTIFICATION_APPLICATION_PAUSED:
			reset()
		NOTIFICATION_RESIZED:
			_update_anchor()


func _process(delta: float) -> void:
	var target_offset: Vector2 = Vector2.ZERO
	if _joy_active:
		target_offset = _joy_pos - _joy_origin
	var weight: float = clampf(delta * KNOB_RETURN_SPEED, 0.0, 1.0)
	var previous: Vector2 = _knob_visual_offset
	_knob_visual_offset = _knob_visual_offset.lerp(target_offset, weight)
	if _knob_visual_offset.distance_to(target_offset) < 0.25:
		_knob_visual_offset = target_offset
	if previous.distance_squared_to(_knob_visual_offset) > 0.0001:
		_needs_redraw = true
	if _was_drawn_active != _joy_active:
		_needs_redraw = true
	if _needs_redraw:
		_needs_redraw = false
		queue_redraw()


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

## Clears all active stick / mouse / tap states (e.g. when a modal opens).
func reset() -> void:
	_end_joystick()
	_clear_tap()
	_mouse_active = false
	_request_redraw()


## Unified movement vector from thumbstick, keyboard and gamepad.
## Returns a vector with length <= 1.0 (the strongest source wins).
func get_move_vector() -> Vector2:
	if not enabled or modal_active:
		return Vector2.ZERO

	var best: Vector2 = Vector2.ZERO

	var joy: Vector2 = _get_thumbstick_vector()
	if joy.length_squared() > best.length_squared():
		best = joy

	var keys: Vector2 = _get_keyboard_vector()
	if keys.length_squared() > best.length_squared():
		best = keys

	var pad: Vector2 = _get_gamepad_vector()
	if pad.length_squared() > best.length_squared():
		best = pad

	if best.length() > 1.0:
		best = best.normalized()
	return best


## Returns "left", "right", "up" or "down" for the given vector.
func get_facing_4dir(vec: Vector2) -> String:
	if vec.is_zero_approx():
		return "down"
	if absf(vec.x) >= absf(vec.y):
		return "left" if vec.x < 0.0 else "right"
	return "up" if vec.y < 0.0 else "down"


## True while the virtual thumbstick is being dragged.
func is_joystick_active() -> bool:
	return _joy_active


# ---------------------------------------------------------------------------
# Input
# ---------------------------------------------------------------------------

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		_handle_screen_touch(event as InputEventScreenTouch)
	elif event is InputEventScreenDrag:
		_handle_screen_drag(event as InputEventScreenDrag)
	elif event is InputEventMouseButton:
		_handle_mouse_button(event as InputEventMouseButton)
	elif event is InputEventMouseMotion:
		_handle_mouse_motion(event as InputEventMouseMotion)
	elif event is InputEventJoypadButton:
		_handle_joypad_button(event as InputEventJoypadButton)
	elif event is InputEventKey:
		_handle_key(event as InputEventKey)


func _handle_screen_touch(touch: InputEventScreenTouch) -> void:
	if touch.pressed:
		_pointer_pressed(touch.index, touch.position)
	else:
		_pointer_released(touch.index, touch.position)


func _handle_screen_drag(drag: InputEventScreenDrag) -> void:
	_pointer_moved(drag.index, drag.position)


func _handle_mouse_button(mb: InputEventMouseButton) -> void:
	# Ignore mouse events synthesized from touch to avoid double-firing.
	if mb.device == InputEvent.DEVICE_ID_EMULATION:
		return
	if mb.button_index != MOUSE_BUTTON_LEFT:
		return
	if mb.pressed:
		if _mouse_active:
			return
		_mouse_active = true
		_pointer_pressed(MOUSE_POINTER_ID, mb.position)
	else:
		if not _mouse_active:
			return
		_mouse_active = false
		_pointer_released(MOUSE_POINTER_ID, mb.position)


func _handle_mouse_motion(mm: InputEventMouseMotion) -> void:
	if mm.device == InputEvent.DEVICE_ID_EMULATION:
		return
	if not _mouse_active:
		return
	_pointer_moved(MOUSE_POINTER_ID, mm.position)


func _handle_joypad_button(jb: InputEventJoypadButton) -> void:
	if not enabled or modal_active:
		return
	match jb.button_index:
		JOY_BUTTON_A:
			if jb.pressed and not fishing_active:
				act_pressed.emit()
		JOY_BUTTON_X:
			if jb.pressed:
				attack_pressed.emit()
		JOY_BUTTON_B:
			if jb.pressed:
				dash_pressed.emit()
		JOY_BUTTON_Y:
			if jb.pressed:
				fish_down.emit()
			else:
				fish_up.emit()
		_:
			pass


func _handle_key(ke: InputEventKey) -> void:
	if ke.echo:
		return
	if not enabled or modal_active:
		return
	var code: Key = ke.physical_keycode if ke.physical_keycode != KEY_NONE else ke.keycode
	match code:
		KEY_E, KEY_SPACE, KEY_ENTER, KEY_KP_ENTER:
			if ke.pressed and not fishing_active:
				act_pressed.emit()
		KEY_F, KEY_J:
			if ke.pressed:
				attack_pressed.emit()
		KEY_SHIFT, KEY_K:
			if ke.pressed:
				dash_pressed.emit()
		KEY_R:
			if ke.pressed:
				fish_down.emit()
			else:
				fish_up.emit()
		_:
			pass


# ---------------------------------------------------------------------------
# Unified pointer handling (touch + mouse fallback)
# ---------------------------------------------------------------------------

func _pointer_pressed(id: int, screen_pos: Vector2) -> void:
	if not enabled or modal_active:
		return
	if _is_point_blocked(screen_pos):
		return

	# Every unblocked press is a tap candidate (even on the left half).
	_tap_id = id
	_tap_start_pos = screen_pos
	_tap_start_time = _now_seconds()
	_tap_moved = false

	if _joy_active or fishing_active:
		return

	var in_zone: bool = _is_in_left_zone(screen_pos)
	var near_ring: bool = screen_pos.distance_to(thumb_anchor) <= joy_max_radius * RING_GRAB_SCALE
	if not in_zone and not near_ring:
		return

	_joy_touch_id = id
	_joy_active = true
	_joy_origin = screen_pos if in_zone else thumb_anchor
	_knob_visual_offset = Vector2.ZERO if in_zone else _knob_visual_offset
	_update_joy_position(screen_pos)
	_request_redraw()


func _pointer_moved(id: int, screen_pos: Vector2) -> void:
	if id == _tap_id and not _tap_moved:
		if screen_pos.distance_to(_tap_start_pos) > tap_max_dist:
			_tap_moved = true
	if _joy_active and id == _joy_touch_id:
		_update_joy_position(screen_pos)
		_request_redraw()


func _pointer_released(id: int, screen_pos: Vector2) -> void:
	if id == _tap_id:
		var elapsed: float = _now_seconds() - _tap_start_time
		var short_enough: bool = elapsed <= tap_max_time
		var close_enough: bool = screen_pos.distance_to(_tap_start_pos) <= tap_max_dist
		var can_emit: bool = enabled and not modal_active and not _tap_moved \
			and short_enough and close_enough and not _is_point_blocked(screen_pos)
		_clear_tap()
		if can_emit:
			world_tapped.emit(screen_pos)
	if _joy_active and id == _joy_touch_id:
		_end_joystick()
		_request_redraw()


func _update_joy_position(screen_pos: Vector2) -> void:
	var radius: float = maxf(joy_max_radius, 1.0)
	var offset: Vector2 = screen_pos - _joy_origin
	if offset.length() > radius:
		offset = offset.normalized() * radius
	_joy_pos = _joy_origin + offset
	_joy_vec = offset / radius


func _end_joystick() -> void:
	_joy_active = false
	_joy_touch_id = -1
	_joy_vec = Vector2.ZERO
	_joy_origin = thumb_anchor
	_joy_pos = thumb_anchor


func _clear_tap() -> void:
	_tap_id = -1
	_tap_start_pos = Vector2.ZERO
	_tap_start_time = 0.0
	_tap_moved = false


func _is_point_blocked(screen_pos: Vector2) -> bool:
	if modal_active:
		return true
	for ctrl: Control in blocked_controls:
		if not is_instance_valid(ctrl):
			continue
		if not ctrl.is_inside_tree() or not ctrl.is_visible_in_tree():
			continue
		# Convert viewport-space point into the control's canvas space
		# (handles HUDs living on transformed CanvasLayers).
		var canvas_point: Vector2 = ctrl.get_canvas_transform().affine_inverse() * screen_pos
		if ctrl.get_global_rect().has_point(canvas_point):
			return true
	return false


func _is_in_left_zone(screen_pos: Vector2) -> bool:
	var vp: Vector2 = get_viewport_rect().size
	return screen_pos.x < vp.x * LEFT_ZONE_MAX_X_RATIO and screen_pos.y > vp.y * LEFT_ZONE_MIN_Y_RATIO


# ---------------------------------------------------------------------------
# Movement sources
# ---------------------------------------------------------------------------

func _get_thumbstick_vector() -> Vector2:
	if not _joy_active or fishing_active:
		return Vector2.ZERO
	return _apply_radial_deadzone(_joy_vec, joy_deadzone)


func _get_keyboard_vector() -> Vector2:
	var v: Vector2 = Vector2.ZERO
	if Input.is_physical_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
		v.x -= 1.0
	if Input.is_physical_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
		v.x += 1.0
	if Input.is_physical_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP):
		v.y -= 1.0
	if Input.is_physical_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN):
		v.y += 1.0
	if v.length() > 1.0:
		v = v.normalized()
	return v


func _get_gamepad_vector() -> Vector2:
	var best: Vector2 = Vector2.ZERO
	var pads: Array[int] = Input.get_connected_joypads()
	for device: int in pads:
		var stick: Vector2 = Vector2(
			Input.get_joy_axis(device, JOY_AXIS_LEFT_X),
			Input.get_joy_axis(device, JOY_AXIS_LEFT_Y)
		)
		stick = _apply_radial_deadzone(stick, GAMEPAD_STICK_DEADZONE)

		var dpad: Vector2 = Vector2.ZERO
		if Input.is_joy_button_pressed(device, JOY_BUTTON_DPAD_LEFT):
			dpad.x -= 1.0
		if Input.is_joy_button_pressed(device, JOY_BUTTON_DPAD_RIGHT):
			dpad.x += 1.0
		if Input.is_joy_button_pressed(device, JOY_BUTTON_DPAD_UP):
			dpad.y -= 1.0
		if Input.is_joy_button_pressed(device, JOY_BUTTON_DPAD_DOWN):
			dpad.y += 1.0
		if dpad.length() > 1.0:
			dpad = dpad.normalized()

		var combined: Vector2 = stick + dpad
		if combined.length() > 1.0:
			combined = combined.normalized()
		if combined.length_squared() > best.length_squared():
			best = combined
	return best


func _apply_radial_deadzone(raw: Vector2, deadzone: float) -> Vector2:
	var length: float = raw.length()
	var dz: float = clampf(deadzone, 0.0, 0.95)
	if length <= dz:
		return Vector2.ZERO
	var remapped: float = clampf((length - dz) / (1.0 - dz), 0.0, 1.0)
	# Smoothstep-ish easing for a gentle start.
	remapped = remapped * remapped * (3.0 - 2.0 * remapped) * 0.35 + remapped * 0.65
	return raw / length * clampf(remapped, 0.0, 1.0)


# ---------------------------------------------------------------------------
# Layout
# ---------------------------------------------------------------------------

func _update_anchor() -> void:
	if not is_inside_tree():
		return
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 0.0 or vp.y <= 0.0:
		return
	var short_side: float = minf(vp.x, vp.y)
	var margin: float = clampf(short_side * 0.18, joy_max_radius + 24.0, joy_max_radius + 90.0)
	var side_margin: float = margin + clampf(vp.x * 0.012, 8.0, 32.0)
	thumb_anchor = Vector2(side_margin, vp.y - margin)
	if not _joy_active:
		_joy_origin = thumb_anchor
		_joy_pos = thumb_anchor
	_request_redraw()


func _request_redraw() -> void:
	_needs_redraw = true
	if is_inside_tree():
		queue_redraw()


func _now_seconds() -> float:
	return float(Time.get_ticks_msec()) / 1000.0


func _screen_to_local(screen_pos: Vector2) -> Vector2:
	return get_global_transform_with_canvas().affine_inverse() * screen_pos


# ---------------------------------------------------------------------------
# Drawing
# ---------------------------------------------------------------------------

func _draw() -> void:
	_was_drawn_active = _joy_active
	if not enabled or modal_active or fishing_active:
		return

	var radius: float = maxf(joy_max_radius, 8.0)
	var center_screen: Vector2 = _joy_origin if _joy_active else thumb_anchor
	var center: Vector2 = _screen_to_local(center_screen)
	var alpha: float = ACTIVE_ALPHA if _joy_active else IDLE_ALPHA

	# Soft base fill + rim.
	var fill: Color = COLOR_RING_FILL
	fill.a = alpha * 0.55
	draw_circle(center, radius, fill)

	var rim: Color = COLOR_RING
	rim.a = alpha
	draw_arc(center, radius, 0.0, TAU, 64, rim, 3.0, true)

	var inner_rim: Color = COLOR_RING
	inner_rim.a = alpha * 0.35
	draw_arc(center, radius * 0.62, 0.0, TAU, 48, inner_rim, 1.5, true)

	# Directional chevrons.
	var dirs: Array[Vector2] = [Vector2.UP, Vector2.DOWN, Vector2.LEFT, Vector2.RIGHT]
	var facing: String = get_facing_4dir(_joy_vec)
	var hot_active: bool = _joy_active and _joy_vec.length() > joy_deadzone
	for dir: Vector2 in dirs:
		var is_hot: bool = hot_active and get_facing_4dir(dir) == facing
		var chev_color: Color = COLOR_CHEVRON_HOT if is_hot else COLOR_CHEVRON
		chev_color.a = minf(alpha * (1.6 if is_hot else 1.1), 1.0)
		_draw_chevron(center, dir, radius, chev_color)

	# Knob (cream with gold rim), tracking the smoothed drag offset.
	var knob_radius: float = radius * KNOB_RADIUS_RATIO
	var knob_center: Vector2 = center + _knob_visual_offset
	var knob_alpha: float = clampf(alpha + 0.22, 0.0, 1.0)

	var shadow: Color = COLOR_KNOB_SHADOW
	shadow.a = knob_alpha * 0.35
	draw_circle(knob_center + Vector2(0.0, 3.0), knob_radius, shadow)

	var knob: Color = COLOR_KNOB
	knob.a = knob_alpha
	draw_circle(knob_center, knob_radius, knob)

	var knob_rim: Color = COLOR_KNOB_RIM
	knob_rim.a = knob_alpha
	draw_arc(knob_center, knob_radius, 0.0, TAU, 40, knob_rim, 3.0, true)

	var highlight: Color = Color(1.0, 1.0, 1.0, knob_alpha * 0.45)
	draw_arc(knob_center, knob_radius * 0.62, PI * 1.1, PI * 1.6, 16, highlight, 2.0, true)


func _draw_chevron(center: Vector2, dir: Vector2, radius: float, color: Color) -> void:
	var perp: Vector2 = Vector2(-dir.y, dir.x)
	var tip: Vector2 = center + dir * radius * 0.82
	var back: float = clampf(radius * 0.11, 5.0, 10.0)
	var half_width: float = clampf(radius * 0.12, 5.0, 11.0)
	var points: PackedVector2Array = PackedVector2Array([
		tip - dir * back + perp * half_width,
		tip,
		tip - dir * back - perp * half_width,
	])
	draw_polyline(points, color, 2.5, true)
