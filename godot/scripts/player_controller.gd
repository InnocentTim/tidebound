class_name PlayerController
extends CharacterBody2D

@export var move_speed: float = 84.0

var facing_dir: String = "down"
var external_move_input: Vector2 = Vector2.ZERO
var tap_target: Vector2 = Vector2.ZERO
var tap_active: bool = false

@onready var sprite: AnimatedSprite2D = $AnimatedSprite2D

func _ready() -> void:
	motion_mode = CharacterBody2D.MOTION_MODE_FLOATING
	if sprite != null and (sprite.sprite_frames == null or not sprite.sprite_frames.has_animation("walk_down")):
		sprite.sprite_frames = _build_sprite_frames()
	if sprite != null:
		sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		sprite.play("idle_down")

func _build_sprite_frames() -> SpriteFrames:
	var sf: SpriteFrames = SpriteFrames.new()
	var sheet: Texture2D = load("res://assets/packs/characters/rpg-walk/rpg_sprite_walk.png") as Texture2D
	if sheet == null:
		return sf
	var dirs: Array[String] = ["down", "up", "left", "right"]
	for row in range(4):
		var dname: String = dirs[row]
		var walk_anim: String = "walk_" + dname
		var idle_anim: String = "idle_" + dname
		if not sf.has_animation(walk_anim):
			sf.add_animation(walk_anim)
		sf.set_animation_loop(walk_anim, true)
		sf.set_animation_speed(walk_anim, 9.0)
		for col in range(8):
			var at: AtlasTexture = AtlasTexture.new()
			at.atlas = sheet
			at.region = Rect2(col * 24, row * 32, 24, 32)
			sf.add_frame(walk_anim, at)
		if not sf.has_animation(idle_anim):
			sf.add_animation(idle_anim)
		sf.set_animation_loop(idle_anim, true)
		sf.set_animation_speed(idle_anim, 1.0)
		var idle_at: AtlasTexture = AtlasTexture.new()
		idle_at.atlas = sheet
		idle_at.region = Rect2(0, row * 32, 24, 32)
		sf.add_frame(idle_anim, idle_at)
	return sf

func set_tap_destination(world_pos: Vector2) -> void:
	tap_target = world_pos
	tap_active = true

func clear_tap_destination() -> void:
	tap_active = false

func _physics_process(_delta: float) -> void:
	var move_vec: Vector2 = external_move_input
	if move_vec.length() > 0.1:
		tap_active = false
	elif tap_active:
		var to_dest: Vector2 = tap_target - global_position
		if to_dest.length() <= 6.0:
			tap_active = false
			move_vec = Vector2.ZERO
		else:
			move_vec = to_dest.normalized()

	if move_vec.length() > 0.1:
		var dir: Vector2 = move_vec.normalized()
		velocity = dir * move_speed
		if absf(dir.x) > absf(dir.y):
			facing_dir = "right" if dir.x > 0.0 else "left"
		else:
			facing_dir = "down" if dir.y > 0.0 else "up"
		var prev_pos: Vector2 = global_position
		move_and_slide()
		if tap_active and global_position.distance_to(prev_pos) < 0.2:
			tap_active = false
		if sprite != null:
			sprite.play("walk_" + facing_dir)
	else:
		velocity = Vector2.ZERO
		if sprite != null:
			sprite.play("idle_" + facing_dir)
