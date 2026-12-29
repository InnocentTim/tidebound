class_name WorldData
extends RefCounted

# 2:1 isometric tile dimensions (crisp 32-bit pixel art scale)
const TILE_W := 64.0
const TILE_H := 32.0

# Tile types
enum Tile {
	WATER = 0,
	SHALLOW = 1,
	SAND = 2,
	GRASS = 3,
	PATH = 4,
	SOIL = 5,
	PIER = 6,
	CLIFF = 7,
	DUNGEON_FLOOR = 8,
	DUNGEON_WALL = 9,
}

# Shop items — NO free handouts: earn gold via farming or dungeon combat!
const SHOP_ITEMS := [
	{"id": "rod_bamboo", "name": "Bamboo Fishing Rod", "price": 120, "kind": "rod", "power": 1, "desc": "Unlocks fishing from any shoreline or pier."},
	{"id": "rod_tide", "name": "Tidebreaker Rod", "price": 350, "kind": "rod", "power": 2, "desc": "Stronger line & faster reel for rare island fish."},
	{"id": "boat_pass", "name": "Sailboat Rigging", "price": 200, "kind": "boat", "desc": "Repair the pier boat to sail to Coral Reef Atoll!"},
	{"id": "blade_coral", "name": "Coral Edge Blade", "price": 220, "kind": "weapon", "dmg": 28, "desc": "Doubles sword damage in the Crystal Sea-Cave."},
	{"id": "seed_turnip", "name": "Turnip Seeds (x3)", "price": 25, "kind": "seed", "crop": "turnip", "qty": 3, "desc": "Grows fast (12s) -> sells for 32g each."},
	{"id": "seed_pumpkin", "name": "Sun Pumpkin Seeds (x3)", "price": 55, "kind": "seed", "crop": "pumpkin", "qty": 3, "desc": "Cozy golden crop (22s) -> sells for 68g each."},
]

const CROPS := {
	"turnip": {"name": "Sea Turnip", "grow": 12.0, "sell": 32, "col": Color("f38ba8")},
	"pumpkin": {"name": "Sun Pumpkin", "grow": 22.0, "sell": 68, "col": Color("fb8500")},
}

# Fish catalog with island + hidden hotspot preferences
const FISH_DB := {
	"sardine": {"name": "Silver Sardine", "sell": 22, "diff": 0.25, "rhy": "calm", "cm": [12, 26], "col": Color("b8e0f5")},
	"snapper": {"name": "Coral Snapper", "sell": 48, "diff": 0.42, "rhy": "dart", "cm": [28, 64], "col": Color("ff758f")},
	"glow_koi": {"name": "Amethyst Koi", "sell": 95, "diff": 0.58, "rhy": "trick", "cm": [35, 78], "col": Color("c77dff")},
	"dradu": {"name": "Golden Dradu", "sell": 135, "diff": 0.70, "rhy": "dive", "cm": [60, 145], "col": Color("ffd166")},
	"reef_angel": {"name": "Reef Angelfish", "sell": 120, "diff": 0.62, "rhy": "trick", "cm": [30, 68], "col": Color("4cc9f0")},
	"sun_tuna": {"name": "Suncrest Tuna", "sell": 210, "diff": 0.82, "rhy": "heavy", "cm": [95, 210], "col": Color("ffb703")},
	"abyss_eel": {"name": "Bioluminescent Eel", "sell": 260, "diff": 0.88, "rhy": "dive", "cm": [110, 230], "col": Color("72efdd")},
}

# Hidden fishing hotspots per island (players discover them by fishing!)
# Each hotspot has a grid center, radius, richness bonus, and special fish pool.
const HOTSPOTS := {
	"home": [
		{"id": "home_pier", "name": "Deep Pier Drop", "gx": 18, "gy": 16, "r": 3.2, "rich": 1.35, "pool": ["snapper", "dradu", "sardine"], "hint": "Deep shadows swirl off the pier end."},
		{"id": "home_cove", "name": "Amethyst Crystal Cove", "gx": 6, "gy": 5, "r": 3.4, "rich": 1.5, "pool": ["glow_koi", "snapper", "dradu"], "hint": "Violet shimmer beneath the northern cliff."},
		{"id": "home_bay", "name": "Quiet Sandy Shallows", "gx": 11, "gy": 17, "r": 3.5, "rich": 1.0, "pool": ["sardine", "snapper"], "hint": "Calm shallows with small darting fish."},
	],
	"atoll": [
		{"id": "atoll_shelf", "name": "Coral Reef Shelf", "gx": 14, "gy": 8, "r": 3.5, "rich": 1.55, "pool": ["reef_angel", "sun_tuna", "snapper"], "hint": "Bright turquoise coral teeming with exotic fish."},
		{"id": "atoll_trench", "name": "Abyssal Lantern Trench", "gx": 7, "gy": 14, "r": 3.6, "rich": 1.8, "pool": ["abyss_eel", "sun_tuna", "glow_koi"], "hint": "Deep cobalt drop-off where rare giants lurk."},
	],
}

# Player persistent state
var save := {
	"gold": 0,
	"hp": 100,
	"max_hp": 100,
	"en": 100,
	"max_en": 100,
	"rod": 0,          # 0 = none (must buy!), 1 = Bamboo, 2 = Tidebreaker
	"boat": false,     # unlocked by buying Sailboat Rigging (200g)
	"weapon_dmg": 14,  # 14 starter rusty blade -> 28 Coral Edge Blade
	"seeds": {"turnip": 2, "pumpkin": 0},
	"bag": {},         # item_id -> count (harvested crops & caught fish)
	"fish_log": {},    # fish_id -> {"count": n, "best_cm": cm}
	"spots_found": {}, # hotspot_id -> true
	"plots": {},       # "gx,gy" -> {"crop": id, "t": sec, "watered": bool}
	"time_of_day": 17.4, # Start at lush Witchbrook golden hour!
	"kills": 0,
	"boss_kills": 0,
}

const SAVE_PATH := "user://tidebound_iso_save.json"

func save_game() -> void:
	var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(save))

func load_game() -> void:
	if not FileAccess.file_exists(SAVE_PATH):
		return
	var f := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if not f:
		return
	var parsed = JSON.parse_string(f.get_as_text())
	if typeof(parsed) == TYPE_DICTIONARY:
		for k in save.keys():
			if parsed.has(k):
				save[k] = parsed[k]

func add_bag(item_id: String, qty: int = 1) -> void:
	save["bag"][item_id] = int(save["bag"].get(item_id, 0)) + qty

func sell_all_bag() -> int:
	var earned := 0
	for k in save["bag"].keys():
		var q := int(save["bag"][k])
		if q <= 0:
			continue
		var price := 10
		if CROPS.has(k):
			price = int(CROPS[k]["sell"])
		elif FISH_DB.has(k):
			price = int(FISH_DB[k]["sell"])
		earned += price * q
	save["bag"] = {}
	save["gold"] = int(save["gold"]) + earned
	save_game()
	return earned

func build_island_map(island_id: String) -> Dictionary:
	var w := 22
	var h := 20
	var grid := []
	for y in range(h):
		var row := []
		for x in range(w):
			row.append(Tile.WATER)
		grid.append(row)

	var cx := w * 0.48
	var cy := h * 0.48
	for y in range(h):
		for x in range(w):
			var nx := (x - cx) / (w * 0.36)
			var ny := (y - cy) / (h * 0.35)
			var wobble := sin(x * 0.7 + (2.0 if island_id == "atoll" else 0.0)) * 0.12 + cos(y * 0.8) * 0.12
			var d := sqrt(nx * nx + ny * ny) + wobble
			if island_id == "home":
				if d < 0.76:
					grid[y][x] = Tile.GRASS
				elif d < 0.94:
					grid[y][x] = Tile.SAND
				elif d < 1.08:
					grid[y][x] = Tile.SHALLOW
			else:
				# Coral Reef Atoll: crescent tropical island
				if d < 0.62:
					grid[y][x] = Tile.GRASS
				elif d < 0.85:
					grid[y][x] = Tile.SAND
				elif d < 1.06:
					grid[y][x] = Tile.SHALLOW

	var props := []
	var farm_plots := []
	var lights := []
	var spawn := Vector2(10.5, 10.5)
	var boat_pos := Vector2(17.5, 14.5)
	var cave_pos := Vector2(-99, -99)
	var shop_pos := Vector2(-99, -99)

	if island_id == "home":
		# Cliff & crystal sea-cave in upper-left
		for y in range(3, 6):
			for x in range(6, 10):
				grid[y][x] = Tile.CLIFF
		cave_pos = Vector2(7.5, 6.2)
		props.append({"kind": "cave", "gx": 7.5, "gy": 5.3})
		lights.append({"gx": 7.5, "gy": 5.6, "col": Color("b56cff"), "r": 170.0, "always": true})

		# Cozy cobblestone paths connecting cottage, cave, shop, farm, and pier
		for x in range(8, 16):
			grid[10][x] = Tile.PATH
		for y in range(6, 14):
			grid[y][10] = Tile.PATH
		for x in range(11, 16):
			grid[13][x] = Tile.PATH

		# Wooden pier stretching into the southeast sea
		for x in range(15, 19):
			grid[13][x] = Tile.PIER
		boat_pos = Vector2(18.0, 14.3)
		lights.append({"gx": 18.2, "gy": 12.8, "col": Color("ffd166"), "r": 150.0, "always": false})
		lights.append({"gx": 16.0, "gy": 12.8, "col": Color("ffd166"), "r": 120.0, "always": false})

		# Witchbrook-style isometric cottage
		props.append({"kind": "cottage", "gx": 11.2, "gy": 7.2})
		lights.append({"gx": 11.2, "gy": 7.8, "col": Color("ffb86c"), "r": 210.0, "always": true})

		# Mira & Teo's Harbor Market Stall
		shop_pos = Vector2(13.5, 9.6)
		props.append({"kind": "stall", "gx": 13.8, "gy": 9.0})
		lights.append({"gx": 13.8, "gy": 9.3, "col": Color("ffe08a"), "r": 145.0, "always": false})

		# Warm campfire with always-on glow
		props.append({"kind": "campfire", "gx": 9.2, "gy": 11.3})
		lights.append({"gx": 9.2, "gy": 11.3, "col": Color("ff8c42"), "r": 165.0, "always": true})

		# Farm soil plots (3x2 terraced garden bed)
		for py in range(11, 13):
			for px in range(11, 14):
				grid[py][px] = Tile.SOIL
				farm_plots.append(Vector2i(px, py))

		# Cozy chicken coop & chickens
		props.append({"kind": "coop", "gx": 7.2, "gy": 9.2})
		props.append({"kind": "chicken", "gx": 7.8, "gy": 10.2})
		props.append({"kind": "chicken", "gx": 8.4, "gy": 9.8})

		# Lush palm & blossom trees around the island
		for tp in [
			[6.2, 7.6, "blossom"], [13.5, 6.2, "blossom"], [15.2, 8.2, "palm"],
			[15.6, 11.2, "palm"], [6.5, 12.6, "palm"], [9.0, 14.2, "blossom"],
			[12.8, 14.8, "palm"], [5.8, 10.6, "blossom"],
		]:
			props.append({"kind": tp[2], "gx": tp[0], "gy": tp[1]})

		# Pier lantern posts
		props.append({"kind": "lantern", "gx": 16.0, "gy": 12.7})
		props.append({"kind": "lantern", "gx": 18.2, "gy": 12.7})
		props.append({"kind": "lantern", "gx": 10.4, "gy": 9.2})
	else:
		# Coral Reef Atoll (Second Island)
		for x in range(13, 17):
			grid[11][x] = Tile.PIER
		boat_pos = Vector2(16.0, 12.3)
		spawn = Vector2(12.2, 11.0)
		props.append({"kind": "campfire", "gx": 10.2, "gy": 9.6})
		lights.append({"gx": 10.2, "gy": 9.6, "col": Color("ff8c42"), "r": 180.0, "always": true})
		props.append({"kind": "lantern", "gx": 15.8, "gy": 10.8})
		lights.append({"gx": 15.8, "gy": 10.8, "col": Color("ffd166"), "r": 150.0, "always": false})
		props.append({"kind": "crystal_cluster", "gx": 8.4, "gy": 8.2})
		lights.append({"gx": 8.4, "gy": 8.2, "col": Color("4cc9f0"), "r": 160.0, "always": true})
		for tp in [
			[8.2, 10.5, "palm"], [11.5, 7.6, "palm"], [12.8, 9.2, "palm"],
			[9.4, 12.4, "palm"], [11.8, 13.0, "blossom"],
		]:
			props.append({"kind": tp[2], "gx": tp[0], "gy": tp[1]})

	return {
		"id": island_id,
		"name": "Saltwater Isle" if island_id == "home" else "Coral Reef Atoll",
		"w": w, "h": h, "grid": grid, "props": props, "plots": farm_plots,
		"lights": lights, "spawn": spawn, "boat": boat_pos, "cave": cave_pos, "shop": shop_pos,
	}

func build_dungeon_map() -> Dictionary:
	var w := 16
	var h := 14
	var grid := []
	for y in range(h):
		var row := []
		for x in range(w):
			var wall := (x <= 1 or y <= 1 or x >= w - 2 or y >= h - 2)
			row.append(Tile.DUNGEON_WALL if wall else Tile.DUNGEON_FLOOR)
		grid.append(row)
	var props := [
		{"kind": "crystal_cluster", "gx": 3.5, "gy": 3.2},
		{"kind": "crystal_cluster", "gx": 12.5, "gy": 3.2},
		{"kind": "crystal_cluster", "gx": 3.5, "gy": 10.5},
		{"kind": "crystal_cluster", "gx": 12.5, "gy": 10.5},
	]
	var lights := [
		{"gx": 3.5, "gy": 3.2, "col": Color("c77dff"), "r": 190.0, "always": true},
		{"gx": 12.5, "gy": 3.2, "col": Color("4cc9f0"), "r": 190.0, "always": true},
		{"gx": 3.5, "gy": 10.5, "col": Color("4cc9f0"), "r": 190.0, "always": true},
		{"gx": 12.5, "gy": 10.5, "col": Color("c77dff"), "r": 190.0, "always": true},
		{"gx": 8.0, "gy": 11.4, "col": Color("52b788"), "r": 160.0, "always": true},
	]
	return {
		"id": "dungeon",
		"name": "Crystal Sea-Cave",
		"w": w, "h": h, "grid": grid, "props": props, "plots": [],
		"lights": lights, "spawn": Vector2(8.0, 10.6), "exit": Vector2(8.0, 11.5),
	}

static func grid_to_iso(gx: float, gy: float) -> Vector2:
	return Vector2((gx - gy) * (TILE_W * 0.5), (gx + gy) * (TILE_H * 0.5))

static func iso_to_grid(pos: Vector2) -> Vector2:
	var hw := TILE_W * 0.5
	var hh := TILE_H * 0.5
	var gx := (pos.x / hw + pos.y / hh) * 0.5
	var gy := (pos.y / hh - pos.x / hw) * 0.5
	return Vector2(gx, gy)
