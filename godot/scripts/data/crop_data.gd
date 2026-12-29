class_name CropData
extends Resource

## Fresh Resource-based crop definition inspired by Godot 4 farming architecture.

@export var id: String = ""
@export var display_name: String = ""
@export var growth_stages: int = 3
@export var atlas_source_id: int = 1
@export var stage_tile_coords: Array[Vector2i] = []
@export var icon_tile_coord: Vector2i = Vector2i.ZERO
@export var seed_bag_tile_coord: Vector2i = Vector2i.ZERO
@export var grow_seconds: float = 20.0
@export var sell_price: int = 30
@export var seed_cost: int = 12
