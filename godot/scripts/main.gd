extends Node2D

## Tidebound 2D — Top-Down Pixel-Art Visual Checkpoint
## Native Godot 4 TileMapLayer world + pixel-art sprites + wooden RPG UI (no procedural _draw world, no shaders, no Supabase).

const UI_PANEL_BROWN: String = "res://assets/packs/ui/rpg-expansion/PNG/panel_brown.png"
const UI_INSET_BEIGE: String = "res://assets/packs/ui/rpg-expansion/PNG/panelInset_beige.png"
const UI_BTN_LONG_BROWN: String = "res://assets/packs/ui/rpg-expansion/PNG/buttonLong_brown.png"
const UI_BTN_LONG_PRESSED: String = "res://assets/packs/ui/rpg-expansion/PNG/buttonLong_brown_pressed.png"
const UI_BTN_SQ_BROWN: String = "res://assets/packs/ui/rpg-expansion/PNG/buttonSquare_brown.png"
const UI_BTN_SQ_BEIGE: String = "res://assets/packs/ui/rpg-expansion/PNG/buttonSquare_beige.png"
const UI_BAR_BACK: String = "res://assets/packs/ui/rpg-expansion/PNG/barBack_horizontalMid.png"
const UI_BAR_RED: String = "res://assets/packs/ui/rpg-expansion/PNG/barRed_horizontalMid.png"
const UI_BAR_BLUE: String = "res://assets/packs/ui/rpg-expansion/PNG/barBlue_horizontalBlue.png"

const SHEET_TOWN: String = "res://assets/packs/tiny-town/Tilemap/tilemap_packed.png"
const SHEET_FARM: String = "res://assets/packs/tiny-farm/Tilemap/tilemap_packed.png"
const SHEET_DUNGEON: String = "res://assets/packs/tiny-dungeon/Tilemap/tilemap_packed.png"

const HOTBAR_ITEMS: Array = [
	{"name": "Hoe", "sheet": SHEET_FARM, "coord": Vector2i(2, 7)},
	{"name": "Water", "sheet": SHEET_FARM, "coord": Vector2i(0, 7)},
	{"name": "Seeds", "sheet": SHEET_FARM, "coord": Vector2i(9, 0)},
	{"name": "Axe", "sheet": SHEET_FARM, "coord": Vector2i(3, 7)},
	{"name": "Blade", "sheet": SHEET_DUNGEON, "coord": Vector2i(10, 8)},
]

var world: Node2D = null
var player: PlayerController = null
var camera: Camera2D = null
var touch_controls: TouchControls = null

var ui_layer: CanvasLayer = null
var hud_root: Control = null
var status_lbl: Label = null
var toast_lbl: Label = null
var toast_timer: float = 0.0
var btn_act: Button = null
var btn_mute: Button = null
var hotbar_btns: Array = []
var selected_slot: int = 0

var bgm_player: AudioStreamPlayer = null
var sfx_player: AudioStreamPlayer = null
var audio_muted: bool = false

var style_btn_sq_normal: StyleBoxTexture = null
var style_btn_sq_active: StyleBoxTexture = null

var crops: Array[CropData] = []

func _ready() -> void:
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_load_crop_resources()
	_setup_audio()
	_mount_test_world()
	_build_wooden_hud()
	_show_toast("Welcome to Tidebound 2D — Use thumbstick, tap-to-move, or WASD!")

func _load_crop_resources() -> void:
	for path in ["res://data/crops/turnip.tres", "res://data/crops/carrot.tres", "res://data/crops/pumpkin.tres"]:
		if ResourceLoader.exists(path):
			var c: CropData = load(path) as CropData
			if c != null:
				crops.append(c)

func _setup_audio() -> void:
	bgm_player = AudioStreamPlayer.new()
	bgm_player.volume_db = -14.0
	add_child(bgm_player)
	if ResourceLoader.exists("res://assets/sfx/island_bgm.wav"):
		var s: AudioStream = load("res://assets/sfx/island_bgm.wav") as AudioStream
		if s is AudioStreamWAV:
			(s as AudioStreamWAV).loop_mode = AudioStreamWAV.LOOP_FORWARD
		bgm_player.stream = s
		bgm_player.play()
	sfx_player = AudioStreamPlayer.new()
	sfx_player.volume_db = -8.0
	add_child(sfx_player)

func _mount_test_world() -> void:
	var packed: PackedScene = load("res://scenes/TestWorld.tscn") as PackedScene
	if packed == null:
		push_error("Could not load res://scenes/TestWorld.tscn")
		return
	world = packed.instantiate() as Node2D
	world.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	add_child(world)
	player = world.get_node_or_null("YEntities/Player") as PlayerController
	if player != null:
		camera = player.get_node_or_null("Camera2D") as Camera2D
		if camera != null:
			camera.make_current()

func _make_9slice(path: String, margin: float = 12.0, content_h: float = 10.0, content_v: float = 8.0) -> StyleBoxTexture:
	var sb: StyleBoxTexture = StyleBoxTexture.new()
	sb.texture = load(path) as Texture2D
	sb.texture_margin_left = margin
	sb.texture_margin_top = margin
	sb.texture_margin_right = margin
	sb.texture_margin_bottom = margin
	sb.content_margin_left = content_h
	sb.content_margin_right = content_h
	sb.content_margin_top = content_v
	sb.content_margin_bottom = content_v
	return sb

func _make_atlas_icon(sheet_path: String, coord: Vector2i) -> AtlasTexture:
	var at: AtlasTexture = AtlasTexture.new()
	at.atlas = load(sheet_path) as Texture2D
	at.region = Rect2(coord.x * 16, coord.y * 16, 16, 16)
	return at

func _style_wood_button(btn: Button, font_col: Color = Color(0.98, 0.94, 0.84)) -> void:
	btn.add_theme_stylebox_override("normal", _make_9slice(UI_BTN_LONG_BROWN, 10.0, 14.0, 8.0))
	btn.add_theme_stylebox_override("hover", _make_9slice(UI_BTN_LONG_BROWN, 10.0, 14.0, 8.0))
	btn.add_theme_stylebox_override("pressed", _make_9slice(UI_BTN_LONG_PRESSED, 10.0, 14.0, 10.0))
	btn.add_theme_stylebox_override("focus", _make_9slice(UI_BTN_LONG_BROWN, 10.0, 14.0, 8.0))
	btn.add_theme_color_override("font_color", font_col)
	btn.add_theme_color_override("font_hover_color", Color.WHITE)
	btn.add_theme_color_override("font_pressed_color", Color(1.0, 0.90, 0.62))
	btn.add_theme_color_override("font_outline_color", Color(0.18, 0.10, 0.05, 0.95))
	btn.add_theme_constant_override("outline_size", 3)

func _build_wooden_hud() -> void:
	ui_layer = CanvasLayer.new()
	ui_layer.layer = 10
	add_child(ui_layer)

	hud_root = Control.new()
	hud_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui_layer.add_child(hud_root)

	# Top-Left Wooden Status Plaque (Title + HP/MP Pixel Bars)
	var status_panel: PanelContainer = PanelContainer.new()
	status_panel.position = Vector2(14.0, 12.0)
	status_panel.custom_minimum_size = Vector2(290.0, 74.0)
	status_panel.add_theme_stylebox_override("panel", _make_9slice(UI_PANEL_BROWN, 14.0, 14.0, 10.0))
	hud_root.add_child(status_panel)

	var svb: VBoxContainer = VBoxContainer.new()
	svb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	svb.add_theme_constant_override("separation", 5)
	status_panel.add_child(svb)

	var title_inset: PanelContainer = PanelContainer.new()
	title_inset.mouse_filter = Control.MOUSE_FILTER_IGNORE
	title_inset.add_theme_stylebox_override("panel", _make_9slice(UI_INSET_BEIGE, 10.0, 10.0, 4.0))
	svb.add_child(title_inset)

	status_lbl = Label.new()
	status_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	status_lbl.text = "Tidebound 2D  •  Day 1  •  120g"
	status_lbl.add_theme_font_size_override("font_size", 14)
	status_lbl.add_theme_color_override("font_color", Color(0.28, 0.17, 0.08))
	title_inset.add_child(status_lbl)

	var bars_row: HBoxContainer = HBoxContainer.new()
	bars_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bars_row.add_theme_constant_override("separation", 8)
	svb.add_child(bars_row)

	bars_row.add_child(_make_bar(UI_BAR_RED, 1.0, 122.0))
	bars_row.add_child(_make_bar(UI_BAR_BLUE, 0.85, 122.0))

	# Top-Right Wooden Controls (Map Badge + Audio Toggle)
	var right_row: HBoxContainer = HBoxContainer.new()
	right_row.anchor_left = 1.0
	right_row.anchor_right = 1.0
	right_row.offset_left = -290.0
	right_row.offset_right = -14.0
	right_row.offset_top = 12.0
	right_row.offset_bottom = 58.0
	right_row.alignment = BoxContainer.ALIGNMENT_END
	right_row.add_theme_constant_override("separation", 8)
	hud_root.add_child(right_row)

	var zone_panel: PanelContainer = PanelContainer.new()
	zone_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	zone_panel.add_theme_stylebox_override("panel", _make_9slice(UI_PANEL_BROWN, 12.0, 12.0, 8.0))
	right_row.add_child(zone_panel)

	var zone_lbl: Label = Label.new()
	zone_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	zone_lbl.text = "Tidebound Isle"
	zone_lbl.add_theme_font_size_override("font_size", 14)
	zone_lbl.add_theme_color_override("font_color", Color(0.99, 0.94, 0.80))
	zone_lbl.add_theme_color_override("font_outline_color", Color(0.18, 0.10, 0.05, 0.95))
	zone_lbl.add_theme_constant_override("outline_size", 3)
	zone_panel.add_child(zone_lbl)

	btn_mute = Button.new()
	btn_mute.text = "SFX On"
	btn_mute.custom_minimum_size = Vector2(92.0, 44.0)
	_style_wood_button(btn_mute)
	btn_mute.pressed.connect(_on_toggle_mute)
	right_row.add_child(btn_mute)

	# Toast Banner (top-center wooden pill)
	var toast_panel: PanelContainer = PanelContainer.new()
	toast_panel.name = "ToastPanel"
	toast_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	toast_panel.anchor_left = 0.25
	toast_panel.anchor_right = 0.75
	toast_panel.anchor_top = 0.0
	toast_panel.offset_top = 92.0
	toast_panel.offset_bottom = 132.0
	toast_panel.add_theme_stylebox_override("panel", _make_9slice(UI_PANEL_BROWN, 10.0, 14.0, 6.0))
	hud_root.add_child(toast_panel)

	toast_lbl = Label.new()
	toast_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	toast_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	toast_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	toast_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	toast_lbl.add_theme_font_size_override("font_size", 14)
	toast_lbl.add_theme_color_override("font_color", Color(1.0, 0.95, 0.78))
	toast_lbl.add_theme_color_override("font_outline_color", Color(0.18, 0.10, 0.05, 0.95))
	toast_lbl.add_theme_constant_override("outline_size", 3)
	toast_panel.add_child(toast_lbl)

	# Bottom-Center Wooden Pixel-Art Hotbar
	style_btn_sq_normal = _make_9slice(UI_BTN_SQ_BROWN, 8.0, 6.0, 6.0)
	style_btn_sq_active = _make_9slice(UI_BTN_SQ_BEIGE, 8.0, 6.0, 6.0)

	var hb_panel: PanelContainer = PanelContainer.new()
	hb_panel.anchor_left = 0.5
	hb_panel.anchor_right = 0.5
	hb_panel.anchor_top = 1.0
	hb_panel.anchor_bottom = 1.0
	hb_panel.offset_left = -182.0
	hb_panel.offset_right = 182.0
	hb_panel.offset_top = -84.0
	hb_panel.offset_bottom = -12.0
	hb_panel.add_theme_stylebox_override("panel", _make_9slice(UI_PANEL_BROWN, 12.0, 12.0, 8.0))
	hud_root.add_child(hb_panel)

	var hb_row: HBoxContainer = HBoxContainer.new()
	hb_row.alignment = BoxContainer.ALIGNMENT_CENTER
	hb_row.add_theme_constant_override("separation", 8)
	hb_panel.add_child(hb_row)

	hotbar_btns.clear()
	for i in range(HOTBAR_ITEMS.size()):
		var item: Dictionary = HOTBAR_ITEMS[i] as Dictionary
		var sb: Button = Button.new()
		sb.custom_minimum_size = Vector2(58.0, 56.0)
		sb.tooltip_text = str(item["name"])
		sb.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		sb.pressed.connect(_on_hotbar_pressed.bind(i))

		var icon_rect: TextureRect = TextureRect.new()
		icon_rect.texture = _make_atlas_icon(str(item["sheet"]), item["coord"] as Vector2i)
		icon_rect.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		icon_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		icon_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		icon_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
		icon_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
		icon_rect.offset_left = 9.0
		icon_rect.offset_top = 8.0
		icon_rect.offset_right = -9.0
		icon_rect.offset_bottom = -12.0
		sb.add_child(icon_rect)

		hb_row.add_child(sb)
		hotbar_btns.append(sb)
	_refresh_hotbar()

	# Bottom-Right Wooden ACT Button
	btn_act = Button.new()
	btn_act.text = "ACT"
	btn_act.anchor_left = 1.0
	btn_act.anchor_right = 1.0
	btn_act.anchor_top = 1.0
	btn_act.anchor_bottom = 1.0
	btn_act.offset_left = -152.0
	btn_act.offset_right = -20.0
	btn_act.offset_top = -84.0
	btn_act.offset_bottom = -18.0
	btn_act.add_theme_font_size_override("font_size", 18)
	_style_wood_button(btn_act, Color(1.0, 0.94, 0.72))
	btn_act.pressed.connect(_on_act_pressed)
	hud_root.add_child(btn_act)

	# Touch Controls (Virtual Thumbstick + Tap-to-Move + Keyboard/Gamepad)
	touch_controls = TouchControls.new()
	touch_controls.enabled = true
	touch_controls.blocked_controls = [status_panel, right_row, hb_panel, btn_act]
	touch_controls.world_tapped.connect(_on_world_tapped)
	touch_controls.act_pressed.connect(_on_act_pressed)
	hud_root.add_child(touch_controls)

func _make_bar(fill_path: String, ratio: float, width: float) -> Control:
	var holder: Control = Control.new()
	holder.custom_minimum_size = Vector2(width, 16.0)
	holder.mouse_filter = Control.MOUSE_FILTER_IGNORE

	var bg: NinePatchRect = NinePatchRect.new()
	bg.texture = load(UI_BAR_BACK) as Texture2D
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	holder.add_child(bg)

	var fill: NinePatchRect = NinePatchRect.new()
	fill.texture = load(fill_path) as Texture2D
	fill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	fill.anchor_left = 0.0
	fill.anchor_top = 0.0
	fill.anchor_bottom = 1.0
	fill.anchor_right = clampf(ratio, 0.0, 1.0)
	fill.offset_left = 2.0
	fill.offset_top = 2.0
	fill.offset_right = -2.0
	fill.offset_bottom = -2.0
	holder.add_child(fill)
	return holder

func _refresh_hotbar() -> void:
	for i in range(hotbar_btns.size()):
		var b: Button = hotbar_btns[i] as Button
		var sb: StyleBoxTexture = style_btn_sq_active if i == selected_slot else style_btn_sq_normal
		b.add_theme_stylebox_override("normal", sb)
		b.add_theme_stylebox_override("hover", sb)
		b.add_theme_stylebox_override("pressed", style_btn_sq_active)
		b.add_theme_stylebox_override("focus", sb)

func _on_hotbar_pressed(idx: int) -> void:
	selected_slot = idx
	_refresh_hotbar()
	var item: Dictionary = HOTBAR_ITEMS[idx] as Dictionary
	_show_toast("Equipped %s" % str(item["name"]))

func _on_toggle_mute() -> void:
	audio_muted = not audio_muted
	btn_mute.text = "Muted" if audio_muted else "SFX On"
	if bgm_player != null:
		bgm_player.volume_db = -80.0 if audio_muted else -14.0

func _on_world_tapped(screen_pos: Vector2) -> void:
	if player == null or world == null:
		return
	var world_pos: Vector2 = world.get_global_transform_with_canvas().affine_inverse() * screen_pos
	player.set_tap_destination(world_pos)

func _on_act_pressed() -> void:
	if player == null or world == null:
		return
	var p: Vector2 = player.global_position
	var checks: Array = [
		{"node": "YEntities/VillagerMira", "msg": "Mira: Welcome to Tidebound Isle!"},
		{"node": "YEntities/VillagerTeo", "msg": "Teo: Calm waves by the pier today."},
		{"node": "YEntities/BlacksmithMarco", "msg": "Marco: Fine steel starts at the anvil!"},
		{"node": "YEntities/SupplyChest", "msg": "Opened supply chest — %d CropData resources loaded." % crops.size()},
		{"node": "YEntities/VillageAnvil", "msg": "Village Anvil — ready for future crafting."},
	]
	for ch in checks:
		var n: Node2D = world.get_node_or_null(str(ch["node"])) as Node2D
		if n != null and p.distance_to(n.global_position) < 28.0:
			_show_toast(str(ch["msg"]))
			return
	var item: Dictionary = HOTBAR_ITEMS[selected_slot] as Dictionary
	_show_toast("Used %s — walk near Mira, Teo, Marco, Chest, or Anvil to inspect." % str(item["name"]))

func _show_toast(msg: String) -> void:
	if toast_lbl == null:
		return
	toast_lbl.text = msg
	toast_timer = 4.0
	var panel: Control = hud_root.get_node_or_null("ToastPanel") as Control
	if panel != null:
		panel.visible = true

func _process(delta: float) -> void:
	if player != null and touch_controls != null:
		player.external_move_input = touch_controls.get_move_vector()
	if toast_timer > 0.0:
		toast_timer -= delta
		if toast_timer <= 0.0:
			var panel: Control = hud_root.get_node_or_null("ToastPanel") as Control
			if panel != null:
				panel.visible = false
