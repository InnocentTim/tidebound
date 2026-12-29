class_name TideboundSaveDecoder
extends RefCounted

# ============================================================================
# Tidebound Iso — Save payload decoder (1:1 port of the web `z` payload)
# ============================================================================

const TILE_W: float = 40.0
const TILE_H: float = 40.0
const IW: int = 112
const IH: int = 62
const OX: int = 15
const OY: int = 9
const GROW: float = 1.48
const FC: float = 20.0

const ROOMS: Array[Vector2i] = [
	Vector2i(10, 7), Vector2i(14, 9), Vector2i(18, 11), Vector2i(24, 13)
]

# ---------------------------------------------------------------------------
# Coordinate helpers
# ---------------------------------------------------------------------------

static func tile_to_world(tx: float, ty: float) -> Vector2:
	return Vector2(tx * TILE_W, ty * TILE_H)

static func world_to_tile(pos: Vector2) -> Vector2i:
	return Vector2i(floori(pos.x / TILE_W), floori(pos.y / TILE_H))

static func gk(x: int, y: int) -> int:
	return x * 1000 + y

# ---------------------------------------------------------------------------
# Deterministic value noise (32-bit unsigned masking)
# ---------------------------------------------------------------------------

static func _hash2(a: int, b: int, seed_v: int) -> float:
	var n: int = (a * 374761393 + b * 668265263 + seed_v * 1274126177) & 0xFFFFFFFF
	n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
	n = (n ^ (n >> 16)) & 0xFFFFFFFF
	return float(n) / 4294967295.0

static func _vnoise(seed_v: int, x: float, y: float) -> float:
	var i: int = floori(x)
	var j: int = floori(y)
	var u: float = x - float(i)
	var v: float = y - float(j)
	var s: float = u * u * (3.0 - 2.0 * u)
	var t: float = v * v * (3.0 - 2.0 * v)
	var a: float = _hash2(i, j, seed_v)
	var b: float = _hash2(i + 1, j, seed_v)
	var c: float = _hash2(i, j + 1, seed_v)
	var d: float = _hash2(i + 1, j + 1, seed_v)
	var top: float = lerpf(a, b, s)
	var bot: float = lerpf(c, d, s)
	return lerpf(top, bot, t) * 2.0 - 1.0

# ---------------------------------------------------------------------------
# SDF primitives
# ---------------------------------------------------------------------------

static func _elp(cx: float, cy: float, rx: float, ry: float, x: float, y: float) -> float:
	var a: float = x - cx
	var b: float = y - cy
	var k0: float = sqrt((a / rx) * (a / rx) + (b / ry) * (b / ry))
	var k1: float = sqrt((a / (rx * rx)) * (a / (rx * rx)) + (b / (ry * ry)) * (b / (ry * ry)))
	if k0 < 0.001:
		return -minf(rx, ry)
	if k1 < 0.000001:
		return 0.0
	return k0 * (k0 - 1.0) / k1

static func _rbx(cx: float, cy: float, hx: float, hy: float, r: float, x: float, y: float) -> float:
	var a: float = absf(x - cx) - hx + r
	var b: float = absf(y - cy) - hy + r
	var m: float = minf(maxf(a, b), 0.0)
	var dx: float = maxf(a, 0.0)
	var dy: float = maxf(b, 0.0)
	return m + sqrt(dx * dx + dy * dy) - r

static func _smin(a: float, b: float, k: float) -> float:
	var h: float = clampf(0.5 + 0.5 * (b - a) / k, 0.0, 1.0)
	return b + (a - b) * h - k * h * (1.0 - h)

static func _smax(a: float, b: float, k: float) -> float:
	return -_smin(-a, -b, k)

# ---------------------------------------------------------------------------
# ISLES table (exact port of src/isle.js)
# ---------------------------------------------------------------------------

static func _isle_defs() -> Dictionary:
	return {
		"meadow": {
			"n": "Long Meadow", "seed": 3, "rough": 1.0, "sand": 46.0, "big": 0.0,
			"pier": 18.5, "wild": false,
			"pal": {
				"sand": Color("#f3dba6"), "wet": Color("#d9b877"), "grass": Color("#6cbd55"),
				"alt": Color("#82d06a"), "dark": Color("#3f8a3c"), "bank": Color("#8a6236"),
				"tuft": Color("#4a9a3c")
			},
			"st": {
				"house": [8, 8], "stove": [14, 9], "forge": [18, 8], "bin": [19, 16],
				"stall": [20, 13], "cave": [24, 8], "nbench": [24, 14], "farm": [8, 15]
			},
			"lawn": [33, 14],
			"coast": ["tree", "pine", "palm"], "trees": 46,
			"groves": [[50, 22, 4, ["tree", "blossom", "bush"]], [53, 9, 4, ["pine", "pine", "bush"]]]
		},
		"crescent": {
			"n": "Crescent Bay", "seed": 11, "rough": 1.1, "sand": 76.0, "big": 2.05,
			"pier": 31.5, "wild": false,
			"pal": {
				"sand": Color("#fbe7bd"), "wet": Color("#e4c98f"), "grass": Color("#79c45c"),
				"alt": Color("#93d873"), "dark": Color("#4c9a45"), "bank": Color("#a97c48"),
				"tuft": Color("#57a944")
			},
			"st": {
				"house": [10, 7], "stove": [16, 8], "forge": [21, 5], "bin": [20, 14],
				"stall": [25, 10], "cave": [36, 5], "nbench": [31, 12], "farm": [8, 14]
			},
			"lawn": [42, 12],
			"coast": ["palm", "palm", "bush"], "trees": 44,
			"groves": [[50, 13, 4, ["palm", "hibiscus", "bush"]], [45, 21, 3, ["palm", "palm", "bush"]]]
		},
		"twin": {
			"n": "Twin Isles", "seed": 29, "rough": 1.0, "sand": 62.0, "big": 1.92,
			"pier": 16.0, "wild": false,
			"pal": {
				"sand": Color("#f8e0ac"), "wet": Color("#ddbc7c"), "grass": Color("#63b862"),
				"alt": Color("#7ccd74"), "dark": Color("#378247"), "bank": Color("#8f683a"),
				"tuft": Color("#43954a")
			},
			"st": {
				"house": [9, 7], "stove": [15, 8], "forge": [20, 7], "bin": [21, 17],
				"stall": [23, 12], "cave": [45, 8], "nbench": [25, 16], "farm": [8, 14]
			},
			"lawn": [48, 16],
			"coast": ["palm", "tree", "bush"], "trees": 40,
			"groves": [[52, 17, 4, ["tree", "pine", "bush"]], [42, 20, 3, ["palm", "bush"]]]
		},
		"atoll": {
			"n": "Palm Atoll", "seed": 41, "rough": 0.9, "sand": 118.0, "big": 0.0,
			"pier": 31.0, "wild": false,
			"pal": {
				"sand": Color("#ffedc6"), "wet": Color("#ecd29c"), "grass": Color("#8ccc62"),
				"alt": Color("#a4dd78"), "dark": Color("#5fa548"), "bank": Color("#c39a5e"),
				"tuft": Color("#6bb24c")
			},
			"st": {
				"house": [14, 6], "stove": [20, 7], "forge": [25, 5], "bin": [18, 12],
				"stall": [30, 8], "cave": [42, 7], "nbench": [36, 8], "farm": [6, 13]
			},
			"lawn": [46, 23],
			"coast": ["palm", "palm", "palm", "bush"], "trees": 56,
			"groves": [[51, 17, 3, ["palm", "palm", "hibiscus"]], [24, 26, 3, ["palm", "bush"]]]
		},
		"pines": {
			"n": "Misty Pines", "seed": 53, "rough": 1.4, "sand": 34.0, "big": 1.85,
			"pier": 33.0, "wild": false,
			"pal": {
				"sand": Color("#c9c4b0"), "wet": Color("#a09b88"), "grass": Color("#4c9a5c"),
				"alt": Color("#60ad69"), "dark": Color("#2a6a45"), "bank": Color("#6b5a45"),
				"tuft": Color("#357f4b")
			},
			"st": {
				"house": [8, 8], "stove": [14, 8], "forge": [19, 6], "bin": [20, 15],
				"stall": [22, 11], "cave": [36, 6], "nbench": [28, 12], "farm": [8, 14]
			},
			"lawn": [31, 18],
			"coast": ["pine", "pine", "pine", "bush"], "trees": 84,
			"groves": [
				[49, 12, 5, ["pine", "pine", "shroom", "bush"]],
				[27, 24, 4, ["pine", "pine", "boulder"]],
				[44, 8, 3, ["pine", "boulder"]]
			]
		},
		"ember": {
			"n": "Ember Peak", "seed": 67, "rough": 1.7, "sand": 60.0, "big": 1.86,
			"pier": 29.0, "wild": false,
			"pal": {
				"sand": Color("#655e68"), "wet": Color("#474250"), "grass": Color("#7fa34a"),
				"alt": Color("#94b85a"), "dark": Color("#4d6e35"), "bank": Color("#3d3540"),
				"tuft": Color("#5f8438")
			},
			"st": {
				"house": [11, 10], "stove": [17, 10], "forge": [21, 8], "bin": [21, 17],
				"stall": [23, 14], "cave": [29, 12], "nbench": [28, 17], "farm": [9, 16]
			},
			"lawn": [42, 18],
			"mount": {"x": 36.5, "y": 10.4, "rx": 6.2, "ry": 1.9},
			"coast": ["palm", "boulder", "bush", "cactus"], "trees": 46,
			"groves": [[49, 17, 4, ["boulder", "cactus", "palm"]], [44, 23, 3, ["boulder", "bush"]]]
		},
		"lost": {
			"n": "Lost Isle", "seed": 89, "rough": 1.3, "sand": 54.0, "big": 0.0,
			"pier": 17.0, "wild": true,
			"pal": {
				"sand": Color("#f2d6a2"), "wet": Color("#d6b176"), "grass": Color("#4fb35c"),
				"alt": Color("#6cc866"), "dark": Color("#2f7d46"), "bank": Color("#6b4a45"),
				"tuft": Color("#3a9450")
			},
			"st": {"cave": [19, 13], "farm": [8, 20]},
			"lawn": [30, 22],
			"mount": {"x": 21.0, "y": 11.4, "rx": 6.2, "ry": 1.9},
			"coast": ["palm", "palm", "bush", "tree"], "trees": 60,
			"groves": [
				[9, 15, 3, ["palm", "tree", "hibiscus"]],
				[31, 14, 3, ["bamboo", "bush", "tree"]],
				[50, 14, 4, ["palm", "blossom", "bush"]]
			]
		},
		"quarry": {
			"n": "Quarry", "seed": 97, "rough": 1.5, "sand": 40.0, "big": 0.0,
			"pier": 31.0, "wild": true,
			"pal": {
				"sand": Color("#cfc3a8"), "wet": Color("#a89a80"), "grass": Color("#a08f74"),
				"alt": Color("#b09f83"), "dark": Color("#77694f"), "bank": Color("#5b5148"),
				"tuft": Color("#857a54")
			},
			"st": {"farm": [8, 20]},
			"lawn": [31, 13],
			"coast": ["boulder", "boulder", "pine", "bush", "cactus"], "trees": 46,
			"groves": []
		},
		"wood": {
			"n": "Old Forest", "seed": 103, "rough": 1.6, "sand": 26.0, "big": 0.0,
			"pier": 33.0, "wild": true,
			"pal": {
				"sand": Color("#b9b08c"), "wet": Color("#8f8867"), "grass": Color("#3f8f52"),
				"alt": Color("#4fa35e"), "dark": Color("#23603c"), "bank": Color("#4f4334"),
				"tuft": Color("#2c7443")
			},
			"st": {"farm": [8, 20]},
			"lawn": [33, 13],
			"coast": ["tree", "tree", "pine", "pine", "blossom", "bush"], "trees": 230,
			"groves": []
		}
	}

# ---------------------------------------------------------------------------
# Shape evaluation per island type
# ---------------------------------------------------------------------------

static func _shape_eval(type: String, u: float, v: float) -> float:
	match type:
		"meadow":
			return _rbx(30.5, 16.5, 27.0, 13.0, 9.0, u, v)
		"crescent":
			var a: float = _elp(30.5, 15.5, 27.5, 13.2, u, v)
			var b: float = _elp(31.5, 30.5, 11.5, 10.5, u, v)
			return _smax(a, -b, 3.0)
		"twin":
			var a2: float = _elp(17.5, 16.5, 14.5, 13.0, u, v)
			var b2: float = _elp(47.5, 16.0, 11.5, 11.5, u, v)
			var c2: float = _rbx(34.0, 17.0, 7.0, 2.1, 2.0, u, v)
			return _smin(_smin(a2, b2, 1.5), c2, 1.5)
		"atoll":
			var a3: float = _elp(30.5, 16.5, 28.0, 14.5, u, v)
			var b3: float = _elp(33.5, 18.0, 12.0, 5.2, u, v)
			return _smax(a3, -b3, 2.5)
		"pines":
			var a4: float = _elp(18.5, 14.5, 15.5, 12.0, u, v)
			var b4: float = _elp(40.5, 13.0, 16.5, 10.5, u, v)
			var c4: float = _elp(33.5, 22.0, 14.0, 9.0, u, v)
			var j4: float = _smin(_smin(a4, b4, 4.0), c4, 4.0)
			var d4: float = _elp(39.5, 18.0, 4.6, 2.7, u, v)
			return _smax(j4, -d4, 1.5)
		"ember":
			return _elp(30.5, 17.0, 26.0, 13.6, u, v)
		"lost":
			var a5: float = _elp(21.0, 17.0, 18.0, 12.5, u, v)
			var b5: float = _elp(48.0, 17.0, 10.0, 10.5, u, v)
			var c5: float = _rbx(36.0, 18.0, 6.0, 2.4, 2.0, u, v)
			return _smin(_smin(a5, b5, 3.0), c5, 3.0)
		"quarry":
			return _elp(31.0, 17.0, 20.0, 12.0, u, v)
		"wood":
			var a6: float = _elp(22.0, 16.0, 17.0, 11.5, u, v)
			var b6: float = _elp(42.0, 17.0, 14.0, 12.0, u, v)
			return _smin(a6, b6, 4.0)
	return 0.0

static func _noise_eval(seed_v: int, x: float, y: float, rough: float) -> float:
	var n1: float = _vnoise(seed_v, x / 5.5, y / 5.5) * 1.15
	var n2: float = _vnoise(seed_v, x / 2.3 + 40.0, y / 2.3) * 0.5
	return (n1 + n2) * rough * 0.85

# ---------------------------------------------------------------------------
# Field builder (cached per island type)
# ---------------------------------------------------------------------------

static var _field_cache: Dictionary = {}

static func _build_field(type: String) -> PackedFloat32Array:
	if _field_cache.has(type):
		return _field_cache[type] as PackedFloat32Array
	var defs: Dictionary = _isle_defs()
	var I: Dictionary = defs.get(type, defs["meadow"]) as Dictionary
	var seed_v: int = int(I.get("seed", 3))
	var rough: float = float(I.get("rough", 1.0))
	var wild: bool = bool(I.get("wild", false))
	var big_raw: float = float(I.get("big", 0.0))
	var G: float = 0.0 if wild else (big_raw if big_raw > 0.0 else 1.8)
	var fw: int = int(IW * TILE_W / FC) + 1
	var fh: int = int(IH * TILE_H / FC) + 1
	var f: PackedFloat32Array = PackedFloat32Array()
	f.resize(fw * fh)
	for j in range(fh):
		for i in range(fw):
			var x: float = float(i) * FC / TILE_W
			var y: float = float(j) * FC / TILE_H
			var u: float = x - float(OX)
			var v: float = y - float(OY)
			var a: float = _shape_eval(type, u, v) + _noise_eval(seed_v, u, v, rough)
			var bx: float = 31.0 + (x - 46.0) / GROW
			var by: float = 17.0 + (y - 26.0) / GROW
			var b: float = _shape_eval(type, bx, by) * GROW + _noise_eval(seed_v, x + 90.0, y, rough) * 1.35
			var lim: float = maxf(maxf(4.5 - x, x - float(IW) + 4.5), maxf(4.0 - y, y - float(IH) + 4.0))
			var c: float = 99.0
			if G > 0.0:
				var cx: float = 31.0 + (x - 56.0) / G
				var cy: float = 17.0 + (y - 31.0) / G
				var cshape: float = _shape_eval(type, cx, cy) * G
				var cnoise: float = _noise_eval(seed_v, x + 170.0, y + 60.0, rough) * 1.5
				var limnoise: float = _noise_eval(seed_v, x + 20.0, y + 90.0, rough) * 0.5
				c = maxf(cshape + cnoise, lim + limnoise)
			var m: float = minf(minf(a, b), c)
			f[j * fw + i] = -m * TILE_W
	_field_cache[type] = f
	return f

static func _sample_field(f: PackedFloat32Array, fw: int, fh: int, x: float, y: float) -> float:
	var a: float = clampf(x / FC, 0.0, float(fw) - 1.001)
	var b: float = clampf(y / FC, 0.0, float(fh) - 1.001)
	var i: int = int(a)
	var j: int = int(b)
	var u: float = a - float(i)
	var v: float = b - float(j)
	var k: int = j * fw + i
	var v00: float = f[k]
	var v10: float = f[k + 1]
	var v01: float = f[k + fw]
	var v11: float = f[k + fw + 1]
	var top: float = v00 * (1.0 - u) + v10 * u
	var bot: float = v01 * (1.0 - u) + v11 * u
	return top * (1.0 - v) + bot * v

static func sample_coast(layout: Dictionary, world_pos: Vector2) -> float:
	var f: PackedFloat32Array = layout.get("field", PackedFloat32Array()) as PackedFloat32Array
	var fw: int = int(layout.get("fw", 0))
	var fh: int = int(layout.get("fh", 0))
	if fw <= 0 or fh <= 0 or f.size() < fw * fh:
		return 0.0
	return _sample_field(f, fw, fh, world_pos.x, world_pos.y)

# ---------------------------------------------------------------------------
# DECO metadata table
# ---------------------------------------------------------------------------

static func _deco_default() -> Dictionary:
	return {
		"w": 1, "h": 1, "g": false, "block": false, "join": false, "home": false,
		"mach": false, "bridge": false, "flat": false, "wr": 0, "cat": "", "glow": false
	}

static func _d(w: int, h: int, g: bool, block: bool, join: bool, home: bool, mach: bool, bridge: bool, flat: bool, wr: int, cat: String, glow: bool) -> Dictionary:
	return {
		"w": w, "h": h, "g": g, "block": block, "join": join, "home": home,
		"mach": mach, "bridge": bridge, "flat": flat, "wr": wr, "cat": cat, "glow": glow
	}

static func get_deco_meta(t: String) -> Dictionary:
	match t:
		# --- ground ---
		"cobble": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"brick": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"plank": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"sand": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"gravel": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"checker": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"mosaic": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"meadow": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"steps": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"carpet": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"dirt": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"hfloor": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"htile": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"pond": return _d(1, 1, true, true, false, false, false, false, true, 0, "ground", false)
		"deck": return _d(1, 1, true, false, false, false, false, false, true, 0, "ground", false)
		"soil": return _d(1, 1, true, false, false, false, false, false, true, 0, "farm", false)
		# --- farm / machines ---
		"sprink": return _d(1, 1, false, true, false, false, true, false, false, 1, "farm", false)
		"sprink2": return _d(1, 1, false, true, false, false, true, false, false, 2, "farm", false)
		"scarecrow": return _d(1, 1, false, true, false, false, false, false, false, 0, "farm", false)
		"oboard": return _d(2, 1, false, true, false, false, false, false, false, 0, "farm", false)
		"coop": return _d(2, 2, false, true, false, false, true, false, false, 0, "farm", false)
		"barn": return _d(4, 2, false, true, false, false, true, false, false, 0, "farm", false)
		"trough": return _d(2, 1, false, true, false, false, false, false, false, 0, "farm", false)
		"coconut": return _d(1, 1, false, true, false, false, false, false, false, 0, "farm", false)
		"banana": return _d(1, 1, false, true, false, false, false, false, false, 0, "farm", false)
		"jampot": return _d(1, 1, false, true, false, false, true, false, false, 0, "farm", false)
		"press": return _d(1, 1, false, true, false, false, true, false, false, 0, "farm", false)
		"vat": return _d(1, 1, false, true, false, false, true, false, false, 0, "farm", false)
		"loom": return _d(2, 1, false, true, false, false, true, false, false, 0, "farm", false)
		"mill": return _d(1, 1, false, true, false, false, true, false, false, 0, "farm", false)
		"cbin": return _d(1, 1, false, true, false, false, false, false, false, 0, "farm", false)
		"beehive": return _d(1, 1, false, true, false, false, true, false, false, 0, "farm", false)
		"sbox": return _d(1, 1, false, true, false, false, false, false, false, 0, "farm", false)
		# --- fences / walls ---
		"fence": return _d(1, 1, false, true, true, false, false, false, false, 0, "fence", false)
		"wall": return _d(1, 1, false, true, true, false, false, false, false, 0, "fence", false)
		"hedge": return _d(1, 1, false, true, true, false, false, false, false, 0, "fence", false)
		"rope": return _d(1, 1, false, true, true, false, false, false, false, 0, "fence", false)
		"gate": return _d(1, 1, false, false, true, false, false, false, false, 0, "fence", false)
		"arch": return _d(1, 1, false, false, true, false, false, false, false, 0, "fence", false)
		"hwall": return _d(1, 1, false, true, true, false, false, false, false, 0, "fence", false)
		"hwin": return _d(1, 1, false, true, true, false, false, false, false, 0, "fence", false)
		"hdoor": return _d(1, 1, false, false, true, false, false, false, false, 0, "fence", false)
		# --- buildings ---
		"tent": return _d(2, 1, false, true, false, true, false, false, false, 0, "building", false)
		"hut": return _d(3, 2, false, true, false, true, false, false, false, 0, "building", false)
		"cabin": return _d(4, 2, false, true, false, true, false, false, false, 0, "building", false)
		"shed": return _d(3, 2, false, true, false, false, false, false, false, 0, "building", false)
		"cottage": return _d(4, 2, false, true, false, true, false, false, false, 0, "building", false)
		"greenhouse": return _d(4, 2, false, true, false, false, false, false, false, 0, "building", false)
		"gazebo": return _d(3, 2, false, true, false, false, false, false, false, 0, "building", false)
		"windmill": return _d(3, 2, false, true, false, false, true, false, false, 0, "building", false)
		"lighthouse": return _d(2, 2, false, true, false, false, false, false, false, 0, "building", true)
		# --- trees / flora / lights / decor ---
		"tree": return _d(1, 1, false, true, false, false, false, false, false, 0, "tree", false)
		"pine": return _d(1, 1, false, true, false, false, false, false, false, 0, "tree", false)
		"palm": return _d(1, 1, false, true, false, false, false, false, false, 0, "tree", false)
		"blossom": return _d(1, 1, false, true, false, false, false, false, false, 0, "tree", false)
		"citrus": return _d(1, 1, false, true, false, false, false, false, false, 0, "tree", false)
		"cactus": return _d(1, 1, false, true, false, false, false, false, false, 0, "tree", false)
		"boulder": return _d(1, 1, false, true, false, false, false, false, false, 0, "rock", false)
		"shroom": return _d(1, 1, false, false, false, false, false, false, false, 0, "flora", false)
		"bamboo": return _d(1, 1, false, true, false, false, false, false, false, 0, "tree", false)
		"bush": return _d(1, 1, false, false, false, false, false, false, false, 0, "flora", false)
		"berry": return _d(1, 1, false, false, false, false, false, false, false, 0, "flora", false)
		"topiary": return _d(1, 1, false, true, false, false, false, false, false, 0, "flora", false)
		"tulip": return _d(1, 1, false, false, false, false, false, false, false, 0, "flora", false)
		"daisy": return _d(1, 1, false, false, false, false, false, false, false, 0, "flora", false)
		"sunflower": return _d(1, 1, false, true, false, false, false, false, false, 0, "flora", false)
		"hibiscus": return _d(1, 1, false, false, false, false, false, false, false, 0, "flora", false)
		"lavender": return _d(1, 1, false, false, false, false, false, false, false, 0, "flora", false)
		"pot": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"planter": return _d(2, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"torch": return _d(1, 1, false, true, false, false, false, false, false, 0, "light", true)
		"lamp": return _d(1, 1, false, true, false, false, false, false, false, 0, "light", true)
		"lantern": return _d(1, 1, false, true, false, false, false, false, false, 0, "light", true)
		"campfire": return _d(1, 1, false, true, false, false, false, false, false, 0, "light", true)
		"glowcap": return _d(1, 1, false, false, false, false, false, false, false, 0, "flora", true)
		"crystal": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", true)
		"lily": return _d(1, 1, false, false, false, false, false, false, true, 0, "flora", false)
		"lotus": return _d(1, 1, false, false, false, false, false, false, true, 0, "flora", false)
		"bridge": return _d(1, 1, false, false, false, false, false, true, true, 0, "ground", false)
		"reeds": return _d(1, 1, false, false, false, false, false, false, false, 0, "flora", false)
		"fountain": return _d(2, 2, false, true, false, false, false, false, false, 0, "decor", false)
		"well": return _d(2, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"bench": return _d(2, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"picnic": return _d(2, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"umbrella": return _d(2, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"hammock": return _d(3, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"barrel": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"crate": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"hay": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"sign": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"flamingo": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"turtle": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"crab": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"pumpkin": return _d(2, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"berrybig": return _d(2, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"chest": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"cart": return _d(2, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"obed": return _d(1, 2, false, true, false, false, false, false, false, 0, "decor", false)
		"otable": return _d(2, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"ochair": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"oshelf": return _d(1, 1, false, true, false, false, false, false, false, 0, "decor", false)
		"ohearth": return _d(2, 1, false, true, false, false, false, false, false, 0, "decor", true)
	return _deco_default()

# ---------------------------------------------------------------------------
# FURN metadata (interior furniture)
# ---------------------------------------------------------------------------

static func _furn_meta(t: String) -> Dictionary:
	match t:
		"bed": return {"w": 2, "h": 2, "rug": false, "block": true}
		"rug_round": return {"w": 2, "h": 2, "rug": true, "block": false}
		"rug_long": return {"w": 3, "h": 2, "rug": true, "block": false}
		"chair": return {"w": 1, "h": 1, "rug": false, "block": true}
		"table": return {"w": 2, "h": 1, "rug": false, "block": true}
		"plant": return {"w": 1, "h": 1, "rug": false, "block": true}
		"kadushi": return {"w": 1, "h": 1, "rug": false, "block": true}
		"lamp": return {"w": 1, "h": 1, "rug": false, "block": true}
		"radio": return {"w": 1, "h": 1, "rug": false, "block": true}
		"wardrobe": return {"w": 1, "h": 1, "rug": false, "block": true}
		"bookshelf": return {"w": 2, "h": 1, "rug": false, "block": true}
		"sofa": return {"w": 2, "h": 1, "rug": false, "block": true}
		"hammock": return {"w": 3, "h": 1, "rug": false, "block": true}
		"coral_lamp": return {"w": 1, "h": 1, "rug": false, "block": true}
		"aquarium": return {"w": 2, "h": 1, "rug": false, "block": true}
		"trophy_warden": return {"w": 1, "h": 1, "rug": false, "block": true}
		"trophy_serpent": return {"w": 1, "h": 1, "rug": false, "block": true}
		"trophy_mother": return {"w": 1, "h": 1, "rug": false, "block": true}
		"statue": return {"w": 1, "h": 1, "rug": false, "block": true}
		"drawing": return {"w": 1, "h": 1, "rug": false, "block": true}
	return {"w": 1, "h": 1, "rug": false, "block": true}

# ---------------------------------------------------------------------------
# Crop metadata
# ---------------------------------------------------------------------------

static func get_crop_meta(crop_id: String) -> Dictionary:
	match crop_id:
		"turnip": return {"name": "Sea Turnip", "grow_sec": 18.0, "sell": 38, "seed_cost": 15, "color": Color(0.95, 0.88, 0.72)}
		"carrot": return {"name": "Coral Carrot", "grow_sec": 24.0, "sell": 62, "seed_cost": 25, "color": Color(0.98, 0.56, 0.22)}
		"pumpkin": return {"name": "Sun Pumpkin", "grow_sec": 32.0, "sell": 105, "seed_cost": 40, "color": Color(0.95, 0.45, 0.14)}
		"wheat": return {"name": "Wheat", "grow_sec": 20.0, "sell": 30, "seed_cost": 10, "color": Color(0.90, 0.80, 0.35)}
		"corn": return {"name": "Corn", "grow_sec": 26.0, "sell": 55, "seed_cost": 20, "color": Color(0.98, 0.85, 0.25)}
		"tomato": return {"name": "Tomato", "grow_sec": 22.0, "sell": 48, "seed_cost": 18, "color": Color(0.90, 0.25, 0.20)}
		"strawberry": return {"name": "Strawberry", "grow_sec": 24.0, "sell": 60, "seed_cost": 24, "color": Color(0.92, 0.20, 0.30)}
		"melon": return {"name": "Melon", "grow_sec": 30.0, "sell": 90, "seed_cost": 35, "color": Color(0.55, 0.85, 0.35)}
		"cabbage": return {"name": "Cabbage", "grow_sec": 28.0, "sell": 72, "seed_cost": 28, "color": Color(0.65, 0.90, 0.55)}
		"potato": return {"name": "Potato", "grow_sec": 20.0, "sell": 40, "seed_cost": 14, "color": Color(0.80, 0.65, 0.40)}
		"rice": return {"name": "Rice", "grow_sec": 26.0, "sell": 58, "seed_cost": 22, "color": Color(0.95, 0.92, 0.75)}
		"cotton": return {"name": "Cotton", "grow_sec": 28.0, "sell": 70, "seed_cost": 26, "color": Color(0.98, 0.98, 0.98)}
		"pineapple": return {"name": "Pineapple", "grow_sec": 34.0, "sell": 120, "seed_cost": 45, "color": Color(0.95, 0.80, 0.30)}
		"chili": return {"name": "Chili", "grow_sec": 22.0, "sell": 52, "seed_cost": 20, "color": Color(0.85, 0.15, 0.10)}
	return {"name": crop_id.capitalize(), "grow_sec": 20.0, "sell": 30, "seed_cost": 12, "color": Color(0.8, 0.8, 0.8)}

# ---------------------------------------------------------------------------
# Base64 + gzip decode
# ---------------------------------------------------------------------------

static func decode_z_payload(z_b64: String) -> Dictionary:
	if z_b64.is_empty():
		return {}
	var raw_bytes: PackedByteArray = Marshalls.base64_to_raw(z_b64)
	if raw_bytes.is_empty():
		return {}
	var decompressed: PackedByteArray = raw_bytes.decompress_dynamic(-1, FileAccess.COMPRESSION_GZIP)
	if decompressed.is_empty():
		return {}
	var json_text: String = decompressed.get_string_from_utf8()
	var parsed: Variant = JSON.parse_string(json_text)
	if parsed is Dictionary:
		return parsed as Dictionary
	return {}

# ---------------------------------------------------------------------------
# Default layout (starter Long Meadow)
# ---------------------------------------------------------------------------

static func build_default_layout() -> Dictionary:
	var defs: Dictionary = _isle_defs()
	var I: Dictionary = defs["meadow"] as Dictionary
	var st_raw: Dictionary = I["st"] as Dictionary
	var st: Dictionary = {}
	for k in st_raw.keys():
		var arr: Array = st_raw[k] as Array
		st[k] = [int(arr[0]) + OX, int(arr[1]) + OY]
	var lawn_raw: Array = I["lawn"] as Array
	var lawn: Vector2i = Vector2i(int(lawn_raw[0]) + OX, int(lawn_raw[1]) + OY)
	var pier_tx: float = float(I["pier"]) + float(OX)

	var deco: Array = []
	# --- fenced farm yard (6 soil beds, 2 growing, 1 sprinkler, scarecrow) ---
	var farm_tx: int = int((st["farm"] as Array)[0])
	var farm_ty: int = int((st["farm"] as Array)[1])
	var yard_w: int = 11
	var yard_h: int = 6
	for y in range(yard_h):
		for x in range(yard_w):
			var is_edge: bool = (x == 0 or y == 0 or x == yard_w - 1 or y == yard_h - 1)
			if is_edge:
				var t: String = "gate" if (x == 3 and y == 0) else "fence"
				deco.append({"t": t, "x": farm_tx + x, "y": farm_ty + y, "f": 1})
	# 6 soil beds inside the yard
	var bed_positions: Array[Vector2i] = [
		Vector2i(1, 1), Vector2i(2, 1), Vector2i(3, 1),
		Vector2i(1, 2), Vector2i(2, 2), Vector2i(3, 2)
	]
	for i in range(bed_positions.size()):
		var bp: Vector2i = bed_positions[i]
		var bed: Dictionary = {"t": "soil", "x": farm_tx + bp.x, "y": farm_ty + bp.y, "f": 1}
		if i < 2:
			bed["c"] = "turnip"
			bed["d"] = 8.0
			bed["w"] = true
		deco.append(bed)
	# sprinkler in the middle of the yard
	deco.append({"t": "sprink", "x": farm_tx + 5, "y": farm_ty + 2, "f": 1})
	# scarecrow
	deco.append({"t": "scarecrow", "x": farm_tx + 5, "y": farm_ty + 4, "f": 1})

	# --- trees / palms / flowers scattered around the island ---
	var rng: RandomNumberGenerator = RandomNumberGenerator.new()
	rng.seed = int(I["seed"]) * 31 + 5
	var coast_kinds: Array = I["coast"] as Array
	var tree_target: int = int(I["trees"])
	var placed_trees: int = 0
	var occupied: Dictionary = {}
	for k in st.keys():
		var arr2: Array = st[k] as Array
		var sx: int = int(arr2[0])
		var sy: int = int(arr2[1])
		for j in range(-1, 4):
			for i in range(-1, 4):
				occupied[gk(sx + i, sy + j)] = true
	for y in range(1, IH - 1):
		for x in range(1, IW - 1):
			if placed_trees >= tree_target:
				break
			if occupied.has(gk(x, y)):
				continue
			var wx: float = (float(x) + 0.5) * TILE_W
			var wy: float = (float(y) + 0.5) * TILE_H
			var q: float = _sample_field(_build_field("meadow"), int(IW * TILE_W / FC) + 1, int(IH * TILE_H / FC) + 1, wx, wy)
			if q < 34.0 or q > 170.0:
				continue
			if rng.randf() > 0.06:
				continue
			var kind: String = str(coast_kinds[rng.randi() % coast_kinds.size()])
			deco.append({"t": kind, "x": x, "y": y, "f": 1})
			occupied[gk(x, y)] = true
			placed_trees += 1

	# --- flowers ---
	var flower_kinds: Array[String] = ["tulip", "daisy", "daisy", "bush", "lavender", "berry", "hibiscus"]
	var placed_flowers: int = 0
	for y in range(1, IH - 1):
		for x in range(1, IW - 1):
			if placed_flowers >= 60:
				break
			if occupied.has(gk(x, y)):
				continue
			var wx2: float = (float(x) + 0.5) * TILE_W
			var wy2: float = (float(y) + 0.5) * TILE_H
			var q2: float = _sample_field(_build_field("meadow"), int(IW * TILE_W / FC) + 1, int(IH * TILE_H / FC) + 1, wx2, wy2)
			if q2 < 76.0:
				continue
			if rng.randf() > 0.05:
				continue
			var fk: String = flower_kinds[rng.randi() % flower_kinds.size()]
			deco.append({"t": fk, "x": x, "y": y, "f": 1})
			occupied[gk(x, y)] = true
			placed_flowers += 1

	# --- pond + lily + bench + lamps near the lawn ---
	var lx: int = lawn.x
	var ly: int = lawn.y
	var pond_offsets: Array[Vector2i] = [
		Vector2i(-3, 1), Vector2i(-2, 1), Vector2i(-3, 2),
		Vector2i(-2, 2), Vector2i(-1, 2), Vector2i(-2, 3)
	]
	for po in pond_offsets:
		deco.append({"t": "pond", "x": lx + po.x, "y": ly + po.y, "f": 1})
	deco.append({"t": "lily", "x": lx - 2, "y": ly + 2, "f": 1})
	deco.append({"t": "lotus", "x": lx - 3, "y": ly + 2, "f": 1})
	deco.append({"t": "bench", "x": lx + 1, "y": ly - 1, "f": 1})
	deco.append({"t": "lamp", "x": lx, "y": ly - 1, "f": 1})
	deco.append({"t": "lamp", "x": lx + 3, "y": ly - 1, "f": 1})
	deco.append({"t": "torch", "x": lx, "y": ly + 3, "f": 1})
	deco.append({"t": "flamingo", "x": lx - 4, "y": ly + 1, "f": 1})
	deco.append({"t": "reeds", "x": lx - 1, "y": ly + 1, "f": 1})

	# --- dirt paths from the market stall to the pier ---
	var hub_x: int = int((st["stall"] as Array)[0]) + 1
	var hub_y: int = int((st["stall"] as Array)[1]) + 2
	var pier_tx_i: int = int(pier_tx)
	var pier_ty_i: int = int(float(I["pier"]) + float(OY)) - 1
	var cx: int = hub_x
	var cy: int = hub_y
	var guard: int = 0
	while guard < 200 and (cx != pier_tx_i or cy != pier_ty_i):
		if not occupied.has(gk(cx, cy)):
			deco.append({"t": "dirt", "x": cx, "y": cy, "f": 1})
			occupied[gk(cx, cy)] = true
		if cx < pier_tx_i:
			cx += 1
		elif cx > pier_tx_i:
			cx -= 1
		elif cy < pier_ty_i:
			cy += 1
		elif cy > pier_ty_i:
			cy -= 1
		guard += 1

	# --- sign near the market ---
	deco.append({"t": "sign", "x": hub_x - 2, "y": hub_y + 1, "f": 1})

	# --- starter interior furniture ---
	var placed: Array = [
		{"t": "bed", "x": 4, "y": 3, "r": 0},
		{"t": "rug_round", "x": 7, "y": 4, "r": 0},
		{"t": "table", "x": 8, "y": 3, "r": 0},
		{"t": "chair", "x": 8, "y": 4, "r": 0},
		{"t": "lamp", "x": 6, "y": 2, "r": 0},
		{"t": "plant", "x": 10, "y": 2, "r": 0}
	]

	var raw: Dictionary = {
		"name": "Wanderer",
		"cls": "warrior",
		"level": 1,
		"day": 1,
		"gold": 120,
		"isle": "meadow",
		"pal": "kadushi",
		"mount": false,
		"house_tier": 1,
		"house_room_size": 0,
		"rod": false,
		"rain": false,
		"time_min": 480.0,
		"seed_sel": "turnip",
		"inv": {"seed_turnip": 6, "seed_carrot": 3},
		"furn": {},
		"st": st,
		"deco": deco,
		"placed": placed,
		"v": 6
	}
	return decode_save_dict(raw)

# ---------------------------------------------------------------------------
# Save dictionary decoder
# ---------------------------------------------------------------------------

static func decode_save_dict(raw: Dictionary) -> Dictionary:
	var out: Dictionary = {}

	# --- scalar fields ---
	out["name"] = str(raw.get("name", "Wanderer"))
	out["cls"] = WorldData.map_cloud_class(str(raw.get("cls", "warrior")))
	out["level"] = maxi(1, int(raw.get("level", 1)))
	out["day"] = maxi(1, int(raw.get("day", 1)))
	out["gold"] = maxi(0, int(raw.get("gold", 0)))
	var isle: String = str(raw.get("isle", "meadow"))
	var defs: Dictionary = _isle_defs()
	if not defs.has(isle):
		isle = "meadow"
	var I: Dictionary = defs[isle] as Dictionary
	out["isle"] = isle
	out["seed"] = int(I.get("seed", 3))
	out["pal"] = (I.get("pal", {}) as Dictionary).duplicate()
	var mount_val: Variant = I.get("mount", {})
	out["mount"] = (mount_val as Dictionary).duplicate() if mount_val is Dictionary else {}
	var h_tier: int = clampi(int(raw.get("house", raw.get("house_tier", 0))), 0, ROOMS.size() - 1)
	out["house_tier"] = h_tier
	out["house_room_size"] = ROOMS[h_tier]
	var rod_v: Variant = raw.get("rod", false)
	var rod_ok: bool = false
	if rod_v is bool:
		rod_ok = rod_v as bool
	elif rod_v is int or rod_v is float:
		rod_ok = float(rod_v) != 0.0
	elif rod_v is String:
		rod_ok = (not (rod_v as String).is_empty()) and ((rod_v as String).to_lower() != "false")
	out["rod"] = rod_ok
	out["rain"] = bool(raw.get("rain", false))
	out["time_min"] = float(raw.get("min", raw.get("time_min", 480.0)))
	out["seed_sel"] = str(raw.get("seed_sel", "turnip"))
	var inv_raw: Variant = raw.get("inv", {})
	out["inv"] = inv_raw if inv_raw is Dictionary else {}
	var furn_raw: Variant = raw.get("furn", {})
	out["furn"] = furn_raw if furn_raw is Dictionary else {}
	out["raw_version"] = int(raw.get("v", 6))

	# --- field / world ---
	var field: PackedFloat32Array = _build_field(isle)
	var fw: int = int(IW * TILE_W / FC) + 1
	var fh: int = int(IH * TILE_H / FC) + 1
	out["field"] = field
	out["fw"] = fw
	out["fh"] = fh
	out["fc"] = FC
	out["sand"] = float(I.get("sand", 46.0))
	out["world_rect"] = Rect2(0.0, 0.0, float(IW) * TILE_W, float(IH) * TILE_H)

	# --- structures ---
	var st_raw: Variant = raw.get("st", {})
	var st_dict: Dictionary = st_raw if st_raw is Dictionary else {}
	var structures: Dictionary = {}
	var st_sizes: Dictionary = {
		"house": Vector2i(5, 4), "forge": Vector2i(4, 3), "stall": Vector2i(3, 2),
		"cave": Vector2i(5, 3), "stove": Vector2i(2, 1), "bin": Vector2i(2, 1),
		"nbench": Vector2i(2, 1)
	}
	for k in st_dict.keys():
		var key: String = str(k)
		var arr: Variant = st_dict[k]
		if not (arr is Array):
			continue
		var a: Array = arr as Array
		if a.size() < 2:
			continue
		var tx: int = int(a[0])
		var ty: int = int(a[1])
		var rot: int = int(a[2]) if a.size() > 2 else 0
		var sz: Vector2i = st_sizes.get(key, Vector2i(2, 2)) as Vector2i
		var w: int = sz.x
		var h: int = sz.y
		if rot == 1 or rot == 3:
			var tmp: int = w
			w = h
			h = tmp
		var rect: Rect2 = Rect2(float(tx) * TILE_W, float(ty) * TILE_H, float(w) * TILE_W, float(h) * TILE_H)
		var center: Vector2 = rect.position + rect.size * 0.5
		var front: Array[Vector2] = []
		if key == "house":
			front.append(Vector2(float(tx) + 2.5, float(ty) + 4.0) * TILE_W)
		elif key == "forge":
			front.append(Vector2(float(tx) + 1.5, float(ty) + 3.0) * TILE_W)
		elif key == "stall":
			front.append(Vector2(float(tx) + 1.5, float(ty) + 2.0) * TILE_W)
		elif key == "cave":
			front.append(Vector2(float(tx) + 2.5, float(ty) + 3.0) * TILE_W)
		structures[key] = {
			"id": key, "tx": tx, "ty": ty, "w": w, "h": h, "rot": rot,
			"rect": rect, "center": center, "front": front
		}
	out["structures"] = structures

	# --- deco pass ---
	var deco_raw: Variant = raw.get("deco", [])
	var deco_arr: Array = deco_raw if deco_raw is Array else []
	var ground_tiles: Array = []
	var farm_plots: Array = []
	var sprinklers: Array = []
	var objects: Array = []
	var deck_map: Dictionary = {}
	var pond_map: Dictionary = {}
	var bridge_map: Dictionary = {}
	var block_map: Dictionary = {}
	var solid_rects: Array[Rect2] = []
	var house_doors: Array[Vector2] = []

	var join_cells: Dictionary = {}
	var join_types: Dictionary = {}
	for o_var in deco_arr:
		if not (o_var is Dictionary):
			continue
		var o: Dictionary = o_var as Dictionary
		var t: String = str(o.get("t", ""))
		if t.is_empty():
			continue
		var meta: Dictionary = get_deco_meta(t)
		var ox: int = int(o.get("x", 0))
		var oy: int = int(o.get("y", 0))
		var w: int = int(meta.get("w", 1))
		var h: int = int(meta.get("h", 1))
		var is_g: bool = bool(meta.get("g", false))
		var is_block: bool = bool(meta.get("block", false))
		var is_join: bool = bool(meta.get("join", false))
		var is_home: bool = bool(meta.get("home", false))
		var is_mach: bool = bool(meta.get("mach", false))
		var is_bridge: bool = bool(meta.get("bridge", false))
		var is_flat: bool = bool(meta.get("flat", false))
		var is_glow: bool = bool(meta.get("glow", false))
		var wr: int = int(meta.get("wr", 0))
		var cat: String = str(meta.get("cat", ""))
		var v: int = int(o.get("v", 0))
		var r: int = int(o.get("r", 0))
		var pos: Vector2 = Vector2(float(ox) * TILE_W, float(oy) * TILE_H)
		var foot_pos: Vector2 = Vector2((float(ox) + float(w) * 0.5) * TILE_W, (float(oy) + float(h)) * TILE_H)

		if is_g:
			ground_tiles.append({
				"t": t, "x": ox, "y": oy, "v": v, "r": r, "pos": pos
			})
			if t == "deck":
				deck_map[gk(ox, oy)] = true
			elif t == "pond":
				pond_map[gk(ox, oy)] = true
			elif t == "soil":
				var crop: String = str(o.get("c", ""))
				var timer: float = float(o.get("d", 0.0))
				var watered: bool = bool(o.get("w", false))
				var stage: int = 0
				if not crop.is_empty():
					var cm: Dictionary = get_crop_meta(crop)
					var grow_sec: float = float(cm.get("grow_sec", 20.0))
					var frac: float = clampf(timer / maxf(grow_sec, 0.001), 0.0, 1.0)
					stage = 2 if frac >= 1.0 else (1 if frac >= 0.4 else 0)
				var big_val: int = int(o.get("big", -1))
				farm_plots.append({
					"id": farm_plots.size(), "x": ox, "y": oy, "pos": pos,
					"crop": crop, "timer": timer, "watered": watered,
					"stage": stage, "big": big_val
				})
			if is_block:
				for j in range(h):
					for i in range(w):
						block_map[gk(ox + i, oy + j)] = true
			continue

		if is_bridge:
			for j in range(h):
				for i in range(w):
					bridge_map[gk(ox + i, oy + j)] = true

		if wr > 0:
			sprinklers.append({
				"t": t, "x": ox, "y": oy, "pos": pos, "range": wr
			})

		if is_block:
			for j in range(h):
				for i in range(w):
					block_map[gk(ox + i, oy + j)] = true

		if is_join:
			for j in range(h):
				for i in range(w):
					join_cells[gk(ox + i, oy + j)] = t
			join_types[t] = true

		if is_home:
			house_doors.append(foot_pos)

		if t == "hdoor":
			house_doors.append(foot_pos)

		var obj: Dictionary = {
			"t": t, "x": ox, "y": oy, "w": w, "h": h, "v": v, "r": r,
			"pos": pos, "foot": foot_pos, "cat": cat, "glow": is_glow,
			"block": is_block, "join": is_join, "home": is_home,
			"mach": is_mach, "bridge": is_bridge, "flat": is_flat,
			"wr": wr, "join_mask": 0
		}
		objects.append(obj)

	# --- join mask (4-bit: N=1, E=2, S=4, W=8) ---
	for obj_var in objects:
		var obj: Dictionary = obj_var as Dictionary
		if not bool(obj.get("join", false)):
			continue
		var ox2: int = int(obj["x"])
		var oy2: int = int(obj["y"])
		var w2: int = int(obj["w"])
		var h2: int = int(obj["h"])
		var mask: int = 0
		if join_cells.has(gk(ox2 + w2, oy2)):
			mask |= 2
		if join_cells.has(gk(ox2 - 1, oy2)):
			mask |= 8
		if join_cells.has(gk(ox2, oy2 - 1)):
			mask |= 1
		if join_cells.has(gk(ox2, oy2 + h2)):
			mask |= 4
		obj["join_mask"] = mask

	# --- legacy plots fallback ---
	if farm_plots.is_empty():
		var plots_raw: Variant = raw.get("plots", [])
		if plots_raw is Array:
			for p_var in (plots_raw as Array):
				if not (p_var is Dictionary):
					continue
				var p: Dictionary = p_var as Dictionary
				var px: int = int(p.get("x", 0))
				var py: int = int(p.get("y", 0))
				var crop2: String = str(p.get("c", p.get("crop", "")))
				var timer2: float = float(p.get("d", p.get("timer", 0.0)))
				var watered2: bool = bool(p.get("w", p.get("watered", false)))
				var stage2: int = 0
				if not crop2.is_empty():
					var cm2: Dictionary = get_crop_meta(crop2)
					var gs: float = float(cm2.get("grow_sec", 20.0))
					var fr: float = clampf(timer2 / maxf(gs, 0.001), 0.0, 1.0)
					stage2 = 2 if fr >= 1.0 else (1 if fr >= 0.4 else 0)
				farm_plots.append({
					"id": farm_plots.size(), "x": px, "y": py,
					"pos": Vector2(float(px) * TILE_W, float(py) * TILE_H),
					"crop": crop2, "timer": timer2, "watered": watered2,
					"stage": stage2, "big": int(p.get("big", -1))
				})

	# --- house interior furniture ---
	var placed_raw: Variant = raw.get("placed", [])
	var placed_arr: Array = placed_raw if placed_raw is Array else []
	var house_placed: Array = []
	var house_block: Dictionary = {}
	for f_var in placed_arr:
		if not (f_var is Dictionary):
			continue
		var f: Dictionary = f_var as Dictionary
		var ft: String = str(f.get("t", ""))
		if ft.is_empty():
			continue
		var fm: Dictionary = _furn_meta(ft)
		var fx: int = int(f.get("x", 0))
		var fy: int = int(f.get("y", 0))
		var fr2: int = int(f.get("r", 0))
		var fw2: int = int(fm.get("w", 1))
		var fh2: int = int(fm.get("h", 1))
		var is_rug: bool = bool(fm.get("rug", false))
		var is_blk: bool = bool(fm.get("block", true))
		if fr2 == 1 or fr2 == 3:
			var tmp2: int = fw2
			fw2 = fh2
			fh2 = tmp2
		house_placed.append({
			"t": ft, "x": fx, "y": fy, "w": fw2, "h": fh2, "r": fr2,
			"rug": is_rug, "block": is_blk,
			"pos": Vector2(float(fx) * TILE_W, float(fy) * TILE_H)
		})
		if is_blk:
			for j in range(fh2):
				for i in range(fw2):
					house_block[gk(fx + i, fy + j)] = true

	# --- landmarks ---
	var pier_tx: float = float(I.get("pier", 18.5)) + float(OX)
	var pier_pos: Vector2 = Vector2(pier_tx * TILE_W, float(OY + 16) * TILE_H)
	var boat_pos: Vector2 = pier_pos + Vector2(0.0, 2.0 * TILE_H)
	var boat_interact: Vector2 = pier_pos + Vector2(0.0, 1.0 * TILE_H)

	var door: Vector2 = pier_pos
	var forge_pos: Vector2 = pier_pos
	var stall_pos: Vector2 = pier_pos
	var cave_pos: Vector2 = pier_pos
	var stove_pos: Vector2 = pier_pos
	var bin_pos: Vector2 = pier_pos
	var nbench_pos: Vector2 = pier_pos
	if structures.has("house"):
		var hs: Dictionary = structures["house"] as Dictionary
		var fr3: Array = hs.get("front", []) as Array
		if fr3.size() > 0:
			door = fr3[0] as Vector2
	if structures.has("forge"):
		var fs: Dictionary = structures["forge"] as Dictionary
		var fr4: Array = fs.get("front", []) as Array
		if fr4.size() > 0:
			forge_pos = fr4[0] as Vector2
	if structures.has("stall"):
		var ss: Dictionary = structures["stall"] as Dictionary
		var fr5: Array = ss.get("front", []) as Array
		if fr5.size() > 0:
			stall_pos = fr5[0] as Vector2
	if structures.has("cave"):
		var cs: Dictionary = structures["cave"] as Dictionary
		var fr6: Array = cs.get("front", []) as Array
		if fr6.size() > 0:
			cave_pos = fr6[0] as Vector2
	if structures.has("stove"):
		stove_pos = (structures["stove"] as Dictionary)["center"] as Vector2
	if structures.has("bin"):
		bin_pos = (structures["bin"] as Dictionary)["center"] as Vector2
	if structures.has("nbench"):
		nbench_pos = (structures["nbench"] as Dictionary)["center"] as Vector2

	var spawn: Vector2 = door + Vector2(0.0, 1.0 * TILE_H)
	if structures.has("house"):
		var hs2: Dictionary = structures["house"] as Dictionary
		spawn = (hs2["center"] as Vector2) + Vector2(0.0, 3.0 * TILE_H)

	var landmarks: Dictionary = {
		"pier_pos": pier_pos,
		"boat_pos": boat_pos,
		"boat_interact": boat_interact,
		"door": door,
		"forge": forge_pos,
		"stall": stall_pos,
		"cave": cave_pos,
		"stove": stove_pos,
		"bin": bin_pos,
		"nbench": nbench_pos,
		"spawn": spawn
	}

	# --- stats ---
	var stats: Dictionary = {
		"trees": 0, "flowers": 0, "objects": objects.size(),
		"ground": ground_tiles.size(), "plots": farm_plots.size(),
		"sprinklers": sprinklers.size(), "furniture": house_placed.size()
	}
	for obj_var2 in objects:
		var o2: Dictionary = obj_var2 as Dictionary
		var c2: String = str(o2.get("cat", ""))
		if c2 == "tree":
			stats["trees"] = int(stats["trees"]) + 1
		elif c2 == "flora":
			stats["flowers"] = int(stats["flowers"]) + 1

	# --- assemble layout ---
	out["ground_tiles"] = ground_tiles
	out["farm_plots"] = farm_plots
	out["sprinklers"] = sprinklers
	out["objects"] = objects
	out["deck_map"] = deck_map
	out["pond_map"] = pond_map
	out["bridge_map"] = bridge_map
	out["block_map"] = block_map
	out["solid_rects"] = solid_rects
	out["house_doors"] = house_doors
	out["house_placed"] = house_placed
	out["house_block"] = house_block
	out["landmarks"] = landmarks
	out["stats"] = stats
	out["tile_w"] = TILE_W
	out["tile_h"] = TILE_H
	out["iw"] = IW
	out["ih"] = IH
	out["ox"] = OX
	out["oy"] = OY
	return out

# ---------------------------------------------------------------------------
# Walkability queries
# ---------------------------------------------------------------------------

static func is_walkable_world(layout: Dictionary, pos: Vector2) -> bool:
	var wr: Rect2 = layout.get("world_rect", Rect2()) as Rect2
	if not wr.has_point(pos):
		return false
	var tx: int = floori(pos.x / TILE_W)
	var ty: int = floori(pos.y / TILE_H)
	var key: int = gk(tx, ty)
	var bridge_map: Dictionary = layout.get("bridge_map", {}) as Dictionary
	var on_bridge: bool = bridge_map.has(key)
	var deck_map: Dictionary = layout.get("deck_map", {}) as Dictionary
	var on_deck: bool = deck_map.has(key)
	var lm: Dictionary = layout.get("landmarks", {}) as Dictionary
	var pier: Vector2 = lm.get("pier_pos", Vector2(-9999.0, -9999.0)) as Vector2
	var on_pier: bool = (absf(pos.x - pier.x) < 0.75 * TILE_W and pos.y > pier.y - 36.0 and pos.y < pier.y + 104.0)
	var block_map: Dictionary = layout.get("block_map", {}) as Dictionary
	if block_map.has(key) and not on_bridge:
		return false
	var pond_map: Dictionary = layout.get("pond_map", {}) as Dictionary
	if pond_map.has(key) and not on_bridge:
		return false
	var solids: Array = layout.get("solid_rects", []) as Array
	for r_var in solids:
		if r_var is Rect2 and (r_var as Rect2).has_point(pos):
			return false
	if not on_bridge and not on_deck and not on_pier:
		if sample_coast(layout, pos) <= 4.0:
			return false
	return true

static func is_house_walkable(layout: Dictionary, local_tile_pos: Vector2) -> bool:
	var tx: int = floori(local_tile_pos.x)
	var ty: int = floori(local_tile_pos.y)
	if tx < 0 or ty < 0:
		return false
	var room_var: Variant = layout.get("house_room_size", ROOMS[0])
	var rw: int = 10
	var rh: int = 7
	if room_var is Vector2i:
		rw = (room_var as Vector2i).x
		rh = (room_var as Vector2i).y
	elif room_var is int:
		var tier: int = clampi(int(room_var), 0, ROOMS.size() - 1)
		rw = ROOMS[tier].x
		rh = ROOMS[tier].y
	if tx >= rw or ty >= rh:
		return false
	var house_block: Dictionary = layout.get("house_block", {}) as Dictionary
	if house_block.has(gk(tx, ty)):
		return false
	return true

static func get_nearby_water_cast(layout: Dictionary, pos: Vector2) -> Dictionary:
	var tx: int = floori(pos.x / TILE_W)
	var ty: int = floori(pos.y / TILE_H)
	var pond_map: Dictionary = layout.get("pond_map", {}) as Dictionary
	var best: Vector2 = Vector2.ZERO
	var best_dist: float = 1e9
	var found: bool = false
	for j in range(-3, 4):
		for i in range(-3, 4):
			var k: int = gk(tx + i, ty + j)
			if not pond_map.has(k):
				continue
			var wp: Vector2 = Vector2((float(tx + i) + 0.5) * TILE_W, (float(ty + j) + 0.5) * TILE_H)
			var d: float = pos.distance_to(wp)
			if d < best_dist:
				best_dist = d
				best = wp
				found = true
	if found:
		return {"can_fish": true, "cast_pos": best, "kind": "pond"}
	var dirs: Array[Vector2] = [
		Vector2(0.0, 1.0), Vector2(1.0, 0.0), Vector2(-1.0, 0.0), Vector2(0.0, -1.0),
		Vector2(0.707, 0.707), Vector2(-0.707, 0.707), Vector2(0.707, -0.707), Vector2(-0.707, -0.707)
	]
	for d: Vector2 in dirs:
		var probe: Vector2 = pos + d * 110.0
		if sample_coast(layout, probe) <= 0.0:
			return {"can_fish": true, "cast_pos": pos + d * 135.0, "kind": "sea"}
	return {"can_fish": false, "cast_pos": Vector2.ZERO, "kind": ""}

