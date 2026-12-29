class_name WorldData
extends RefCounted

const MAP_W: float = 1600.0
const MAP_H: float = 900.0

const ZONE_HOME: String = "home"
const ZONE_ATOLL: String = "atoll"
const ZONE_DUNGEON: String = "dungeon"

# Key landmarks on Saltwater Isle (1600x900)
const HOME_SPAWN: Vector2 = Vector2(555.0, 650.0)
const HOME_COTTAGE_POS: Vector2 = Vector2(540.0, 445.0)
const HOME_COTTAGE_DOOR: Vector2 = Vector2(605.0, 465.0)
const HOME_COOP_POS: Vector2 = Vector2(315.0, 575.0)
const HOME_STALL_POS: Vector2 = Vector2(680.0, 560.0)
const HOME_BOAT_POS: Vector2 = Vector2(1205.0, 815.0)
const HOME_BOAT_INTERACT: Vector2 = Vector2(1195.0, 705.0)
const HOME_CAVE_PORTAL: Vector2 = Vector2(265.0, 290.0)

# Key landmarks on Coral Reef Atoll (1600x900)
const ATOLL_SPAWN: Vector2 = Vector2(1110.0, 650.0)
const ATOLL_BOAT_POS: Vector2 = Vector2(1205.0, 815.0)
const ATOLL_BOAT_INTERACT: Vector2 = Vector2(1185.0, 695.0)
const ATOLL_CAVE_PORTAL: Vector2 = Vector2(545.0, 315.0)

# Key landmarks on Crystal Sea-Cave Dungeon (1600x900)
const DUNGEON_SPAWN: Vector2 = Vector2(795.0, 675.0)
const DUNGEON_EXIT_PORTAL: Vector2 = Vector2(795.0, 775.0)
const DUNGEON_CENTER: Vector2 = Vector2(800.0, 485.0)

# Walkable polygons for Saltwater Isle (yard, paths, farm hillside, beach, and pier)
const HOME_WALK_POLYS: Array = [
	PackedVector2Array([
		Vector2(195, 265), Vector2(360, 260), Vector2(385, 455),
		Vector2(575, 455), Vector2(755, 425), Vector2(810, 235),
		Vector2(1015, 225), Vector2(1185, 355), Vector2(1265, 515),
		Vector2(1135, 625), Vector2(965, 690), Vector2(735, 765),
		Vector2(415, 760), Vector2(190, 655), Vector2(130, 515)
	]),
	# Wooden pier deck extending into the water
	PackedVector2Array([
		Vector2(1045, 615), Vector2(1145, 585), Vector2(1435, 735),
		Vector2(1375, 815), Vector2(1045, 685)
	]),
	# North-east sandy beach strip
	PackedVector2Array([
		Vector2(890, 125), Vector2(1025, 165), Vector2(1195, 295),
		Vector2(1125, 365), Vector2(860, 245)
	])
]

# Walkable polygons for Coral Reef Atoll
const ATOLL_WALK_POLYS: Array = [
	PackedVector2Array([
		Vector2(475, 295), Vector2(645, 285), Vector2(865, 260),
		Vector2(945, 425), Vector2(1175, 475), Vector2(1245, 565),
		Vector2(1135, 655), Vector2(965, 755), Vector2(675, 775),
		Vector2(405, 685), Vector2(315, 535), Vector2(375, 395)
	]),
	# Atoll wooden pier deck
	PackedVector2Array([
		Vector2(1035, 615), Vector2(1135, 585), Vector2(1430, 725),
		Vector2(1365, 805), Vector2(1040, 685)
	])
]

static func is_walkable(zone: String, pos: Vector2) -> bool:
	if pos.x < 70.0 or pos.x > MAP_W - 70.0 or pos.y < 110.0 or pos.y > MAP_H - 65.0:
		return false
	if zone == ZONE_DUNGEON:
		# Elliptical ancient cobblestone arena + exit bridge
		var dx: float = (pos.x - DUNGEON_CENTER.x) / 475.0
		var dy: float = (pos.y - DUNGEON_CENTER.y) / 235.0
		if dx * dx + dy * dy <= 1.0:
			return true
		if absf(pos.x - 795.0) < 125.0 and pos.y >= 640.0 and pos.y <= 825.0:
			return true
		return false
	if zone == ZONE_HOME:
		# Keep player from walking directly through the cottage footprint
		if pos.x > 385.0 and pos.x < 680.0 and pos.y > 275.0 and pos.y < 435.0:
			return false
		for poly in HOME_WALK_POLYS:
			if Geometry2D.is_point_in_polygon(pos, poly):
				return true
		return false
	if zone == ZONE_ATOLL:
		for poly in ATOLL_WALK_POLYS:
			if Geometry2D.is_point_in_polygon(pos, poly):
				return true
		return false
	return true

static func get_nearby_water_cast(zone: String, pos: Vector2) -> Dictionary:
	# Returns { "can_fish": bool, "cast_pos": Vector2 }
	# Allows fishing anywhere along the shoreline or wooden pier!
	if zone == ZONE_DUNGEON:
		return {"can_fish": false, "cast_pos": Vector2.ZERO}

	# Probe 8 radial directions at 95px..135px; if a probe lands outside walkable land
	# AND on the seaward side of the island, player can cast right there!
	var dirs: Array = [
		Vector2(1.0, 0.5), Vector2(1.0, 0.0), Vector2(0.7, 0.7),
		Vector2(0.7, -0.7), Vector2(0.0, 1.0), Vector2(-0.7, 0.7),
		Vector2(-1.0, 0.0), Vector2(0.0, -1.0)
	]
	for d_var in dirs:
		var d: Vector2 = (d_var as Vector2).normalized()
		var probe: Vector2 = pos + d * 105.0
		if probe.x < 40.0 or probe.x > MAP_W - 40.0 or probe.y < 80.0 or probe.y > MAP_H - 40.0:
			continue
		if is_walkable(zone, probe):
			continue
		# Filter out inland cliffs on Saltwater Isle (top-left mountain is NOT water)
		if zone == ZONE_HOME:
			if probe.x < 780.0 and probe.y < 680.0:
				continue
			if probe.x < 640.0:
				continue
		# Filter out the rocky grotto cliff on Coral Reef Atoll (top-left rocks)
		if zone == ZONE_ATOLL:
			if probe.x > 390.0 and probe.x < 690.0 and probe.y < 320.0:
				continue
		return {"can_fish": true, "cast_pos": pos + d * 130.0}
	return {"can_fish": false, "cast_pos": Vector2.ZERO}

static func create_farm_plots() -> Array:
	# 8 plots aligned cleanly inside the 4 fenced garden beds on home_map.png
	var coords: Array = [
		Vector2(860.0, 272.0), Vector2(930.0, 302.0),
		Vector2(780.0, 355.0), Vector2(850.0, 385.0),
		Vector2(1035.0, 362.0), Vector2(1105.0, 392.0),
		Vector2(925.0, 445.0), Vector2(995.0, 475.0)
	]
	var plots: Array = []
	for i in range(coords.size()):
		plots.append({
			"id": i,
			"pos": coords[i],
			"crop": "turnip" if i < 2 else "",
			"stage": 2 if i < 2 else 0,
			"watered": i < 2,
			"timer": 0.0
		})
	return plots

static func get_crops() -> Dictionary:
	return {
		"turnip": {"name": "Sea Turnip", "seed_cost": 15, "sell": 38, "grow_sec": 18.0, "color": Color(0.95, 0.88, 0.72)},
		"carrot": {"name": "Coral Carrot", "seed_cost": 25, "sell": 62, "grow_sec": 24.0, "color": Color(0.98, 0.56, 0.22)},
		"pumpkin": {"name": "Sun Pumpkin", "seed_cost": 40, "sell": 105, "grow_sec": 32.0, "color": Color(0.95, 0.45, 0.14)}
	}

static func get_shop_items() -> Array:
	return [
		{"id": "bamboo_rod", "name": "Bamboo Fishing Rod", "cost": 120, "desc": "Unlocks fishing along any shoreline or pier.", "type": "gear"},
		{"id": "boat_rig", "name": "Sailboat Rigging", "cost": 200, "desc": "Repair the pier boat to sail to Coral Reef Atoll.", "type": "gear"},
		{"id": "coral_blade", "name": "Coral Edge Blade", "cost": 220, "desc": "Doubles dungeon sword damage & widens arc.", "type": "gear"},
		{"id": "tide_rod", "name": "Tidebreaker Rod", "cost": 350, "desc": "Stronger line & higher rare hotspot catch rate.", "type": "gear"},
		{"id": "seed_turnip", "name": "Sea Turnip Seeds x3", "cost": 35, "desc": "Fast coastal crop. Sells for 38g each.", "type": "seed", "crop": "turnip", "qty": 3},
		{"id": "seed_carrot", "name": "Coral Carrot Seeds x3", "cost": 60, "desc": "Mid-tier crop. Sells for 62g each.", "type": "seed", "crop": "carrot", "qty": 3},
		{"id": "seed_pumpkin", "name": "Sun Pumpkin Seeds x3", "cost": 95, "desc": "Rich golden pumpkin. Sells for 105g each.", "type": "seed", "crop": "pumpkin", "qty": 3}
	]

static func get_hotspots() -> Array:
	return [
		{
			"id": "home_pier_drop",
			"zone": ZONE_HOME,
			"name": "Lantern Pier Drop-Off",
			"pos": Vector2(1385.0, 765.0),
			"radius": 135.0,
			"fish": "Golden Snapper",
			"value": 95,
			"difficulty": 1.25
		},
		{
			"id": "home_palm_cove",
			"zone": ZONE_HOME,
			"name": "Palm Cove Shallows",
			"pos": Vector2(1145.0, 295.0),
			"radius": 140.0,
			"fish": "Starlight Koi",
			"value": 115,
			"difficulty": 1.35
		},
		{
			"id": "home_boulder_pool",
			"zone": ZONE_HOME,
			"name": "Boulder Tidepool",
			"pos": Vector2(1275.0, 555.0),
			"radius": 140.0,
			"fish": "Velvet Octopus",
			"value": 130,
			"difficulty": 1.45
		},
		{
			"id": "atoll_pier_reef",
			"zone": ZONE_ATOLL,
			"name": "Atoll Reef Drop",
			"pos": Vector2(1385.0, 760.0),
			"radius": 140.0,
			"fish": "Tidebound Leviathan",
			"value": 240,
			"difficulty": 1.85
		},
		{
			"id": "atoll_north_shelf",
			"zone": ZONE_ATOLL,
			"name": "North Coral Shelf",
			"pos": Vector2(845.0, 275.0),
			"radius": 145.0,
			"fish": "Crystal Seahorse",
			"value": 165,
			"difficulty": 1.55
		},
		{
			"id": "atoll_west_lagoon",
			"zone": ZONE_ATOLL,
			"name": "West Lagoon Flats",
			"pos": Vector2(365.0, 565.0),
			"radius": 145.0,
			"fish": "Emerald Parrotfish",
			"value": 150,
			"difficulty": 1.45
		}
	]

static func get_common_fish(zone: String) -> Array:
	if zone == ZONE_ATOLL:
		return [
			{"name": "Reef Chromis", "value": 45, "difficulty": 1.0},
			{"name": "Coral Grouper", "value": 68, "difficulty": 1.15},
			{"name": "Azure Barracuda", "value": 85, "difficulty": 1.3}
		]
	return [
		{"name": "Harbor Sardine", "value": 24, "difficulty": 0.85},
		{"name": "Silver Bass", "value": 42, "difficulty": 1.0},
		{"name": "Tide Flounder", "value": 58, "difficulty": 1.15}
	]

static func create_dungeon_enemies() -> Array:
	return [
		{
			"id": "slime_1", "kind": "slime", "name": "Reef Slime",
			"pos": Vector2(595.0, 470.0), "hp": 36.0, "max_hp": 36.0,
			"speed": 64.0, "damage": 8, "gold": 40, "hit_flash": 0.0,
			"atk_cd": 1.1, "scale": 0.27
		},
		{
			"id": "crab_1", "kind": "crab", "name": "Armored Reef Crab",
			"pos": Vector2(1015.0, 475.0), "hp": 58.0, "max_hp": 58.0,
			"speed": 72.0, "damage": 12, "gold": 60, "hit_flash": 0.0,
			"atk_cd": 1.3, "scale": 0.30
		},
		{
			"id": "boss_1", "kind": "golem", "name": "Crystal Tide Golem",
			"pos": Vector2(800.0, 355.0), "hp": 140.0, "max_hp": 140.0,
			"speed": 54.0, "damage": 18, "gold": 220, "hit_flash": 0.0,
			"atk_cd": 1.65, "scale": 0.44, "is_boss": true
		}
	]
