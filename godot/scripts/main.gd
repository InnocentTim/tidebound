extends Node2D

const WATER_SHADER := preload("res://shaders/water.gdshader")
const ATMO_SHADER := preload("res://shaders/atmosphere.gdshader")

var wd := WorldData.new()
var map_data: Dictionary = {}
var current_area := "home" # "home", "atoll", "dungeon"

# Player state (grid coordinates for smooth 2:1 isometric movement)
var p_grid := Vector2(10.5, 10.5)
var p_facing := Vector2(1.0, 0.5).normalized()
var p_moving := false
var p_swing := 0.0
var p_dash_cd := 0.0
var p_inv := 0.0

# Camera & visual juice
var cam: Camera2D
var cam_zoom_cur := 1.45
var shake := 0.0
var hitstop := 0.0
var elapsed := 0.0

# Shaders & layers
var water_rect: ColorRect
var water_mat: ShaderMaterial
var atmo_rect: ColorRect
var atmo_mat: ShaderMaterial
var world_canvas: Node2D
var ui_layer: CanvasLayer
var hud_draw: Control

# Particles & floating popups (world iso space)
var particles := [] # {"pos": Vector2, "vel": Vector2, "col": Color, "r": float, "life": float, "max": float}
var popups := []    # {"pos": Vector2, "text": String, "col": Color, "life": float}
var fireflies := [] # {"pos": Vector2, "ph": float}
var petals := []    # {"pos": Vector2, "sp": float, "ph": float}
var toast_text := ""
var toast_timer := 0.0

# Dungeon combat entities
var mobs := [] # {"gx": float, "gy": float, "hp": int, "max": int, "kind": String, "cd": float, "hurt": float, "gold": int, "boss": bool}

# Fishing state (dedicated button + tug-of-war fight + hidden hotspots + phone vibration)
var fishing: Dictionary = {}
var fish_active := false

# Touch & input state
var joy_touch_id := -1
var joy_origin := Vector2.ZERO
var joy_vec := Vector2.ZERO
var act_touch_id := -1
var dash_touch_id := -1
var fish_touch_id := -1

# UI modal panels (Shop / Fish Log)
var panel_root: Control = null
var panel_open := ""

# Computed HUD button rects/circles (screen space)
var act_btn := {"pos": Vector2.ZERO, "r": 50.0}
var dash_btn := {"pos": Vector2.ZERO, "r": 34.0}
var fish_btn := {"pos": Vector2.ZERO, "r": 54.0}
var fish_stop_btn := {"pos": Vector2.ZERO, "r": 26.0}
var top_btns := [] # [{"id": String, "rect": Rect2, "label": String}]

func _ready() -> void:
	wd.load_game()
	_setup_scene_tree()
	_enter_area("home")
	_toast("Earn gold by farming or fighting in the Crystal Cave -> buy a Fishing Rod at Mira's Stall!", 6.0)

func _setup_scene_tree() -> void:
	# Background animated ocean layer (screen-filling behind camera)
	var bg_layer := CanvasLayer.new()
	bg_layer.layer = -10
	add_child(bg_layer)
	water_rect = ColorRect.new()
	water_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	water_mat = ShaderMaterial.new()
	water_mat.shader = WATER_SHADER
	water_rect.material = water_mat
	bg_layer.add_child(water_rect)

	# World drawing node
	world_canvas = Node2D.new()
	world_canvas.draw.connect(_draw_world)
	add_child(world_canvas)

	# Camera
	cam = Camera2D.new()
	cam.enabled = true
	cam.zoom = Vector2(cam_zoom_cur, cam_zoom_cur)
	add_child(cam)

	# Witchbrook golden-hour / sunbeams / twilight atmosphere layer
	var atmo_layer := CanvasLayer.new()
	atmo_layer.layer = 5
	add_child(atmo_layer)
	atmo_rect = ColorRect.new()
	atmo_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	atmo_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	atmo_mat = ShaderMaterial.new()
	atmo_mat.shader = ATMO_SHADER
	atmo_rect.material = atmo_mat
	atmo_layer.add_child(atmo_rect)

	# HUD layer (touch buttons, thumbstick, fishing button, top status bar)
	ui_layer = CanvasLayer.new()
	ui_layer.layer = 10
	add_child(ui_layer)
	hud_draw = Control.new()
	hud_draw.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud_draw.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_draw.draw.connect(_draw_hud)
	ui_layer.add_child(hud_draw)

	# Seed ambient fireflies and spring petals
	for i in range(24):
		fireflies.append({"pos": Vector2(randf_range(-420, 420), randf_range(80, 560)), "ph": randf() * TAU})
	for i in range(20):
		petals.append({"pos": Vector2(randf_range(-520, 520), randf_range(-40, 620)), "sp": randf_range(16.0, 32.0), "ph": randf() * TAU})

func _enter_area(area_id: String) -> void:
	current_area = area_id
	fish_active = false
	fishing.clear()
	mobs.clear()
	if area_id == "dungeon":
		map_data = wd.build_dungeon_map()
		p_grid = map_data["spawn"]
		_spawn_dungeon_wave()
		_toast("Crystal Sea-Cave! Defeat monsters & the Tide Golem for big gold!", 4.0)
	else:
		map_data = wd.build_island_map(area_id)
		p_grid = map_data["spawn"]
		if area_id == "atoll":
			_toast("Arrived at Coral Reef Atoll! Try fishing different shorelines to discover rare hotspots!", 4.5)
	wd.save["hp"] = int(wd.save["max_hp"])
	cam.position = WorldData.grid_to_iso(p_grid.x, p_grid.y)

func _spawn_dungeon_wave() -> void:
	mobs = [
		{"gx": 5.5, "gy": 6.5, "hp": 42, "max": 42, "kind": "slime", "cd": 1.1, "hurt": 0.0, "gold": 40, "boss": false},
		{"gx": 10.5, "gy": 6.2, "hp": 58, "max": 58, "kind": "crab", "cd": 1.4, "hurt": 0.0, "gold": 60, "boss": false},
		{"gx": 8.0, "gy": 4.2, "hp": 165, "max": 165, "kind": "golem", "cd": 1.8, "hurt": 0.0, "gold": 220, "boss": true},
	]

func _vibe(ms: int) -> void:
	if OS.has_feature("android") or OS.has_feature("mobile"):
		Input.vibrate_handheld(ms)

func _toast(msg: String, dur: float = 3.2) -> void:
	toast_text = msg
	toast_timer = dur

func _add_popup(world_pos: Vector2, text: String, col: Color) -> void:
	popups.append({"pos": world_pos, "text": text, "col": col, "life": 1.1})

func _emit_burst(world_pos: Vector2, count: int, col: Color, speed: float = 75.0, life: float = 0.5, radius: float = 3.2) -> void:
	for i in range(count):
		var a := randf() * TAU
		var s := randf_range(speed * 0.35, speed)
		particles.append({
			"pos": world_pos,
			"vel": Vector2(cos(a) * s, sin(a) * s - speed * 0.35),
			"col": col,
			"r": randf_range(radius * 0.6, radius * 1.3),
			"life": life,
			"max": life,
		})

func _process(delta: float) -> void:
	if hitstop > 0.0:
		hitstop = max(0.0, hitstop - delta)
		return
	elapsed += delta
	if toast_timer > 0.0:
		toast_timer = max(0.0, toast_timer - delta)
	if p_swing > 0.0:
		p_swing = max(0.0, p_swing - delta)
	if p_dash_cd > 0.0:
		p_dash_cd = max(0.0, p_dash_cd - delta)
	if p_inv > 0.0:
		p_inv = max(0.0, p_inv - delta)
	if shake > 0.0:
		shake = max(0.0, shake - delta * 28.0)

	# Gentle day-night drift (slow so golden hour lingers)
	if panel_open == "":
		wd.save["time_of_day"] = fmod(float(wd.save["time_of_day"]) + delta * 0.045, 24.0)

	# Advance growing crops on home island
	for k in wd.save["plots"].keys():
		var pl: Dictionary = wd.save["plots"][k]
		if pl.get("watered", false):
			var c_info: Dictionary = WorldData.CROPS.get(pl["crop"], {})
			var max_t := float(c_info.get("grow", 12.0))
			pl["t"] = min(max_t, float(pl.get("t", 0.0)) + delta)

	if panel_open == "":
		if fish_active:
			_update_fishing(delta)
		else:
			_update_movement(delta)
			if current_area == "dungeon":
				_update_dungeon(delta)

	_update_particles(delta)
	_update_camera(delta)

	var tod := float(wd.save["time_of_day"])
	water_mat.set_shader_parameter("time_of_day", tod)
	water_mat.set_shader_parameter("cam_offset", cam.position)
	atmo_mat.set_shader_parameter("time_of_day", tod)
	atmo_mat.set_shader_parameter("dungeon_mode", 1.0 if current_area == "dungeon" else 0.0)
	water_rect.visible = current_area != "dungeon"

	world_canvas.queue_redraw()
	hud_draw.queue_redraw()

func _update_movement(delta: float) -> void:
	var mv := joy_vec
	var kb := Vector2.ZERO
	if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP): kb.y -= 1.0
	if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN): kb.y += 1.0
	if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT): kb.x -= 1.0
	if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT): kb.x += 1.0
	if kb.length() > 0.1:
		mv = kb.normalized()

	p_moving = mv.length() > 0.12
	if p_moving:
		p_facing = mv.normalized()
		# Convert screen-space move vector to isometric grid delta
		var g_delta := Vector2(mv.x + mv.y * 1.65, mv.y * 1.65 - mv.x).normalized() * 4.4 * delta
		var nx := p_grid.x + g_delta.x
		var ny := p_grid.y + g_delta.y
		if _walkable(nx, p_grid.y):
			p_grid.x = nx
		if _walkable(p_grid.x, ny):
			p_grid.y = ny

func _tile_at(gx: int, gy: int) -> int:
	if gx < 0 or gy < 0 or gx >= int(map_data["w"]) or gy >= int(map_data["h"]):
		return WorldData.Tile.WATER
	return int(map_data["grid"][gy][gx])

func _walkable(gx: float, gy: float) -> bool:
	var t := _tile_at(int(floor(gx)), int(floor(gy)))
	if current_area == "dungeon":
		return t == WorldData.Tile.DUNGEON_FLOOR
	return t in [WorldData.Tile.SAND, WorldData.Tile.GRASS, WorldData.Tile.PATH, WorldData.Tile.SOIL, WorldData.Tile.PIER]

func _near_water_dir() -> Vector2:
	if current_area == "dungeon":
		return Vector2.ZERO
	var dirs := [
		Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1),
		Vector2(1, 1), Vector2(-1, 1), Vector2(1, -1), Vector2(-1, -1)
	]
	for d in dirs:
		var check := p_grid + d * 1.15
		var t := _tile_at(int(floor(check.x)), int(floor(check.y)))
		if t == WorldData.Tile.WATER or t == WorldData.Tile.SHALLOW:
			return d.normalized()
	return Vector2.ZERO

func _get_context_action() -> Dictionary:
	if current_area == "dungeon":
		if p_grid.distance_to(map_data["exit"]) < 1.7:
			return {"id": "exit_cave", "label": "Leave Cave", "col": Color("52b788")}
		return {"id": "slash", "label": "SLASH!", "col": Color("e76f51")}

	# Check boat boarding at pier
	if p_grid.distance_to(map_data["boat"]) < 2.1:
		if current_area == "home":
			if wd.save["boat"]:
				return {"id": "sail_atoll", "label": "Sail Atoll", "col": Color("4cc9f0")}
			return {"id": "boat_locked", "label": "Boat (200g)", "col": Color("9a8c98")}
		else:
			return {"id": "sail_home", "label": "Sail Home", "col": Color("4cc9f0")}

	# Check Crystal Sea-Cave entrance
	if current_area == "home" and p_grid.distance_to(map_data["cave"]) < 1.8:
		return {"id": "enter_cave", "label": "Enter Cave", "col": Color("9d4edd")}

	# Check Mira & Teo's Harbor Shop
	if current_area == "home" and p_grid.distance_to(map_data["shop"]) < 2.0:
		return {"id": "open_shop", "label": "Shop / Sell", "col": Color("f4a261")}

	# Check farm plots
	if current_area == "home":
		var best_plot := Vector2i(-1, -1)
		var best_d := 1.45
		for pl in map_data["plots"]:
			var d := p_grid.distance_to(Vector2(pl.x + 0.5, pl.y + 0.5))
			if d < best_d:
				best_d = d
				best_plot = pl
		if best_plot.x >= 0:
			var key := "%d,%d" % [best_plot.x, best_plot.y]
			if not wd.save["plots"].has(key):
				return {"id": "plant", "label": "Plant", "plot": best_plot, "col": Color("52b788")}
			var st: Dictionary = wd.save["plots"][key]
			var c_info: Dictionary = WorldData.CROPS[st["crop"]]
			if float(st["t"]) >= float(c_info["grow"]):
				return {"id": "harvest", "label": "Harvest!", "plot": best_plot, "col": Color("ffd166")}
			if not st.get("watered", false):
				return {"id": "water", "label": "Water", "plot": best_plot, "col": Color("4cc9f0")}
			return {"id": "growing", "label": "Growing...", "plot": best_plot, "col": Color("8d99ae")}

	# Fish ANYWHERE along shoreline or pier!
	var wdir := _near_water_dir()
	if wdir != Vector2.ZERO:
		if int(wd.save["rod"]) <= 0:
			return {"id": "need_rod", "label": "Need Rod", "col": Color("9a8c98")}
		return {"id": "fish", "label": "Fish Here", "wdir": wdir, "col": Color("2a9d8f")}

	return {"id": "slash", "label": "Swing", "col": Color("b88b5a")}

func _trigger_context_action() -> void:
	var act := _get_context_action()
	match act["id"]:
		"enter_cave":
			_enter_area("dungeon")
		"exit_cave":
			_enter_area("home")
		"sail_atoll":
			_enter_area("atoll")
		"sail_home":
			_enter_area("home")
		"boat_locked":
			_toast("Buy Sailboat Rigging (200g) at Mira's Stall to sail to Coral Reef Atoll!")
		"open_shop":
			_open_shop_panel()
		"need_rod":
			_toast("No free rods! Farm crops or fight in the Crystal Cave, then buy a Bamboo Rod (120g) at Mira's Stall.")
		"fish":
			_start_fishing(act["wdir"])
		"plant":
			var key := "%d,%d" % [act["plot"].x, act["plot"].y]
			var crop_id := ""
			if int(wd.save["seeds"].get("pumpkin", 0)) > 0:
				crop_id = "pumpkin"
			elif int(wd.save["seeds"].get("turnip", 0)) > 0:
				crop_id = "turnip"
			if crop_id == "":
				_toast("Out of seeds! Buy more at Mira's Stall (25g).")
				return
			wd.save["seeds"][crop_id] = int(wd.save["seeds"][crop_id]) - 1
			wd.save["plots"][key] = {"crop": crop_id, "t": 0.0, "watered": false}
			wd.save_game()
			var wp := WorldData.grid_to_iso(act["plot"].x + 0.5, act["plot"].y + 0.5)
			_emit_burst(wp, 8, Color("95d5b2"), 55.0, 0.45)
			_add_popup(wp + Vector2(0, -18), "Planted %s" % WorldData.CROPS[crop_id]["name"], Color("b7e4c7"))
		"water":
			var key := "%d,%d" % [act["plot"].x, act["plot"].y]
			wd.save["plots"][key]["watered"] = true
			wd.save_game()
			var wp := WorldData.grid_to_iso(act["plot"].x + 0.5, act["plot"].y + 0.5)
			_emit_burst(wp, 10, Color("90e0ef"), 60.0, 0.45)
			_add_popup(wp + Vector2(0, -18), "Watered!", Color("90e0ef"))
		"harvest":
			var key := "%d,%d" % [act["plot"].x, act["plot"].y]
			var crop_id: String = wd.save["plots"][key]["crop"]
			wd.save["plots"].erase(key)
			wd.add_bag(crop_id, 1)
			wd.save_game()
			var wp := WorldData.grid_to_iso(act["plot"].x + 0.5, act["plot"].y + 0.5)
			_emit_burst(wp, 14, Color("ffd166"), 85.0, 0.55)
			_add_popup(wp + Vector2(0, -22), "+1 %s (%dg)" % [WorldData.CROPS[crop_id]["name"], WorldData.CROPS[crop_id]["sell"]], Color("ffd166"))
			_vibe(25)
		"growing":
			_toast("Still growing — come back in a few seconds!")
		"slash":
			_perform_slash()

# ================= DUNGEON COMBAT (HIGH RISK, HIGH GOLD!) =================
func _perform_slash() -> void:
	if p_swing > 0.05:
		return
	p_swing = 0.22
	var p_iso := WorldData.grid_to_iso(p_grid.x, p_grid.y)
	_emit_burst(p_iso + p_facing * 24.0, 6, Color("90e0ef"), 70.0, 0.25, 2.5)
	if current_area != "dungeon":
		return
	var dmg := int(wd.save["weapon_dmg"])
	var hit_any := false
	for m in mobs:
		if int(m["hp"]) <= 0:
			continue
		if p_grid.distance_to(Vector2(m["gx"], m["gy"])) < (2.4 if m["boss"] else 1.9):
			m["hp"] = int(m["hp"]) - dmg
			m["hurt"] = 0.18
			hit_any = true
			var mp := WorldData.grid_to_iso(m["gx"], m["gy"])
			_emit_burst(mp + Vector2(0, -14), 12, Color("c77dff") if m["boss"] else Color("ffd166"), 110.0, 0.45)
			_add_popup(mp + Vector2(0, -34), "-%d" % dmg, Color("ffd166"))
			if int(m["hp"]) <= 0:
				var reward := int(m["gold"])
				wd.save["gold"] = int(wd.save["gold"]) + reward
				wd.save["kills"] = int(wd.save["kills"]) + 1
				if m["boss"]:
					wd.save["boss_kills"] = int(wd.save["boss_kills"]) + 1
				wd.save_game()
				_emit_burst(mp + Vector2(0, -14), 24, Color("ffd166"), 150.0, 0.7, 4.0)
				_add_popup(mp + Vector2(0, -52), "+%dg!" % reward, Color("ffe066"))
				shake = 10.0 if m["boss"] else 5.0
				_vibe(80 if m["boss"] else 35)
	if hit_any:
		hitstop = 0.035
		shake = max(shake, 4.0)
		_vibe(20)
		var alive := false
		for m in mobs:
			if int(m["hp"]) > 0:
				alive = true
		if not alive:
			_toast("Cave cleared! Big gold earned! Re-enter anytime for another wave.", 4.5)

func _perform_dash() -> void:
	if p_dash_cd > 0.0 or fish_active:
		return
	p_dash_cd = 1.0
	p_inv = 0.35
	var g_delta := Vector2(p_facing.x + p_facing.y * 1.65, p_facing.y * 1.65 - p_facing.x).normalized() * 1.8
	for step in range(4):
		var nx := p_grid.x + g_delta.x * 0.25
		var ny := p_grid.y + g_delta.y * 0.25
		if _walkable(nx, ny):
			p_grid = Vector2(nx, ny)
	_emit_burst(WorldData.grid_to_iso(p_grid.x, p_grid.y), 10, Color("72efdd"), 90.0, 0.35)
	_vibe(18)

func _update_dungeon(delta: float) -> void:
	for m in mobs:
		if int(m["hp"]) <= 0:
			continue
		if float(m["hurt"]) > 0.0:
			m["hurt"] = max(0.0, float(m["hurt"]) - delta)
		var mv := p_grid - Vector2(m["gx"], m["gy"])
		var d := mv.length()
		var spd := 1.45 if m["boss"] else (2.1 if m["kind"] == "crab" else 1.75)
		if d > 1.05:
			var step := mv.normalized() * spd * delta
			m["gx"] = float(m["gx"]) + step.x
			m["gy"] = float(m["gy"]) + step.y
		m["cd"] = float(m["cd"]) - delta
		if d < (1.6 if m["boss"] else 1.25) and float(m["cd"]) <= 0.0:
			m["cd"] = 1.45 if m["boss"] else 1.25
			if p_inv <= 0.0:
				var hit_dmg := 24 if m["boss"] else 12
				wd.save["hp"] = max(0, int(wd.save["hp"]) - hit_dmg)
				p_inv = 0.65
				shake = 7.0
				_vibe(60)
				_add_popup(WorldData.grid_to_iso(p_grid.x, p_grid.y) + Vector2(0, -34), "-%d HP" % hit_dmg, Color("ff5d73"))
				if int(wd.save["hp"]) <= 0:
					_toast("Knocked out! Recovered back at your cottage (kept all gold!).", 4.5)
					_enter_area("home")
					return

# ================= FISHING: ANYWHERE + HIDDEN HOTSPOTS + TUG-OF-WAR + HAPTICS =================
func _find_hotspot(cast_grid: Vector2) -> Dictionary:
	var list: Array = WorldData.HOTSPOTS.get(current_area, [])
	for h in list:
		if cast_grid.distance_to(Vector2(h["gx"], h["gy"])) <= float(h["r"]):
			return h
	return {}

func _roll_fish_for_spot(spot: Dictionary) -> String:
	var pool: Array = spot["pool"] if spot.has("pool") else (["reef_angel", "snapper", "sun_tuna"] if current_area == "atoll" else ["sardine", "snapper"])
	# Better rod increases rare fish weight
	if int(wd.save["rod"]) >= 2 and randf() < 0.45:
		return String(pool[0])
	return String(pool[randi() % pool.size()])

func _start_fishing(wdir: Vector2) -> void:
	fish_active = true
	joy_touch_id = -1
	joy_vec = Vector2.ZERO
	p_facing = Vector2(wdir.x - wdir.y, (wdir.x + wdir.y) * 0.5).normalized()
	var cast_g := p_grid + wdir * 2.5
	var spot := _find_hotspot(cast_g)
	fishing = {
		"phase": "wait", # start right into cast->wait for snappy feel
		"wdir": wdir,
		"cast_g": cast_g,
		"bob_iso": WorldData.grid_to_iso(cast_g.x, cast_g.y),
		"spot": spot,
		"fish_id": _roll_fish_for_spot(spot),
		"timer": randf_range(2.6, 5.2) / (1.25 if spot.has("rich") else 1.0),
		"nibble_t": 1.4,
		"dip": 0.0,
		"bite_vibe_t": 0.55,
		"hold": false,
		"dist": 0.80,    # 0.0 = caught, 1.0 = far out
		"tension": 0.25, # 0.0..1.0 (breaks at 1.0)
		"st": "rest",    # "rest", "warn", "pull"
		"st_t": 1.4,
		"pull_vibe_t": 0.0,
		"splash_t": 0.0,
		"leap": 0.0,     # visual fish jump arc while fighting!
		"thrash": 0.0,
		"result": "",
		"caught_cm": 0,
	}
	_emit_burst(fishing["bob_iso"], 10, Color("d8f4ff"), 70.0, 0.45, 3.0)
	_vibe(20)

func _stop_fishing() -> void:
	fish_active = false
	fish_touch_id = -1
	fishing.clear()

func _fishing_button_press(down: bool) -> void:
	if not fish_active:
		return
	fishing["hold"] = down
	if not down:
		return
	var ph: String = fishing["phase"]
	if ph == "bite":
		# Hook set!
		fishing["phase"] = "reel"
		fishing["st"] = "rest"
		fishing["st_t"] = 1.2
		fishing["tension"] = 0.28
		fishing["dist"] = 0.82
		fishing["leap"] = 1.0
		_emit_burst(fishing["bob_iso"], 14, Color("ffffff"), 110.0, 0.5, 3.5)
		_vibe(40)
	elif ph == "wait" and float(fishing["dip"]) > 0.0:
		fishing["dip"] = 0.0
		fishing["timer"] = float(fishing["timer"]) + 1.5
		_add_popup(fishing["bob_iso"] + Vector2(0, -18), "Only a nibble!", Color("ffd166"))
	elif ph == "done":
		_start_fishing(fishing["wdir"])

func _update_fishing(delta: float) -> void:
	var ph: String = fishing["phase"]
	if float(fishing["dip"]) > 0.0:
		fishing["dip"] = max(0.0, float(fishing["dip"]) - delta)
	if float(fishing["leap"]) > 0.0:
		fishing["leap"] = max(0.0, float(fishing["leap"]) - delta * 2.2)

	if ph == "wait":
		fishing["timer"] = float(fishing["timer"]) - delta
		fishing["nibble_t"] = float(fishing["nibble_t"]) - delta
		if float(fishing["nibble_t"]) <= 0.0 and float(fishing["timer"]) > 0.9:
			fishing["nibble_t"] = 99.0
			fishing["dip"] = 0.55
			_emit_burst(fishing["bob_iso"], 5, Color("bfe9ff"), 45.0, 0.35, 2.2)
			_vibe(25)
		if float(fishing["timer"]) <= 0.0:
			fishing["phase"] = "bite"
			fishing["timer"] = 1.75
			fishing["bite_vibe_t"] = 0.55
			_emit_burst(fishing["bob_iso"], 14, Color("ffffff"), 100.0, 0.45, 3.2)
			_vibe(95)
	elif ph == "bite":
		fishing["timer"] = float(fishing["timer"]) - delta
		fishing["bite_vibe_t"] = float(fishing["bite_vibe_t"]) - delta
		if float(fishing["bite_vibe_t"]) <= 0.0:
			fishing["bite_vibe_t"] = 99.0
			_vibe(65)
		if float(fishing["timer"]) <= 0.0:
			fishing["phase"] = "done"
			fishing["result"] = "Too late! It slipped off."
			_vibe(120)
	elif ph == "reel":
		var f_info: Dictionary = WorldData.FISH_DB[fishing["fish_id"]]
		var diff := float(f_info["diff"])
		var rod_bonus := 1.25 if int(wd.save["rod"]) >= 2 else 1.0
		var hold := bool(fishing["hold"])

		# Fish state machine (rest -> warn -> pull!)
		fishing["st_t"] = float(fishing["st_t"]) - delta
		if float(fishing["st_t"]) <= 0.0:
			if fishing["st"] == "rest":
				fishing["st"] = "warn"
				fishing["st_t"] = 0.42
				_vibe(35)
			elif fishing["st"] == "warn":
				fishing["st"] = "pull"
				fishing["st_t"] = randf_range(0.75, 1.35)
				fishing["leap"] = 1.0
				_emit_burst(fishing["bob_iso"], 12, Color("ffffff"), 120.0, 0.45, 3.2)
				_vibe(105)
				shake = 4.0
			else:
				fishing["st"] = "rest"
				fishing["st_t"] = randf_range(1.2, 2.0)

		var pulling := fishing["st"] == "pull"
		if hold:
			if pulling:
				fishing["tension"] = float(fishing["tension"]) + (1.15 + diff * 0.85) / rod_bonus * delta
				fishing["dist"] = float(fishing["dist"]) - 0.02 * delta
			else:
				fishing["tension"] = lerp(float(fishing["tension"]), 0.42, delta * 3.0)
				fishing["dist"] = float(fishing["dist"]) - (0.24 * rod_bonus * (1.15 - diff * 0.3)) * delta
		else:
			fishing["tension"] = max(0.05, float(fishing["tension"]) - (0.55 if pulling else 0.9) * delta)
			if pulling:
				fishing["dist"] = min(1.0, float(fishing["dist"]) + (0.09 + diff * 0.06) * delta)

		# Tug-of-war visuals: thrashing fish, splashing spray, rhythmic phone tugs!
		fishing["thrash"] = float(fishing["thrash"]) + delta * (18.0 if pulling else 7.0)
		var p_iso := WorldData.grid_to_iso(p_grid.x, p_grid.y)
		var target_iso := WorldData.grid_to_iso(fishing["cast_g"].x, fishing["cast_g"].y)
		var sway_amp := 16.0 if pulling else 6.0
		var sway := Vector2(sin(float(fishing["thrash"])) * sway_amp, cos(float(fishing["thrash"]) * 0.7) * sway_amp * 0.4)
		fishing["bob_iso"] = p_iso.lerp(target_iso, clamp(float(fishing["dist"]), 0.18, 1.0)) + sway

		if pulling or (hold and float(fishing["tension"]) > 0.78):
			fishing["pull_vibe_t"] = float(fishing["pull_vibe_t"]) - delta
			if float(fishing["pull_vibe_t"]) <= 0.0:
				fishing["pull_vibe_t"] = 0.32 if pulling else 0.24
				_vibe(45 if hold else 24)
			fishing["splash_t"] = float(fishing["splash_t"]) - delta
			if float(fishing["splash_t"]) <= 0.0:
				fishing["splash_t"] = 0.12
				_emit_burst(fishing["bob_iso"], 4, Color("e0f7ff"), 80.0, 0.32, 2.4)

		if float(fishing["tension"]) >= 1.0:
			fishing["phase"] = "done"
			fishing["result"] = "Line snapped! Let go when it pulls!"
			_vibe(140)
			shake = 6.0
		elif float(fishing["dist"]) <= 0.18:
			_on_fish_caught()

func _on_fish_caught() -> void:
	var fid: String = fishing["fish_id"]
	var f_info: Dictionary = WorldData.FISH_DB[fid]
	var cm := int(randf_range(float(f_info["cm"][0]), float(f_info["cm"][1])))
	wd.add_bag(fid, 1)
	var rec: Dictionary = wd.save["fish_log"].get(fid, {"count": 0, "best_cm": 0})
	rec["count"] = int(rec["count"]) + 1
	rec["best_cm"] = max(int(rec["best_cm"]), cm)
	wd.save["fish_log"][fid] = rec

	# Discover hidden hotspot!
	var spot: Dictionary = fishing["spot"]
	var spot_msg := ""
	if spot.has("id") and not wd.save["spots_found"].has(spot["id"]):
		wd.save["spots_found"][spot["id"]] = true
		spot_msg = "  [Hotspot Discovered: %s!]" % spot["name"]
		_toast("Hotspot Discovered: %s — %s" % [spot["name"], spot["hint"]], 5.0)
	wd.save_game()

	fishing["phase"] = "done"
	fishing["caught_cm"] = cm
	fishing["result"] = "Caught %s (%d cm, sells %dg)!%s" % [f_info["name"], cm, int(f_info["sell"]), spot_msg]
	var p_iso := WorldData.grid_to_iso(p_grid.x, p_grid.y)
	_emit_burst(p_iso + Vector2(0, -30), 20, Color("ffd166"), 130.0, 0.7, 3.8)
	_vibe(85)

func _update_particles(delta: float) -> void:
	for i in range(particles.size() - 1, -1, -1):
		var pt: Dictionary = particles[i]
		pt["life"] = float(pt["life"]) - delta
		if float(pt["life"]) <= 0.0:
			particles.remove_at(i)
		else:
			pt["pos"] = pt["pos"] + pt["vel"] * delta
			pt["vel"] = pt["vel"] + Vector2(0, 140.0 * delta)
	for i in range(popups.size() - 1, -1, -1):
		var pp: Dictionary = popups[i]
		pp["life"] = float(pp["life"]) - delta
		pp["pos"] = pp["pos"] + Vector2(0, -26.0 * delta)
		if float(pp["life"]) <= 0.0:
			popups.remove_at(i)
	for p in petals:
		p["pos"].x += float(p["sp"]) * delta
		p["pos"].y += float(p["sp"]) * 0.55 * delta
		if p["pos"].x > 560.0: p["pos"].x = -560.0
		if p["pos"].y > 640.0: p["pos"].y = -40.0

func _update_camera(delta: float) -> void:
	var p_iso := WorldData.grid_to_iso(p_grid.x, p_grid.y)
	var target_pos := p_iso
	var target_zoom := 1.48
	if fish_active:
		target_pos = p_iso.lerp(fishing["bob_iso"], 0.45)
		target_zoom = 1.98
	elif current_area == "dungeon":
		target_zoom = 1.38
	cam_zoom_cur = lerp(cam_zoom_cur, target_zoom, delta * 5.0)
	cam.zoom = Vector2(cam_zoom_cur, cam_zoom_cur)
	var sh := Vector2(randf_range(-shake, shake), randf_range(-shake, shake)) if shake > 0.1 else Vector2.ZERO
	cam.position = cam.position.lerp(target_pos, delta * 7.5) + sh

# ================= WORLD RENDERING (WITCHBROOK ISOMETRIC) =================
func _draw_world() -> void:
	var tod := float(wd.save["time_of_day"])
	var dusk := clamp(1.0 - abs(tod - 18.0) / 2.2, 0.0, 1.0)
	var night := clamp((tod - 19.3) / 1.5, 0.0, 1.0) + clamp((5.4 - tod) / 1.2, 0.0, 1.0)
	night = clamp(night, 0.0, 1.0)
	var warm_glow := max(night, dusk * 0.85)
	var sun_dx := clamp((tod - 12.0) * 3.2, -26.0, 26.0)

	if current_area == "dungeon":
		world_canvas.draw_rect(Rect2(Vector2(-1200, -600), Vector2(2400, 1800)), Color("0b0718"))

	# 1. Isometric tilemap (back-to-front painter's order)
	var w := int(map_data["w"])
	var h := int(map_data["h"])
	for y in range(h):
		for x in range(w):
			var t := int(map_data["grid"][y][x])
			if t == WorldData.Tile.WATER:
				continue
			var pos := WorldData.grid_to_iso(x + 0.5, y + 0.5)
			match t:
				WorldData.Tile.SHALLOW:
					var foam := 0.25 + sin(elapsed * 2.5 + x * 0.8 + y * 0.6) * 0.15
					world_canvas.draw_colored_polygon(IsoArt.iso_diamond(pos, 31.0, 15.5), Color(0.28, 0.78, 0.82, 0.55 + foam * 0.3))
				WorldData.Tile.SAND:
					var alt := ((x * 7 + y * 13) % 3) * 0.025
					IsoArt.draw_iso_tile(world_canvas, pos, Color(0.93 - alt, 0.82 - alt, 0.58), Color("c4a46b"), Color("a88952"), 10.0)
				WorldData.Tile.GRASS:
					var alt := ((x * 11 + y * 5) % 4) * 0.022
					var gc := Color(0.34 + alt, 0.67 + alt * 0.5, 0.35)
					IsoArt.draw_iso_tile(world_canvas, pos, gc, Color("6e5234"), Color("543d25"), 12.0)
					if (x * 17 + y * 29) % 7 == 0:
						world_canvas.draw_circle(pos + Vector2(-6, -2), 2.2, Color("ffe066") if (x + y) % 2 == 0 else Color("ff8fab"))
				WorldData.Tile.PATH:
					IsoArt.draw_iso_tile(world_canvas, pos, Color("b9afa0"), Color("8f8476"), Color("786e62"), 12.0, true)
				WorldData.Tile.SOIL:
					IsoArt.draw_iso_tile(world_canvas, pos, Color("6f4628"), Color("52321b"), Color("3e2412"), 12.0, true)
					var key := "%d,%d" % [x, y]
					if wd.save["plots"].has(key):
						var pl: Dictionary = wd.save["plots"][key]
						if pl.get("watered", false):
							world_canvas.draw_colored_polygon(IsoArt.iso_diamond(pos, 26.0, 13.0), Color("4a2c18"))
						var c_info: Dictionary = WorldData.CROPS[pl["crop"]]
						var pct := clamp(float(pl["t"]) / float(c_info["grow"]), 0.0, 1.0)
						var h_crop := 4.0 + pct * 14.0
						world_canvas.draw_line(pos, pos + Vector2(0, -h_crop), Color("52b788"), 3.0)
						if pct >= 1.0:
							world_canvas.draw_circle(pos + Vector2(0, -h_crop - 3), 6.5, c_info["col"])
							world_canvas.draw_circle(pos + Vector2(-2, -h_crop - 5), 2.2, Color("fff3d6"))
						else:
							world_canvas.draw_circle(pos + Vector2(-4, -h_crop), 3.0, Color("74c69d"))
							world_canvas.draw_circle(pos + Vector2(4, -h_crop + 1), 3.0, Color("52b788"))
				WorldData.Tile.PIER:
					IsoArt.draw_iso_tile(world_canvas, pos, Color("b07a45"), Color("6b4423"), Color("523218"), 14.0, true)
				WorldData.Tile.CLIFF:
					IsoArt.draw_iso_tile(world_canvas, pos + Vector2(0, -14), Color("6c757d"), Color("495057"), Color("343a40"), 26.0)
				WorldData.Tile.DUNGEON_FLOOR:
					var alt := ((x + y) % 2) * 0.03
					IsoArt.draw_iso_tile(world_canvas, pos, Color(0.16 + alt, 0.14 + alt, 0.28 + alt), Color("120e21"), Color("0c0918"), 8.0, true)
				WorldData.Tile.DUNGEON_WALL:
					IsoArt.draw_iso_tile(world_canvas, pos + Vector2(0, -18), Color("2b2348"), Color("1d1633"), Color("150f26"), 28.0)

	# Subtle shimmering ripples over hidden fishing hotspots (clues for players to discover!)
	if current_area != "dungeon":
		for hspot in WorldData.HOTSPOTS.get(current_area, []):
			var hp := WorldData.grid_to_iso(float(hspot["gx"]), float(hspot["gy"]))
			var found := bool(wd.save["spots_found"].has(hspot["id"]))
			var u := fmod(elapsed * 0.65 + float(hspot["gx"]), 1.0)
			var col := Color(0.95, 0.85, 1.0, (1.0 - u) * (0.65 if found else 0.35))
			world_canvas.draw_arc(hp, 8.0 + u * 24.0, 0.0, TAU, 20, col, 2.0 if found else 1.4)

	# Dungeon exit portal ring
	if current_area == "dungeon":
		var ep := WorldData.grid_to_iso(map_data["exit"].x, map_data["exit"].y)
		world_canvas.draw_arc(ep, 20.0 + sin(elapsed * 4.0) * 3.0, 0.0, TAU, 24, Color("52b788"), 3.5)

	# 2. Y-sorted entities (props, boat, player, dungeon mobs)
	var ents := []
	for pr in map_data["props"]:
		var pp := WorldData.grid_to_iso(float(pr["gx"]), float(pr["gy"]))
		ents.append({"y": pp.y, "kind": pr["kind"], "pos": pp})
	if map_data.has("boat"):
		var bp := WorldData.grid_to_iso(map_data["boat"].x, map_data["boat"].y)
		ents.append({"y": bp.y, "kind": "boat", "pos": bp})
	var p_iso := WorldData.grid_to_iso(p_grid.x, p_grid.y)
	ents.append({"y": p_iso.y, "kind": "player", "pos": p_iso})
	for m in mobs:
		if int(m["hp"]) > 0:
			var mp := WorldData.grid_to_iso(float(m["gx"]), float(m["gy"]))
			ents.append({"y": mp.y, "kind": "mob", "pos": mp, "mob": m})

	ents.sort_custom(func(a, b): return a["y"] < b["y"])
	for e in ents:
		match e["kind"]:
			"cottage": IsoArt.draw_cottage(world_canvas, e["pos"], sun_dx, warm_glow, elapsed)
			"cave": IsoArt.draw_cave(world_canvas, e["pos"], sun_dx, elapsed)
			"palm", "blossom": IsoArt.draw_tree(world_canvas, e["pos"], e["kind"], sun_dx, elapsed)
			"stall": IsoArt.draw_stall(world_canvas, e["pos"], sun_dx)
			"lantern": IsoArt.draw_lantern_post(world_canvas, e["pos"], warm_glow)
			"campfire": IsoArt.draw_campfire(world_canvas, e["pos"], elapsed)
			"coop": IsoArt.draw_coop(world_canvas, e["pos"], sun_dx)
			"chicken": IsoArt.draw_chicken(world_canvas, e["pos"] + Vector2(sin(elapsed + e["y"]) * 8.0, 0), elapsed)
			"crystal_cluster": IsoArt.draw_crystal_cluster(world_canvas, e["pos"], elapsed)
			"boat": IsoArt.draw_boat(world_canvas, e["pos"], elapsed, bool(wd.save["boat"]))
			"player": IsoArt.draw_player(world_canvas, e["pos"], p_facing, p_moving, p_swing, elapsed, sun_dx)
			"mob": _draw_mob(e["pos"], e["mob"])

	# 3. Fishing tug-of-war visuals (dynamic bending rod + taut line + thrashing fish!)
	if fish_active:
		_draw_fishing_world(p_iso)

	# 4. Warm Witchbrook light pools (lanterns, cottage windows, campfire, crystals, fireflies)
	var gtex := IsoArt.get_glow_texture()
	for L in map_data["lights"]:
		var strength := 1.0 if bool(L["always"]) else warm_glow
		if strength <= 0.05:
			continue
		var lp := WorldData.grid_to_iso(float(L["gx"]), float(L["gy"])) + Vector2(0, -18)
		var rad := float(L["r"]) * (0.95 + sin(elapsed * 3.0 + lp.x) * 0.05)
		var col: Color = L["col"]
		col.a = 0.34 * strength
		world_canvas.draw_texture_rect(gtex, Rect2(lp - Vector2(rad, rad), Vector2(rad * 2.0, rad * 2.0)), false, col)

	# Drifting golden-green fireflies at golden hour / night + cherry petals by day
	if current_area != "dungeon":
		if warm_glow > 0.2:
			for f in fireflies:
				var fp: Vector2 = f["pos"] + Vector2(sin(elapsed * 0.8 + float(f["ph"])) * 18.0, cos(elapsed * 1.1 + float(f["ph"])) * 10.0)
				var tw := 0.5 + 0.5 * sin(elapsed * 3.5 + float(f["ph"]) * 2.0)
				world_canvas.draw_texture_rect(gtex, Rect2(fp - Vector2(14, 14), Vector2(28, 28)), false, Color(0.85, 1.0, 0.55, 0.55 * warm_glow * tw))
				world_canvas.draw_circle(fp, 2.0, Color(1.0, 1.0, 0.8, 0.9 * warm_glow * tw))
		else:
			for pt in petals:
				world_canvas.draw_circle(pt["pos"], 2.2, Color(1.0, 0.78, 0.86, 0.75))

	# 5. Combat/harvest/splash particles & floating popups
	for pt in particles:
		var a := clamp(float(pt["life"]) / float(pt["max"]), 0.0, 1.0)
		var c: Color = pt["col"]
		c.a = a
		world_canvas.draw_circle(pt["pos"], float(pt["r"]) * a, c)
	var font := ThemeDB.fallback_font
	for pp in popups:
		var a := clamp(float(pp["life"]), 0.0, 1.0)
		var c: Color = pp["col"]
		c.a = a
		world_canvas.draw_string(font, pp["pos"], pp["text"], HORIZONTAL_ALIGNMENT_CENTER, -1, 14, c)

func _draw_mob(p: Vector2, m: Dictionary) -> void:
	var hurt := float(m["hurt"]) > 0.0
	var hop := abs(sin(elapsed * 5.0 + float(m["gx"]))) * 4.0
	var is_boss := bool(m["boss"])
	var r := 24.0 if is_boss else 13.0
	var col := Color.WHITE if hurt else (Color("5c6b73") if is_boss else (Color("e76f51") if m["kind"] == "crab" else Color("52b788")))
	world_canvas.draw_circle(p + Vector2(0, 4), r * 0.9, Color(0, 0, 0, 0.3))
	world_canvas.draw_circle(p + Vector2(0, -r * 0.7 - hop), r, col)
	if is_boss:
		# Glowing coral & amethyst runes on Crystal Tide Golem
		world_canvas.draw_circle(p + Vector2(-8, -28 - hop), 4.5, Color("4cc9f0"))
		world_canvas.draw_circle(p + Vector2(8, -28 - hop), 4.5, Color("4cc9f0"))
		world_canvas.draw_colored_polygon(PackedVector2Array([p + Vector2(-12, -36 - hop), p + Vector2(-6, -54 - hop), p + Vector2(0, -36 - hop)]), Color("c77dff"))
		world_canvas.draw_colored_polygon(PackedVector2Array([p + Vector2(4, -36 - hop), p + Vector2(12, -52 - hop), p + Vector2(16, -36 - hop)]), Color("ff758f"))
	else:
		world_canvas.draw_circle(p + Vector2(-4, -12 - hop), 2.5, Color("1d1128"))
		world_canvas.draw_circle(p + Vector2(4, -12 - hop), 2.5, Color("1d1128"))
	# HP bar
	var bw := 48.0 if is_boss else 28.0
	var pct := clamp(float(m["hp"]) / float(m["max"]), 0.0, 1.0)
	var by := p.y - (62.0 if is_boss else 32.0)
	world_canvas.draw_rect(Rect2(p.x - bw * 0.5, by, bw, 5.0), Color(0, 0, 0, 0.65))
	world_canvas.draw_rect(Rect2(p.x - bw * 0.5, by, bw * pct, 5.0), Color("ff5d73") if is_boss else Color("80ed99"))

func _draw_fishing_world(p_iso: Vector2) -> void:
	var ph: String = fishing["phase"]
	var bob: Vector2 = fishing["bob_iso"]
	var tension := float(fishing["tension"]) if ph == "reel" else 0.1
	var pulling := ph == "reel" and fishing["st"] == "pull"

	# Dynamic flexing/bending fishing rod (curves harder toward the fish as tension increases!)
	var hand := p_iso + Vector2(p_facing.x * 8.0, -18.0)
	var dir_to_bob := (bob - hand).normalized()
	var bend := tension * (26.0 if pulling else 14.0) + (sin(elapsed * 42.0) * 3.0 if pulling else 0.0)
	var rod_mid := hand + Vector2(dir_to_bob.x * 16.0, -24.0 + bend * 0.35)
	var rod_tip := hand + Vector2(dir_to_bob.x * 34.0, -32.0 + bend)
	var rod_pts := PackedVector2Array()
	for i in range(9):
		var u := i / 8.0
		var q := (1.0 - u) * (1.0 - u) * hand + 2.0 * (1.0 - u) * u * rod_mid + u * u * rod_tip
		rod_pts.append(q)
	world_canvas.draw_polyline(rod_pts, Color("5e3a22"), 4.2)
	world_canvas.draw_polyline(rod_pts, Color("f0c070"), 2.0)

	if ph == "done":
		return

	# Vibrating taut fishing line (shifts white -> gold -> red with tension)
	var line_col := Color("ff4d5a") if tension > 0.78 else (Color("ffd34d") if tension > 0.52 else Color(0.92, 0.98, 1.0, 0.9))
	var sag := 16.0 if ph != "reel" else max(0.0, (1.0 - tension * 1.9) * 14.0)
	var vib := sin(elapsed * 55.0) * (3.5 if pulling else 1.0) if ph == "reel" else 0.0
	var line_mid := (rod_tip + bob) * 0.5 + Vector2(vib, sag)
	var line_pts := PackedVector2Array()
	for i in range(9):
		var u := i / 8.0
		line_pts.append((1.0 - u) * (1.0 - u) * rod_tip + 2.0 * (1.0 - u) * u * line_mid + u * u * bob)
	world_canvas.draw_polyline(line_pts, line_col, 2.0 if ph == "reel" else 1.5)

	# Water ripples, bobber, and thrashing/leaping fish!
	var ru := fmod(elapsed * (2.6 if pulling or ph == "bite" else 0.8), 1.0)
	world_canvas.draw_arc(bob, 6.0 + ru * (24.0 if pulling else 16.0), 0.0, TAU, 20, Color(0.92, 0.98, 1.0, (1.0 - ru) * 0.85), 2.2)

	if ph == "reel":
		var leap_y := -sin(float(fishing["leap"]) * PI) * 28.0
		var f_col: Color = WorldData.FISH_DB[fishing["fish_id"]]["col"]
		var fp := bob + Vector2(0, leap_y)
		# Thrashing fish body + tail
		var tail_w := sin(float(fishing["thrash"])) * 6.0
		world_canvas.draw_circle(fp, 9.0, f_col if leap_y < -4.0 else Color(0.06, 0.22, 0.36, 0.65))
		world_canvas.draw_colored_polygon(PackedVector2Array([
			fp + Vector2(-7, 0), fp + Vector2(-17, -6 + tail_w), fp + Vector2(-17, 6 + tail_w)
		]), f_col if leap_y < -4.0 else Color(0.06, 0.22, 0.36, 0.65))
	else:
		var dip_y := sin(float(fishing["dip"]) / 0.55 * PI) * 6.0 if float(fishing["dip"]) > 0.0 else (7.0 if ph == "bite" else sin(elapsed * 3.0) * 1.8)
		world_canvas.draw_circle(bob + Vector2(0, dip_y), 5.0, Color("2a1508"))
		world_canvas.draw_circle(bob + Vector2(0, dip_y), 3.8, Color("ff5d73"))
		world_canvas.draw_circle(bob + Vector2(0, dip_y - 2.0), 2.0, Color("fff6e0"))
		if ph == "bite":
			world_canvas.draw_string(ThemeDB.fallback_font, bob + Vector2(-6, -16), "!", HORIZONTAL_ALIGNMENT_CENTER, -1, 22, Color("ffd166"))

# ================= HUD & TOUCH CONTROLS =================
func _draw_hud() -> void:
	var vp := get_viewport_rect().size
	var font := ThemeDB.fallback_font

	# Top-left cozy wooden status bar
	var bar_rect := Rect2(14, 14, 290, 56)
	hud_draw.draw_rect(bar_rect, Color(0.16, 0.09, 0.05, 0.86))
	hud_draw.draw_rect(bar_rect, Color("c98d55"), false, 2.5)
	var tod := float(wd.save["time_of_day"])
	var hr := int(floor(tod)) % 24
	var mn := int(floor(fmod(tod, 1.0) * 60.0))
	var hp_txt := "HP %d/%d" % [int(wd.save["hp"]), int(wd.save["max_hp"])]
	hud_draw.draw_string(font, Vector2(26, 36), "%s   |   %dg   |   %s" % [map_data.get("name", ""), int(wd.save["gold"]), hp_txt], HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color("fff3d6"))
	var rod_lbl := ["No Rod", "Bamboo Rod", "Tidebreaker"][clamp(int(wd.save["rod"]), 0, 2)]
	hud_draw.draw_string(font, Vector2(26, 58), "%02d:%02d   |   %s   |   Bag: %d" % [hr, mn, rod_lbl, _bag_count()], HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color("ffd166"))

	# Top-right quick buttons (Sky Mood toggle, Shop, Fish Log)
	top_btns = [
		{"id": "sky", "rect": Rect2(vp.x - 270, 14, 78, 42), "label": "Sky"},
		{"id": "shop", "rect": Rect2(vp.x - 184, 14, 82, 42), "label": "Shop"},
		{"id": "log", "rect": Rect2(vp.x - 94, 14, 80, 42), "label": "Fish Log"},
	]
	for tb in top_btns:
		hud_draw.draw_rect(tb["rect"], Color(0.22, 0.13, 0.07, 0.88))
		hud_draw.draw_rect(tb["rect"], Color("d49b5a"), false, 2.0)
		hud_draw.draw_string(font, tb["rect"].position + Vector2(tb["rect"].size.x * 0.5 - 24, 27), tb["label"], HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color("fff3d6"))

	# Toast banner
	if toast_timer > 0.0 and toast_text != "":
		var tw := min(vp.x - 40.0, float(toast_text.length()) * 7.8 + 36.0)
		var tr := Rect2((vp.x - tw) * 0.5, 80, tw, 34)
		hud_draw.draw_rect(tr, Color(0.14, 0.08, 0.04, 0.88))
		hud_draw.draw_rect(tr, Color("ffd166"), false, 2.0)
		hud_draw.draw_string(font, tr.position + Vector2(14, 22), toast_text, HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color("fff8e6"))

	if panel_open != "":
		return

	if fish_active:
		_draw_fishing_hud(vp, font)
	else:
		# Virtual thumbstick visual (left side)
		if joy_touch_id != -1:
			hud_draw.draw_circle(joy_origin, 48.0, Color(0.15, 0.09, 0.05, 0.45))
			hud_draw.draw_arc(joy_origin, 48.0, 0.0, TAU, 24, Color("e9c46a"), 2.5)
			hud_draw.draw_circle(joy_origin + joy_vec * 34.0, 22.0, Color("f4d59a"))

		# Tactile bottom-right Act button
		act_btn["pos"] = Vector2(vp.x - 76.0, vp.y - 76.0)
		var act := _get_context_action()
		hud_draw.draw_circle(act_btn["pos"], 53.0, Color("2a1508"))
		hud_draw.draw_circle(act_btn["pos"], 49.0, act["col"])
		hud_draw.draw_circle(act_btn["pos"], 42.0, act["col"].lightened(0.14))
		hud_draw.draw_string(font, act_btn["pos"] + Vector2(-34, 6), act["label"], HORIZONTAL_ALIGNMENT_CENTER, 68, 15, Color("fff8e6"))

		# Dash button (useful in dungeon & exploring)
		dash_btn["pos"] = Vector2(vp.x - 166.0, vp.y - 62.0)
		var d_col := Color("2a9d8f") if p_dash_cd <= 0.0 else Color("5c677d")
		hud_draw.draw_circle(dash_btn["pos"], 36.0, Color("2a1508"))
		hud_draw.draw_circle(dash_btn["pos"], 32.0, d_col)
		hud_draw.draw_string(font, dash_btn["pos"] + Vector2(-22, 5), "Dash", HORIZONTAL_ALIGNMENT_CENTER, 44, 13, Color("fff8e6"))

func _draw_fishing_hud(vp: Vector2, font: Font) -> void:
	var ph: String = fishing["phase"]
	var pulling := ph == "reel" and fishing["st"] == "pull"
	var bite := ph == "bite"
	var held := bool(fishing["hold"])

	# Dedicated bottom-right fishing button (only this button responds to touch!)
	fish_btn["pos"] = Vector2(vp.x - 82.0, vp.y - 82.0)
	var fp: Vector2 = fish_btn["pos"]
	var r := float(fish_btn["r"])
	var col := Color("e76f51") if bite else (Color("d62828") if pulling else (Color("2a9d8f") if ph == "reel" else (Color("7f5539") if ph == "wait" else Color("c98d55"))))
	if bite:
		var pulse := fmod(elapsed * 3.0, 1.0)
		hud_draw.draw_arc(fp, r + 6.0 + pulse * 22.0, 0.0, TAU, 28, Color(1.0, 0.85, 0.35, 1.0 - pulse), 4.0)
	hud_draw.draw_circle(fp, r + 4.0, Color("2a1508"))
	hud_draw.draw_circle(fp, r, Color("ffd166") if bite else col.lightened(0.2))
	hud_draw.draw_circle(fp, r - 6.0, col.lightened(0.12) if held else col)
	var lbl := "HOOK!" if bite else ("LET GO!" if pulling else ("REEL" if ph == "reel" else ("WAIT" if ph == "wait" else "CAST")))
	hud_draw.draw_string(font, fp + Vector2(-38, 7), lbl, HORIZONTAL_ALIGNMENT_CENTER, 76, 18, Color("fff8e6"))

	# Tucked Get Up button above fishing button
	fish_stop_btn["pos"] = Vector2(fp.x + 16.0, fp.y - r - 44.0)
	var sp: Vector2 = fish_stop_btn["pos"]
	hud_draw.draw_circle(sp, 28.0, Color("2a1508"))
	hud_draw.draw_circle(sp, 25.0, Color("a9693a"))
	hud_draw.draw_string(font, sp + Vector2(-18, 5), "X Up", HORIZONTAL_ALIGNMENT_CENTER, 36, 12, Color("fff8e6"))

	# Curved tension & progress bar when reeling
	if ph == "reel":
		var t := float(fishing["tension"])
		var prog := clamp(1.0 - (float(fishing["dist"]) - 0.18) / 0.64, 0.0, 1.0)
		var bar_x := (vp.x - 240.0) * 0.5
		var bar_y := vp.y - 84.0
		hud_draw.draw_rect(Rect2(bar_x - 6, bar_y - 6, 252, 54), Color(0.14, 0.08, 0.04, 0.85))
		# Tension meter
		hud_draw.draw_string(font, Vector2(bar_x, bar_y + 10), "LINE TENSION" + (" — FISH PULLING! LET GO!" if pulling else " — HOLD REEL!"), HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color("ff758f") if pulling else Color("95d5b2"))
		hud_draw.draw_rect(Rect2(bar_x, bar_y + 16, 240, 10), Color(0.2, 0.15, 0.15, 1.0))
		hud_draw.draw_rect(Rect2(bar_x, bar_y + 16, 240 * clamp(t, 0.0, 1.0), 10), Color("ff4d5a") if t > 0.78 else (Color("ffd34d") if t > 0.52 else Color("7ddf64")))
		# Reel-in progress
		hud_draw.draw_rect(Rect2(bar_x, bar_y + 32, 240, 8), Color(0.12, 0.22, 0.30, 1.0))
		hud_draw.draw_rect(Rect2(bar_x, bar_y + 32, 240 * prog, 8), Color("4cc9f0"))
	elif ph == "done":
		var res: String = fishing["result"]
		var rw := min(vp.x - 160.0, float(res.length()) * 7.8 + 36.0)
		var rr := Rect2((vp.x - rw) * 0.5, vp.y - 68.0, rw, 40)
		hud_draw.draw_rect(rr, Color(0.15, 0.09, 0.04, 0.9))
		hud_draw.draw_rect(rr, Color("ffd166"), false, 2.0)
		hud_draw.draw_string(font, rr.position + Vector2(14, 25), res, HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color("ffd166"))

func _bag_count() -> int:
	var n := 0
	for k in wd.save["bag"].keys():
		n += int(wd.save["bag"][k])
	return n

# ================= INPUT HANDLING (TOUCH + MOUSE + KEYBOARD) =================
func _input(event: InputEvent) -> void:
	if panel_open != "":
		if event is InputEventKey and event.pressed and event.keycode == KEY_ESCAPE:
			_close_panel()
		return

	if event is InputEventKey:
		if event.keycode == KEY_SPACE or event.keycode == KEY_E:
			if fish_active:
				if not event.echo:
					_fishing_button_press(event.pressed)
			elif event.pressed and not event.echo:
				_trigger_context_action()
		elif event.keycode == KEY_SHIFT and event.pressed and not event.echo:
			_perform_dash()
		elif event.keycode == KEY_ESCAPE and event.pressed and fish_active:
			_stop_fishing()
		return

	if event is InputEventScreenTouch:
		_handle_pointer(event.index, event.pressed, event.position)
	elif event is InputEventScreenDrag:
		if event.index == joy_touch_id:
			var d := event.position - joy_origin
			joy_vec = d / max(48.0, d.length()) if d.length() > 6.0 else Vector2.ZERO
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		_handle_pointer(99, event.pressed, event.position)
	elif event is InputEventMouseMotion and joy_touch_id == 99:
		var d := event.position - joy_origin
		joy_vec = d / max(48.0, d.length()) if d.length() > 6.0 else Vector2.ZERO

func _handle_pointer(id: int, pressed: bool, pos: Vector2) -> void:
	if pressed:
		# Top quick buttons
		for tb in top_btns:
			if tb["rect"].has_point(pos):
				_on_top_button(tb["id"])
				return

		if fish_active:
			# Dedicated button ONLY: ignore taps outside fish_btn / fish_stop_btn!
			if pos.distance_to(fish_stop_btn["pos"]) <= float(fish_stop_btn["r"]) + 12.0:
				_stop_fishing()
				return
			if pos.distance_to(fish_btn["pos"]) <= float(fish_btn["r"]) + 18.0:
				fish_touch_id = id
				_fishing_button_press(true)
			return

		if pos.distance_to(act_btn["pos"]) <= float(act_btn["r"]) + 14.0:
			act_touch_id = id
			_trigger_context_action()
			return
		if pos.distance_to(dash_btn["pos"]) <= float(dash_btn["r"]) + 12.0:
			dash_touch_id = id
			_perform_dash()
			return
		if pos.x < get_viewport_rect().size.x * 0.58 and joy_touch_id == -1:
			joy_touch_id = id
			joy_origin = pos
			joy_vec = Vector2.ZERO
	else:
		if id == fish_touch_id:
			fish_touch_id = -1
			_fishing_button_press(false)
		if id == joy_touch_id:
			joy_touch_id = -1
			joy_vec = Vector2.ZERO
		if id == act_touch_id:
			act_touch_id = -1
		if id == dash_touch_id:
			dash_touch_id = -1

func _on_top_button(id: String) -> void:
	match id:
		"sky":
			# Cycle Dawn -> Day -> Golden Hour -> Night so player can admire Witchbrook lighting!
			var tod := float(wd.save["time_of_day"])
			if tod < 9.0:
				wd.save["time_of_day"] = 13.0
				_toast("Time: Bright Midday")
			elif tod < 15.5:
				wd.save["time_of_day"] = 17.6
				_toast("Time: Golden Hour Sunset")
			elif tod < 19.5:
				wd.save["time_of_day"] = 21.2
				_toast("Time: Lantern-Lit Night")
			else:
				wd.save["time_of_day"] = 6.7
				_toast("Time: Coastal Sunrise")
		"shop":
			_open_shop_panel()
		"log":
			_open_fish_log_panel()

# ================= SHOP & FISH DISCOVERY LOG PANELS =================
func _close_panel() -> void:
	if panel_root != null:
		panel_root.queue_free()
		panel_root = null
	panel_open = ""

func _make_modal(title: String) -> VBoxContainer:
	_close_panel()
	panel_root = ColorRect.new()
	panel_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	panel_root.color = Color(0.05, 0.04, 0.09, 0.72)
	ui_layer.add_child(panel_root)

	var card := PanelContainer.new()
	card.set_anchors_preset(Control.PRESET_CENTER)
	card.custom_minimum_size = Vector2(560, 420)
	card.offset_left = -280
	card.offset_top = -210
	card.offset_right = 280
	card.offset_bottom = 210
	panel_root.add_child(card)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 16)
	margin.add_theme_constant_override("margin_right", 16)
	margin.add_theme_constant_override("margin_top", 12)
	margin.add_theme_constant_override("margin_bottom", 12)
	card.add_child(margin)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 8)
	margin.add_child(vbox)

	var header := HBoxContainer.new()
	vbox.add_child(header)
	var lbl := Label.new()
	lbl.text = "%s   (Gold: %dg)" % [title, int(wd.save["gold"])]
	lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header.add_child(lbl)
	var close_btn := Button.new()
	close_btn.text = "Close (X)"
	close_btn.pressed.connect(_close_panel)
	header.add_child(close_btn)

	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	vbox.add_child(scroll)

	var body := VBoxContainer.new()
	body.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_theme_constant_override("separation", 8)
	scroll.add_child(body)
	return body

func _open_shop_panel() -> void:
	panel_open = "shop"
	var body := _make_modal("Mira & Teo's Harbor Shop")

	# Sell all harvested crops & caught fish
	var bag_n := _bag_count()
	var sell_btn := Button.new()
	sell_btn.text = "Sell All Crops & Fish in Bag (%d items)" % bag_n
	sell_btn.disabled = bag_n == 0
	sell_btn.pressed.connect(func():
		var g := wd.sell_all_bag()
		_toast("Sold everything for +%dg!" % g)
		_vibe(30)
		_open_shop_panel()
	)
	body.add_child(sell_btn)

	for it in WorldData.SHOP_ITEMS:
		var row := HBoxContainer.new()
		body.add_child(row)
		var info := Label.new()
		info.text = "%s (%dg)\n%s" % [it["name"], int(it["price"]), it["desc"]]
		info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(info)

		var owned := false
		if it["kind"] == "rod" and int(wd.save["rod"]) >= int(it["power"]): owned = true
		elif it["kind"] == "boat" and bool(wd.save["boat"]): owned = true
		elif it["kind"] == "weapon" and int(wd.save["weapon_dmg"]) >= int(it["dmg"]): owned = true

		var btn := Button.new()
		btn.text = "Owned" if owned else "Buy %dg" % int(it["price"])
		btn.disabled = owned or int(wd.save["gold"]) < int(it["price"])
		btn.pressed.connect(func(): _buy_item(it))
		row.add_child(btn)

func _buy_item(it: Dictionary) -> void:
	var price := int(it["price"])
	if int(wd.save["gold"]) < price:
		return
	wd.save["gold"] = int(wd.save["gold"]) - price
	match it["kind"]:
		"rod":
			wd.save["rod"] = max(int(wd.save["rod"]), int(it["power"]))
			_toast("Bought %s! Walk to any shoreline or pier to Fish!" % it["name"], 4.5)
		"boat":
			wd.save["boat"] = true
			_toast("Sailboat rigged! Walk to the pier boat to sail to Coral Reef Atoll!", 4.5)
		"weapon":
			wd.save["weapon_dmg"] = int(it["dmg"])
			_toast("Equipped %s! Ready for deeper Crystal Cave runs!" % it["name"], 4.0)
		"seed":
			var c: String = it["crop"]
			wd.save["seeds"][c] = int(wd.save["seeds"].get(c, 0)) + int(it["qty"])
			_toast("Bought %s!" % it["name"])
	wd.save_game()
	_vibe(35)
	_open_shop_panel()

func _open_fish_log_panel() -> void:
	panel_open = "log"
	var body := _make_modal("Fish & Hidden Hotspots Log")

	var h_title := Label.new()
	h_title.text = "--- Discovered Fishing Hotspots ---"
	body.add_child(h_title)
	for isle in ["home", "atoll"]:
		for hs in WorldData.HOTSPOTS[isle]:
			var found := bool(wd.save["spots_found"].has(hs["id"]))
			var l := Label.new()
			if found:
				l.text = "[%s] %s — %s" % ["Saltwater Isle" if isle == "home" else "Coral Atoll", hs["name"], hs["hint"]]
			else:
				l.text = "[%s] ??? (Fish different waters to discover!)" % ("Saltwater Isle" if isle == "home" else "Coral Atoll")
			body.add_child(l)

	var f_title := Label.new()
	f_title.text = "\n--- Fish Caught ---"
	body.add_child(f_title)
	for fid in WorldData.FISH_DB.keys():
		var f: Dictionary = WorldData.FISH_DB[fid]
		var rec: Dictionary = wd.save["fish_log"].get(fid, {})
		var l := Label.new()
		if rec.has("count"):
			l.text = "%s — Caught %d, Best %d cm (sells %dg)" % [f["name"], int(rec["count"]), int(rec["best_cm"]), int(f["sell"])]
		else:
			l.text = "??? — Not caught yet"
		body.add_child(l)
