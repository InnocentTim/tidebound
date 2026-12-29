extends Node2D

const SAVE_PREFIX: String = "user://tidebound_iso_save_"

# Textures & Audio loaded from res://assets/
var tex_maps: Dictionary = {}
var tex_sprites: Dictionary = {}
var sfx_streams: Dictionary = {}
var bgm_player: AudioStreamPlayer = null
var sfx_player: AudioStreamPlayer = null
var audio_muted: bool = false

# Nodes
var auth_client: AuthClient = null
var camera: Camera2D = null
var water_bg: ColorRect = null
var atmo_rect: ColorRect = null
var world_canvas: Node2D = null
var ui_layer: CanvasLayer = null

# Flow State: "login" | "islands" | "create" | "play"
var flow_state: String = "login"
var session: Dictionary = {}
var cloud_islands: Array = []

# Player Profile & Tidebound Progression
var player_name: String = "Tidewalker"
var player_class: String = "Tide Warrior"
var player_level: int = 1
var player_day: int = 1
var cape_color_id: String = "teal"
var gold: int = 35
var hp: float = 100.0
var max_hp: float = 100.0
var mp: float = 80.0
var max_mp: float = 80.0
var zone: String = WorldData.ZONE_HOME
var time_of_day: float = 17.2
var game_time: float = 0.0
var selected_hotbar: int = 0 # 0=Weapon, 1=Plant, 2=Water, 3=Rod, 4=Sprinkler

var owned_gear: Dictionary = {
	"bamboo_rod": false,
	"boat_rig": false,
	"coral_blade": false,
	"tide_rod": false
}
var seeds: Dictionary = {"turnip": 3, "carrot": 0, "pumpkin": 0}
var harvested: Dictionary = {"turnip": 0, "carrot": 0, "pumpkin": 0, "egg": 0}
var sprinkler_bag: int = 0
var placed_sprinklers: Array = []
var forge_timer: float = 0.0
var forge_ready: bool = false
var forge_active: bool = false
var fish_bag: Array = []
var discovered_hotspots: Dictionary = {}
var fish_log: Dictionary = {}

# World Entities & 1:1 Decoded Layout
var active_layout: Dictionary = {}
var raw_cloud_save: Dictionary = {}
var iso_renderer: IsoRenderer = IsoRenderer.new()
var build_editor: BuildEditor = BuildEditor.new()
var farm_life: FarmLifeSystem = FarmLifeSystem.new()
var npc_quests: NpcQuestSystem = NpcQuestSystem.new()
var grotto: GrottoSystem = GrottoSystem.new()
var inv: Dictionary = {}
var dmg_buff_timer: float = 0.0
var build_mode: bool = false
var build_cat: String = "Farm"
var build_selected_id: String = "soil"
var build_remove_mode: bool = false
var build_hover_tile: Vector2i = Vector2i.ZERO
var player_pos: Vector2 = WorldData.HOME_SPAWN
var player_facing: Vector2 = Vector2(0.0, 1.0)
var player_facing_dir: String = "down"
var player_walk_phase: float = 0.0
var player_is_moving: bool = false
var attack_anim_timer: float = 0.0
var attack_anim_duration: float = 0.26
var door_cd: float = 0.0
var dog_pos: Vector2 = Vector2(470.0, 640.0)
var chickens: Array = []
var farm_plots: Array = []
var enemies: Array = []
var fireflies: Array = []
var floating_texts: Array = []
var slash_vfx: Array = []

# Combat & Juice
var attack_cd: float = 0.0
var dash_cd: float = 0.0
var dash_timer: float = 0.0
var dash_dir: Vector2 = Vector2.ZERO
var hurt_invuln: float = 0.0
var shake_amt: float = 0.0
var hitstop_timer: float = 0.0

# Fishing State
var fish_state: String = "idle"
var fish_cast_pos: Vector2 = Vector2.ZERO
var fish_wait_timer: float = 0.0
var fish_bite_window: float = 0.0
var fish_current: Dictionary = {}
var fish_progress: float = 0.35
var fish_tension: float = 0.0
var fish_thrashing: bool = false
var fish_thrash_timer: float = 0.0
var fish_reeling: bool = false
var fish_haptic_cd: float = 0.0
var fish_splash_phase: float = 0.0

# Touch, Tap-to-Move & Gamepad Controls
var touch_controls: TouchControls = null
var tap_target_pos: Vector2 = Vector2.ZERO
var tap_moving: bool = false
var tap_auto_interact: bool = false

# UI References
var login_panel: Control = null
var login_email_edit: LineEdit = null
var login_pass_edit: LineEdit = null
var login_status_lbl: Label = null
var login_resume_btn: Button = null

var islands_panel: Control = null
var islands_list_box: VBoxContainer = null
var islands_status_lbl: Label = null

var create_panel: Control = null
var create_name_edit: LineEdit = null
var create_class_btns: Dictionary = {}
var create_cape_btns: Dictionary = {}

var hud_root: Control = null
var hud_top_lbl: Label = null
var hud_hp_fill: ColorRect = null
var hud_mp_fill: ColorRect = null
var hud_tracker_lbl: Label = null
var hud_toast_lbl: Label = null
var btn_mute: Button = null
var hotbar_btns: Array = []
var toast_timer: float = 0.0

var btn_act: Button = null
var btn_fish: Button = null
var btn_atk: Button = null
var btn_dash: Button = null
var btn_skill: Button = null
var btn_build: Button = null
var btn_quests: Button = null
var btn_animals: Button = null
var build_bar: PanelContainer = null
var build_cat_row: HBoxContainer = null
var build_item_row: HBoxContainer = null

var modal_panel: PanelContainer = null
var modal_title: Label = null
var modal_list: VBoxContainer = null

var fish_hud: PanelContainer = null
var fish_status_lbl: Label = null
var fish_prog_fill: ColorRect = null
var fish_tens_fill: ColorRect = null

const CAPE_COLORS: Dictionary = {
	"teal": Color(0.20, 0.78, 0.88, 1.0),
	"crimson": Color(0.92, 0.30, 0.32, 1.0),
	"emerald": Color(0.28, 0.82, 0.44, 1.0),
	"amethyst": Color(0.72, 0.42, 0.96, 1.0)
}

func _ready() -> void:
	randomize()
	_load_assets()
	_setup_audio()
	farm_plots = WorldData.create_farm_plots()
	_init_fireflies()

	auth_client = AuthClient.new()
	add_child(auth_client)
	auth_client.auth_succeeded.connect(_on_auth_succeeded)
	auth_client.auth_failed.connect(_on_auth_failed)
	auth_client.cloud_islands_loaded.connect(_on_cloud_islands_loaded)

	_setup_scene_layers()
	_build_ui()
	_apply_layout(TideboundSaveDecoder.build_default_layout())

	var saved_sess: Dictionary = auth_client.load_saved_session()
	if not saved_sess.is_empty() and str(saved_sess.get("user_id", "")) != "":
		login_resume_btn.visible = true
		login_resume_btn.text = "Continue as " + str(saved_sess.get("email", "Adventurer"))
	else:
		login_resume_btn.visible = false

	_set_flow_state("login")

func _load_assets() -> void:
	tex_maps["home"] = load("res://assets/home_map.png") as Texture2D
	tex_maps["atoll"] = load("res://assets/atoll_map.png") as Texture2D
	tex_maps["dungeon"] = load("res://assets/dungeon_map.png") as Texture2D

	var sprite_names: Array = [
		"cottage", "coop", "stall", "boat", "player",
		"dog", "chicken", "slime", "crab", "golem"
	]
	for sname in sprite_names:
		tex_sprites[sname] = load("res://assets/" + str(sname) + ".png") as Texture2D

	var sfx_names: Array = ["slash", "harvest", "coin", "bite", "catch", "forge_ding"]
	for fx in sfx_names:
		var path: String = "res://assets/sfx/" + str(fx) + ".wav"
		if ResourceLoader.exists(path):
			sfx_streams[fx] = load(path) as AudioStream

func _setup_audio() -> void:
	bgm_player = AudioStreamPlayer.new()
	bgm_player.volume_db = -12.0
	add_child(bgm_player)
	if ResourceLoader.exists("res://assets/sfx/island_bgm.wav"):
		var stream: AudioStream = load("res://assets/sfx/island_bgm.wav") as AudioStream
		if stream is AudioStreamWAV:
			(stream as AudioStreamWAV).loop_mode = AudioStreamWAV.LOOP_FORWARD
		bgm_player.stream = stream
		bgm_player.play()

	sfx_player = AudioStreamPlayer.new()
	sfx_player.volume_db = -6.0
	add_child(sfx_player)

func _play_sfx(name: String) -> void:
	if audio_muted or sfx_player == null:
		return
	if sfx_streams.has(name):
		sfx_player.stream = sfx_streams[name] as AudioStream
		sfx_player.play()

func _init_fireflies() -> void:
	fireflies.clear()
	for i in range(36):
		fireflies.append({
			"pos": Vector2(randf_range(120.0, 1480.0), randf_range(120.0, 820.0)),
			"phase": randf() * TAU,
			"speed": randf_range(0.6, 1.5),
			"radius": randf_range(1.6, 3.2)
		})

func _setup_scene_layers() -> void:
	var bg_layer: CanvasLayer = CanvasLayer.new()
	bg_layer.layer = -10
	add_child(bg_layer)

	water_bg = ColorRect.new()
	water_bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	water_bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var water_mat: ShaderMaterial = ShaderMaterial.new()
	water_mat.shader = load("res://shaders/water.gdshader") as Shader
	water_bg.material = water_mat
	bg_layer.add_child(water_bg)

	world_canvas = Node2D.new()
	add_child(world_canvas)
	world_canvas.draw.connect(_on_world_draw)

	camera = Camera2D.new()
	camera.position = WorldData.HOME_SPAWN
	camera.zoom = Vector2(1.18, 1.18)
	camera.position_smoothing_enabled = true
	camera.position_smoothing_speed = 7.0
	camera.limit_left = 0
	camera.limit_top = 0
	camera.limit_right = int(WorldData.MAP_W)
	camera.limit_bottom = int(WorldData.MAP_H)
	add_child(camera)
	camera.make_current()

	var atmo_layer: CanvasLayer = CanvasLayer.new()
	atmo_layer.layer = 5
	add_child(atmo_layer)

	atmo_rect = ColorRect.new()
	atmo_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	atmo_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var atmo_mat: ShaderMaterial = ShaderMaterial.new()
	atmo_mat.shader = load("res://shaders/atmosphere.gdshader") as Shader
	atmo_rect.material = atmo_mat
	atmo_layer.add_child(atmo_rect)

	ui_layer = CanvasLayer.new()
	ui_layer.layer = 10
	add_child(ui_layer)

func _make_panel_style(bg: Color, border: Color, radius: int = 14) -> StyleBoxFlat:
	var sb: StyleBoxFlat = StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = 14
	sb.content_margin_right = 14
	sb.content_margin_top = 10
	sb.content_margin_bottom = 10
	return sb

func _style_button(btn: Button, bg: Color, border: Color, text_col: Color = Color(1.0, 0.97, 0.90)) -> void:
	btn.add_theme_stylebox_override("normal", _make_panel_style(bg, border, 12))
	btn.add_theme_stylebox_override("hover", _make_panel_style(bg.lightened(0.10), border.lightened(0.12), 12))
	btn.add_theme_stylebox_override("pressed", _make_panel_style(bg.darkened(0.14), border, 12))
	btn.add_theme_color_override("font_color", text_col)
	btn.add_theme_color_override("font_hover_color", Color.WHITE)
	btn.add_theme_color_override("font_pressed_color", Color.WHITE)

func _build_ui() -> void:
	_build_login_ui()
	_build_islands_ui()
	_build_create_ui()
	_build_hud_ui()

func _build_login_ui() -> void:
	login_panel = CenterContainer.new()
	login_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	ui_layer.add_child(login_panel)

	var card: PanelContainer = PanelContainer.new()
	card.custom_minimum_size = Vector2(450.0, 0.0)
	card.add_theme_stylebox_override("panel", _make_panel_style(Color(0.09, 0.08, 0.14, 0.90), Color(0.92, 0.74, 0.42, 0.96), 18))
	login_panel.add_child(card)

	var vb: VBoxContainer = VBoxContainer.new()
	vb.add_theme_constant_override("separation", 10)
	card.add_child(vb)

	var title: Label = Label.new()
	title.text = "TIDEBOUND ISO"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 32)
	title.add_theme_color_override("font_color", Color(1.0, 0.88, 0.56))
	vb.add_child(title)

	var sub: Label = Label.new()
	sub.text = "Saltwater Breeze  •  Isometric Native Edition"
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub.add_theme_font_size_override("font_size", 14)
	sub.add_theme_color_override("font_color", Color(0.76, 0.90, 0.96))
	vb.add_child(sub)

	login_resume_btn = Button.new()
	login_resume_btn.custom_minimum_size = Vector2(0.0, 44.0)
	login_resume_btn.add_theme_font_size_override("font_size", 15)
	_style_button(login_resume_btn, Color(0.16, 0.52, 0.42, 0.96), Color(0.54, 0.92, 0.76))
	login_resume_btn.pressed.connect(_on_resume_pressed)
	vb.add_child(login_resume_btn)

	login_email_edit = LineEdit.new()
	login_email_edit.placeholder_text = "Email address (your Tidebound account)"
	login_email_edit.custom_minimum_size = Vector2(0.0, 42.0)
	vb.add_child(login_email_edit)

	login_pass_edit = LineEdit.new()
	login_pass_edit.placeholder_text = "Password (6+ chars)"
	login_pass_edit.secret = true
	login_pass_edit.custom_minimum_size = Vector2(0.0, 42.0)
	vb.add_child(login_pass_edit)

	var row: HBoxContainer = HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	vb.add_child(row)

	var btn_in: Button = Button.new()
	btn_in.text = "Sign In & Load Islands"
	btn_in.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	btn_in.custom_minimum_size = Vector2(0.0, 44.0)
	_style_button(btn_in, Color(0.76, 0.48, 0.20, 0.96), Color(1.0, 0.84, 0.46))
	btn_in.pressed.connect(_on_signin_pressed)
	row.add_child(btn_in)

	var btn_up: Button = Button.new()
	btn_up.text = "Create Account"
	btn_up.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	btn_up.custom_minimum_size = Vector2(0.0, 44.0)
	_style_button(btn_up, Color(0.22, 0.36, 0.58, 0.96), Color(0.58, 0.80, 1.0))
	btn_up.pressed.connect(_on_signup_pressed)
	row.add_child(btn_up)

	var btn_guest: Button = Button.new()
	btn_guest.text = "Play Offline / New Guest Island"
	btn_guest.custom_minimum_size = Vector2(0.0, 42.0)
	_style_button(btn_guest, Color(0.22, 0.20, 0.28, 0.92), Color(0.68, 0.64, 0.78))
	btn_guest.pressed.connect(_on_guest_pressed)
	vb.add_child(btn_guest)

	login_status_lbl = Label.new()
	login_status_lbl.text = "Sign in to load your cloud Tidebound islands or start fresh offline."
	login_status_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	login_status_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	login_status_lbl.add_theme_font_size_override("font_size", 13)
	login_status_lbl.add_theme_color_override("font_color", Color(0.95, 0.84, 0.64))
	vb.add_child(login_status_lbl)

func _build_islands_ui() -> void:
	islands_panel = CenterContainer.new()
	islands_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	ui_layer.add_child(islands_panel)

	var card: PanelContainer = PanelContainer.new()
	card.custom_minimum_size = Vector2(520.0, 380.0)
	card.add_theme_stylebox_override("panel", _make_panel_style(Color(0.09, 0.08, 0.14, 0.93), Color(0.92, 0.74, 0.42, 0.96), 18))
	islands_panel.add_child(card)

	var vb: VBoxContainer = VBoxContainer.new()
	vb.add_theme_constant_override("separation", 10)
	card.add_child(vb)

	var title: Label = Label.new()
	title.text = "YOUR TIDEBOUND ISLANDS"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 24)
	title.add_theme_color_override("font_color", Color(1.0, 0.88, 0.56))
	vb.add_child(title)

	islands_status_lbl = Label.new()
	islands_status_lbl.text = "Loading your cloud islands from Tidebound..."
	islands_status_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	islands_status_lbl.add_theme_font_size_override("font_size", 13)
	islands_status_lbl.add_theme_color_override("font_color", Color(0.76, 0.92, 0.98))
	vb.add_child(islands_status_lbl)

	var sc: ScrollContainer = ScrollContainer.new()
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.custom_minimum_size = Vector2(0.0, 190.0)
	vb.add_child(sc)

	islands_list_box = VBoxContainer.new()
	islands_list_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	islands_list_box.add_theme_constant_override("separation", 8)
	sc.add_child(islands_list_box)

	var row: HBoxContainer = HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	vb.add_child(row)

	var btn_new: Button = Button.new()
	btn_new.text = "+ Start New Starting Island"
	btn_new.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	btn_new.custom_minimum_size = Vector2(0.0, 44.0)
	_style_button(btn_new, Color(0.18, 0.56, 0.42, 0.96), Color(0.58, 0.96, 0.76))
	btn_new.pressed.connect(func() -> void: _set_flow_state("create"))
	row.add_child(btn_new)

	var btn_back: Button = Button.new()
	btn_back.text = "Switch Account"
	btn_back.custom_minimum_size = Vector2(140.0, 44.0)
	_style_button(btn_back, Color(0.24, 0.20, 0.30, 0.92), Color(0.68, 0.64, 0.80))
	btn_back.pressed.connect(func() -> void: _set_flow_state("login"))
	row.add_child(btn_back)

func _build_create_ui() -> void:
	create_panel = CenterContainer.new()
	create_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	ui_layer.add_child(create_panel)

	var card: PanelContainer = PanelContainer.new()
	card.custom_minimum_size = Vector2(490.0, 0.0)
	card.add_theme_stylebox_override("panel", _make_panel_style(Color(0.10, 0.08, 0.14, 0.92), Color(0.92, 0.74, 0.42, 0.95), 18))
	create_panel.add_child(card)

	var vb: VBoxContainer = VBoxContainer.new()
	vb.add_theme_constant_override("separation", 10)
	card.add_child(vb)

	var title: Label = Label.new()
	title.text = "NEW ISLAND ADVENTURER"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 26)
	title.add_theme_color_override("font_color", Color(1.0, 0.88, 0.56))
	vb.add_child(title)

	var desc: Label = Label.new()
	desc.text = "Start fresh on Saltwater Isle. Earn gold by farming or braving the Crystal Sea-Cave, then buy your fishing rod, sprinklers & boat rigging!"
	desc.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	desc.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	desc.add_theme_font_size_override("font_size", 13)
	desc.add_theme_color_override("font_color", Color(0.84, 0.92, 0.96))
	vb.add_child(desc)

	create_name_edit = LineEdit.new()
	create_name_edit.text = "Tidewalker"
	create_name_edit.placeholder_text = "Adventurer Name"
	create_name_edit.custom_minimum_size = Vector2(0.0, 42.0)
	vb.add_child(create_name_edit)

	var cls_lbl: Label = Label.new()
	cls_lbl.text = "Choose Path:"
	cls_lbl.add_theme_font_size_override("font_size", 14)
	vb.add_child(cls_lbl)

	var cls_row: HBoxContainer = HBoxContainer.new()
	cls_row.add_theme_constant_override("separation", 8)
	vb.add_child(cls_row)
	for cls_name in ["Tide Warrior", "Tide Mage", "Reef Ranger"]:
		var b: Button = Button.new()
		b.text = str(cls_name)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.custom_minimum_size = Vector2(0.0, 40.0)
		b.pressed.connect(_on_select_class.bind(str(cls_name)))
		cls_row.add_child(b)
		create_class_btns[cls_name] = b

	var cape_lbl: Label = Label.new()
	cape_lbl.text = "Choose Cloak Accent:"
	cape_lbl.add_theme_font_size_override("font_size", 14)
	vb.add_child(cape_lbl)

	var cape_row: HBoxContainer = HBoxContainer.new()
	cape_row.add_theme_constant_override("separation", 8)
	vb.add_child(cape_row)
	for cid in ["teal", "crimson", "emerald", "amethyst"]:
		var b: Button = Button.new()
		b.text = str(cid).capitalize()
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.custom_minimum_size = Vector2(0.0, 38.0)
		b.pressed.connect(_on_select_cape.bind(str(cid)))
		cape_row.add_child(b)
		create_cape_btns[cid] = b

	var start_btn: Button = Button.new()
	start_btn.text = "Begin Journey on Saltwater Isle"
	start_btn.custom_minimum_size = Vector2(0.0, 48.0)
	start_btn.add_theme_font_size_override("font_size", 17)
	_style_button(start_btn, Color(0.18, 0.56, 0.42, 0.98), Color(0.58, 0.96, 0.76))
	start_btn.pressed.connect(_on_begin_journey_pressed)
	vb.add_child(start_btn)

	_refresh_create_selection_styles()

func _build_hud_ui() -> void:
	hud_root = Control.new()
	hud_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui_layer.add_child(hud_root)

	# Top Bar (HP, MP, Name/Class/Level/Day/Gold, Buttons)
	var top_bar: PanelContainer = PanelContainer.new()
	top_bar.anchor_left = 0.0
	top_bar.anchor_right = 1.0
	top_bar.anchor_top = 0.0
	top_bar.anchor_bottom = 0.0
	top_bar.offset_left = 12.0
	top_bar.offset_right = -12.0
	top_bar.offset_top = 8.0
	top_bar.offset_bottom = 64.0
	top_bar.add_theme_stylebox_override("panel", _make_panel_style(Color(0.09, 0.08, 0.14, 0.84), Color(0.90, 0.72, 0.42, 0.88), 14))
	hud_root.add_child(top_bar)

	var top_hb: HBoxContainer = HBoxContainer.new()
	top_hb.add_theme_constant_override("separation", 10)
	top_bar.add_child(top_hb)

	var bars_vb: VBoxContainer = VBoxContainer.new()
	bars_vb.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	bars_vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bars_vb.add_theme_constant_override("separation", 4)
	top_hb.add_child(bars_vb)

	var hp_bg: ColorRect = ColorRect.new()
	hp_bg.custom_minimum_size = Vector2(104.0, 11.0)
	hp_bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hp_bg.color = Color(0.24, 0.10, 0.12, 0.95)
	bars_vb.add_child(hp_bg)
	hud_hp_fill = ColorRect.new()
	hud_hp_fill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_hp_fill.color = Color(0.90, 0.26, 0.30, 1.0)
	hud_hp_fill.anchor_right = 1.0
	hud_hp_fill.anchor_bottom = 1.0
	hp_bg.add_child(hud_hp_fill)

	var mp_bg: ColorRect = ColorRect.new()
	mp_bg.custom_minimum_size = Vector2(104.0, 9.0)
	mp_bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mp_bg.color = Color(0.10, 0.16, 0.28, 0.95)
	bars_vb.add_child(mp_bg)
	hud_mp_fill = ColorRect.new()
	hud_mp_fill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_mp_fill.color = Color(0.26, 0.68, 0.98, 1.0)
	hud_mp_fill.anchor_right = 1.0
	hud_mp_fill.anchor_bottom = 1.0
	mp_bg.add_child(hud_mp_fill)

	hud_top_lbl = Label.new()
	hud_top_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hud_top_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_top_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	hud_top_lbl.add_theme_font_size_override("font_size", 14)
	hud_top_lbl.add_theme_color_override("font_color", Color(1.0, 0.95, 0.84))
	top_hb.add_child(hud_top_lbl)

	var btn_shop: Button = Button.new()
	btn_shop.text = "Shop/Bag"
	btn_shop.custom_minimum_size = Vector2(92.0, 34.0)
	_style_button(btn_shop, Color(0.56, 0.36, 0.16, 0.95), Color(0.98, 0.78, 0.42))
	btn_shop.pressed.connect(_open_shop_modal)
	top_hb.add_child(btn_shop)

	var btn_log: Button = Button.new()
	btn_log.text = "Fish Log"
	btn_log.custom_minimum_size = Vector2(78.0, 34.0)
	_style_button(btn_log, Color(0.14, 0.42, 0.56, 0.95), Color(0.52, 0.88, 0.98))
	btn_log.pressed.connect(_open_fish_log_modal)
	top_hb.add_child(btn_log)

	btn_build = Button.new()
	btn_build.text = "Build"
	btn_build.custom_minimum_size = Vector2(68.0, 34.0)
	_style_button(btn_build, Color(0.32, 0.28, 0.48, 0.95), Color(0.76, 0.70, 0.98))
	btn_build.pressed.connect(_toggle_build_mode)
	top_hb.add_child(btn_build)

	btn_quests = Button.new()
	btn_quests.text = "Quests"
	btn_quests.custom_minimum_size = Vector2(74.0, 34.0)
	_style_button(btn_quests, Color(0.46, 0.34, 0.16, 0.95), Color(0.98, 0.84, 0.48))
	btn_quests.pressed.connect(_open_quests_orders_modal)
	top_hb.add_child(btn_quests)

	btn_animals = Button.new()
	btn_animals.text = "Animals"
	btn_animals.custom_minimum_size = Vector2(78.0, 34.0)
	_style_button(btn_animals, Color(0.20, 0.44, 0.30, 0.95), Color(0.58, 0.92, 0.68))
	btn_animals.pressed.connect(_open_animals_modal)
	top_hb.add_child(btn_animals)

	btn_mute = Button.new()
	btn_mute.text = "SFX On"
	btn_mute.custom_minimum_size = Vector2(70.0, 34.0)
	_style_button(btn_mute, Color(0.18, 0.34, 0.28, 0.92), Color(0.52, 0.84, 0.68))
	btn_mute.pressed.connect(_on_toggle_mute)
	top_hb.add_child(btn_mute)

	var btn_out: Button = Button.new()
	btn_out.text = "Islands"
	btn_out.custom_minimum_size = Vector2(78.0, 34.0)
	_style_button(btn_out, Color(0.24, 0.18, 0.30, 0.92), Color(0.68, 0.62, 0.82))
	btn_out.pressed.connect(_on_logout_pressed)
	top_hb.add_child(btn_out)

	# Live Status Tracker Strip (Forge / Animals / Crops / Sprinklers — just like Tidebound!)
	hud_tracker_lbl = Label.new()
	hud_tracker_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_tracker_lbl.anchor_left = 0.0
	hud_tracker_lbl.anchor_right = 1.0
	hud_tracker_lbl.anchor_top = 0.0
	hud_tracker_lbl.offset_left = 18.0
	hud_tracker_lbl.offset_top = 68.0
	hud_tracker_lbl.offset_bottom = 92.0
	hud_tracker_lbl.add_theme_font_size_override("font_size", 13)
	hud_tracker_lbl.add_theme_color_override("font_color", Color(0.86, 0.96, 0.88))
	hud_tracker_lbl.add_theme_color_override("font_outline_color", Color(0.06, 0.06, 0.10, 0.95))
	hud_tracker_lbl.add_theme_constant_override("outline_size", 3)
	hud_root.add_child(hud_tracker_lbl)

	# Toast Banner
	hud_toast_lbl = Label.new()
	hud_toast_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud_toast_lbl.anchor_left = 0.16
	hud_toast_lbl.anchor_right = 0.84
	hud_toast_lbl.anchor_top = 0.0
	hud_toast_lbl.offset_top = 96.0
	hud_toast_lbl.offset_bottom = 132.0
	hud_toast_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hud_toast_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	hud_toast_lbl.add_theme_font_size_override("font_size", 15)
	hud_toast_lbl.add_theme_color_override("font_color", Color(1.0, 0.94, 0.70))
	hud_toast_lbl.add_theme_color_override("font_outline_color", Color(0.08, 0.06, 0.12, 0.95))
	hud_toast_lbl.add_theme_constant_override("outline_size", 4)
	hud_root.add_child(hud_toast_lbl)

	# Bottom Center Hotbar (Weapon / Plant / Water / Rod / Place Sprinkler)
	var hb_panel: PanelContainer = PanelContainer.new()
	hb_panel.anchor_left = 0.5
	hb_panel.anchor_right = 0.5
	hb_panel.anchor_top = 1.0
	hb_panel.anchor_bottom = 1.0
	hb_panel.offset_left = -215.0
	hb_panel.offset_right = 215.0
	hb_panel.offset_top = -68.0
	hb_panel.offset_bottom = -12.0
	hb_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.09, 0.08, 0.14, 0.84), Color(0.86, 0.70, 0.40, 0.85), 14))
	hud_root.add_child(hb_panel)

	var hb_row: HBoxContainer = HBoxContainer.new()
	hb_row.add_theme_constant_override("separation", 6)
	hb_panel.add_child(hb_row)
	hotbar_btns.clear()
	var hb_labels: Array = ["Blade", "Seeds", "Water", "Rod", "Sprink"]
	for i in range(hb_labels.size()):
		var b: Button = Button.new()
		b.text = str(hb_labels[i])
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.custom_minimum_size = Vector2(72.0, 36.0)
		b.pressed.connect(_on_hotbar_pressed.bind(i))
		hb_row.add_child(b)
		hotbar_btns.append(b)
	_refresh_hotbar_styles()

	# Fishing Tug-of-War HUD
	fish_hud = PanelContainer.new()
	fish_hud.anchor_left = 0.28
	fish_hud.anchor_right = 0.72
	fish_hud.anchor_top = 0.0
	fish_hud.offset_top = 126.0
	fish_hud.offset_bottom = 214.0
	fish_hud.visible = false
	fish_hud.add_theme_stylebox_override("panel", _make_panel_style(Color(0.08, 0.14, 0.22, 0.90), Color(0.42, 0.86, 0.98, 0.95), 14))
	hud_root.add_child(fish_hud)

	var fvb: VBoxContainer = VBoxContainer.new()
	fvb.add_theme_constant_override("separation", 6)
	fish_hud.add_child(fvb)

	fish_status_lbl = Label.new()
	fish_status_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	fish_status_lbl.add_theme_font_size_override("font_size", 15)
	fish_status_lbl.add_theme_color_override("font_color", Color(1.0, 0.94, 0.68))
	fvb.add_child(fish_status_lbl)

	var pbg: ColorRect = ColorRect.new()
	pbg.custom_minimum_size = Vector2(0.0, 14.0)
	pbg.color = Color(0.12, 0.18, 0.26)
	fvb.add_child(pbg)
	fish_prog_fill = ColorRect.new()
	fish_prog_fill.color = Color(0.28, 0.90, 0.56)
	fish_prog_fill.anchor_bottom = 1.0
	pbg.add_child(fish_prog_fill)

	var tbg: ColorRect = ColorRect.new()
	tbg.custom_minimum_size = Vector2(0.0, 12.0)
	tbg.color = Color(0.20, 0.12, 0.14)
	fvb.add_child(tbg)
	fish_tens_fill = ColorRect.new()
	fish_tens_fill.color = Color(0.98, 0.68, 0.22)
	fish_tens_fill.anchor_bottom = 1.0
	tbg.add_child(fish_tens_fill)

	# Bottom-Right Action Controls
	btn_act = Button.new()
	btn_act.text = "ACT"
	btn_act.anchor_left = 1.0
	btn_act.anchor_right = 1.0
	btn_act.anchor_top = 1.0
	btn_act.anchor_bottom = 1.0
	btn_act.offset_left = -162.0
	btn_act.offset_right = -24.0
	btn_act.offset_top = -112.0
	btn_act.offset_bottom = -32.0
	btn_act.add_theme_font_size_override("font_size", 16)
	_style_button(btn_act, Color(0.76, 0.48, 0.18, 0.95), Color(1.0, 0.86, 0.48))
	btn_act.pressed.connect(_on_act_pressed)
	hud_root.add_child(btn_act)

	btn_fish = Button.new()
	btn_fish.text = "CAST ROD"
	btn_fish.anchor_left = 1.0
	btn_fish.anchor_right = 1.0
	btn_fish.anchor_top = 1.0
	btn_fish.anchor_bottom = 1.0
	btn_fish.offset_left = -318.0
	btn_fish.offset_right = -176.0
	btn_fish.offset_top = -112.0
	btn_fish.offset_bottom = -32.0
	btn_fish.add_theme_font_size_override("font_size", 16)
	_style_button(btn_fish, Color(0.14, 0.48, 0.66, 0.96), Color(0.54, 0.92, 1.0))
	btn_fish.button_down.connect(_on_fish_btn_down)
	btn_fish.button_up.connect(_on_fish_btn_up)
	hud_root.add_child(btn_fish)

	btn_atk = Button.new()
	btn_atk.text = "SLASH"
	btn_atk.anchor_left = 1.0
	btn_atk.anchor_right = 1.0
	btn_atk.anchor_top = 1.0
	btn_atk.anchor_bottom = 1.0
	btn_atk.offset_left = -162.0
	btn_atk.offset_right = -24.0
	btn_atk.offset_top = -202.0
	btn_atk.offset_bottom = -126.0
	btn_atk.add_theme_font_size_override("font_size", 16)
	_style_button(btn_atk, Color(0.68, 0.18, 0.24, 0.95), Color(1.0, 0.56, 0.56))
	btn_atk.pressed.connect(_on_attack_pressed)
	hud_root.add_child(btn_atk)

	btn_dash = Button.new()
	btn_dash.text = "DASH"
	btn_dash.anchor_left = 1.0
	btn_dash.anchor_right = 1.0
	btn_dash.anchor_top = 1.0
	btn_dash.anchor_bottom = 1.0
	btn_dash.offset_left = -290.0
	btn_dash.offset_right = -176.0
	btn_dash.offset_top = -202.0
	btn_dash.offset_bottom = -126.0
	btn_dash.add_theme_font_size_override("font_size", 15)
	_style_button(btn_dash, Color(0.28, 0.24, 0.54, 0.95), Color(0.72, 0.68, 1.0))
	btn_dash.pressed.connect(_on_dash_pressed)
	hud_root.add_child(btn_dash)

	btn_skill = Button.new()
	btn_skill.text = "SKILL"
	btn_skill.anchor_left = 1.0
	btn_skill.anchor_right = 1.0
	btn_skill.anchor_top = 1.0
	btn_skill.anchor_bottom = 1.0
	btn_skill.offset_left = -162.0
	btn_skill.offset_right = -24.0
	btn_skill.offset_top = -292.0
	btn_skill.offset_bottom = -216.0
	btn_skill.visible = false
	btn_skill.add_theme_font_size_override("font_size", 16)
	_style_button(btn_skill, Color(0.16, 0.42, 0.72, 0.96), Color(0.58, 0.88, 1.0))
	btn_skill.pressed.connect(_on_skill_pressed)
	hud_root.add_child(btn_skill)

	# Bottom Build Editor Dock (shown when Build Mode is toggled ON)
	build_bar = PanelContainer.new()
	build_bar.anchor_left = 0.08
	build_bar.anchor_right = 0.92
	build_bar.anchor_top = 1.0
	build_bar.anchor_bottom = 1.0
	build_bar.offset_top = -170.0
	build_bar.offset_bottom = -74.0
	build_bar.visible = false
	build_bar.add_theme_stylebox_override("panel", _make_panel_style(Color(0.08, 0.08, 0.14, 0.92), Color(0.76, 0.68, 0.98, 0.92), 14))
	hud_root.add_child(build_bar)

	var bvb: VBoxContainer = VBoxContainer.new()
	bvb.add_theme_constant_override("separation", 6)
	build_bar.add_child(bvb)

	var cat_scroll: ScrollContainer = ScrollContainer.new()
	cat_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	cat_scroll.custom_minimum_size = Vector2(0.0, 34.0)
	bvb.add_child(cat_scroll)

	build_cat_row = HBoxContainer.new()
	build_cat_row.add_theme_constant_override("separation", 6)
	cat_scroll.add_child(build_cat_row)

	var item_scroll: ScrollContainer = ScrollContainer.new()
	item_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	item_scroll.custom_minimum_size = Vector2(0.0, 40.0)
	bvb.add_child(item_scroll)

	build_item_row = HBoxContainer.new()
	build_item_row.add_theme_constant_override("separation", 6)
	item_scroll.add_child(build_item_row)

	# Modal Panel
	modal_panel = PanelContainer.new()
	modal_panel.anchor_left = 0.16
	modal_panel.anchor_right = 0.84
	modal_panel.anchor_top = 0.14
	modal_panel.anchor_bottom = 0.86
	modal_panel.visible = false
	modal_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.09, 0.08, 0.14, 0.95), Color(0.94, 0.76, 0.44, 0.96), 18))
	hud_root.add_child(modal_panel)

	var mvb: VBoxContainer = VBoxContainer.new()
	mvb.add_theme_constant_override("separation", 10)
	modal_panel.add_child(mvb)

	var mhdr: HBoxContainer = HBoxContainer.new()
	mvb.add_child(mhdr)

	modal_title = Label.new()
	modal_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	modal_title.add_theme_font_size_override("font_size", 22)
	modal_title.add_theme_color_override("font_color", Color(1.0, 0.88, 0.56))
	mhdr.add_child(modal_title)

	var mclose: Button = Button.new()
	mclose.text = "Close"
	mclose.custom_minimum_size = Vector2(90.0, 38.0)
	_style_button(mclose, Color(0.56, 0.18, 0.22, 0.95), Color(1.0, 0.62, 0.62))
	mclose.pressed.connect(func() -> void: modal_panel.visible = false)
	mhdr.add_child(mclose)

	var scroll: ScrollContainer = ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	mvb.add_child(scroll)

	modal_list = VBoxContainer.new()
	modal_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	modal_list.add_theme_constant_override("separation", 8)
	scroll.add_child(modal_list)

	# Multi-touch Virtual Thumbstick + Tap-to-Move + Keyboard/Gamepad Controller (Samsung DeX)
	touch_controls = TouchControls.new()
	touch_controls.enabled = false
	touch_controls.blocked_controls = [top_bar, hb_panel, build_bar, btn_act, btn_fish, btn_atk, btn_dash, btn_skill, modal_panel, fish_hud]
	touch_controls.world_tapped.connect(_on_world_tapped)
	touch_controls.act_pressed.connect(_on_act_pressed)
	touch_controls.attack_pressed.connect(_on_attack_pressed)
	touch_controls.dash_pressed.connect(_on_dash_pressed)
	touch_controls.fish_down.connect(_on_fish_btn_down)
	touch_controls.fish_up.connect(_on_fish_btn_up)
	hud_root.add_child(touch_controls)

# ---------------------------------------------------------------------------
# Auth, Cloud Islands Picker & Character Creation Flow
# ---------------------------------------------------------------------------

func _set_flow_state(st: String) -> void:
	flow_state = st
	login_panel.visible = (st == "login")
	islands_panel.visible = (st == "islands")
	create_panel.visible = (st == "create")
	hud_root.visible = (st == "play")
	tap_moving = false
	tap_auto_interact = false
	if touch_controls != null:
		touch_controls.enabled = (st == "play")
		touch_controls.reset()
	if st != "play":
		modal_panel.visible = false
		build_mode = false
		if build_bar != null:
			build_bar.visible = false

func _on_toggle_mute() -> void:
	audio_muted = not audio_muted
	btn_mute.text = "Muted" if audio_muted else "SFX On"
	if bgm_player != null:
		bgm_player.volume_db = -80.0 if audio_muted else -12.0

func _on_hotbar_pressed(idx: int) -> void:
	selected_hotbar = idx
	_refresh_hotbar_styles()
	if idx == 4:
		if sprinkler_bag > 0 and zone == WorldData.ZONE_HOME:
			sprinkler_bag -= 1
			placed_sprinklers.append(player_pos)
			_play_sfx("harvest")
			_spawn_float(player_pos, "Sprinkler Placed!", Color(0.45, 0.92, 1.0))
			_show_toast("Reef Sprinkler placed! Nearby garden plots now auto-water.")
			_save_player_save()
		elif sprinkler_bag <= 0:
			_show_toast("Buy a Reef Sprinkler (160g) at Mira's Stall to place here!")

func _refresh_hotbar_styles() -> void:
	for i in range(hotbar_btns.size()):
		var b: Button = hotbar_btns[i] as Button
		if i == selected_hotbar:
			_style_button(b, Color(0.76, 0.48, 0.18, 0.98), Color(1.0, 0.90, 0.56))
		else:
			_style_button(b, Color(0.16, 0.16, 0.24, 0.90), Color(0.46, 0.46, 0.60))

func _on_resume_pressed() -> void:
	var saved_sess: Dictionary = auth_client.load_saved_session()
	if not saved_sess.is_empty():
		_on_auth_succeeded(saved_sess)

func _on_signin_pressed() -> void:
	login_status_lbl.text = "Signing into Tidebound..."
	auth_client.sign_in(login_email_edit.text, login_pass_edit.text)

func _on_signup_pressed() -> void:
	login_status_lbl.text = "Creating Tidebound account..."
	auth_client.sign_up(login_email_edit.text, login_pass_edit.text)

func _on_guest_pressed() -> void:
	auth_client.sign_in_guest()

func _on_auth_failed(err_msg: String) -> void:
	login_status_lbl.text = err_msg

func _on_auth_succeeded(sess: Dictionary) -> void:
	session = sess
	var token: String = str(sess.get("access_token", ""))
	if str(sess.get("mode", "")) == "supabase" and not token.is_empty():
		_set_flow_state("islands")
		islands_status_lbl.text = "Loading cloud islands for " + str(sess.get("email", "")) + "..."
		for ch in islands_list_box.get_children():
			ch.queue_free()
		auth_client.fetch_cloud_islands(token)
	else:
		if _load_player_save():
			_set_flow_state("play")
			_show_toast("Welcome back, " + player_name + "!")
		else:
			_set_flow_state("create")

func _on_cloud_islands_loaded(islands: Array) -> void:
	cloud_islands = islands
	for ch in islands_list_box.get_children():
		ch.queue_free()
	if islands.is_empty():
		islands_status_lbl.text = "No cloud islands found yet — start a new island below!"
	else:
		islands_status_lbl.text = "Found %d Tidebound cloud island(s) — tap to launch in Isometric Edition!" % islands.size()
	for isl in islands:
		var d: Dictionary = isl as Dictionary
		var row: HBoxContainer = HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		islands_list_box.add_child(row)

		var lbl: Label = Label.new()
		lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		lbl.text = "%s  •  %s  •  Lv %d  •  Day %d  •  %dg" % [
			str(d["name"]), str(d["cls"]), int(d["level"]), int(d["day"]), int(d["gold"])
		]
		lbl.add_theme_font_size_override("font_size", 14)
		lbl.add_theme_color_override("font_color", Color(1.0, 0.95, 0.84))
		row.add_child(lbl)

		var btn: Button = Button.new()
		btn.text = "Play Island"
		btn.custom_minimum_size = Vector2(118.0, 40.0)
		_style_button(btn, Color(0.76, 0.48, 0.18, 0.96), Color(1.0, 0.86, 0.48))
		btn.pressed.connect(_on_load_cloud_island.bind(d))
		row.add_child(btn)

	if _load_player_save():
		var loc_btn: Button = Button.new()
		loc_btn.text = "Continue Local Iso Save: %s (Lv %d · Day %d · %dg)" % [player_name, player_level, player_day, gold]
		loc_btn.custom_minimum_size = Vector2(0.0, 42.0)
		_style_button(loc_btn, Color(0.20, 0.38, 0.56, 0.95), Color(0.56, 0.84, 1.0))
		loc_btn.pressed.connect(func() -> void: _set_flow_state("play"))
		islands_list_box.add_child(loc_btn)

func _get_landmark(key: String, fallback: Vector2) -> Vector2:
	if active_layout.has("landmarks") and typeof(active_layout["landmarks"]) == TYPE_DICTIONARY:
		var lm: Dictionary = active_layout["landmarks"] as Dictionary
		if lm.has(key) and lm[key] is Vector2:
			return lm[key] as Vector2
	return fallback

func _sync_camera_limits() -> void:
	if camera == null:
		return
	if zone == WorldData.ZONE_HOME and active_layout.has("world_rect"):
		var wr: Rect2 = active_layout["world_rect"] as Rect2
		camera.limit_left = int(wr.position.x)
		camera.limit_top = int(wr.position.y)
		camera.limit_right = int(wr.position.x + wr.size.x)
		camera.limit_bottom = int(wr.position.y + wr.size.y)
	else:
		camera.limit_left = 0
		camera.limit_top = 0
		camera.limit_right = int(WorldData.MAP_W)
		camera.limit_bottom = int(WorldData.MAP_H)

func _apply_layout(layout: Dictionary) -> void:
	active_layout = layout
	if iso_renderer != null:
		iso_renderer.invalidate_cache()
	if layout.has("farm_plots") and typeof(layout["farm_plots"]) == TYPE_ARRAY:
		farm_plots = layout["farm_plots"] as Array
	placed_sprinklers.clear()
	if layout.has("sprinklers") and typeof(layout["sprinklers"]) == TYPE_ARRAY:
		for sp_var in (layout["sprinklers"] as Array):
			if sp_var is Dictionary:
				var spd: Dictionary = sp_var as Dictionary
				if spd.has("pos") and spd["pos"] is Vector2:
					placed_sprinklers.append(spd["pos"] as Vector2)
	var spawn_p: Vector2 = _get_landmark("spawn", WorldData.HOME_SPAWN)
	player_pos = spawn_p
	dog_pos = spawn_p + Vector2(-56.0, 14.0)
	chickens.clear()
	if farm_life.animals.is_empty():
		farm_life.init_defaults(layout)
	npc_quests.init_for_layout(layout)
	if camera != null:
		_sync_camera_limits()
		camera.position = player_pos

func _on_load_cloud_island(d: Dictionary) -> void:
	var raw_dict: Dictionary = {}
	if d.has("raw") and typeof(d["raw"]) == TYPE_DICTIONARY:
		raw_dict = d["raw"] as Dictionary
	raw_cloud_save = raw_dict.duplicate(true)
	var decoded: Dictionary = TideboundSaveDecoder.decode_save_dict(raw_dict) if not raw_dict.is_empty() else TideboundSaveDecoder.build_default_layout()
	player_name = str(d.get("name", decoded.get("name", "Tidewalker")))
	player_class = str(d.get("cls", decoded.get("cls", "Tide Warrior")))
	player_level = maxi(1, int(d.get("level", decoded.get("level", 1))))
	player_day = maxi(1, int(d.get("day", decoded.get("day", 1))))
	gold = maxi(0, int(d.get("gold", decoded.get("gold", 150))))
	owned_gear["bamboo_rod"] = bool(d.get("rod", decoded.get("rod", false)))
	owned_gear["boat_rig"] = (player_level >= 5)
	owned_gear["coral_blade"] = (player_level >= 10)
	time_of_day = clampf(float(decoded.get("time_min", 1032.0)) / 60.0, 0.0, 23.99)
	zone = WorldData.ZONE_HOME
	_apply_layout(decoded)
	max_hp = 100.0 + float(player_level - 1) * 5.0 + (30.0 if player_class == "Tide Warrior" else 0.0) + npc_quests.get_hp_bonus()
	max_mp = 80.0 + (40.0 if player_class == "Tide Mage" else 10.0)
	hp = max_hp
	mp = max_mp
	_save_player_save()
	_set_flow_state("play")
	_play_sfx("catch")
	var st_info: Dictionary = decoded.get("stats", {}) as Dictionary
	var total_deco: int = int(st_info.get("ground", 0)) + int(st_info.get("objects", 0)) + int(st_info.get("plots", 0)) + int(st_info.get("sprinklers", 0))
	_show_toast("Loaded %s (%s · %d tiles/objs · %d plots · %d furn)" % [
		player_name, str(decoded.get("isle", "meadow")),
		total_deco, int(st_info.get("plots", 0)),
		int(st_info.get("furniture", 0))
	])

func _on_select_class(cls_name: String) -> void:
	player_class = cls_name
	_refresh_create_selection_styles()

func _on_select_cape(cid: String) -> void:
	cape_color_id = cid
	_refresh_create_selection_styles()

func _refresh_create_selection_styles() -> void:
	for k in create_class_btns.keys():
		var b: Button = create_class_btns[k] as Button
		if str(k) == player_class:
			_style_button(b, Color(0.76, 0.48, 0.18, 0.98), Color(1.0, 0.90, 0.56))
		else:
			_style_button(b, Color(0.18, 0.16, 0.24, 0.92), Color(0.46, 0.44, 0.56))
	for k in create_cape_btns.keys():
		var b: Button = create_cape_btns[k] as Button
		var c: Color = CAPE_COLORS.get(k, Color.TEAL) as Color
		if str(k) == cape_color_id:
			_style_button(b, c.darkened(0.25), Color.WHITE)
		else:
			_style_button(b, c.darkened(0.60), c)

func _on_begin_journey_pressed() -> void:
	var n: String = create_name_edit.text.strip_edges()
	player_name = n if not n.is_empty() else "Tidewalker"
	player_level = 1
	player_day = 1
	max_hp = 130.0 if player_class == "Tide Warrior" else 100.0
	max_mp = 120.0 if player_class == "Tide Mage" else 80.0
	hp = max_hp
	mp = max_mp
	gold = 35
	raw_cloud_save = {}
	zone = WorldData.ZONE_HOME
	owned_gear = {"bamboo_rod": false, "boat_rig": false, "coral_blade": false, "tide_rod": false}
	seeds = {"turnip": 3, "carrot": 0, "pumpkin": 0}
	harvested = {"turnip": 0, "carrot": 0, "pumpkin": 0, "egg": 0}
	inv = {}
	dmg_buff_timer = 0.0
	sprinkler_bag = 0
	fish_bag = []
	discovered_hotspots = {}
	fish_log = {}
	var starter_layout: Dictionary = TideboundSaveDecoder.build_default_layout()
	farm_life = FarmLifeSystem.new()
	npc_quests = NpcQuestSystem.new()
	grotto = GrottoSystem.new()
	_apply_layout(starter_layout)
	max_hp = 100.0 + float(player_level - 1) * 5.0 + (30.0 if player_class == "Tide Warrior" else 0.0) + npc_quests.get_hp_bonus()
	hp = max_hp
	_save_player_save()
	_set_flow_state("play")
	_show_toast("Mira: Welcome " + player_name + "! Farm your beds, use the Forge, or brave the Crystal Cave to earn gold!")

func _on_logout_pressed() -> void:
	_save_player_save()
	modal_panel.visible = false
	_cancel_fishing()
	if not cloud_islands.is_empty():
		_set_flow_state("islands")
	else:
		_set_flow_state("login")
		login_resume_btn.visible = true
		login_resume_btn.text = "Continue as " + str(session.get("email", player_name))

func _get_save_path() -> String:
	var uid: String = str(session.get("user_id", "guest_local"))
	var safe_uid: String = uid.replace("/", "_").replace(":", "_").replace(" ", "_")
	return SAVE_PREFIX + safe_uid + ".json"

func _save_player_save() -> void:
	if session.is_empty():
		return
	var plots_data: Array = []
	for p in farm_plots:
		plots_data.append({"id": p["id"], "crop": p["crop"], "stage": p["stage"], "watered": p["watered"], "timer": p["timer"]})
	var sp_data: Array = []
	for sp in placed_sprinklers:
		var v: Vector2 = sp as Vector2
		sp_data.append([v.x, v.y])
	var payload: Dictionary = {
		"player_name": player_name,
		"player_class": player_class,
		"player_level": player_level,
		"player_day": player_day,
		"cape_color_id": cape_color_id,
		"gold": gold,
		"hp": hp,
		"max_hp": max_hp,
		"mp": mp,
		"max_mp": max_mp,
		"owned_gear": owned_gear,
		"seeds": seeds,
		"harvested": harvested,
		"sprinkler_bag": sprinkler_bag,
		"placed_sprinklers": sp_data,
		"fish_bag": fish_bag,
		"discovered_hotspots": discovered_hotspots,
		"fish_log": fish_log,
		"plots": plots_data,
		"raw_cloud_save": raw_cloud_save,
		"inv": inv,
		"farm_life": farm_life.to_save_dict(),
		"npc_quests": npc_quests.to_save_dict(),
		"grotto_max_floor": grotto.max_floor_reached
	}
	var f: FileAccess = FileAccess.open(_get_save_path(), FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify(payload))
		f.close()

func _load_player_save() -> bool:
	var path: String = _get_save_path()
	if not FileAccess.file_exists(path):
		return false
	var f: FileAccess = FileAccess.open(path, FileAccess.READ)
	if f == null:
		return false
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	f.close()
	if typeof(parsed) != TYPE_DICTIONARY:
		return false
	var d: Dictionary = parsed as Dictionary
	player_name = str(d.get("player_name", "Tidewalker"))
	player_class = str(d.get("player_class", "Tide Warrior"))
	player_level = maxi(1, int(d.get("player_level", 1)))
	player_day = maxi(1, int(d.get("player_day", 1)))
	cape_color_id = str(d.get("cape_color_id", "teal"))
	gold = int(d.get("gold", 35))
	max_hp = float(d.get("max_hp", 100.0))
	hp = clampf(float(d.get("hp", max_hp)), 10.0, max_hp)
	max_mp = float(d.get("max_mp", 80.0))
	mp = clampf(float(d.get("mp", max_mp)), 0.0, max_mp)
	sprinkler_bag = int(d.get("sprinkler_bag", 0))
	placed_sprinklers.clear()
	if d.has("placed_sprinklers") and typeof(d["placed_sprinklers"]) == TYPE_ARRAY:
		for item in (d["placed_sprinklers"] as Array):
			if typeof(item) == TYPE_ARRAY and (item as Array).size() >= 2:
				var arr: Array = item as Array
				placed_sprinklers.append(Vector2(float(arr[0]), float(arr[1])))
	if d.has("owned_gear") and typeof(d["owned_gear"]) == TYPE_DICTIONARY:
		owned_gear = (d["owned_gear"] as Dictionary).duplicate()
	if d.has("seeds") and typeof(d["seeds"]) == TYPE_DICTIONARY:
		seeds = (d["seeds"] as Dictionary).duplicate()
	if d.has("harvested") and typeof(d["harvested"]) == TYPE_DICTIONARY:
		harvested = (d["harvested"] as Dictionary).duplicate()
	if d.has("fish_bag") and typeof(d["fish_bag"]) == TYPE_ARRAY:
		fish_bag = (d["fish_bag"] as Array).duplicate()
	if d.has("discovered_hotspots") and typeof(d["discovered_hotspots"]) == TYPE_DICTIONARY:
		discovered_hotspots = (d["discovered_hotspots"] as Dictionary).duplicate()
	if d.has("fish_log") and typeof(d["fish_log"]) == TYPE_DICTIONARY:
		fish_log = (d["fish_log"] as Dictionary).duplicate()
	if d.has("inv") and typeof(d["inv"]) == TYPE_DICTIONARY:
		inv = (d["inv"] as Dictionary).duplicate()
	else:
		inv = {}
	grotto.max_floor_reached = maxi(1, int(d.get("grotto_max_floor", 1)))
	if d.has("raw_cloud_save") and typeof(d["raw_cloud_save"]) == TYPE_DICTIONARY:
		raw_cloud_save = (d["raw_cloud_save"] as Dictionary).duplicate(true)
	else:
		raw_cloud_save = {}
	var restored_layout: Dictionary = TideboundSaveDecoder.decode_save_dict(raw_cloud_save) if not raw_cloud_save.is_empty() else TideboundSaveDecoder.build_default_layout()
	zone = WorldData.ZONE_HOME
	_apply_layout(restored_layout)
	if d.has("farm_life") and typeof(d["farm_life"]) == TYPE_DICTIONARY:
		farm_life.from_save_dict(d["farm_life"] as Dictionary, restored_layout)
	if d.has("npc_quests") and typeof(d["npc_quests"]) == TYPE_DICTIONARY:
		npc_quests.from_save_dict(d["npc_quests"] as Dictionary)
	max_hp = 100.0 + float(player_level - 1) * 5.0 + (30.0 if player_class == "Tide Warrior" else 0.0) + npc_quests.get_hp_bonus()
	hp = clampf(hp, 10.0, max_hp)
	if d.has("plots") and typeof(d["plots"]) == TYPE_ARRAY:
		var saved_plots: Array = d["plots"] as Array
		for i in range(mini(farm_plots.size(), saved_plots.size())):
			var sp: Dictionary = saved_plots[i] as Dictionary
			farm_plots[i]["crop"] = str(sp.get("crop", ""))
			farm_plots[i]["stage"] = int(sp.get("stage", 0))
			farm_plots[i]["watered"] = bool(sp.get("watered", false))
			farm_plots[i]["timer"] = float(sp.get("timer", 0.0))
	return true

# ---------------------------------------------------------------------------
# Input (TouchControls: Thumbstick + Tap-to-Move + Keyboard + Gamepad DeX)
# ---------------------------------------------------------------------------

func _on_world_tapped(screen_pos: Vector2) -> void:
	if flow_state != "play" or modal_panel.visible or fish_state != "idle":
		return
	var world_pos: Vector2 = world_canvas.get_global_transform_with_canvas().affine_inverse() * screen_pos
	if build_mode and (zone == WorldData.ZONE_HOME or zone == WorldData.ZONE_HOUSE):
		var is_house: bool = (zone == WorldData.ZONE_HOUSE)
		var tile: Vector2i = Vector2i.ZERO
		if is_house:
			var origin: Vector2 = IsoRenderer.get_house_origin(active_layout)
			var ts: float = IsoRenderer.house_tile_size()
			tile = Vector2i(floori((world_pos.x - origin.x) / ts), floori((world_pos.y - origin.y) / ts))
		else:
			tile = TideboundSaveDecoder.world_to_tile(world_pos)
		build_hover_tile = tile
		if build_remove_mode:
			var rres: Dictionary = BuildEditor.remove_indoor(active_layout, raw_cloud_save, tile.x, tile.y) if is_house else BuildEditor.remove_outdoor(active_layout, raw_cloud_save, tile.x, tile.y)
			if bool(rres.get("ok", false)):
				var refund: int = int(rres.get("refund", 0))
				gold += refund
				if not is_house:
					farm_plots = active_layout.get("farm_plots", farm_plots) as Array
					iso_renderer.invalidate_cache()
				_play_sfx("harvest")
				_spawn_float(world_pos, "Removed (+%dg)" % refund, Color(1.0, 0.78, 0.56))
				_save_player_save()
			else:
				_show_toast("Nothing removable there (cannot remove the last bed).")
		elif build_selected_id != "":
			var info: Dictionary = BuildEditor.get_item_info(is_house, build_selected_id)
			var cost: int = int(info.get("cost", 0))
			if gold < cost:
				_show_toast("Need %dg to place %s!" % [cost, str(info.get("name", build_selected_id))])
				return
			var pres: Dictionary = BuildEditor.place_indoor(active_layout, raw_cloud_save, build_selected_id, tile.x, tile.y) if is_house else BuildEditor.place_outdoor(active_layout, raw_cloud_save, build_selected_id, tile.x, tile.y)
			if bool(pres.get("ok", false)):
				gold -= int(pres.get("cost", cost))
				if not is_house:
					farm_plots = active_layout.get("farm_plots", farm_plots) as Array
					if build_selected_id == "sprink" or build_selected_id == "sprink2":
						placed_sprinklers.append(Vector2(float(tile.x) * TideboundSaveDecoder.TILE_W, float(tile.y) * TideboundSaveDecoder.TILE_H))
					if build_selected_id in ["cobble", "brick", "plank", "dirt", "sand", "pond", "bridge"]:
						iso_renderer.invalidate_cache()
				_play_sfx("coin")
				_spawn_float(world_pos, "Placed %s!" % str(info.get("name", build_selected_id)), Color(0.56, 0.98, 0.68))
				_save_player_save()
			else:
				_show_toast("Cannot place there: %s" % str(pres.get("reason", "blocked")))
		return
	tap_target_pos = world_pos
	tap_moving = true
	tap_auto_interact = true

func _enter_house() -> void:
	zone = WorldData.ZONE_HOUSE
	var room_sz: Vector2i = active_layout.get("house_room_size", Vector2i(10, 7)) as Vector2i
	var origin: Vector2 = IsoRenderer.get_house_origin(active_layout)
	var ts: float = IsoRenderer.house_tile_size()
	player_pos = origin + Vector2(float(room_sz.x) * 0.5 * ts, (float(room_sz.y) - 0.85) * ts)
	player_facing = Vector2(0.0, -1.0)
	player_facing_dir = "up"
	door_cd = 0.65
	tap_moving = false
	tap_auto_interact = false
	if build_mode:
		build_cat = "Furniture"
		build_remove_mode = false
		_select_first_build_item(true)
		_refresh_build_bar()
	if touch_controls != null:
		touch_controls.reset()
	_sync_camera_limits()
	_show_toast("Stepped inside your cozy cottage. Rest in bed to advance the day!")

func _exit_house() -> void:
	zone = WorldData.ZONE_HOME
	player_pos = _get_landmark("door", WorldData.HOME_COTTAGE_DOOR) + Vector2(0.0, 44.0)
	player_facing = Vector2(0.0, 1.0)
	player_facing_dir = "down"
	door_cd = 0.65
	tap_moving = false
	tap_auto_interact = false
	if build_mode:
		build_cat = "Farm"
		build_remove_mode = false
		_select_first_build_item(false)
		_refresh_build_bar()
	if touch_controls != null:
		touch_controls.reset()
	_sync_camera_limits()
	_show_toast("Stepped outside onto your island.")

func _is_pos_walkable(pos: Vector2) -> bool:
	if zone == WorldData.ZONE_HOME and not active_layout.is_empty():
		return TideboundSaveDecoder.is_walkable_world(active_layout, pos)
	if zone == WorldData.ZONE_HOUSE and not active_layout.is_empty():
		var origin: Vector2 = IsoRenderer.get_house_origin(active_layout)
		var ts: float = IsoRenderer.house_tile_size()
		var local_tile: Vector2 = (pos - origin) / ts
		return TideboundSaveDecoder.is_house_walkable(active_layout, local_tile)
	return WorldData.is_walkable(zone, pos)

# ---------------------------------------------------------------------------
# Main Loop
# ---------------------------------------------------------------------------

func _process(delta: float) -> void:
	game_time += delta
	time_of_day = fmod(time_of_day + delta * 0.018, 24.0)

	if water_bg != null and water_bg.material != null:
		var wmat: ShaderMaterial = water_bg.material as ShaderMaterial
		wmat.set_shader_parameter("time_of_day", time_of_day)
		wmat.set_shader_parameter("is_dungeon", 1.0 if (zone == WorldData.ZONE_DUNGEON or zone == WorldData.ZONE_HOUSE) else 0.0)
	if atmo_rect != null and atmo_rect.material != null:
		var amat: ShaderMaterial = atmo_rect.material as ShaderMaterial
		amat.set_shader_parameter("time_of_day", time_of_day)
		amat.set_shader_parameter("dungeon_mode", 1.0 if (zone == WorldData.ZONE_DUNGEON or zone == WorldData.ZONE_HOUSE) else 0.0)

	for ff in fireflies:
		ff["phase"] = float(ff["phase"]) + delta * float(ff["speed"])

	if touch_controls != null:
		touch_controls.enabled = (flow_state == "play")
		touch_controls.modal_active = modal_panel.visible
		touch_controls.fishing_active = (fish_state != "idle")

	if flow_state != "play":
		var focus_pt: Vector2 = _get_landmark("spawn", Vector2(780.0, 490.0))
		camera.position = Vector2(focus_pt.x + sin(game_time * 0.18) * 110.0, focus_pt.y + cos(game_time * 0.14) * 45.0)
		camera.zoom = camera.zoom.lerp(Vector2(1.02, 1.02), delta * 3.0)
		world_canvas.queue_redraw()
		return

	if hitstop_timer > 0.0:
		hitstop_timer -= delta
		world_canvas.queue_redraw()
		return

	if toast_timer > 0.0:
		toast_timer -= delta
		if toast_timer <= 0.0:
			hud_toast_lbl.text = ""

	mp = minf(max_mp, mp + delta * 4.5)
	if dmg_buff_timer > 0.0:
		dmg_buff_timer = maxf(0.0, dmg_buff_timer - delta)
	_update_farm_coop_and_machines(delta)
	if zone == WorldData.ZONE_HOME and not active_layout.is_empty():
		var fl_events: Array = farm_life.tick(delta, active_layout, player_pos, inv)
		if fl_events.size() > 0:
			_show_toast(str(fl_events[0]))
		npc_quests.update(delta, active_layout, time_of_day)
	_update_player(delta)
	_update_fishing(delta)
	_update_dungeon_enemies(delta)
	_update_vfx(delta)
	_update_camera(delta)
	_update_hud()

	world_canvas.queue_redraw()

func _update_farm_coop_and_machines(delta: float) -> void:
	# Sprinklers auto-water nearby plots!
	for sp in placed_sprinklers:
		var sp_pos: Vector2 = sp as Vector2
		for p in farm_plots:
			if str(p["crop"]) != "" and (p["pos"] as Vector2).distance_to(sp_pos) <= 185.0:
				p["watered"] = true

	var crops: Dictionary = WorldData.get_crops()
	for p in farm_plots:
		var cid: String = str(p["crop"])
		if cid != "" and bool(p["watered"]) and int(p["stage"]) < 2:
			p["timer"] = float(p["timer"]) + delta
			var info: Dictionary = crops.get(cid, TideboundSaveDecoder.get_crop_meta(cid)) as Dictionary
			var grow_sec: float = float(info.get("grow_sec", info.get("secs", 20.0)))
			if float(p["timer"]) >= grow_sec:
				p["stage"] = 2
			elif float(p["timer"]) >= grow_sec * 0.45:
				p["stage"] = 1

	# Island Forge Smelt Timer
	if forge_active and not forge_ready:
		forge_timer -= delta
		if forge_timer <= 0.0:
			forge_timer = 0.0
			forge_ready = true
			_play_sfx("forge_ding")
			_show_toast("Forge Ready! Collect your Reef Ingot (+55g) at the anvil!")

func _update_player(delta: float) -> void:
	if attack_cd > 0.0:
		attack_cd -= delta
	if attack_anim_timer > 0.0:
		attack_anim_timer = maxf(0.0, attack_anim_timer - delta)
	if dash_cd > 0.0:
		dash_cd -= delta
	if hurt_invuln > 0.0:
		hurt_invuln -= delta
	if door_cd > 0.0:
		door_cd = maxf(0.0, door_cd - delta)

	var move_in: Vector2 = Vector2.ZERO
	if fish_state == "idle" and not modal_panel.visible:
		if touch_controls != null:
			move_in = touch_controls.get_move_vector()
		if move_in.length() > 0.08:
			# Manual stick/keyboard/gamepad movement cancels tap-to-move.
			tap_moving = false
			tap_auto_interact = false
		elif tap_moving and not build_mode:
			var to_tap: Vector2 = tap_target_pos - player_pos
			if to_tap.length() <= 16.0:
				tap_moving = false
				if tap_auto_interact:
					tap_auto_interact = false
					var ctx: Dictionary = _get_context_action()
					if str(ctx.get("kind", "")) != "":
						_on_act_pressed()
			else:
				move_in = to_tap.normalized()

	var base_speed: float = 215.0 if player_class == "Reef Ranger" else 188.0
	if dash_timer > 0.0:
		dash_timer -= delta
		move_in = dash_dir
		base_speed = 480.0

	if move_in.length() > 0.08:
		var dir: Vector2 = move_in.normalized()
		player_facing = dir
		if touch_controls != null:
			player_facing_dir = touch_controls.get_facing_4dir(dir)
		else:
			player_facing_dir = ("right" if dir.x >= 0.0 else "left") if absf(dir.x) > absf(dir.y) else ("down" if dir.y >= 0.0 else "up")
		player_is_moving = true
		player_walk_phase += delta * 11.0
		var step: Vector2 = dir * base_speed * delta
		var next_xy: Vector2 = player_pos + step
		var moved: bool = false
		if _is_pos_walkable(next_xy):
			player_pos = next_xy
			moved = true
		else:
			var try_x: Vector2 = player_pos + Vector2(step.x, 0.0)
			var try_y: Vector2 = player_pos + Vector2(0.0, step.y)
			if _is_pos_walkable(try_x):
				player_pos = try_x
				moved = true
			elif _is_pos_walkable(try_y):
				player_pos = try_y
				moved = true
		if not moved and tap_moving:
			tap_moving = false
			if tap_auto_interact:
				tap_auto_interact = false
				var ctx_b: Dictionary = _get_context_action()
				if str(ctx_b.get("kind", "")) != "":
					_on_act_pressed()
		if build_mode and not active_layout.is_empty():
			var front: Vector2 = player_pos + player_facing.normalized() * 40.0
			if zone == WorldData.ZONE_HOUSE:
				var origin: Vector2 = IsoRenderer.get_house_origin(active_layout)
				var ts: float = IsoRenderer.house_tile_size()
				build_hover_tile = Vector2i(floori((front.x - origin.x) / ts), floori((front.y - origin.y) / ts))
			elif zone == WorldData.ZONE_HOME:
				build_hover_tile = TideboundSaveDecoder.world_to_tile(front)
	else:
		player_is_moving = false
		player_walk_phase = 0.0

	# Walk-into-door entry/exit between island and cottage interior
	if door_cd <= 0.0 and player_is_moving and fish_state == "idle" and not modal_panel.visible:
		if zone == WorldData.ZONE_HOME and player_facing_dir == "up":
			var doors: Array = active_layout.get("house_doors", []) as Array
			var near_door: bool = player_pos.distance_to(_get_landmark("door", WorldData.HOME_COTTAGE_DOOR)) < 38.0
			if not near_door:
				for dv in doors:
					if dv is Vector2 and player_pos.distance_to(dv as Vector2) < 38.0:
						near_door = true
						break
			if near_door:
				_enter_house()
		elif zone == WorldData.ZONE_HOUSE and player_facing_dir == "down":
			var rsz: Vector2i = active_layout.get("house_room_size", Vector2i(10, 7)) as Vector2i
			var origin: Vector2 = IsoRenderer.get_house_origin(active_layout)
			var ts: float = IsoRenderer.house_tile_size()
			var exit_pos: Vector2 = origin + Vector2(float(rsz.x) * 0.5 * ts, (float(rsz.y) - 0.15) * ts)
			if player_pos.distance_to(exit_pos) < 42.0:
				_exit_house()

	if zone == WorldData.ZONE_HOME or zone == WorldData.ZONE_ATOLL:
		var desired_dog: Vector2 = player_pos + Vector2(-58.0 if player_facing.x >= 0.0 else 58.0, 14.0)
		if dog_pos.distance_to(desired_dog) > 22.0:
			dog_pos = dog_pos.lerp(desired_dog, clampf(delta * 3.2, 0.0, 1.0))

func _update_camera(delta: float) -> void:
	var target_pos: Vector2 = player_pos
	var target_zoom: float = 1.24
	if fish_state != "idle":
		target_pos = player_pos.lerp(fish_cast_pos, 0.45)
		target_zoom = 1.56
	elif zone == WorldData.ZONE_DUNGEON or zone == WorldData.ZONE_HOUSE:
		target_zoom = 1.15
		if zone == WorldData.ZONE_HOUSE:
			target_pos = Vector2(800.0, 505.0)

	if shake_amt > 0.0:
		shake_amt = maxf(0.0, shake_amt - delta * 26.0)
		target_pos += Vector2(randf_range(-shake_amt, shake_amt), randf_range(-shake_amt, shake_amt))

	camera.position = camera.position.lerp(target_pos, clampf(delta * 8.0, 0.0, 1.0))
	camera.zoom = camera.zoom.lerp(Vector2(target_zoom, target_zoom), clampf(delta * 5.0, 0.0, 1.0))

func _update_vfx(delta: float) -> void:
	for i in range(floating_texts.size() - 1, -1, -1):
		var ft: Dictionary = floating_texts[i] as Dictionary
		ft["life"] = float(ft["life"]) - delta
		ft["pos"] = (ft["pos"] as Vector2) + Vector2(0.0, -34.0 * delta)
		if float(ft["life"]) <= 0.0:
			floating_texts.remove_at(i)

	for i in range(slash_vfx.size() - 1, -1, -1):
		var sv: Dictionary = slash_vfx[i] as Dictionary
		sv["life"] = float(sv["life"]) - delta
		if float(sv["life"]) <= 0.0:
			slash_vfx.remove_at(i)

# ---------------------------------------------------------------------------
# Context Action System (House Interior, Forge, Farming, Eggs, Shop, Boat, Cave)
# ---------------------------------------------------------------------------

func _get_context_action() -> Dictionary:
	if zone == WorldData.ZONE_HOUSE:
		var rsz: Vector2i = active_layout.get("house_room_size", Vector2i(10, 7)) as Vector2i
		var origin: Vector2 = IsoRenderer.get_house_origin(active_layout)
		var ts: float = IsoRenderer.house_tile_size()
		var exit_pos: Vector2 = origin + Vector2(float(rsz.x) * 0.5 * ts, (float(rsz.y) - 0.15) * ts)
		if player_pos.distance_to(exit_pos) < 88.0:
			return {"label": "EXIT HOUSE", "kind": "exit_house"}
		var placed: Array = active_layout.get("house_placed", []) as Array
		for pv in placed:
			if pv is Dictionary:
				var pd: Dictionary = pv as Dictionary
				var pt: String = str(pd.get("t", ""))
				if pt == "bed":
					var bed_p: Vector2 = origin + Vector2((float(pd.get("x", 1)) + float(pd.get("w", 2)) * 0.5) * ts, (float(pd.get("y", 1)) + float(pd.get("h", 2)) * 0.5) * ts)
					if player_pos.distance_to(bed_p) < 105.0:
						return {"label": "SLEEP (NEXT DAY)", "kind": "sleep"}
		if player_pos.distance_to(origin + Vector2(float(rsz.x) * 0.5 * ts, 1.5 * ts)) < 95.0:
			return {"label": "REST / WARM UP", "kind": "hearth"}
		return {"label": "", "kind": ""}

	if zone == WorldData.ZONE_HOME:
		var door_p: Vector2 = _get_landmark("door", WorldData.HOME_COTTAGE_DOOR)
		if player_pos.distance_to(door_p) < 92.0:
			return {"label": "ENTER HOUSE", "kind": "enter_house"}
		var doors: Array = active_layout.get("house_doors", []) as Array
		for dv in doors:
			if dv is Vector2 and player_pos.distance_to(dv as Vector2) < 82.0:
				return {"label": "ENTER HOUSE", "kind": "enter_house"}
		if player_pos.distance_to(_get_landmark("cave", WorldData.HOME_CAVE_PORTAL)) < 105.0:
			return {"label": "ENTER GROTTO", "kind": "enter_dungeon"}
		if player_pos.distance_to(_get_landmark("stall", WorldData.HOME_STALL_POS)) < 105.0:
			return {"label": "MIRA'S SHOP", "kind": "shop"}
		if player_pos.distance_to(_get_landmark("boat_interact", WorldData.HOME_BOAT_INTERACT)) < 115.0:
			return {"label": "SAIL ATOLL", "kind": "sail_atoll"}
		if player_pos.distance_to(_get_landmark("forge", WorldData.HOME_FORGE_POS)) < 92.0:
			if forge_ready:
				return {"label": "COLLECT BAR", "kind": "forge_collect"}
			elif not forge_active:
				return {"label": "SMELT BAR", "kind": "forge_start"}
			else:
				return {"label": "SMELTING...", "kind": "forge_wait"}
		if active_layout.has("landmarks") and (active_layout["landmarks"] as Dictionary).has("stove"):
			if player_pos.distance_to(_get_landmark("stove", Vector2(-9999, -9999))) < 92.0:
				return {"label": "COOK MEAL", "kind": "cook"}
		if active_layout.has("landmarks") and (active_layout["landmarks"] as Dictionary).has("bin"):
			if player_pos.distance_to(_get_landmark("bin", Vector2(-9999, -9999))) < 92.0:
				return {"label": "SHIP ALL", "kind": "ship_bin"}

		# Nearby NPC
		var near_npc: String = npc_quests.get_nearest_npc(player_pos, 84.0)
		if near_npc != "":
			var ninfo: Dictionary = NpcQuestSystem.NPCS.get(near_npc, {}) as Dictionary
			return {"label": "TALK: " + str(ninfo.get("name", near_npc)).to_upper(), "kind": "npc", "npc_id": near_npc}

		# Nearby Animal (collect / feed / pet)
		var anim_act: Dictionary = farm_life.get_nearest_animal_action(player_pos, 80.0)
		if bool(anim_act.get("ok", false)):
			return {"label": str(anim_act["label"]).to_upper(), "kind": "animal", "index": int(anim_act["index"])}

		# Nearby Machine / Beehive / Order Board in decoded objects
		var objs: Array = active_layout.get("objects", []) as Array
		for ov in objs:
			if ov is Dictionary:
				var od: Dictionary = ov as Dictionary
				var ot: String = str(od.get("t", ""))
				var op: Vector2 = od.get("foot_pos", od.get("pos", Vector2(-9999, -9999))) as Vector2
				if player_pos.distance_to(op) < 76.0:
					if ot == "oboard":
						return {"label": "ORDER BOARD", "kind": "orders"}
					elif bool(od.get("mach", false)) or ot == "beehive" or FarmLifeSystem.MACHINE_RECIPES.has(ot):
						var mkey: String = "%d,%d" % [int(od.get("x", 0)), int(od.get("y", 0))]
						var mst: Dictionary = farm_life.get_machine_status(mkey)
						var mlabel: String = "COLLECT " + ot.to_upper() if bool(mst.get("ready", false)) else ot.to_upper()
						return {"label": mlabel, "kind": "machine", "key": mkey, "mach_id": ot}

		var best_plot: Dictionary = {}
		var best_d: float = 82.0
		for p in farm_plots:
			var d: float = player_pos.distance_to(p["pos"] as Vector2)
			if d < best_d:
				best_d = d
				best_plot = p as Dictionary
		if not best_plot.is_empty():
			var cid: String = str(best_plot["crop"])
			if cid == "":
				return {"label": "PLANT SEED", "kind": "plant", "plot": best_plot}
			elif int(best_plot["stage"]) >= 2:
				return {"label": "HARVEST", "kind": "harvest", "plot": best_plot}
			elif not bool(best_plot["watered"]):
				return {"label": "WATER", "kind": "water", "plot": best_plot}
			else:
				return {"label": "GROWING...", "kind": "growing", "plot": best_plot}

	elif zone == WorldData.ZONE_ATOLL:
		if player_pos.distance_to(WorldData.ATOLL_BOAT_INTERACT) < 110.0:
			return {"label": "SAIL HOME", "kind": "sail_home"}
		if player_pos.distance_to(WorldData.ATOLL_CAVE_PORTAL) < 95.0:
			return {"label": "ENTER GROTTO", "kind": "enter_dungeon"}

	elif zone == WorldData.ZONE_DUNGEON:
		if grotto.is_near_stairs(player_pos):
			return {"label": "DESCEND B%d" % (grotto.current_floor + 1), "kind": "descend_grotto"}
		if player_pos.distance_to(WorldData.DUNGEON_EXIT_PORTAL) < 100.0:
			return {"label": "EXIT CAVE", "kind": "exit_dungeon"}

	return {"label": "", "kind": ""}

func _on_act_pressed() -> void:
	if flow_state != "play" or modal_panel.visible or fish_state != "idle":
		return
	var act: Dictionary = _get_context_action()
	var kind: String = str(act.get("kind", ""))
	if kind == "":
		_show_toast("Walk near cottage door, NPCs, animals, machines, stove, shop, forge, cave, or pier!")
		return

	if kind == "enter_house":
		_enter_house()
	elif kind == "exit_house":
		_exit_house()
	elif kind == "sleep":
		player_day += 1
		time_of_day = 7.0
		hp = max_hp
		mp = max_mp
		npc_quests.on_new_day()
		for p in farm_plots:
			if str(p["crop"]) != "" and bool(p["watered"]):
				p["stage"] = 2
		_play_sfx("catch")
		_spawn_float(player_pos, "Day " + str(player_day) + "!", Color(1.0, 0.92, 0.56))
		_show_toast("Good morning! Day %d — HP/MP restored, new daily orders & crops matured!" % player_day)
		_save_player_save()
	elif kind == "hearth":
		hp = max_hp
		mp = max_mp
		_play_sfx("harvest")
		_spawn_float(player_pos, "Warmed & Restored!", Color(1.0, 0.72, 0.36))
	elif kind == "forge_start":
		forge_active = true
		forge_ready = false
		forge_timer = 22.0
		_play_sfx("forge_ding")
		_spawn_float(_get_landmark("forge", WorldData.HOME_FORGE_POS), "Smelting (22s)...", Color(1.0, 0.66, 0.28))
		_show_toast("Forge started! Come back in 22s to collect your Reef Ingot (+55g).")
	elif kind == "forge_collect":
		forge_active = false
		forge_ready = false
		gold += 55
		_play_sfx("coin")
		_spawn_float(_get_landmark("forge", WorldData.HOME_FORGE_POS), "+55g Reef Ingot!", Color(1.0, 0.92, 0.36))
		_show_toast("Collected Reef Ingot for +55g!")
		_save_player_save()
	elif kind == "shop":
		_open_shop_modal()
	elif kind == "cook":
		_open_cooking_modal()
	elif kind == "ship_bin":
		var sv: int = _compute_sell_value()
		if sv <= 0:
			_show_toast("Nothing to ship! Harvest crops, collect eggs/milk/wool, or craft goods first.")
		else:
			_on_sell_all_pressed()
	elif kind == "orders":
		_open_quests_orders_modal()
	elif kind == "npc":
		_open_npc_modal(str(act["npc_id"]))
	elif kind == "animal":
		var ares: Dictionary = farm_life.interact_animal(int(act["index"]), inv)
		if bool(ares.get("ok", false)):
			_play_sfx("harvest")
			_spawn_float(player_pos, str(ares["msg"]), Color(1.0, 0.95, 0.65))
			_show_toast(str(ares["msg"]))
			_save_player_save()
		else:
			_show_toast(str(ares.get("msg", "")))
	elif kind == "machine":
		var mkey: String = str(act["key"])
		var mid: String = str(act["mach_id"])
		var mst: Dictionary = farm_life.get_machine_status(mkey)
		if bool(mst.get("ready", false)):
			var col_r: Dictionary = farm_life.collect_machine(mkey, inv)
			if bool(col_r.get("ok", false)):
				_play_sfx("harvest")
				_spawn_float(player_pos, "+%d %s" % [int(col_r["out_qty"]), str(col_r["out_item"]).capitalize()], Color(0.56, 0.98, 0.68))
				_show_toast("Collected %d× %s!" % [int(col_r["out_qty"]), str(col_r["out_item"]).capitalize()])
				_save_player_save()
		else:
			_open_machine_modal(mkey, mid)
	elif kind == "plant":
		var p: Dictionary = act["plot"] as Dictionary
		var chosen: String = ""
		for ck in ["pumpkin", "carrot", "turnip"]:
			if int(seeds.get(ck, 0)) > 0:
				chosen = ck
				break
		if chosen == "":
			_show_toast("Out of seeds! Buy more at Mira's Harbor Stall.")
			return
		seeds[chosen] = int(seeds[chosen]) - 1
		p["crop"] = chosen
		p["stage"] = 0
		p["watered"] = true
		p["timer"] = 0.0
		npc_quests.add_stat("planted", 1)
		_play_sfx("harvest")
		_spawn_float(p["pos"] as Vector2, "Planted & Watered!", Color(0.55, 0.94, 0.65))
		_save_player_save()
	elif kind == "water":
		var p: Dictionary = act["plot"] as Dictionary
		p["watered"] = true
		npc_quests.add_stat("watered", 1)
		_play_sfx("harvest")
		_spawn_float(p["pos"] as Vector2, "Watered!", Color(0.45, 0.85, 1.0))
	elif kind == "harvest":
		var p: Dictionary = act["plot"] as Dictionary
		var cid: String = str(p["crop"])
		inv[cid] = int(inv.get(cid, 0)) + 1
		p["crop"] = ""
		p["stage"] = 0
		p["watered"] = false
		p["timer"] = 0.0
		_play_sfx("harvest")
		var cname: String = str((WorldData.get_crops().get(cid, TideboundSaveDecoder.get_crop_meta(cid)) as Dictionary).get("name", cid.capitalize()))
		_spawn_float(p["pos"] as Vector2, "+1 " + cname, Color(1.0, 0.86, 0.42))
		_show_toast("Harvested " + cname + "! Sell, cook, gift, or process in machines.")
		_save_player_save()
	elif kind == "sail_atoll":
		if not bool(owned_gear.get("boat_rig", false)):
			_show_toast("Boat needs Sailboat Rigging (200g) from Mira's Stall first!")
			return
		zone = WorldData.ZONE_ATOLL
		player_pos = WorldData.ATOLL_SPAWN
		dog_pos = player_pos + Vector2(-48.0, 12.0)
		tap_moving = false
		_sync_camera_limits()
		_show_toast("Arrived at Coral Reef Atoll! Discover 3 rare reef fishing hotspots!")
		_save_player_save()
	elif kind == "sail_home":
		zone = WorldData.ZONE_HOME
		player_pos = _get_landmark("boat_interact", WorldData.HOME_BOAT_INTERACT)
		dog_pos = player_pos + Vector2(-48.0, 12.0)
		tap_moving = false
		_sync_camera_limits()
		_show_toast("Sailed back to your island!")
		_save_player_save()
	elif kind == "enter_dungeon":
		_open_grotto_picker_modal()
	elif kind == "descend_grotto":
		_enter_grotto_floor(grotto.current_floor + 1)
	elif kind == "exit_dungeon":
		zone = WorldData.ZONE_HOME
		player_pos = _get_landmark("cave", WorldData.HOME_CAVE_PORTAL) + Vector2(20.0, 55.0)
		dog_pos = player_pos + Vector2(-45.0, 16.0)
		tap_moving = false
		_sync_camera_limits()
		_show_toast("Returned safely to your island!")
		_save_player_save()

# ---------------------------------------------------------------------------
# Immersive Tug-of-War Fishing
# ---------------------------------------------------------------------------

func _on_fish_btn_down() -> void:
	if flow_state != "play" or modal_panel.visible:
		return
	if fish_state == "idle":
		if not bool(owned_gear.get("bamboo_rod", false)) and not bool(owned_gear.get("tide_rod", false)):
			_show_toast("Buy a Bamboo Fishing Rod (120g) at Mira's Stall first!")
			return
		var check: Dictionary = TideboundSaveDecoder.get_nearby_water_cast(active_layout, player_pos) if (zone == WorldData.ZONE_HOME and not active_layout.is_empty()) else WorldData.get_nearby_water_cast(zone, player_pos)
		if not bool(check.get("can_fish", false)):
			_show_toast("Walk up to any beach shoreline or wooden pier to cast!")
			return
		fish_cast_pos = check["cast_pos"] as Vector2
		player_facing = (fish_cast_pos - player_pos).normalized()
		fish_state = "cast"
		fish_wait_timer = randf_range(1.6, 3.4)
		fish_reeling = false
		fish_hud.visible = true
		fish_status_lbl.text = "Line cast... wait for a bite!"
		_vibrate(35)
	elif fish_state == "bite":
		fish_state = "fight"
		fish_progress = 0.34
		fish_tension = 0.22
		fish_thrashing = false
		fish_thrash_timer = randf_range(1.1, 2.0)
		fish_reeling = true
		_vibrate(110)
		_play_sfx("bite")
		shake_amt = 6.0
		_spawn_float(fish_cast_pos, "HOOKED!", Color(1.0, 0.90, 0.35))
	elif fish_state == "fight":
		fish_reeling = true

func _on_fish_btn_up() -> void:
	fish_reeling = false

func _cancel_fishing() -> void:
	fish_state = "idle"
	fish_reeling = false
	fish_hud.visible = false

func _roll_fish_for_spot() -> Dictionary:
	var rod_bonus: float = 0.22 if bool(owned_gear.get("tide_rod", false)) else 0.0
	var class_bonus: float = 0.12 if player_class == "Reef Ranger" else 0.0
	for hs in WorldData.get_hotspots():
		if str(hs["zone"]) == zone:
			var hpos: Vector2 = hs["pos"] as Vector2
			if player_pos.distance_to(hpos) <= float(hs["radius"]) or fish_cast_pos.distance_to(hpos) <= float(hs["radius"]):
				var hid: String = str(hs["id"])
				if not discovered_hotspots.has(hid):
					discovered_hotspots[hid] = str(hs["name"])
					_show_toast("NEW HOTSPOT DISCOVERED: " + str(hs["name"]) + "!")
				if randf() < (0.58 + rod_bonus + class_bonus):
					return {"name": str(hs["fish"]), "value": int(hs["value"]), "difficulty": float(hs["difficulty"]), "hotspot": str(hs["name"])}
	var pool: Array = WorldData.get_common_fish(zone)
	var pick: Dictionary = pool[randi() % pool.size()] as Dictionary
	return {"name": str(pick["name"]), "value": int(pick["value"]), "difficulty": float(pick["difficulty"]), "hotspot": ""}

func _update_fishing(delta: float) -> void:
	if fish_state == "idle":
		return
	fish_splash_phase += delta * 9.0
	if fish_haptic_cd > 0.0:
		fish_haptic_cd -= delta

	if fish_state == "cast":
		fish_wait_timer -= delta
		fish_prog_fill.anchor_right = 0.0
		fish_tens_fill.anchor_right = 0.0
		if fish_wait_timer <= 0.0:
			fish_current = _roll_fish_for_spot()
			fish_state = "bite"
			fish_bite_window = 1.65
			fish_status_lbl.text = "BITE! TAP HOOK! NOW!"
			_vibrate(175)
			_play_sfx("bite")
			shake_amt = 5.0
			_spawn_float(fish_cast_pos, "BITE!!", Color(1.0, 0.85, 0.25))
	elif fish_state == "bite":
		fish_bite_window -= delta
		if fish_bite_window <= 0.0:
			_show_toast("The fish slipped off the hook!")
			_cancel_fishing()
	elif fish_state == "fight":
		var diff: float = float(fish_current.get("difficulty", 1.0))
		var rod_power: float = 1.32 if bool(owned_gear.get("tide_rod", false)) else 1.0
		fish_thrash_timer -= delta
		if fish_thrash_timer <= 0.0:
			fish_thrashing = not fish_thrashing
			fish_thrash_timer = randf_range(0.85, 1.55) if fish_thrashing else randf_range(1.2, 2.2)
			if fish_thrashing:
				_vibrate(75)

		if fish_reeling:
			if fish_thrashing:
				fish_tension += delta * 0.62 * diff
				fish_progress += delta * 0.05 * rod_power
				if fish_haptic_cd <= 0.0:
					_vibrate(45)
					fish_haptic_cd = 0.16
			else:
				fish_progress += delta * 0.28 * rod_power / maxf(0.85, diff * 0.85)
				fish_tension += delta * 0.14
				if fish_haptic_cd <= 0.0:
					_vibrate(20)
					fish_haptic_cd = 0.24
		else:
			fish_tension -= delta * 0.42
			fish_progress -= delta * (0.14 if fish_thrashing else 0.07) * diff

		fish_tension = clampf(fish_tension, 0.0, 1.0)
		fish_progress = clampf(fish_progress, 0.0, 1.0)
		fish_prog_fill.anchor_right = fish_progress
		fish_tens_fill.anchor_right = fish_tension
		fish_tens_fill.color = Color(0.98, 0.22, 0.22) if fish_tension > 0.72 else Color(0.98, 0.72, 0.24)
		fish_status_lbl.text = "FISH THRASHING! LET GO!" if fish_thrashing else "HOLD REEL! Pull it in!"

		if fish_tension >= 1.0:
			_vibrate(140)
			_show_toast("Line snapped! Let go when the fish thrashes.")
			_cancel_fishing()
		elif fish_progress <= 0.0:
			_show_toast("The fish got away!")
			_cancel_fishing()
		elif fish_progress >= 1.0:
			var fname: String = str(fish_current.get("name", "Fish"))
			var fval: int = int(fish_current.get("value", 30))
			fish_bag.append({"name": fname, "value": fval})
			fish_log[fname] = int(fish_log.get(fname, 0)) + 1
			_vibrate(95)
			_play_sfx("catch")
			_spawn_float(player_pos, "Caught " + fname + "!", Color(0.45, 0.98, 0.72))
			_show_toast("Caught " + fname + " (worth " + str(fval) + "g at Mira's Stall)!")
			_cancel_fishing()
			_save_player_save()

func _vibrate(ms: int) -> void:
	if OS.has_feature("mobile") or OS.get_name() == "Android":
		Input.vibrate_handheld(ms)

# ---------------------------------------------------------------------------
# Dungeon Combat
# ---------------------------------------------------------------------------

func _apply_grotto_attack_result(res: Dictionary) -> void:
	if bool(res.get("hit_any", false)):
		hitstop_timer = 0.035
		shake_amt = 7.0
		_vibrate(40)
	var gold_g: int = int(res.get("gold_gained", 0))
	if gold_g > 0:
		if player_class == "Tide Mage":
			gold_g = int(round(float(gold_g) * 1.15))
		gold += gold_g
		_play_sfx("coin")
		_spawn_float(player_pos + Vector2(0.0, -40.0), "+%dg!" % gold_g, Color(1.0, 0.92, 0.30))
	var drops: Dictionary = res.get("drops", {}) as Dictionary
	for dk in drops.keys():
		var qty: int = int(drops[dk])
		inv[dk] = int(inv.get(dk, 0)) + qty
		_spawn_float(player_pos + Vector2(0.0, -60.0), "+%d %s" % [qty, str(dk).capitalize()], Color(0.58, 0.96, 0.72))
	if bool(res.get("boss_killed", false)):
		npc_quests.add_stat("boss_wins", 1)
		_grant_xp(80)
		_show_toast("BOSS DEFEATED! Floor B%d cleared — descend via the glowing stairs!" % grotto.current_floor)
	elif bool(res.get("cleared_now", false)):
		_grant_xp(35)
		_show_toast("Grotto B%d cleared! Step into the cyan stairs to descend to B%d!" % [grotto.current_floor, grotto.current_floor + 1])
	if gold_g > 0 or not drops.is_empty():
		_save_player_save()

func _on_attack_pressed() -> void:
	if flow_state != "play" or modal_panel.visible or fish_state != "idle" or attack_cd > 0.0:
		return
	attack_cd = 0.34
	attack_anim_timer = attack_anim_duration
	_play_sfx("slash")
	var has_coral: bool = bool(owned_gear.get("coral_blade", false))
	var dmg: float = (28.0 if has_coral else 16.0) + npc_quests.get_damage_bonus()
	if player_class == "Tide Warrior":
		dmg += 5.0
	if dmg_buff_timer > 0.0:
		dmg *= 1.30
	var reach: float = 115.0 if has_coral else 92.0
	var slash_pos: Vector2 = player_pos + player_facing.normalized() * 44.0
	slash_vfx.append({
		"pos": slash_pos, "angle": player_facing.angle(), "radius": reach * 0.55,
		"life": 0.18, "max_life": 0.18,
		"color": Color(0.45, 0.96, 1.0) if has_coral else Color(1.0, 0.92, 0.62)
	})
	if zone != WorldData.ZONE_DUNGEON:
		return
	var res: Dictionary = grotto.apply_player_attack(slash_pos, player_facing, reach, dmg, false, player_class)
	_apply_grotto_attack_result(res)

func _on_skill_pressed() -> void:
	if flow_state != "play" or modal_panel.visible or fish_state != "idle" or attack_cd > 0.0 or zone != WorldData.ZONE_DUNGEON:
		return
	if mp < 25.0:
		_show_toast("Need 25 MP for class skill!")
		return
	mp -= 25.0
	attack_cd = 0.45
	attack_anim_timer = attack_anim_duration
	_play_sfx("slash")
	var has_coral: bool = bool(owned_gear.get("coral_blade", false))
	var dmg: float = (34.0 if has_coral else 22.0) + npc_quests.get_damage_bonus()
	if player_class == "Tide Mage":
		dmg += 10.0
	elif player_class == "Tide Warrior":
		dmg += 8.0
	if dmg_buff_timer > 0.0:
		dmg *= 1.30
	var reach: float = 165.0
	var skill_col: Color = Color(0.45, 0.72, 1.0) if player_class == "Tide Mage" else (Color(1.0, 0.52, 0.28) if player_class == "Tide Warrior" else Color(0.42, 0.96, 0.76))
	slash_vfx.append({
		"pos": player_pos, "angle": 0.0, "radius": reach * 0.65,
		"life": 0.28, "max_life": 0.28,
		"color": skill_col
	})
	_spawn_float(player_pos, "SKILL!", skill_col)
	var res: Dictionary = grotto.apply_player_attack(player_pos, player_facing, reach, dmg, true, player_class)
	_apply_grotto_attack_result(res)

func _on_dash_pressed() -> void:
	if flow_state != "play" or modal_panel.visible or fish_state != "idle" or dash_cd > 0.0 or mp < 12.0:
		return
	mp -= 12.0
	dash_cd = 1.15
	dash_timer = 0.18
	dash_dir = player_facing.normalized()
	hurt_invuln = 0.28
	_play_sfx("slash")
	_spawn_float(player_pos, "DASH!", Color(0.65, 0.85, 1.0))

func _update_dungeon_enemies(delta: float) -> void:
	if zone != WorldData.ZONE_DUNGEON:
		return
	var ures: Dictionary = grotto.update(delta, player_pos, hurt_invuln)
	if bool(ures.get("cleared_now", false)):
		_show_toast("Grotto B%d cleared! Step into the cyan stairs to descend!" % grotto.current_floor)
	var edmg: float = float(ures.get("player_damage", 0.0))
	if edmg > 0.0 and hurt_invuln <= 0.0:
		hurt_invuln = 0.65
		hp = maxf(0.0, hp - edmg)
		shake_amt = 10.0
		_vibrate(95)
		_spawn_float(player_pos, "-%d HP" % int(round(edmg)), Color(1.0, 0.30, 0.30))
		if hp <= 0.0:
			hp = max_hp * 0.6
			zone = WorldData.ZONE_HOME
			player_pos = _get_landmark("spawn", WorldData.HOME_SPAWN)
			_sync_camera_limits()
			_show_toast("Knocked out in Grotto B%d! Rested back at your cottage." % grotto.current_floor)
			_save_player_save()

# ---------------------------------------------------------------------------
# Shop / Bag / Fish Log Modals
# ---------------------------------------------------------------------------

func _clear_modal_list() -> void:
	for ch in modal_list.get_children():
		ch.queue_free()

func _open_shop_modal() -> void:
	_clear_modal_list()
	modal_title.text = "Mira's Harbor Stall  •  Gold: " + str(gold) + "g"

	var sell_total: int = _compute_sell_value()
	var sell_btn: Button = Button.new()
	if sell_total > 0:
		sell_btn.text = "Sell All Crops, Eggs & Fish (+" + str(sell_total) + "g)"
		_style_button(sell_btn, Color(0.18, 0.56, 0.36, 0.96), Color(0.56, 0.96, 0.72))
		sell_btn.pressed.connect(_on_sell_all_pressed)
	else:
		sell_btn.text = "Bag Empty — Harvest crops, collect eggs, or catch fish to sell!"
		_style_button(sell_btn, Color(0.22, 0.20, 0.28, 0.85), Color(0.50, 0.48, 0.60))
	sell_btn.custom_minimum_size = Vector2(0.0, 46.0)
	modal_list.add_child(sell_btn)

	for item in WorldData.get_shop_items():
		var iid: String = str(item["id"])
		var itype: String = str(item["type"])
		var cost: int = int(item["cost"])
		var already: bool = (itype == "gear" and bool(owned_gear.get(iid, false)))

		var row: HBoxContainer = HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		modal_list.add_child(row)

		var lbl: Label = Label.new()
		lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		lbl.text = str(item["name"]) + " — " + str(item["desc"])
		lbl.add_theme_font_size_override("font_size", 14)
		row.add_child(lbl)

		var b: Button = Button.new()
		b.custom_minimum_size = Vector2(118.0, 40.0)
		if already:
			b.text = "OWNED"
			b.disabled = true
			_style_button(b, Color(0.20, 0.34, 0.24, 0.85), Color(0.45, 0.75, 0.55))
		else:
			b.text = "Buy " + str(cost) + "g"
			_style_button(b, Color(0.74, 0.46, 0.18, 0.96), Color(1.0, 0.86, 0.48))
			b.pressed.connect(_on_buy_item.bind(item))
		row.add_child(b)

	modal_panel.visible = true

const INV_SELL_PRICES: Dictionary = {
	"turnip": 24, "carrot": 32, "pumpkin": 48, "sunfruit": 36, "corn": 30,
	"tomato": 34, "strawberry": 45, "banana": 42, "coconut": 50, "orange": 44,
	"pepper": 46, "aloe": 38, "egg": 26, "gegg": 80, "milk": 58, "wool": 92,
	"jam": 95, "juice": 60, "cheese": 185, "cloth": 300, "honey": 85,
	"gel": 14, "shell": 18, "wing": 22, "coral": 34, "core": 55, "fang": 48,
	"pearl": 95, "ink": 40, "lantern": 75, "scale": 140, "heart": 220, "berry": 20, "fish": 32, "sardine": 20
}

func _compute_sell_value() -> int:
	var total: int = 0
	var crops: Dictionary = WorldData.get_crops()
	for ck in ["turnip", "carrot", "pumpkin"]:
		var qty: int = int(harvested.get(ck, 0))
		if qty > 0:
			var info: Dictionary = crops.get(ck, {}) as Dictionary
			total += qty * int(info.get("sell", 30))
	total += int(harvested.get("egg", 0)) * 22
	for ik in inv.keys():
		var q: int = int(inv.get(ik, 0))
		if q > 0 and INV_SELL_PRICES.has(ik):
			total += q * int(INV_SELL_PRICES[ik])
	for fb in fish_bag:
		total += int((fb as Dictionary).get("value", 25))
	return int(round(float(total) * npc_quests.get_gold_multiplier()))

func _count_sell_items() -> int:
	var cnt: int = 0
	for k in harvested.keys():
		cnt += int(harvested[k])
	for ik in inv.keys():
		if INV_SELL_PRICES.has(ik):
			cnt += int(inv[ik])
	cnt += fish_bag.size()
	return cnt

func _on_sell_all_pressed() -> void:
	var earned: int = _compute_sell_value()
	if earned <= 0:
		return
	var shipped_cnt: int = _count_sell_items()
	gold += earned
	harvested = {"turnip": 0, "carrot": 0, "pumpkin": 0, "egg": 0}
	for ik in inv.keys():
		if INV_SELL_PRICES.has(ik):
			inv[ik] = 0
	fish_bag.clear()
	npc_quests.add_stat("shipped", maxi(1, shipped_cnt))
	_play_sfx("coin")
	_save_player_save()
	_show_toast("Sold everything for +%dg!" % earned)
	if modal_panel.visible:
		_open_shop_modal()

func _on_buy_item(item: Dictionary) -> void:
	var cost: int = int(item["cost"])
	if str(item.get("type", "")) == "seed":
		cost = maxi(1, int(round(float(cost) * npc_quests.get_seed_discount())))
	if gold < cost:
		_show_toast("Not enough gold! Earn more by farming, smelting, or clearing the Grotto.")
		return
	gold -= cost
	var iid: String = str(item["id"])
	var itype: String = str(item["type"])
	if itype == "gear":
		owned_gear[iid] = true
		_show_toast("Purchased " + str(item["name"]) + "!")
	elif itype == "placeable":
		sprinkler_bag += 1
		_show_toast("Bought Reef Sprinkler! Tap 'Sprink' on the bottom hotbar near your farm to place it.")
	else:
		var ck: String = str(item["crop"])
		seeds[ck] = int(seeds.get(ck, 0)) + int(item.get("qty", 3))
		_show_toast("Bought " + str(item["name"]) + "!")
	_play_sfx("coin")
	_save_player_save()
	_open_shop_modal()

func _open_fish_log_modal() -> void:
	_clear_modal_list()
	modal_title.text = "Fish & Hidden Hotspot Log (" + str(discovered_hotspots.size()) + "/6 Hotspots)"

	var hs_hdr: Label = Label.new()
	hs_hdr.text = "Hidden Fishing Hotspots (Fish near shorelines & piers to discover!):"
	hs_hdr.add_theme_font_size_override("font_size", 15)
	hs_hdr.add_theme_color_override("font_color", Color(0.56, 0.92, 1.0))
	modal_list.add_child(hs_hdr)

	for hs in WorldData.get_hotspots():
		var hid: String = str(hs["id"])
		var found: bool = discovered_hotspots.has(hid)
		var l: Label = Label.new()
		var zlabel: String = "Saltwater Isle" if str(hs["zone"]) == WorldData.ZONE_HOME else "Coral Reef Atoll"
		if found:
			l.text = "★ " + str(hs["name"]) + " (" + zlabel + ") — Rare Catch: " + str(hs["fish"]) + " (" + str(hs["value"]) + "g)"
			l.add_theme_color_override("font_color", Color(1.0, 0.92, 0.56))
		else:
			l.text = "☆ ??? Undiscovered Hotspot (" + zlabel + ")"
			l.add_theme_color_override("font_color", Color(0.68, 0.72, 0.80))
		modal_list.add_child(l)

	var c_hdr: Label = Label.new()
	c_hdr.text = "\nCaught Species:"
	c_hdr.add_theme_font_size_override("font_size", 15)
	c_hdr.add_theme_color_override("font_color", Color(0.56, 0.96, 0.72))
	modal_list.add_child(c_hdr)

	if fish_log.is_empty():
		var empty_l: Label = Label.new()
		empty_l.text = "No fish caught yet. Buy a Bamboo Rod (120g) at Mira's Stall and cast from any shore!"
		modal_list.add_child(empty_l)
	else:
		for fname in fish_log.keys():
			var fl: Label = Label.new()
			fl.text = "• " + str(fname) + "  ×" + str(fish_log[fname])
			modal_list.add_child(fl)

	modal_panel.visible = true

# ---------------------------------------------------------------------------
# Milestone B: Build Editor, Quests/Orders, Animals, NPCs, Machines, Cooking, Grotto
# ---------------------------------------------------------------------------

func _toggle_build_mode() -> void:
	if zone != WorldData.ZONE_HOME and zone != WorldData.ZONE_HOUSE:
		_show_toast("Build mode works on your Island or inside your Cottage!")
		return
	build_mode = not build_mode
	tap_moving = false
	tap_auto_interact = false
	if build_mode:
		var is_house: bool = (zone == WorldData.ZONE_HOUSE)
		var cats: Array[String] = BuildEditor.get_categories(is_house)
		if not cats.has(build_cat):
			build_cat = cats[0] if cats.size() > 0 else "Remove"
		build_remove_mode = (build_cat == "Remove")
		_select_first_build_item(is_house)
		_refresh_build_bar()
		if build_bar != null:
			build_bar.visible = true
		_show_toast("Build Mode ON — Tap any tile to %s!" % ("remove" if build_remove_mode else "place " + build_selected_id))
	else:
		if build_bar != null:
			build_bar.visible = false
		_show_toast("Build Mode closed.")

func _select_first_build_item(is_house: bool) -> void:
	if build_remove_mode:
		build_selected_id = ""
		return
	for e_var in BuildEditor.get_catalog(is_house):
		var e: Dictionary = e_var as Dictionary
		if str(e.get("cat", "")) == build_cat:
			build_selected_id = str(e.get("id", ""))
			return

func _refresh_build_bar() -> void:
	if build_cat_row == null or build_item_row == null:
		return
	for ch in build_cat_row.get_children():
		ch.queue_free()
	for ch in build_item_row.get_children():
		ch.queue_free()
	var is_house: bool = (zone == WorldData.ZONE_HOUSE)
	for cat in BuildEditor.get_categories(is_house):
		var cb: Button = Button.new()
		cb.text = cat
		cb.custom_minimum_size = Vector2(78.0, 30.0)
		var active: bool = (cat == build_cat)
		_style_button(cb, Color(0.76, 0.48, 0.18, 0.98) if active else Color(0.18, 0.16, 0.28, 0.92), Color(1.0, 0.90, 0.56) if active else Color(0.56, 0.54, 0.72))
		cb.pressed.connect(func() -> void:
			build_cat = cat
			build_remove_mode = (cat == "Remove")
			_select_first_build_item(is_house)
			_refresh_build_bar()
		)
		build_cat_row.add_child(cb)
	if build_remove_mode:
		var rl: Label = Label.new()
		rl.text = "Tap any placed object, tile, plot, or furniture to remove it (50% refund)."
		rl.add_theme_font_size_override("font_size", 13)
		rl.add_theme_color_override("font_color", Color(1.0, 0.68, 0.68))
		build_item_row.add_child(rl)
		return
	for e_var in BuildEditor.get_catalog(is_house):
		var e: Dictionary = e_var as Dictionary
		if str(e.get("cat", "")) != build_cat:
			continue
		var iid: String = str(e.get("id", ""))
		var ib: Button = Button.new()
		ib.text = "%s (%dg)" % [str(e.get("name", iid)), int(e.get("cost", 0))]
		ib.custom_minimum_size = Vector2(104.0, 34.0)
		var sel: bool = (iid == build_selected_id and not build_remove_mode)
		_style_button(ib, Color(0.18, 0.54, 0.40, 0.98) if sel else Color(0.16, 0.20, 0.30, 0.92), Color(0.62, 1.0, 0.76) if sel else Color(0.52, 0.62, 0.78))
		ib.pressed.connect(func() -> void:
			build_selected_id = iid
			build_remove_mode = false
			_refresh_build_bar()
		)
		build_item_row.add_child(ib)

func _grant_xp(amount: int) -> void:
	if amount <= 0:
		return
	# Simple level up every 100 XP threshold via stats
	var total_xp: int = int(npc_quests.stats.get("xp", 0)) + amount
	npc_quests.stats["xp"] = total_xp
	var target_lv: int = 1 + int(total_xp / 100)
	if target_lv > player_level:
		player_level = target_lv
		max_hp = 100.0 + float(player_level - 1) * 5.0 + (30.0 if player_class == "Tide Warrior" else 0.0) + npc_quests.get_hp_bonus()
		hp = max_hp
		mp = max_mp
		_spawn_float(player_pos, "LEVEL %d!" % player_level, Color(1.0, 0.92, 0.34))
		_show_toast("Level Up! Now Lv %d!" % player_level)

func _open_quests_orders_modal() -> void:
	_clear_modal_list()
	modal_title.text = "Quests & Order Board  •  Gold: %dg" % gold

	var q_hdr: Label = Label.new()
	q_hdr.text = "Island Quests:"
	q_hdr.add_theme_font_size_override("font_size", 16)
	q_hdr.add_theme_color_override("font_color", Color(1.0, 0.88, 0.48))
	modal_list.add_child(q_hdr)

	for q_var in npc_quests.get_quests():
		var q: Dictionary = q_var as Dictionary
		var row: HBoxContainer = HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		modal_list.add_child(row)
		var lbl: Label = Label.new()
		lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		lbl.text = "%s (%d/%d) — %s (+%dg, +%d XP)" % [str(q["title"]), int(q["progress"]), int(q["goal"]), str(q["desc"]), int(q["gold_reward"]), int(q["xp_reward"])]
		lbl.add_theme_font_size_override("font_size", 14)
		row.add_child(lbl)
		var b: Button = Button.new()
		b.custom_minimum_size = Vector2(110.0, 38.0)
		if bool(q["claimed"]):
			b.text = "CLAIMED"
			b.disabled = true
			_style_button(b, Color(0.20, 0.34, 0.24, 0.8), Color(0.45, 0.72, 0.55))
		elif bool(q["can_claim"]):
			b.text = "CLAIM"
			_style_button(b, Color(0.20, 0.62, 0.36, 0.96), Color(0.62, 1.0, 0.72))
			var qid: String = str(q["id"])
			b.pressed.connect(func() -> void:
				var res: Dictionary = npc_quests.claim_quest(qid)
				if bool(res.get("ok", false)):
					gold += int(res["gold"])
					_grant_xp(int(res["xp"]))
					_play_sfx("coin")
					_show_toast("Claimed '%s': +%dg!" % [str(res["title"]), int(res["gold"])])
					_save_player_save()
					_open_quests_orders_modal()
			)
		else:
			b.text = "IN PROG"
			b.disabled = true
			_style_button(b, Color(0.22, 0.20, 0.30, 0.85), Color(0.50, 0.48, 0.62))
		row.add_child(b)

	var o_hdr: Label = Label.new()
	o_hdr.text = "\nDaily Order Board (Deliver goods for Gold & NPC Hearts):"
	o_hdr.add_theme_font_size_override("font_size", 16)
	o_hdr.add_theme_color_override("font_color", Color(0.58, 0.92, 1.0))
	modal_list.add_child(o_hdr)

	var orders_list: Array = npc_quests.get_orders(inv)
	for i in range(orders_list.size()):
		var o: Dictionary = orders_list[i] as Dictionary
		var row2: HBoxContainer = HBoxContainer.new()
		row2.add_theme_constant_override("separation", 10)
		modal_list.add_child(row2)
		var olbl: Label = Label.new()
		olbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		olbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		olbl.text = "%s wants %d× %s (Have: %d) — +%dg  \"%s\"" % [str(o["npc"]).capitalize(), int(o["qty"]), str(o["item"]).capitalize(), int(o["have"]), int(o["gold"]), str(o["note"])]
		olbl.add_theme_font_size_override("font_size", 14)
		row2.add_child(olbl)
		var ob: Button = Button.new()
		ob.custom_minimum_size = Vector2(110.0, 38.0)
		ob.text = "DELIVER" if bool(o["can_complete"]) else "NEED MORE"
		ob.disabled = not bool(o["can_complete"])
		_style_button(ob, Color(0.74, 0.48, 0.18, 0.96) if bool(o["can_complete"]) else Color(0.22, 0.20, 0.30, 0.8), Color(1.0, 0.88, 0.48))
		var idx: int = i
		ob.pressed.connect(func() -> void:
			var r: Dictionary = npc_quests.complete_order(idx, inv)
			if bool(r.get("ok", false)):
				gold += int(r["gold"])
				_grant_xp(25)
				_play_sfx("coin")
				_show_toast("Order complete for %s! +%dg & +%d hearts!" % [str(r["npc"]).capitalize(), int(r["gold"]), int(r["pts"])])
				_save_player_save()
				_open_quests_orders_modal()
		)
		row2.add_child(ob)

	modal_panel.visible = true

func _open_animals_modal() -> void:
	_clear_modal_list()
	modal_title.text = "Livestock & Companions  •  Feed: %d  •  Gold: %dg" % [farm_life.feed_stock, gold]

	var feed_btn: Button = Button.new()
	feed_btn.text = "Buy 5 Animal Feed (40g)"
	feed_btn.custom_minimum_size = Vector2(0.0, 42.0)
	_style_button(feed_btn, Color(0.22, 0.56, 0.36, 0.96), Color(0.60, 0.98, 0.72))
	feed_btn.pressed.connect(func() -> void:
		if gold < 40:
			_show_toast("Need 40g for feed!")
			return
		gold -= 40
		farm_life.add_feed(5)
		_play_sfx("coin")
		_save_player_save()
		_open_animals_modal()
	)
	modal_list.add_child(feed_btn)

	var a_hdr: Label = Label.new()
	a_hdr.text = "Adopt Livestock (Coop cap: %d · Barn cap: %d):" % [farm_life.get_capacity(active_layout, "hen"), farm_life.get_capacity(active_layout, "big")]
	a_hdr.add_theme_font_size_override("font_size", 15)
	a_hdr.add_theme_color_override("font_color", Color(1.0, 0.88, 0.48))
	modal_list.add_child(a_hdr)

	for ak in FarmLifeSystem.ANIMAL_DEFS.keys():
		var adef: Dictionary = FarmLifeSystem.ANIMAL_DEFS[ak] as Dictionary
		var row: HBoxContainer = HBoxContainer.new()
		modal_list.add_child(row)
		var lbl: Label = Label.new()
		lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		lbl.text = "%s — Produces %s (%dg)" % [str(adef["name"]), str(adef["out"]).capitalize(), int(adef["sell"])]
		lbl.add_theme_font_size_override("font_size", 14)
		row.add_child(lbl)
		var b: Button = Button.new()
		b.text = "Buy %dg" % int(adef["cost"])
		b.custom_minimum_size = Vector2(110.0, 38.0)
		_style_button(b, Color(0.74, 0.46, 0.18, 0.96), Color(1.0, 0.86, 0.48))
		var ak_s: String = str(ak)
		b.pressed.connect(func() -> void:
			var cost: int = int(adef["cost"])
			if gold < cost:
				_show_toast("Not enough gold!")
				return
			var res: Dictionary = farm_life.buy_animal(ak_s, active_layout)
			if bool(res.get("ok", false)):
				gold -= int(res["cost"])
				npc_quests.add_stat("animals_bought", 1)
				_play_sfx("coin")
				_show_toast("Welcomed a new %s!" % str(adef["name"]))
				_save_player_save()
				_open_animals_modal()
			else:
				_show_toast(str(res.get("reason", "Cannot adopt")) + " — build a Coop/Barn in Build mode!")
		)
		row.add_child(b)

	var c_hdr: Label = Label.new()
	c_hdr.text = "\nAdopt Companions (Follow you & bring gifts!):"
	c_hdr.add_theme_font_size_override("font_size", 15)
	c_hdr.add_theme_color_override("font_color", Color(0.58, 0.92, 1.0))
	modal_list.add_child(c_hdr)

	for ck in FarmLifeSystem.COMPANION_DEFS.keys():
		var cdef: Dictionary = FarmLifeSystem.COMPANION_DEFS[ck] as Dictionary
		var rowc: HBoxContainer = HBoxContainer.new()
		modal_list.add_child(rowc)
		var clbl: Label = Label.new()
		clbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		clbl.text = "%s — Brings %s gifts" % [str(cdef["name"]), str(cdef["gift"]).capitalize()]
		clbl.add_theme_font_size_override("font_size", 14)
		rowc.add_child(clbl)
		var cb: Button = Button.new()
		cb.text = "Adopt %dg" % int(cdef["cost"])
		cb.custom_minimum_size = Vector2(118.0, 38.0)
		_style_button(cb, Color(0.18, 0.48, 0.62, 0.96), Color(0.58, 0.92, 1.0))
		var ck_s: String = str(ck)
		cb.pressed.connect(func() -> void:
			var cost: int = int(cdef["cost"])
			if gold < cost:
				_show_toast("Not enough gold!")
				return
			var res: Dictionary = farm_life.buy_companion(ck_s, player_pos)
			if bool(res.get("ok", false)):
				gold -= int(res["cost"])
				_play_sfx("catch")
				_show_toast("Adopted %s!" % str(cdef["name"]))
				_save_player_save()
				_open_animals_modal()
		)
		rowc.add_child(cb)

	var r_hdr: Label = Label.new()
	r_hdr.text = "\nYour Flock (%d animals · %d companions):" % [farm_life.animals.size(), farm_life.companions.size()]
	r_hdr.add_theme_font_size_override("font_size", 14)
	r_hdr.add_theme_color_override("font_color", Color(0.86, 0.94, 0.88))
	modal_list.add_child(r_hdr)
	for a_var in farm_life.animals:
		var an: Dictionary = a_var as Dictionary
		var al: Label = Label.new()
		al.text = "• %s (%s) — %s  •  ♥ %d" % [str(an.get("name", "?")), str(an.get("kind", "hen")).capitalize(), str(an.get("state", "hungry")).capitalize(), int(an.get("love", 0))]
		al.add_theme_font_size_override("font_size", 13)
		modal_list.add_child(al)

	modal_panel.visible = true

func _open_npc_modal(npc_id: String) -> void:
	_clear_modal_list()
	var info: Dictionary = NpcQuestSystem.NPCS.get(npc_id, {}) as Dictionary
	var nm: String = str(info.get("name", npc_id.capitalize()))
	var res: Dictionary = npc_quests.talk_to(npc_id, player_day)
	max_hp = 100.0 + float(player_level - 1) * 5.0 + (30.0 if player_class == "Tide Warrior" else 0.0) + npc_quests.get_hp_bonus()
	modal_title.text = "%s (%s)  •  %d/10 Hearts" % [nm, str(info.get("role", "Villager")), int(res["hearts"])]

	var speech: Label = Label.new()
	speech.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	speech.text = str(res["line"])
	if str(res.get("reward_msg", "")) != "":
		speech.text += "\n★ " + str(res["reward_msg"])
	speech.add_theme_font_size_override("font_size", 15)
	speech.add_theme_color_override("font_color", Color(1.0, 0.95, 0.80))
	modal_list.add_child(speech)

	var g_hdr: Label = Label.new()
	g_hdr.text = "\nGive a Gift from your Bag:"
	g_hdr.add_theme_font_size_override("font_size", 15)
	g_hdr.add_theme_color_override("font_color", Color(0.58, 0.96, 0.72))
	modal_list.add_child(g_hdr)

	var any_gift: bool = false
	for ik in inv.keys():
		var qty: int = int(inv[ik])
		if qty <= 0:
			continue
		any_gift = true
		var gb: Button = Button.new()
		gb.text = "Gift %s (Have: %d)" % [str(ik).capitalize(), qty]
		gb.custom_minimum_size = Vector2(0.0, 38.0)
		_style_button(gb, Color(0.28, 0.42, 0.60, 0.95), Color(0.68, 0.88, 1.0))
		var item_s: String = str(ik)
		gb.pressed.connect(func() -> void:
			var gres: Dictionary = npc_quests.gift_to(npc_id, item_s, inv)
			_show_toast(str(gres.get("line", "")))
			if bool(gres.get("ok", false)):
				_play_sfx("catch")
				_save_player_save()
			_open_npc_modal(npc_id)
		)
		modal_list.add_child(gb)
	if not any_gift:
		var nl: Label = Label.new()
		nl.text = "No giftable items in bag yet. Harvest crops, collect eggs, or loot the Grotto!"
		modal_list.add_child(nl)

	modal_panel.visible = true

func _open_machine_modal(key: String, mach_id: String) -> void:
	_clear_modal_list()
	var st: Dictionary = farm_life.get_machine_status(key)
	modal_title.text = "%s Machine" % mach_id.capitalize()
	if bool(st.get("active", false)):
		if bool(st.get("ready", false)):
			var cb: Button = Button.new()
			cb.text = "Collect %s!" % str(st.get("out", "item")).capitalize()
			cb.custom_minimum_size = Vector2(0.0, 48.0)
			_style_button(cb, Color(0.20, 0.60, 0.36, 0.96), Color(0.62, 1.0, 0.72))
			cb.pressed.connect(func() -> void:
				var r: Dictionary = farm_life.collect_machine(key, inv)
				if bool(r.get("ok", false)):
					_play_sfx("harvest")
					_show_toast("Collected %d× %s!" % [int(r["out_qty"]), str(r["out_item"]).capitalize()])
					_save_player_save()
				modal_panel.visible = false
			)
			modal_list.add_child(cb)
		else:
			var wl: Label = Label.new()
			wl.text = "Processing %s... %ds remaining." % [str(st.get("out", "item")).capitalize(), int(ceil(float(st.get("timer", 0.0))))]
			wl.add_theme_font_size_override("font_size", 16)
			modal_list.add_child(wl)
		modal_panel.visible = true
		return

	var recipes: Array = farm_life.get_machine_recipes(mach_id, inv)
	if recipes.is_empty():
		var hl: Label = Label.new()
		hl.text = "Automatic Beehive! Wait for golden honey."
		modal_list.add_child(hl)
	for rec_var in recipes:
		var rec: Dictionary = rec_var as Dictionary
		var rb: Button = Button.new()
		rb.text = "%d× %s → %d× %s (%ds)" % [int(rec["in_qty"]), str(rec["in_item"]).capitalize(), int(rec["out_qty"]), str(rec["out_item"]).capitalize(), int(rec["secs"])]
		rb.custom_minimum_size = Vector2(0.0, 42.0)
		rb.disabled = not bool(rec["can_craft"])
		_style_button(rb, Color(0.74, 0.46, 0.18, 0.96) if bool(rec["can_craft"]) else Color(0.22, 0.20, 0.30, 0.8), Color(1.0, 0.86, 0.48))
		rb.pressed.connect(func() -> void:
			if farm_life.start_machine(key, mach_id, rec, inv):
				npc_quests.add_stat("machines_used", 1)
				_play_sfx("forge_ding")
				_show_toast("Started %s!" % mach_id.capitalize())
				_save_player_save()
				modal_panel.visible = false
		)
		modal_list.add_child(rb)
	modal_panel.visible = true

func _open_cooking_modal() -> void:
	_clear_modal_list()
	modal_title.text = "Island Stove  •  Cook Meals for HP/MP & Buffs"
	for m_var in farm_life.get_cooking_recipes(inv):
		var m: Dictionary = m_var as Dictionary
		var row: HBoxContainer = HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		modal_list.add_child(row)
		var lbl: Label = Label.new()
		lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		var need_parts: Array = []
		for pair_v in (m["need"] as Array):
			var p: Array = pair_v as Array
			need_parts.append("%d× %s" % [int(p[1]), str(p[0]).capitalize()])
		lbl.text = "%s — %s (Any: %s)" % [str(m["name"]), str(m["desc"]), ", ".join(need_parts)]
		lbl.add_theme_font_size_override("font_size", 14)
		row.add_child(lbl)
		var cb: Button = Button.new()
		cb.text = "COOK" if bool(m["can_cook"]) else "NEED"
		cb.disabled = not bool(m["can_cook"])
		cb.custom_minimum_size = Vector2(96.0, 38.0)
		_style_button(cb, Color(0.76, 0.42, 0.16, 0.96) if bool(m["can_cook"]) else Color(0.22, 0.20, 0.30, 0.8), Color(1.0, 0.86, 0.48))
		var mid: String = str(m["id"])
		cb.pressed.connect(func() -> void:
			var r: Dictionary = farm_life.cook_meal(mid, inv)
			if bool(r.get("ok", false)):
				hp = minf(max_hp, hp + float(r["hp_heal"]))
				mp = minf(max_mp, mp + float(r["mp_heal"]))
				if float(r["dmg_buff_sec"]) > 0.0:
					dmg_buff_timer = maxf(dmg_buff_timer, float(r["dmg_buff_sec"]))
				npc_quests.add_stat("cooked", 1)
				_play_sfx("catch")
				_show_toast("Cooked %s! +%d HP, +%d MP!" % [str(r["name"]), int(r["hp_heal"]), int(r["mp_heal"])])
				_save_player_save()
				_open_cooking_modal()
		)
		row.add_child(cb)
	modal_panel.visible = true

func _enter_grotto_floor(floor_num: int) -> void:
	modal_panel.visible = false
	zone = WorldData.ZONE_DUNGEON
	player_pos = WorldData.DUNGEON_SPAWN
	var info: Dictionary = grotto.enter_floor(floor_num)
	npc_quests.add_stat("max_floor", grotto.current_floor, true)
	tap_moving = false
	_sync_camera_limits()
	if bool(info.get("is_boss_floor", false)):
		_show_toast("%s — BOSS: %s!" % [str(info["title"]), str(info["boss_name"])])
	else:
		_show_toast("Entered %s! Clear enemies to unlock the descent stairs." % str(info["title"]))
	_save_player_save()

func _open_grotto_picker_modal() -> void:
	_clear_modal_list()
	modal_title.text = "Grotto Descent  •  Deepest: B%d" % grotto.max_floor_reached
	var floors: Array = [1]
	for ck in [5, 10, 15, 20, 25]:
		if grotto.max_floor_reached >= ck and not floors.has(ck):
			floors.append(ck)
	if not floors.has(grotto.max_floor_reached):
		floors.append(grotto.max_floor_reached)
	floors.sort()
	for fn in floors:
		var fnum: int = int(fn)
		var fb: Button = Button.new()
		var tag: String = " (BOSS)" if fnum % 5 == 0 else ""
		fb.text = "Enter Grotto Floor B%d%s" % [fnum, tag]
		fb.custom_minimum_size = Vector2(0.0, 46.0)
		_style_button(fb, Color(0.56, 0.22, 0.34, 0.96) if fnum % 5 == 0 else Color(0.24, 0.30, 0.56, 0.96), Color(1.0, 0.68, 0.72) if fnum % 5 == 0 else Color(0.68, 0.84, 1.0))
		fb.pressed.connect(_enter_grotto_floor.bind(fnum))
		modal_list.add_child(fb)
	modal_panel.visible = true

# ---------------------------------------------------------------------------
# HUD Update & Helpers
# ---------------------------------------------------------------------------

func _update_hud() -> void:
	hud_hp_fill.anchor_right = clampf(hp / maxf(1.0, max_hp), 0.0, 1.0)
	hud_mp_fill.anchor_right = clampf(mp / maxf(1.0, max_mp), 0.0, 1.0)
	var zname: String = "Saltwater Isle"
	if zone == WorldData.ZONE_ATOLL:
		zname = "Coral Reef Atoll"
	elif zone == WorldData.ZONE_DUNGEON:
		zname = "Grotto B%d" % grotto.current_floor
	elif zone == WorldData.ZONE_HOUSE:
		zname = "Cottage Interior"
	var hr: int = int(floor(time_of_day))
	var mn: int = int(floor((time_of_day - float(hr)) * 60.0))
	hud_top_lbl.text = "%s · %s · Lv %d · Day %d · %dg · %s · %02d:%02d" % [
		player_name, player_class, player_level, player_day, gold, zname, hr, mn
	]

	# Live Status Trackers (Forge, Animals, Machines, Crops, Sprinklers, Buffs)
	var animals_ready: int = 0
	for av in farm_life.animals:
		if str((av as Dictionary).get("state", "")) == "ready":
			animals_ready += 1
	var mach_ready: int = 0
	for mk in farm_life.machine_jobs.keys():
		if bool((farm_life.machine_jobs[mk] as Dictionary).get("ready", false)):
			mach_ready += 1
	var crops_ready: int = 0
	for p in farm_plots:
		if str(p["crop"]) != "" and int(p["stage"]) >= 2:
			crops_ready += 1
	var trackers: Array = []
	if build_mode:
		trackers.append("BUILD MODE: Tap tile to %s" % ("remove" if build_remove_mode else "place " + build_selected_id))
	if forge_ready:
		trackers.append("Forge Ready (+55g)")
	elif forge_active:
		trackers.append("Forge: %ds" % int(ceil(forge_timer)))
	if animals_ready > 0:
		trackers.append("Animals Ready: %d" % animals_ready)
	if mach_ready > 0:
		trackers.append("Machines Ready: %d" % mach_ready)
	if crops_ready > 0:
		trackers.append("Crops Ready: %d" % crops_ready)
	if dmg_buff_timer > 0.0:
		trackers.append("Meal Buff: %ds" % int(ceil(dmg_buff_timer)))
	if zone == WorldData.ZONE_DUNGEON and grotto.stairs_unlocked:
		trackers.append("Stairs Open -> B%d" % (grotto.current_floor + 1))
	elif placed_sprinklers.size() > 0:
		trackers.append("Sprinklers: %d" % placed_sprinklers.size())
	hud_tracker_lbl.text = "  •  ".join(trackers)

	if btn_build != null:
		btn_build.visible = (zone == WorldData.ZONE_HOME or zone == WorldData.ZONE_HOUSE)
		if build_mode:
			_style_button(btn_build, Color(0.20, 0.58, 0.36, 0.98), Color(0.62, 1.0, 0.72))
		else:
			_style_button(btn_build, Color(0.32, 0.28, 0.48, 0.95), Color(0.76, 0.70, 0.98))

	var act: Dictionary = _get_context_action()
	var alabel: String = str(act.get("label", ""))
	if alabel != "" and fish_state == "idle" and not build_mode:
		btn_act.text = alabel
		btn_act.modulate = Color(1.0, 1.0, 1.0, 1.0)
	else:
		btn_act.text = "ACT"
		btn_act.modulate = Color(0.75, 0.75, 0.75, 0.65)

	var has_rod: bool = bool(owned_gear.get("bamboo_rod", false)) or bool(owned_gear.get("tide_rod", false))
	var water_check: Dictionary = TideboundSaveDecoder.get_nearby_water_cast(active_layout, player_pos) if (zone == WorldData.ZONE_HOME and not active_layout.is_empty()) else WorldData.get_nearby_water_cast(zone, player_pos)
	if fish_state == "cast":
		btn_fish.visible = true
		btn_fish.text = "WAIT..."
	elif fish_state == "bite":
		btn_fish.visible = true
		btn_fish.text = "HOOK!"
	elif fish_state == "fight":
		btn_fish.visible = true
		btn_fish.text = "LET GO!" if fish_thrashing else "HOLD REEL"
	elif has_rod and bool(water_check.get("can_fish", false)) and not build_mode:
		btn_fish.visible = true
		btn_fish.text = "CAST ROD"
	else:
		btn_fish.visible = false

	var show_combat: bool = (zone == WorldData.ZONE_DUNGEON and fish_state == "idle")
	btn_atk.visible = show_combat
	btn_dash.visible = show_combat
	if btn_skill != null:
		btn_skill.visible = show_combat
		btn_skill.modulate = Color(1.0, 1.0, 1.0, 1.0) if mp >= 25.0 else Color(0.65, 0.65, 0.75, 0.65)

func _show_toast(msg: String) -> void:
	hud_toast_lbl.text = msg
	toast_timer = 4.2

func _spawn_float(pos: Vector2, text: String, col: Color) -> void:
	floating_texts.append({"pos": pos + Vector2(0.0, -30.0), "text": text, "color": col, "life": 1.15})

# ---------------------------------------------------------------------------
# World Rendering (Real 32-Bit Pixel-Art Maps, Y-Sorted PNG Sprites & Interior)
# ---------------------------------------------------------------------------

func _draw_sprite_grounded(tex: Texture2D, foot_pos: Vector2, scale_val: float, flip_x: bool = false, tint: Color = Color.WHITE, shadow_rx: float = 28.0) -> void:
	if tex == null:
		return
	var sz: Vector2 = tex.get_size() * scale_val
	if shadow_rx > 0.0:
		var pts: PackedVector2Array = PackedVector2Array()
		for i in range(16):
			var a: float = float(i) * TAU / 16.0
			pts.append(foot_pos + Vector2(cos(a) * shadow_rx, sin(a) * shadow_rx * 0.38))
		world_canvas.draw_colored_polygon(pts, Color(0.05, 0.04, 0.10, 0.34))

	var dst: Rect2 = Rect2(foot_pos.x - sz.x * 0.5, foot_pos.y - sz.y, sz.x, sz.y)
	if flip_x:
		dst.position.x += dst.size.x
		dst.size.x = -dst.size.x
	world_canvas.draw_texture_rect(tex, dst, false, tint)

func _draw_house_interior() -> void:
	# Cozy Witchbrook Cottage Interior room
	world_canvas.draw_rect(Rect2(0.0, 0.0, WorldData.MAP_W, WorldData.MAP_H), Color(0.08, 0.06, 0.10))
	# Back wooden wall
	world_canvas.draw_rect(Rect2(440.0, 210.0, 720.0, 140.0), Color(0.32, 0.22, 0.16))
	world_canvas.draw_rect(Rect2(440.0, 342.0, 720.0, 8.0), Color(0.20, 0.13, 0.09))
	# Warm plank floor
	world_canvas.draw_rect(Rect2(440.0, 350.0, 720.0, 390.0), Color(0.48, 0.34, 0.22))
	for y in range(370, 740, 26):
		world_canvas.draw_line(Vector2(440.0, float(y)), Vector2(1160.0, float(y)), Color(0.38, 0.26, 0.16, 0.65), 2.0)
	# Woven teal & gold centerpiece rug
	world_canvas.draw_rect(Rect2(640.0, 445.0, 320.0, 165.0), Color(0.14, 0.44, 0.48))
	world_canvas.draw_rect(Rect2(654.0, 459.0, 292.0, 137.0), Color(0.86, 0.68, 0.34), false, 4.0)
	# Cozy Bed (upper-left)
	world_canvas.draw_rect(Rect2(490.0, 330.0, 136.0, 88.0), Color(0.38, 0.24, 0.14))
	world_canvas.draw_rect(Rect2(500.0, 342.0, 116.0, 66.0), Color(0.76, 0.28, 0.30))
	world_canvas.draw_rect(Rect2(504.0, 346.0, 42.0, 26.0), Color(0.96, 0.92, 0.84))
	# Glowing Stone Hearth (upper-right)
	world_canvas.draw_rect(Rect2(975.0, 260.0, 130.0, 135.0), Color(0.36, 0.36, 0.42))
	world_canvas.draw_rect(Rect2(1002.0, 322.0, 76.0, 66.0), Color(0.12, 0.08, 0.10))
	var fl_r: float = 20.0 + sin(game_time * 9.0) * 3.5
	world_canvas.draw_circle(Vector2(1040.0, 366.0), fl_r, Color(1.0, 0.56, 0.18, 0.92))
	world_canvas.draw_circle(Vector2(1040.0, 362.0), fl_r * 0.55, Color(1.0, 0.90, 0.45, 0.95))
	world_canvas.draw_circle(Vector2(1040.0, 370.0), 95.0, Color(1.0, 0.68, 0.28, 0.16))
	# Welcome Doormat (bottom-center)
	world_canvas.draw_rect(Rect2(745.0, 705.0, 110.0, 34.0), Color(0.72, 0.52, 0.28))
	world_canvas.draw_rect(Rect2(745.0, 705.0, 110.0, 34.0), Color(0.94, 0.78, 0.44), false, 2.0)

func _draw_player_4dir_now() -> void:
	var cape_col: Color = CAPE_COLORS.get(cape_color_id, Color.TEAL) as Color
	var atk_prog: float = 0.0
	if attack_anim_timer > 0.0:
		atk_prog = clampf(1.0 - (attack_anim_timer / maxf(0.01, attack_anim_duration)), 0.01, 1.0)
	var hit_flash: bool = (hurt_invuln > 0.45)
	iso_renderer.draw_player_4dir(
		world_canvas,
		player_pos,
		player_facing_dir,
		player_walk_phase,
		player_is_moving,
		atk_prog,
		cape_col,
		player_class,
		hit_flash,
		tex_sprites
	)

func _on_world_draw() -> void:
	var draw_player_cb: Callable = Callable(self, "_draw_player_4dir_now")
	if zone == WorldData.ZONE_HOUSE:
		if not active_layout.is_empty():
			iso_renderer.draw_house_interior(world_canvas, active_layout, game_time, player_pos, draw_player_cb)
			if build_mode:
				build_editor.draw_build_overlay(world_canvas, active_layout, true, build_hover_tile, build_selected_id, build_remove_mode, game_time)
		else:
			_draw_house_interior()
			_draw_player_4dir_now()
		if tap_moving and not build_mode:
			iso_renderer.draw_tap_marker(world_canvas, tap_target_pos, game_time)
	elif zone == WorldData.ZONE_HOME and not active_layout.is_empty():
		iso_renderer.draw_island_base(world_canvas, active_layout, game_time, time_of_day)
		var extras: Array = []
		extras.append({
			"y": dog_pos.y,
			"cb": func() -> void:
				var dbob: float = absf(sin(game_time * 5.0)) * 2.5
				_draw_sprite_grounded(tex_sprites["dog"] as Texture2D, dog_pos + Vector2(0.0, -dbob), 0.24, player_facing.x < 0.0, Color.WHITE, 16.0)
		})
		farm_life.append_draw_entities(extras, world_canvas, active_layout, tex_sprites, game_time)
		npc_quests.append_draw_entities(extras, world_canvas, game_time)
		iso_renderer.draw_structures_and_objects(
			world_canvas,
			active_layout,
			player_pos,
			tex_sprites,
			game_time,
			time_of_day,
			draw_player_cb,
			extras
		)
		# Forge ready indicator on decoded forge landmark
		var fpos: Vector2 = _get_landmark("forge", WorldData.HOME_FORGE_POS)
		if forge_ready:
			world_canvas.draw_circle(fpos + Vector2(0.0, -48.0 + sin(game_time * 6.0) * 3.0), 8.0, Color(1.0, 0.88, 0.32))
		if build_mode:
			build_editor.draw_build_overlay(world_canvas, active_layout, false, build_hover_tile, build_selected_id, build_remove_mode, game_time)
		elif tap_moving:
			iso_renderer.draw_tap_marker(world_canvas, tap_target_pos, game_time)
	else:
		var map_tex: Texture2D = tex_maps.get(zone, tex_maps.get("home")) as Texture2D
		if map_tex != null:
			world_canvas.draw_texture_rect(map_tex, Rect2(0.0, 0.0, WorldData.MAP_W, WorldData.MAP_H), false)
		var draw_list: Array = []
		if zone == WorldData.ZONE_ATOLL:
			draw_list.append({"y": WorldData.ATOLL_BOAT_POS.y, "kind": "boat", "pos": WorldData.ATOLL_BOAT_POS})
			draw_list.append({"y": dog_pos.y, "kind": "dog"})
		elif zone == WorldData.ZONE_DUNGEON:
			for e in grotto.enemies:
				draw_list.append({"y": ((e as Dictionary)["pos"] as Vector2).y, "kind": "enemy", "ref": e})
		draw_list.append({"y": player_pos.y, "kind": "player"})
		draw_list.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return float(a["y"]) < float(b["y"]))
		for item in draw_list:
			var k: String = str(item["kind"])
			if k == "boat":
				var bpos: Vector2 = item["pos"] as Vector2
				var bob: float = sin(game_time * 2.2) * 3.5
				_draw_sprite_grounded(tex_sprites["boat"] as Texture2D, bpos + Vector2(0.0, bob), 0.68, false, Color.WHITE, 0.0)
			elif k == "dog":
				var dbob: float = absf(sin(game_time * 5.0)) * 2.5
				_draw_sprite_grounded(tex_sprites["dog"] as Texture2D, dog_pos + Vector2(0.0, -dbob), 0.28, player_facing.x < 0.0, Color.WHITE, 18.0)
			elif k == "enemy":
				grotto.draw_enemy(world_canvas, item["ref"] as Dictionary, tex_sprites, player_pos, game_time)
			elif k == "player":
				_draw_player_4dir_now()
		if zone == WorldData.ZONE_DUNGEON:
			grotto.draw_grotto_extras(world_canvas, game_time, ThemeDB.fallback_font)
		if tap_moving:
			iso_renderer.draw_tap_marker(world_canvas, tap_target_pos, game_time)

	if fish_state != "idle":
		_draw_fishing_vfx()

	for sv in slash_vfx:
		var p: Vector2 = sv["pos"] as Vector2
		var ang: float = float(sv["angle"])
		var rad: float = float(sv["radius"])
		var alpha: float = clampf(float(sv["life"]) / float(sv["max_life"]), 0.0, 1.0)
		var col: Color = sv["color"] as Color
		col.a = alpha * 0.85
		world_canvas.draw_arc(p, rad, ang - 1.1, ang + 1.1, 18, col, 7.0 * alpha)

	if zone != WorldData.ZONE_HOUSE:
		_draw_warm_glows_and_fireflies()

	var font: Font = ThemeDB.fallback_font
	for ft in floating_texts:
		var pos: Vector2 = ft["pos"] as Vector2
		var txt: String = str(ft["text"])
		var col: Color = ft["color"] as Color
		col.a = clampf(float(ft["life"]) * 1.4, 0.0, 1.0)
		world_canvas.draw_string(font, pos + Vector2(1.0, 1.0), txt, HORIZONTAL_ALIGNMENT_CENTER, -1, 16, Color(0.06, 0.04, 0.10, col.a))
		world_canvas.draw_string(font, pos, txt, HORIZONTAL_ALIGNMENT_CENTER, -1, 16, col)

func _draw_fishing_vfx() -> void:
	var hand: Vector2 = player_pos + Vector2(14.0 if player_facing.x >= 0.0 else -14.0, -46.0)
	var dir_to_cast: Vector2 = (fish_cast_pos - hand).normalized()
	var bend: float = 0.0
	if fish_state == "bite":
		bend = 16.0
	elif fish_state == "fight":
		bend = 22.0 + fish_tension * 34.0 + (sin(game_time * 28.0) * 6.0 if fish_thrashing else 0.0)

	var rod_mid: Vector2 = hand + Vector2(dir_to_cast.x * 26.0, -34.0 + bend * 0.35)
	var rod_tip: Vector2 = hand + Vector2(dir_to_cast.x * 52.0, -46.0 + bend)
	var rod_col: Color = Color(0.36, 0.86, 0.96) if bool(owned_gear.get("tide_rod", false)) else Color(0.76, 0.56, 0.28)
	world_canvas.draw_line(hand, rod_mid, rod_col, 4.0)
	world_canvas.draw_line(rod_mid, rod_tip, rod_col.lightened(0.15), 3.0)

	var live_pos: Vector2 = fish_cast_pos
	if fish_state == "fight":
		live_pos = fish_cast_pos.lerp(player_pos + dir_to_cast * 45.0, fish_progress * 0.65)
		if fish_thrashing:
			live_pos += Vector2(sin(game_time * 32.0) * 14.0, cos(game_time * 26.0) * 9.0)

	var line_col: Color = Color(0.95, 0.95, 0.98, 0.85)
	if fish_state == "fight":
		line_col = Color(1.0, 0.32, 0.25, 0.95) if fish_tension > 0.72 else Color(1.0, 0.86, 0.45, 0.92)
	var line_mid: Vector2 = rod_tip.lerp(live_pos, 0.5)
	if fish_state == "cast":
		line_mid.y += 14.0
	elif fish_thrashing:
		line_mid += Vector2(randf_range(-4.0, 4.0), randf_range(-4.0, 4.0))
	world_canvas.draw_line(rod_tip, line_mid, line_col, 2.0)
	world_canvas.draw_line(line_mid, live_pos, line_col, 2.0)

	var r1: float = 10.0 + fmod(fish_splash_phase * 4.5, 22.0)
	world_canvas.draw_arc(live_pos, r1, 0.0, TAU, 20, Color(0.88, 0.98, 1.0, 0.65), 2.0)
	if fish_state == "fight":
		var r2: float = 14.0 + fmod(fish_splash_phase * 7.0, 28.0)
		world_canvas.draw_arc(live_pos, r2, 0.0, TAU, 20, Color(0.60, 0.95, 1.0, 0.55), 2.5)
		var leap_y: float = -absf(sin(game_time * 12.0)) * (16.0 if fish_thrashing else 7.0)
		world_canvas.draw_circle(live_pos + Vector2(0.0, leap_y), 7.5, Color(0.22, 0.72, 0.88, 0.95))
		world_canvas.draw_circle(live_pos + Vector2(8.0, leap_y - 2.0), 4.5, Color(0.95, 0.86, 0.42, 0.95))
	else:
		var bob_y: float = sin(game_time * 5.0) * 3.0 + (8.0 if fish_state == "bite" else 0.0)
		world_canvas.draw_circle(live_pos + Vector2(0.0, bob_y), 5.5, Color(0.95, 0.24, 0.22))
		world_canvas.draw_circle(live_pos + Vector2(0.0, bob_y - 2.5), 3.0, Color.WHITE)

func _draw_warm_glows_and_fireflies() -> void:
	var glow_pts: Array = []
	if zone == WorldData.ZONE_HOME:
		glow_pts = [
			{"p": Vector2(1130.0, 560.0), "c": Color(1.0, 0.84, 0.42, 0.22), "r": 46.0},
			{"p": Vector2(1420.0, 705.0), "c": Color(1.0, 0.84, 0.42, 0.22), "r": 46.0},
			{"p": Vector2(265.0, 260.0), "c": Color(0.76, 0.42, 1.0, 0.20), "r": 58.0}
		]
	elif zone == WorldData.ZONE_ATOLL:
		glow_pts = [
			{"p": Vector2(1135.0, 565.0), "c": Color(1.0, 0.84, 0.42, 0.22), "r": 46.0},
			{"p": Vector2(545.0, 285.0), "c": Color(0.36, 0.92, 1.0, 0.22), "r": 58.0}
		]
	elif zone == WorldData.ZONE_DUNGEON:
		glow_pts = [
			{"p": WorldData.DUNGEON_EXIT_PORTAL, "c": Color(0.32, 1.0, 0.72, 0.24), "r": 70.0}
		]
	for g in glow_pts:
		var pulse: float = 0.88 + 0.12 * sin(game_time * 3.0 + (g["p"] as Vector2).x)
		world_canvas.draw_circle(g["p"] as Vector2, float(g["r"]) * pulse, g["c"] as Color)

	for ff in fireflies:
		var ph: float = float(ff["phase"])
		var base: Vector2 = ff["pos"] as Vector2
		var p: Vector2 = base + Vector2(sin(ph) * 18.0, cos(ph * 1.3) * 12.0)
		var a: float = 0.35 + 0.55 * (0.5 + 0.5 * sin(ph * 2.4))
		var fc: Color = Color(0.56, 0.94, 1.0, a) if zone == WorldData.ZONE_DUNGEON else Color(1.0, 0.94, 0.56, a)
		world_canvas.draw_circle(p, float(ff["radius"]), fc)
