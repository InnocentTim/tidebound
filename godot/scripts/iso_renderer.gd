class_name IsoRenderer extends RefCounted

const TILE_W: float = 16.0
const TILE_H: float = 8.0
const TEX_W: int = 448
const TEX_H: int = 248
const GRID_W: int = 112
const GRID_H: int = 62
const HOUSE_TILE: float = 48.0
const HOUSE_CENTER: Vector2 = Vector2(800.0, 520.0)

var _terrain_tex: ImageTexture = null
var _terrain_key: String = ""
var _foam_pts: Array[Vector2] = []


func invalidate_cache() -> void:
	_terrain_tex = null
	_terrain_key = ""
	_foam_pts.clear()


func _draw_ellipse(c: Node2D, center: Vector2, rx: float, ry: float, col: Color, segs: int = 12) -> void:
	var pts: PackedVector2Array = PackedVector2Array()
	for i in range(segs):
		var a: float = TAU * float(i) / float(segs)
		pts.append(center + Vector2(cos(a) * rx, sin(a) * ry))
	c.draw_colored_polygon(pts, col)


func _shadow_offset(time_of_day: float) -> Vector2:
	var t: float = clampf(time_of_day, 0.0, 1.0)
	var ang: float = lerpf(-PI * 0.85, -PI * 0.15, t)
	return Vector2(cos(ang), 0.35) * 7.0


func _get_or_build_terrain(layout: Dictionary) -> ImageTexture:
	var key: String = str(layout.get("isle", "meadow")) + "|" + str(layout.get("seed", 0)) + "|" + str(layout.get("sand", 0))
	if _terrain_tex != null and _terrain_key == key:
		return _terrain_tex
	var field: PackedFloat32Array = layout.get("field", PackedFloat32Array()) as PackedFloat32Array
	var pal_var: Variant = layout.get("pal", {})
	var pal: Dictionary = pal_var as Dictionary if pal_var is Dictionary else {}
	var c_wet: Color = pal.get("wet", Color(0.55, 0.48, 0.36)) as Color
	var c_sand: Color = pal.get("sand", Color(0.86, 0.78, 0.55)) as Color
	var c_dark: Color = pal.get("dark", Color(0.42, 0.36, 0.26)) as Color
	var c_grass: Color = pal.get("grass", Color(0.36, 0.55, 0.30)) as Color
	var c_alt: Color = pal.get("alt", Color(0.30, 0.48, 0.26)) as Color
	var c_tuft: Color = pal.get("tuft", Color(0.44, 0.62, 0.34)) as Color
	var sand: float = float(layout.get("sand", 46.0))
	var img: Image = Image.create(TEX_W, TEX_H, false, Image.FORMAT_RGBA8)
	_foam_pts.clear()
	var fw: int = int(layout.get("fw", GRID_W))
	var fh: int = int(layout.get("fh", GRID_H))
	if fw <= 0 or fh <= 0 or field.size() < fw * fh:
		_terrain_tex = ImageTexture.create_from_image(img)
		_terrain_key = key
		return _terrain_tex
	for py in range(TEX_H):
		var gy: float = float(py) * float(fh) / float(TEX_H)
		var y0: int = int(floor(gy))
		var y1: int = mini(y0 + 1, fh - 1)
		var ty: float = gy - float(y0)
		for px in range(TEX_W):
			var gx: float = float(px) * float(fw) / float(TEX_W)
			var x0: int = int(floor(gx))
			var x1: int = mini(x0 + 1, fw - 1)
			var tx: float = gx - float(x0)
			var v00: float = field[y0 * fw + x0]
			var v10: float = field[y0 * fw + x1]
			var v01: float = field[y1 * fw + x0]
			var v11: float = field[y1 * fw + x1]
			var q: float = lerpf(lerpf(v00, v10, tx), lerpf(v01, v11, tx), ty)
			var col: Color = Color(0, 0, 0, 0)
			if q < -75.0:
				col = Color(0, 0, 0, 0)
			elif q < -28.0:
				col = Color(0.10, 0.30, 0.38, 0.85)
			elif q < -5.0:
				col = Color(0.22, 0.55, 0.62, 0.92)
			elif q < 14.0:
				col = c_wet
			elif q < sand:
				col = c_sand
			elif q < sand + 8.0:
				col = c_dark
			else:
				var n: float = sin(float(px) * 0.31) * cos(float(py) * 0.27)
				if n > 0.55:
					col = c_tuft
				elif n > 0.0:
					col = c_grass
				else:
					col = c_alt
			img.set_pixel(px, py, col)
			if (px % 9 == 0) and (py % 7 == 0):
				if (q > -2.0 and q < 2.0) or (q > -20.0 and q < -16.0):
					_foam_pts.append(Vector2(float(px), float(py)))
	_terrain_tex = ImageTexture.create_from_image(img)
	_terrain_key = key
	return _terrain_tex


func draw_island_base(canvas: Node2D, layout: Dictionary, game_time: float, time_of_day: float) -> void:
	var wr: Rect2 = layout.get("world_rect", Rect2(0, 0, 1792, 992))
	var tex: ImageTexture = _get_or_build_terrain(layout)
	if tex != null:
		canvas.draw_texture_rect(tex, wr, false)
	var scale_x: float = wr.size.x / float(TEX_W)
	var scale_y: float = wr.size.y / float(TEX_H)
	for i in range(_foam_pts.size()):
		var p: Vector2 = _foam_pts[i]
		var wp: Vector2 = wr.position + Vector2(p.x * scale_x, p.y * scale_y)
		var ph: float = game_time * 1.6 + float(i) * 0.7
		var a: float = 0.25 + 0.25 * sin(ph)
		_draw_ellipse(canvas, wp, 5.0 + sin(ph) * 1.5, 2.2, Color(1, 1, 1, a), 8)
	var lm: Dictionary = layout.get("landmarks", {})
	var pier: Vector2 = lm.get("pier_pos", Vector2(-9999, -9999))
	if pier.x > -9000.0:
		_draw_pier(canvas, pier, game_time, time_of_day)
	var mount: Dictionary = layout.get("mount", {})
	if not mount.is_empty():
		_draw_volcano(canvas, mount)
	var gtiles: Array = layout.get("ground_tiles", [])
	for t in gtiles:
		var td: Dictionary = t
		_draw_ground_tile(canvas, td, game_time)
	var plots: Array = layout.get("farm_plots", [])
	for p in plots:
		var pd: Dictionary = p
		_draw_farm_plot(canvas, pd)


func _draw_pier(canvas: Node2D, pos: Vector2, game_time: float, time_of_day: float) -> void:
	var dir: Vector2 = Vector2(1.0, 0.35).normalized()
	for i in range(6):
		var p: Vector2 = pos + dir * float(i) * 22.0
		canvas.draw_line(p + Vector2(0, 6), p + Vector2(0, 20), Color(0.30, 0.22, 0.14), 3.0)
		canvas.draw_rect(Rect2(p + Vector2(-9, -3), Vector2(18, 6)), Color(0.55, 0.42, 0.26))
		canvas.draw_line(p + Vector2(-9, -3), p + Vector2(9, -3), Color(0.68, 0.54, 0.34), 1.5)
	var endp: Vector2 = pos + dir * 5.0 * 22.0
	canvas.draw_rect(Rect2(endp + Vector2(-3, -14), Vector2(6, 16)), Color(0.34, 0.24, 0.15))
	var glow: float = 0.5 + 0.5 * sin(game_time * 2.0)
	var night: float = clampf(1.0 - absf(time_of_day - 0.5) * 2.0, 0.0, 1.0)
	_draw_ellipse(canvas, endp + Vector2(0, -16), 16.0, 10.0, Color(1.0, 0.82, 0.4, 0.18 + 0.12 * glow * night), 10)
	canvas.draw_circle(endp + Vector2(0, -16), 3.0, Color(1.0, 0.9, 0.55, 0.9))


func _draw_volcano(canvas: Node2D, mount: Dictionary) -> void:
	var base: Vector2 = mount.get("pos", Vector2(800, 300))
	var h: float = float(mount.get("height", 120.0))
	var pts: PackedVector2Array = PackedVector2Array([
		base + Vector2(-h * 0.9, 0), base + Vector2(-h * 0.25, -h),
		base + Vector2(h * 0.25, -h), base + Vector2(h * 0.9, 0)])
	canvas.draw_colored_polygon(pts, Color(0.28, 0.24, 0.22))
	canvas.draw_colored_polygon(PackedVector2Array([
		base + Vector2(-h * 0.25, -h), base + Vector2(h * 0.25, -h),
		base + Vector2(h * 0.12, -h * 0.55), base + Vector2(-h * 0.12, -h * 0.55)]),
		Color(0.45, 0.20, 0.12))
	_draw_ellipse(canvas, base + Vector2(0, -h), h * 0.22, h * 0.08, Color(0.9, 0.35, 0.1, 0.7), 10)


func _draw_ground_tile(canvas: Node2D, td: Dictionary, game_time: float) -> void:
	var pos: Vector2 = td.get("pos", Vector2.ZERO)
	var sz: Vector2 = td.get("size", Vector2(32, 32))
	var kind: String = str(td.get("kind", "cobble"))
	var r: Rect2 = Rect2(pos, sz)
	match kind:
		"cobble":
			canvas.draw_rect(r, Color(0.55, 0.55, 0.52))
			for i in range(4):
				canvas.draw_line(pos + Vector2(0, sz.y * float(i) / 4.0), pos + Vector2(sz.x, sz.y * float(i) / 4.0), Color(0.42, 0.42, 0.40), 1.0)
		"brick":
			canvas.draw_rect(r, Color(0.62, 0.32, 0.24))
			canvas.draw_rect(r, Color(0.5, 0.26, 0.2), false, 1.0)
		"plank":
			canvas.draw_rect(r, Color(0.58, 0.44, 0.28))
			for i in range(3):
				canvas.draw_line(pos + Vector2(0, sz.y * float(i) / 3.0), pos + Vector2(sz.x, sz.y * float(i) / 3.0), Color(0.44, 0.32, 0.2), 1.0)
		"sand":
			canvas.draw_rect(r, Color(0.86, 0.78, 0.55))
		"gravel":
			canvas.draw_rect(r, Color(0.5, 0.48, 0.44))
			for i in range(5):
				canvas.draw_circle(pos + Vector2(fmod(float(i) * 13.0, sz.x), fmod(float(i) * 7.0, sz.y)), 1.5, Color(0.62, 0.6, 0.56))
		"checker":
			var cs: float = sz.x * 0.5
			for ix in range(2):
				for iy in range(2):
					var c: Color = Color(0.85, 0.85, 0.82) if (ix + iy) % 2 == 0 else Color(0.3, 0.3, 0.32)
					canvas.draw_rect(Rect2(pos + Vector2(cs * ix, cs * iy), Vector2(cs, cs)), c)
		"mosaic":
			canvas.draw_rect(r, Color(0.3, 0.42, 0.5))
			for i in range(4):
				canvas.draw_circle(pos + Vector2(sz.x * 0.5, sz.y * 0.5), sz.x * 0.4 - float(i) * 3.0, Color(0.4 + 0.1 * float(i), 0.55, 0.62))
		"meadow":
			canvas.draw_rect(r, Color(0.36, 0.55, 0.30))
			canvas.draw_circle(pos + Vector2(sz.x * 0.3, sz.y * 0.4), 2.0, Color(0.9, 0.85, 0.4))
		"steps":
			canvas.draw_rect(r, Color(0.6, 0.58, 0.54))
			canvas.draw_line(pos + Vector2(0, sz.y * 0.5), pos + Vector2(sz.x, sz.y * 0.5), Color(0.42, 0.4, 0.38), 2.0)
		"carpet":
			canvas.draw_rect(r, Color(0.55, 0.18, 0.22))
			canvas.draw_rect(r.grow(-3), Color(0.7, 0.28, 0.3), false, 1.0)
		"dirt":
			canvas.draw_rect(r, Color(0.42, 0.32, 0.22))
		"hfloor":
			canvas.draw_rect(r, Color(0.62, 0.48, 0.32))
			canvas.draw_line(pos + Vector2(0, sz.y * 0.5), pos + Vector2(sz.x, sz.y * 0.5), Color(0.48, 0.36, 0.22), 1.0)
		"htile":
			canvas.draw_rect(r, Color(0.78, 0.74, 0.66))
			canvas.draw_rect(r, Color(0.6, 0.56, 0.5), false, 1.0)
		"deck":
			canvas.draw_rect(r, Color(0.5, 0.38, 0.24))
			for i in range(4):
				canvas.draw_line(pos + Vector2(sz.x * float(i) / 4.0, 0), pos + Vector2(sz.x * float(i) / 4.0, sz.y), Color(0.38, 0.28, 0.18), 1.0)
		"pond":
			canvas.draw_rect(r, Color(0.18, 0.42, 0.55))
			var sh: float = 0.5 + 0.5 * sin(game_time * 2.5 + pos.x * 0.05)
			canvas.draw_line(pos + Vector2(4, sz.y * 0.4 + sh * 3.0), pos + Vector2(sz.x - 4, sz.y * 0.4 + sh * 3.0), Color(0.6, 0.85, 0.95, 0.5), 1.5)
		_:
			canvas.draw_rect(r, Color(0.5, 0.5, 0.5))


func _draw_farm_plot(canvas: Node2D, pd: Dictionary) -> void:
	var pos: Vector2 = pd.get("pos", Vector2.ZERO)
	var sz: Vector2 = pd.get("size", Vector2(48, 32))
	var watered: bool = bool(pd.get("watered", false))
	var soil: Color = Color(0.28, 0.20, 0.14) if watered else Color(0.42, 0.32, 0.22)
	canvas.draw_rect(Rect2(pos, sz), soil)
	for i in range(1, 4):
		var y: float = pos.y + sz.y * float(i) / 4.0
		canvas.draw_line(Vector2(pos.x + 2, y), Vector2(pos.x + sz.x - 2, y), Color(0.2, 0.14, 0.1), 1.5)
	canvas.draw_rect(Rect2(pos, sz), Color(0.5, 0.38, 0.24), false, 2.0)


func draw_structures_and_objects(canvas: Node2D, layout: Dictionary, player_pos: Vector2, sprites: Dictionary, game_time: float, time_of_day: float, draw_player_cb: Callable, extra_entities: Array) -> void:
	var sh: Vector2 = _shadow_offset(time_of_day)
	var night: float = clampf((time_of_day - 18.5) / 2.0, 0.0, 1.0) if time_of_day >= 12.0 else clampf((6.5 - time_of_day) / 2.0, 0.0, 1.0)
	var entries: Array = []
	var st_var: Variant = layout.get("structures", {})
	if st_var is Dictionary:
		var st_dict: Dictionary = st_var as Dictionary
		for key_var in st_dict.keys():
			var s_val: Variant = st_dict[key_var]
			if s_val is Dictionary:
				var sd: Dictionary = (s_val as Dictionary).duplicate()
				var srect: Rect2 = sd.get("rect", Rect2()) as Rect2
				var foot: Vector2 = Vector2(srect.position.x + srect.size.x * 0.5, srect.position.y + srect.size.y)
				if srect.size == Vector2.ZERO:
					foot = sd.get("center", Vector2.ZERO) as Vector2
				sd["pos"] = foot
				sd["kind"] = str(sd.get("id", key_var))
				entries.append({"y": foot.y, "kind": "struct", "data": sd})
	elif st_var is Array:
		for s in (st_var as Array):
			if s is Dictionary:
				var sd2: Dictionary = s as Dictionary
				entries.append({"y": float((sd2.get("pos", Vector2.ZERO) as Vector2).y), "kind": "struct", "data": sd2})
	var lm: Dictionary = layout.get("landmarks", {}) as Dictionary
	var boat: Vector2 = lm.get("boat_pos", Vector2(-9999, -9999)) as Vector2
	if boat.x > -9000.0:
		entries.append({"y": boat.y, "kind": "boat", "data": boat})
	for p in (layout.get("farm_plots", []) as Array):
		var pd: Dictionary = p as Dictionary
		var crop: String = str(pd.get("crop", ""))
		if crop != "":
			entries.append({"y": float((pd.get("pos", Vector2.ZERO) as Vector2).y), "kind": "crop", "data": pd})
	for sp in (layout.get("sprinklers", []) as Array):
		var spd: Dictionary = sp as Dictionary
		entries.append({"y": float((spd.get("pos", Vector2.ZERO) as Vector2).y), "kind": "sprinkler", "data": spd})
	for o in (layout.get("objects", []) as Array):
		var od: Dictionary = o as Dictionary
		entries.append({"y": float((od.get("pos", Vector2.ZERO) as Vector2).y), "kind": "object", "data": od})
	for e in extra_entities:
		var ed: Dictionary = e as Dictionary
		entries.append({"y": float(ed.get("y", 0.0)), "kind": "extra", "data": ed})
	entries.append({"y": player_pos.y, "kind": "player", "data": null})
	entries.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return float(a["y"]) < float(b["y"]))
	for ent in entries:
		var ed2: Dictionary = ent
		var kind: String = str(ed2["kind"])
		var data: Variant = ed2["data"]
		match kind:
			"struct":
				_draw_structure(canvas, data as Dictionary, sprites, sh, game_time, night)
			"boat":
				_draw_boat(canvas, data as Vector2, sprites, game_time, sh)
			"crop":
				_draw_crop(canvas, data as Dictionary, game_time)
			"sprinkler":
				_draw_sprinkler(canvas, data as Dictionary, game_time)
			"object":
				_draw_object(canvas, data as Dictionary, sh, game_time, night)
			"extra":
				var cb: Variant = (data as Dictionary).get("cb", null)
				if cb is Callable and (cb as Callable).is_valid():
					(cb as Callable).call()
			"player":
				if draw_player_cb.is_valid():
					draw_player_cb.call()


func _draw_structure(canvas: Node2D, sd: Dictionary, sprites: Dictionary, sh: Vector2, game_time: float, night: float) -> void:
	var pos: Vector2 = sd.get("pos", Vector2.ZERO) as Vector2
	var kind: String = str(sd.get("kind", sd.get("id", "house")))
	match kind:
		"house":
			_draw_ellipse(canvas, pos + Vector2(sh.x * 1.4, 4.0), 96.0, 24.0, Color(0, 0, 0, 0.24), 16)
			if sprites.has("cottage") and sprites["cottage"] is Texture2D:
				canvas.draw_texture_rect(sprites["cottage"] as Texture2D, Rect2(pos.x - 115.0, pos.y - 210.0, 230.0, 215.0), false)
			else:
				canvas.draw_rect(Rect2(pos + Vector2(-88, -90), Vector2(176, 90)), Color(0.92, 0.72, 0.48))
				canvas.draw_colored_polygon(PackedVector2Array([
					pos + Vector2(-102, -90), pos + Vector2(0, -158), pos + Vector2(102, -90)]), Color(0.75, 0.27, 0.22))
				canvas.draw_rect(Rect2(pos + Vector2(-20, -48), Vector2(40, 48)), Color(0.16, 0.56, 0.50))
			if night > 0.25:
				var glow: Color = Color(1.0, 0.84, 0.42, 0.42 * night)
				canvas.draw_circle(pos + Vector2(-56, -54), 22.0, glow)
				canvas.draw_circle(pos + Vector2(56, -54), 22.0, glow)
		"stall":
			_draw_ellipse(canvas, pos + Vector2(sh.x, 4.0), 60.0, 16.0, Color(0, 0, 0, 0.24), 14)
			if sprites.has("stall") and sprites["stall"] is Texture2D:
				canvas.draw_texture_rect(sprites["stall"] as Texture2D, Rect2(pos.x - 66.0, pos.y - 134.0, 132.0, 136.0), false)
			else:
				canvas.draw_rect(Rect2(pos + Vector2(-52, -40), Vector2(104, 40)), Color(0.55, 0.4, 0.26))
				for i in range(6):
					var c: Color = Color(0.85, 0.25, 0.25) if i % 2 == 0 else Color(0.95, 0.92, 0.85)
					canvas.draw_rect(Rect2(pos + Vector2(-52 + float(i) * 17.3, -64), Vector2(17.3, 24)), c)
		"forge":
			_draw_ellipse(canvas, pos + Vector2(sh.x, 4.0), 62.0, 18.0, Color(0, 0, 0, 0.26), 14)
			canvas.draw_rect(Rect2(pos + Vector2(-46, -66), Vector2(92, 66)), Color(0.42, 0.42, 0.46))
			canvas.draw_rect(Rect2(pos + Vector2(18, -116), Vector2(20, 52)), Color(0.36, 0.34, 0.36))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-52, -64), pos + Vector2(0, -104), pos + Vector2(52, -64)]), Color(0.32, 0.35, 0.40))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-20, -4), pos + Vector2(-20, -28), pos + Vector2(0, -38), pos + Vector2(20, -28), pos + Vector2(20, -4)]), Color(0.10, 0.08, 0.10))
			var em: float = 0.65 + 0.35 * sin(game_time * 6.0)
			_draw_ellipse(canvas, pos + Vector2(0, -10), 14.0, 8.0, Color(1.0, 0.48, 0.12, em), 10)
			canvas.draw_circle(pos + Vector2(0, -14), 38.0, Color(1.0, 0.56, 0.18, 0.18 * em))
			canvas.draw_rect(Rect2(pos + Vector2(-40, -18), Vector2(22, 12)), Color(0.24, 0.26, 0.30))
		"cave":
			_draw_ellipse(canvas, pos + Vector2(sh.x, 6.0), 86.0, 22.0, Color(0, 0, 0, 0.28), 14)
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-84, 0), pos + Vector2(-64, -76), pos + Vector2(0, -104), pos + Vector2(64, -76), pos + Vector2(84, 0)]), Color(0.34, 0.36, 0.42))
			_draw_ellipse(canvas, pos + Vector2(0, -28), 32.0, 44.0, Color(0.06, 0.05, 0.10), 14)
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-56, -4), pos + Vector2(-48, -32), pos + Vector2(-40, -4)]), Color(0.30, 0.85, 0.96))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(40, -4), pos + Vector2(50, -34), pos + Vector2(58, -4)]), Color(0.76, 0.44, 0.98))
			canvas.draw_circle(pos + Vector2(-42, -46), 4.5, Color(1.0, 0.72, 0.28))
			canvas.draw_circle(pos + Vector2(42, -46), 4.5, Color(1.0, 0.72, 0.28))
		"stove":
			_draw_ellipse(canvas, pos + Vector2(sh.x * 0.6, 3.0), 34.0, 10.0, Color(0, 0, 0, 0.24), 10)
			canvas.draw_rect(Rect2(pos + Vector2(-28, -40), Vector2(56, 40)), Color(0.52, 0.54, 0.58))
			canvas.draw_rect(Rect2(pos + Vector2(8, -68), Vector2(16, 30)), Color(0.42, 0.44, 0.48))
			_draw_ellipse(canvas, pos + Vector2(-10, -42), 12.0, 6.0, Color(0.20, 0.20, 0.24), 10)
			canvas.draw_circle(pos + Vector2(0, -14), 6.0, Color(1.0, 0.58, 0.18, 0.9))
		"bin":
			_draw_ellipse(canvas, pos + Vector2(sh.x * 0.6, 3.0), 30.0, 9.0, Color(0, 0, 0, 0.24), 10)
			canvas.draw_rect(Rect2(pos + Vector2(-24, -30), Vector2(48, 30)), Color(0.68, 0.46, 0.24))
			canvas.draw_rect(Rect2(pos + Vector2(-27, -38), Vector2(54, 10)), Color(0.48, 0.30, 0.16))
			canvas.draw_circle(pos + Vector2(0, -16), 8.0, Color(1.0, 0.84, 0.32))
		"nbench":
			_draw_ellipse(canvas, pos + Vector2(sh.x * 0.5, 3.0), 38.0, 8.0, Color(0, 0, 0, 0.22), 10)
			canvas.draw_rect(Rect2(pos + Vector2(-34, -22), Vector2(68, 12)), Color(0.62, 0.42, 0.24))
			canvas.draw_rect(Rect2(pos + Vector2(-30, -10), Vector2(6, 10)), Color(0.32, 0.26, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(24, -10), Vector2(6, 10)), Color(0.32, 0.26, 0.22))
		_:
			_draw_ellipse(canvas, pos + Vector2(sh.x * 0.5, 2.0), 22.0, 8.0, Color(0, 0, 0, 0.22), 10)
			canvas.draw_rect(Rect2(pos + Vector2(-18, -22), Vector2(36, 22)), Color(0.54, 0.44, 0.32))


func _draw_boat(canvas: Node2D, pos: Vector2, sprites: Dictionary, game_time: float, sh: Vector2) -> void:
	var bob: float = sin(game_time * 2.0) * 3.0
	var p: Vector2 = pos + Vector2(0.0, bob)
	_draw_ellipse(canvas, pos + Vector2(sh.x, 8.0), 58.0, 14.0, Color(0.05, 0.12, 0.18, 0.30), 14)
	if sprites.has("boat") and sprites["boat"] is Texture2D:
		canvas.draw_texture_rect(sprites["boat"] as Texture2D, Rect2(p.x - 86.0, p.y - 108.0, 172.0, 126.0), false)
	else:
		canvas.draw_colored_polygon(PackedVector2Array([
			p + Vector2(-46, -12), p + Vector2(46, -12), p + Vector2(34, 8), p + Vector2(-34, 8)]), Color(0.55, 0.38, 0.22))
		canvas.draw_line(p + Vector2(0, -12), p + Vector2(0, -54), Color(0.4, 0.3, 0.2), 3.0)
		canvas.draw_colored_polygon(PackedVector2Array([
			p + Vector2(2, -52), p + Vector2(2, -16), p + Vector2(34, -20)]), Color(0.95, 0.92, 0.86))
	_draw_ellipse(canvas, p + Vector2(-48, 6), 14.0, 4.0, Color(1, 1, 1, 0.38), 10)


func _draw_crop(canvas: Node2D, pd: Dictionary, game_time: float) -> void:
	var pos: Vector2 = pd.get("pos", Vector2.ZERO)
	var sz: Vector2 = pd.get("size", Vector2(48, 32))
	var stage: int = int(pd.get("stage", 0))
	var crop: String = str(pd.get("crop", "turnip"))
	var ccol: Color = _crop_color(crop)
	var cx: float = pos.x + sz.x * 0.5
	var cy: float = pos.y + sz.y * 0.5
	match stage:
		0:
			canvas.draw_line(Vector2(cx, cy + 4), Vector2(cx, cy - 4), Color(0.35, 0.6, 0.3), 2.0)
			canvas.draw_circle(Vector2(cx, cy - 5), 2.5, Color(0.45, 0.72, 0.35))
		1:
			canvas.draw_line(Vector2(cx, cy + 6), Vector2(cx, cy - 8), Color(0.3, 0.55, 0.28), 2.5)
			_draw_ellipse(canvas, Vector2(cx - 5, cy - 6), 5.0, 3.0, Color(0.35, 0.62, 0.3), 8)
			_draw_ellipse(canvas, Vector2(cx + 5, cy - 6), 5.0, 3.0, Color(0.35, 0.62, 0.3), 8)
		_:
			var pulse: float = 0.5 + 0.5 * sin(game_time * 3.0)
			_draw_ellipse(canvas, Vector2(cx, cy - 4), 12.0, 8.0, Color(1.0, 0.85, 0.3, 0.18 + 0.12 * pulse), 10)
			canvas.draw_circle(Vector2(cx, cy - 4), 6.0, ccol)
			canvas.draw_circle(Vector2(cx - 2, cy - 6), 2.0, Color(1, 1, 1, 0.4))


func _crop_color(crop: String) -> Color:
	match crop:
		"turnip": return Color(0.85, 0.82, 0.9)
		"carrot": return Color(0.92, 0.5, 0.2)
		"tomato": return Color(0.85, 0.2, 0.18)
		"corn": return Color(0.95, 0.85, 0.3)
		"pumpkin": return Color(0.9, 0.55, 0.15)
		"berry": return Color(0.7, 0.2, 0.45)
		"melon": return Color(0.35, 0.7, 0.35)
		"wheat": return Color(0.88, 0.78, 0.4)
		_: return Color(0.6, 0.75, 0.35)


func _draw_sprinkler(canvas: Node2D, sd: Dictionary, game_time: float) -> void:
	var pos: Vector2 = sd.get("pos", Vector2.ZERO)
	_draw_ellipse(canvas, pos + Vector2(0, 2), 12.0, 5.0, Color(0, 0, 0, 0.2), 8)
	canvas.draw_rect(Rect2(pos + Vector2(-6, -8), Vector2(12, 10)), Color(0.5, 0.5, 0.52))
	canvas.draw_circle(pos + Vector2(0, -10), 4.0, Color(0.75, 0.6, 0.25))
	var ang: float = game_time * 4.0
	for i in range(4):
		var a: float = ang + float(i) * TAU / 4.0
		var dp: Vector2 = pos + Vector2(cos(a), sin(a) * 0.5) * 16.0 + Vector2(0, -10)
		canvas.draw_circle(dp, 2.0, Color(0.6, 0.85, 0.95, 0.8))
	_draw_ellipse(canvas, pos + Vector2(0, -2), 18.0, 8.0, Color(0.5, 0.8, 0.95, 0.15), 12)


func _draw_object(canvas: Node2D, od: Dictionary, sh: Vector2, game_time: float, night: float) -> void:
	var pos: Vector2 = od.get("pos", Vector2.ZERO)
	var kind: String = str(od.get("kind", "crate"))
	var jm: int = int(od.get("join_mask", 0))
	_draw_ellipse(canvas, pos + Vector2(sh.x, 2), 12.0, 5.0, Color(0, 0, 0, 0.22), 8)
	match kind:
		"fence":
			canvas.draw_rect(Rect2(pos + Vector2(-4, -16), Vector2(8, 16)), Color(0.55, 0.42, 0.26))
			if jm & 1: canvas.draw_rect(Rect2(pos + Vector2(4, -12), Vector2(12, 4)), Color(0.5, 0.38, 0.22))
			if jm & 2: canvas.draw_rect(Rect2(pos + Vector2(-16, -12), Vector2(12, 4)), Color(0.5, 0.38, 0.22))
		"wall":
			canvas.draw_rect(Rect2(pos + Vector2(-14, -22), Vector2(28, 22)), Color(0.72, 0.68, 0.6))
			if jm & 1: canvas.draw_rect(Rect2(pos + Vector2(14, -22), Vector2(14, 22)), Color(0.68, 0.64, 0.56))
			if jm & 2: canvas.draw_rect(Rect2(pos + Vector2(-28, -22), Vector2(14, 22)), Color(0.68, 0.64, 0.56))
		"hedge":
			_draw_ellipse(canvas, pos + Vector2(0, -8), 14.0, 10.0, Color(0.28, 0.48, 0.26), 10)
			if jm & 1: _draw_ellipse(canvas, pos + Vector2(14, -8), 12.0, 9.0, Color(0.28, 0.48, 0.26), 10)
			if jm & 2: _draw_ellipse(canvas, pos + Vector2(-14, -8), 12.0, 9.0, Color(0.28, 0.48, 0.26), 10)
		"rope":
			canvas.draw_line(pos + Vector2(-12, -10), pos + Vector2(12, -10), Color(0.7, 0.6, 0.4), 2.0)
			canvas.draw_rect(Rect2(pos + Vector2(-3, -16), Vector2(6, 16)), Color(0.5, 0.4, 0.26))
		"gate":
			canvas.draw_rect(Rect2(pos + Vector2(-14, -22), Vector2(28, 22)), Color(0.5, 0.38, 0.24))
			canvas.draw_line(pos + Vector2(-14, -22), pos + Vector2(14, 0), Color(0.36, 0.26, 0.16), 2.0)
		"arch":
			canvas.draw_rect(Rect2(pos + Vector2(-16, -30), Vector2(6, 30)), Color(0.6, 0.5, 0.36))
			canvas.draw_rect(Rect2(pos + Vector2(10, -30), Vector2(6, 30)), Color(0.6, 0.5, 0.36))
			canvas.draw_rect(Rect2(pos + Vector2(-16, -34), Vector2(32, 6)), Color(0.6, 0.5, 0.36))
		"hwall":
			canvas.draw_rect(Rect2(pos + Vector2(-16, -30), Vector2(32, 30)), Color(0.78, 0.72, 0.62))
		"hwin":
			canvas.draw_rect(Rect2(pos + Vector2(-12, -26), Vector2(24, 20)), Color(0.35, 0.5, 0.6))
			canvas.draw_rect(Rect2(pos + Vector2(-12, -26), Vector2(24, 20)), Color(0.5, 0.4, 0.28), false, 2.0)
		"hdoor":
			canvas.draw_rect(Rect2(pos + Vector2(-12, -30), Vector2(24, 30)), Color(0.45, 0.3, 0.18))
			canvas.draw_circle(pos + Vector2(8, -14), 2.0, Color(0.9, 0.8, 0.4))
		"scarecrow":
			canvas.draw_line(pos + Vector2(0, 0), pos + Vector2(0, -30), Color(0.45, 0.34, 0.2), 3.0)
			canvas.draw_line(pos + Vector2(-14, -22), pos + Vector2(14, -22), Color(0.45, 0.34, 0.2), 3.0)
			canvas.draw_circle(pos + Vector2(0, -34), 7.0, Color(0.85, 0.75, 0.5))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-10, -40), pos + Vector2(0, -50), pos + Vector2(10, -40)]), Color(0.6, 0.45, 0.25))
		"barn":
			canvas.draw_rect(Rect2(pos + Vector2(-30, -40), Vector2(60, 40)), Color(0.72, 0.22, 0.18))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-34, -40), pos + Vector2(0, -62), pos + Vector2(34, -40)]), Color(0.5, 0.16, 0.14))
			canvas.draw_rect(Rect2(pos + Vector2(-10, -24), Vector2(20, 24)), Color(0.85, 0.82, 0.75))
		"coop":
			canvas.draw_rect(Rect2(pos + Vector2(-18, -24), Vector2(36, 24)), Color(0.72, 0.58, 0.38))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-22, -24), pos + Vector2(0, -40), pos + Vector2(22, -24)]), Color(0.55, 0.4, 0.26))
		"shed":
			canvas.draw_rect(Rect2(pos + Vector2(-20, -28), Vector2(40, 28)), Color(0.6, 0.5, 0.36))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-24, -28), pos + Vector2(0, -44), pos + Vector2(24, -28)]), Color(0.45, 0.36, 0.24))
		"cottage":
			canvas.draw_rect(Rect2(pos + Vector2(-26, -36), Vector2(52, 36)), Color(0.92, 0.86, 0.72))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-30, -36), pos + Vector2(0, -58), pos + Vector2(30, -36)]), Color(0.72, 0.28, 0.22))
		"cabin":
			canvas.draw_rect(Rect2(pos + Vector2(-22, -30), Vector2(44, 30)), Color(0.55, 0.4, 0.26))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-26, -30), pos + Vector2(0, -48), pos + Vector2(26, -30)]), Color(0.4, 0.28, 0.18))
		"hut":
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-20, 0), pos + Vector2(-14, -30), pos + Vector2(14, -30), pos + Vector2(20, 0)]), Color(0.72, 0.62, 0.4))
		"tent":
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-22, 0), pos + Vector2(0, -34), pos + Vector2(22, 0)]), Color(0.75, 0.65, 0.45))
			canvas.draw_line(pos + Vector2(0, -34), pos + Vector2(0, 0), Color(0.5, 0.42, 0.28), 2.0)
		"greenhouse":
			canvas.draw_rect(Rect2(pos + Vector2(-24, -34), Vector2(48, 34)), Color(0.6, 0.85, 0.8, 0.55))
			canvas.draw_rect(Rect2(pos + Vector2(-24, -34), Vector2(48, 34)), Color(0.4, 0.6, 0.55), false, 2.0)
		"gazebo":
			canvas.draw_rect(Rect2(pos + Vector2(-24, -6), Vector2(48, 6)), Color(0.7, 0.62, 0.48))
			for i in range(4):
				var px: float = pos.x - 20.0 + float(i) * 13.0
				canvas.draw_rect(Rect2(Vector2(px, pos.y - 34), Vector2(4, 28)), Color(0.85, 0.8, 0.7))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-28, -34), pos + Vector2(0, -52), pos + Vector2(28, -34)]), Color(0.55, 0.35, 0.3))
		"windmill":
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-14, 0), pos + Vector2(-8, -44), pos + Vector2(8, -44), pos + Vector2(14, 0)]), Color(0.82, 0.76, 0.62))
			var ang: float = game_time * 1.5
			for i in range(4):
				var a: float = ang + float(i) * PI * 0.5
				var tip: Vector2 = pos + Vector2(0, -44) + Vector2(cos(a), sin(a)) * 26.0
				canvas.draw_line(pos + Vector2(0, -44), tip, Color(0.5, 0.4, 0.28), 3.0)
		"lighthouse":
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-12, 0), pos + Vector2(-8, -50), pos + Vector2(8, -50), pos + Vector2(12, 0)]), Color(0.92, 0.9, 0.86))
			canvas.draw_rect(Rect2(pos + Vector2(-10, -30), Vector2(20, 8)), Color(0.8, 0.25, 0.22))
			canvas.draw_circle(pos + Vector2(0, -54), 6.0, Color(1.0, 0.9, 0.5, 0.9))
			var beam: float = sin(game_time * 1.2) * 0.5 + 0.5
			canvas.draw_line(pos + Vector2(0, -54), pos + Vector2(60.0 * beam, -54), Color(1.0, 0.95, 0.6, 0.25), 4.0)
		"jampot":
			canvas.draw_rect(Rect2(pos + Vector2(-8, -16), Vector2(16, 16)), Color(0.75, 0.4, 0.5))
			canvas.draw_rect(Rect2(pos + Vector2(-9, -20), Vector2(18, 5)), Color(0.5, 0.35, 0.25))
		"press":
			canvas.draw_rect(Rect2(pos + Vector2(-14, -20), Vector2(28, 20)), Color(0.45, 0.42, 0.38))
			canvas.draw_rect(Rect2(pos + Vector2(-4, -28), Vector2(8, 10)), Color(0.6, 0.55, 0.5))
		"vat":
			canvas.draw_rect(Rect2(pos + Vector2(-14, -18), Vector2(28, 18)), Color(0.5, 0.36, 0.24))
			_draw_ellipse(canvas, pos + Vector2(0, -18), 14.0, 5.0, Color(0.55, 0.3, 0.4), 10)
		"loom":
			canvas.draw_rect(Rect2(pos + Vector2(-16, -26), Vector2(32, 26)), Color(0.55, 0.42, 0.28))
			for i in range(4):
				canvas.draw_line(pos + Vector2(-12 + float(i) * 8.0, -24), pos + Vector2(-12 + float(i) * 8.0, -2), Color(0.85, 0.8, 0.7), 1.5)
		"mill":
			canvas.draw_rect(Rect2(pos + Vector2(-12, -20), Vector2(24, 20)), Color(0.55, 0.5, 0.42))
			canvas.draw_circle(pos + Vector2(0, -22), 8.0, Color(0.6, 0.55, 0.45))
		"cbin":
			canvas.draw_rect(Rect2(pos + Vector2(-12, -18), Vector2(24, 18)), Color(0.5, 0.4, 0.28))
			canvas.draw_rect(Rect2(pos + Vector2(-14, -22), Vector2(28, 5)), Color(0.4, 0.32, 0.22))
		"beehive":
			canvas.draw_rect(Rect2(pos + Vector2(-10, -22), Vector2(20, 22)), Color(0.85, 0.7, 0.3))
			for i in range(3):
				canvas.draw_line(pos + Vector2(-10, -18 + float(i) * 6.0), pos + Vector2(10, -18 + float(i) * 6.0), Color(0.6, 0.48, 0.2), 1.5)
			var ba: float = game_time * 3.0
			canvas.draw_circle(pos + Vector2(cos(ba) * 14.0, -24 + sin(ba) * 6.0), 2.0, Color(0.95, 0.8, 0.2))
		"oboard":
			canvas.draw_rect(Rect2(pos + Vector2(-16, -18), Vector2(32, 18)), Color(0.5, 0.38, 0.24))
		"trough":
			canvas.draw_rect(Rect2(pos + Vector2(-18, -12), Vector2(36, 12)), Color(0.5, 0.4, 0.28))
			canvas.draw_rect(Rect2(pos + Vector2(-14, -10), Vector2(28, 4)), Color(0.4, 0.6, 0.7))
		"sbox":
			canvas.draw_rect(Rect2(pos + Vector2(-12, -14), Vector2(24, 14)), Color(0.6, 0.5, 0.35))
		"tree":
			canvas.draw_rect(Rect2(pos + Vector2(-4, -22), Vector2(8, 22)), Color(0.42, 0.3, 0.18))
			_draw_ellipse(canvas, pos + Vector2(0, -34), 20.0, 16.0, Color(0.28, 0.5, 0.26), 12)
		"pine":
			canvas.draw_rect(Rect2(pos + Vector2(-3, -14), Vector2(6, 14)), Color(0.4, 0.28, 0.16))
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-16, -14), pos + Vector2(0, -46), pos + Vector2(16, -14)]), Color(0.2, 0.42, 0.28))
		"palm":
			var sway: float = sin(game_time * 1.5 + pos.x * 0.05) * 3.0
			canvas.draw_line(pos, pos + Vector2(sway, -34), Color(0.5, 0.38, 0.22), 4.0)
			for i in range(5):
				var a: float = -PI * 0.5 + (float(i) - 2.0) * 0.5
				canvas.draw_line(pos + Vector2(sway, -34), pos + Vector2(sway, -34) + Vector2(cos(a), sin(a)) * 18.0, Color(0.3, 0.55, 0.28), 3.0)
		"blossom":
			canvas.draw_rect(Rect2(pos + Vector2(-4, -20), Vector2(8, 20)), Color(0.42, 0.3, 0.18))
			_draw_ellipse(canvas, pos + Vector2(0, -32), 18.0, 14.0, Color(0.95, 0.7, 0.78), 12)
		"citrus":
			canvas.draw_rect(Rect2(pos + Vector2(-4, -20), Vector2(8, 20)), Color(0.42, 0.3, 0.18))
			_draw_ellipse(canvas, pos + Vector2(0, -32), 18.0, 14.0, Color(0.35, 0.55, 0.28), 12)
			canvas.draw_circle(pos + Vector2(-6, -30), 3.0, Color(0.95, 0.65, 0.2))
			canvas.draw_circle(pos + Vector2(7, -34), 3.0, Color(0.95, 0.65, 0.2))
		"coconut":
			canvas.draw_line(pos, pos + Vector2(0, -30), Color(0.5, 0.38, 0.22), 4.0)
			_draw_ellipse(canvas, pos + Vector2(0, -34), 16.0, 12.0, Color(0.3, 0.52, 0.28), 10)
			canvas.draw_circle(pos + Vector2(-4, -30), 3.0, Color(0.45, 0.32, 0.2))
		"banana":
			canvas.draw_line(pos, pos + Vector2(0, -28), Color(0.5, 0.4, 0.24), 4.0)
			for i in range(4):
				var a: float = -PI * 0.5 + (float(i) - 1.5) * 0.6
				canvas.draw_line(pos + Vector2(0, -28), pos + Vector2(0, -28) + Vector2(cos(a), sin(a)) * 16.0, Color(0.4, 0.62, 0.3), 4.0)
		"cactus":
			canvas.draw_rect(Rect2(pos + Vector2(-6, -26), Vector2(12, 26)), Color(0.32, 0.55, 0.34))
			canvas.draw_rect(Rect2(pos + Vector2(-14, -18), Vector2(8, 6)), Color(0.32, 0.55, 0.34))
			canvas.draw_rect(Rect2(pos + Vector2(6, -22), Vector2(8, 6)), Color(0.32, 0.55, 0.34))
		"boulder":
			_draw_ellipse(canvas, pos + Vector2(0, -8), 16.0, 12.0, Color(0.45, 0.44, 0.42), 10)
		"shroom":
			canvas.draw_rect(Rect2(pos + Vector2(-2, -10), Vector2(4, 10)), Color(0.85, 0.82, 0.75))
			_draw_ellipse(canvas, pos + Vector2(0, -12), 9.0, 6.0, Color(0.8, 0.3, 0.3), 10)
		"bamboo":
			for i in range(3):
				var bx: float = pos.x - 6.0 + float(i) * 6.0
				canvas.draw_line(Vector2(bx, pos.y), Vector2(bx, pos.y - 34), Color(0.45, 0.62, 0.3), 3.0)
		"bush":
			_draw_ellipse(canvas, pos + Vector2(0, -8), 14.0, 10.0, Color(0.3, 0.5, 0.28), 10)
		"berry":
			_draw_ellipse(canvas, pos + Vector2(0, -8), 12.0, 9.0, Color(0.3, 0.5, 0.28), 10)
			canvas.draw_circle(pos + Vector2(-4, -10), 2.0, Color(0.75, 0.2, 0.4))
			canvas.draw_circle(pos + Vector2(4, -8), 2.0, Color(0.75, 0.2, 0.4))
		"topiary":
			canvas.draw_rect(Rect2(pos + Vector2(-6, -8), Vector2(12, 8)), Color(0.6, 0.5, 0.36))
			canvas.draw_circle(pos + Vector2(0, -18), 10.0, Color(0.28, 0.5, 0.26))
		"tulip":
			canvas.draw_line(pos, pos + Vector2(0, -12), Color(0.35, 0.6, 0.3), 2.0)
			canvas.draw_circle(pos + Vector2(0, -14), 4.0, Color(0.9, 0.35, 0.4))
		"daisy":
			canvas.draw_line(pos, pos + Vector2(0, -10), Color(0.35, 0.6, 0.3), 2.0)
			canvas.draw_circle(pos + Vector2(0, -12), 4.0, Color(0.95, 0.95, 0.9))
			canvas.draw_circle(pos + Vector2(0, -12), 1.5, Color(0.95, 0.8, 0.2))
		"sunflower":
			canvas.draw_line(pos, pos + Vector2(0, -22), Color(0.35, 0.6, 0.3), 3.0)
			canvas.draw_circle(pos + Vector2(0, -24), 7.0, Color(0.95, 0.8, 0.2))
			canvas.draw_circle(pos + Vector2(0, -24), 3.0, Color(0.4, 0.28, 0.15))
		"hibiscus":
			canvas.draw_line(pos, pos + Vector2(0, -12), Color(0.35, 0.6, 0.3), 2.0)
			canvas.draw_circle(pos + Vector2(0, -14), 5.0, Color(0.9, 0.3, 0.5))
		"lavender":
			for i in range(3):
				var lx: float = pos.x - 4.0 + float(i) * 4.0
				canvas.draw_line(Vector2(lx, pos.y), Vector2(lx, pos.y - 16), Color(0.55, 0.4, 0.7), 2.0)
		"pot":
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-8, 0), pos + Vector2(-6, -12), pos + Vector2(6, -12), pos + Vector2(8, 0)]), Color(0.7, 0.42, 0.28))
			canvas.draw_circle(pos + Vector2(0, -16), 6.0, Color(0.35, 0.6, 0.3))
		"planter":
			canvas.draw_rect(Rect2(pos + Vector2(-16, -12), Vector2(32, 12)), Color(0.55, 0.42, 0.28))
			canvas.draw_circle(pos + Vector2(-8, -16), 4.0, Color(0.4, 0.65, 0.35))
			canvas.draw_circle(pos + Vector2(8, -16), 4.0, Color(0.4, 0.65, 0.35))
		"reeds":
			for i in range(4):
				var rx: float = pos.x - 6.0 + float(i) * 4.0
				canvas.draw_line(Vector2(rx, pos.y), Vector2(rx + sin(game_time + float(i)) * 2.0, pos.y - 20), Color(0.5, 0.55, 0.3), 2.0)
		"lily":
			_draw_ellipse(canvas, pos + Vector2(0, -2), 10.0, 5.0, Color(0.3, 0.55, 0.35), 10)
		"lotus":
			_draw_ellipse(canvas, pos + Vector2(0, -2), 10.0, 5.0, Color(0.3, 0.55, 0.35), 10)
			canvas.draw_circle(pos + Vector2(0, -6), 4.0, Color(0.95, 0.7, 0.8))
		"torch":
			canvas.draw_rect(Rect2(pos + Vector2(-2, -20), Vector2(4, 20)), Color(0.4, 0.3, 0.2))
			var fl: float = 0.7 + 0.3 * sin(game_time * 8.0)
			canvas.draw_circle(pos + Vector2(0, -24), 5.0 * fl, Color(1.0, 0.6, 0.2, 0.9))
		"lamp":
			canvas.draw_rect(Rect2(pos + Vector2(-2, -26), Vector2(4, 26)), Color(0.3, 0.3, 0.32))
			canvas.draw_circle(pos + Vector2(0, -30), 6.0, Color(1.0, 0.9, 0.55, 0.5 + 0.3 * night))
		"lantern":
			canvas.draw_rect(Rect2(pos + Vector2(-5, -14), Vector2(10, 14)), Color(0.3, 0.28, 0.26))
			canvas.draw_circle(pos + Vector2(0, -8), 4.0, Color(1.0, 0.85, 0.45, 0.6 + 0.3 * night))
		"campfire":
			canvas.draw_line(pos + Vector2(-10, 0), pos + Vector2(10, -4), Color(0.4, 0.28, 0.18), 3.0)
			canvas.draw_line(pos + Vector2(-10, -4), pos + Vector2(10, 0), Color(0.4, 0.28, 0.18), 3.0)
			var cf: float = 0.7 + 0.3 * sin(game_time * 9.0)
			canvas.draw_circle(pos + Vector2(0, -8), 7.0 * cf, Color(1.0, 0.55, 0.15, 0.9))
		"glowcap":
			canvas.draw_rect(Rect2(pos + Vector2(-2, -8), Vector2(4, 8)), Color(0.7, 0.7, 0.75))
			_draw_ellipse(canvas, pos + Vector2(0, -10), 8.0, 5.0, Color(0.4, 0.9, 0.95, 0.85), 10)
		"crystal":
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-6, 0), pos + Vector2(-3, -20), pos + Vector2(3, -20), pos + Vector2(6, 0)]), Color(0.5, 0.85, 0.95, 0.85))
		"fountain":
			_draw_ellipse(canvas, pos + Vector2(0, -4), 22.0, 10.0, Color(0.55, 0.55, 0.58), 12)
			_draw_ellipse(canvas, pos + Vector2(0, -6), 16.0, 7.0, Color(0.35, 0.65, 0.8), 12)
			canvas.draw_rect(Rect2(pos + Vector2(-3, -22), Vector2(6, 16)), Color(0.6, 0.6, 0.62))
			canvas.draw_circle(pos + Vector2(0, -24), 3.0, Color(0.7, 0.9, 1.0, 0.8))
		"well":
			_draw_ellipse(canvas, pos + Vector2(0, -4), 14.0, 7.0, Color(0.5, 0.5, 0.52), 10)
			canvas.draw_rect(Rect2(pos + Vector2(-12, -20), Vector2(4, 16)), Color(0.45, 0.35, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(8, -20), Vector2(4, 16)), Color(0.45, 0.35, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(-14, -24), Vector2(28, 5)), Color(0.5, 0.38, 0.24))
		"bench":
			canvas.draw_rect(Rect2(pos + Vector2(-18, -10), Vector2(36, 6)), Color(0.5, 0.36, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(-16, -4), Vector2(4, 6)), Color(0.36, 0.26, 0.16))
			canvas.draw_rect(Rect2(pos + Vector2(12, -4), Vector2(4, 6)), Color(0.36, 0.26, 0.16))
		"picnic":
			canvas.draw_rect(Rect2(pos + Vector2(-20, -12), Vector2(40, 8)), Color(0.6, 0.45, 0.28))
			canvas.draw_rect(Rect2(pos + Vector2(-18, -4), Vector2(4, 6)), Color(0.4, 0.3, 0.18))
			canvas.draw_rect(Rect2(pos + Vector2(14, -4), Vector2(4, 6)), Color(0.4, 0.3, 0.18))
		"umbrella":
			canvas.draw_line(pos, pos + Vector2(0, -28), Color(0.5, 0.4, 0.28), 3.0)
			canvas.draw_colored_polygon(PackedVector2Array([
				pos + Vector2(-22, -28), pos + Vector2(0, -40), pos + Vector2(22, -28)]), Color(0.85, 0.35, 0.35))
		"hammock":
			canvas.draw_line(pos + Vector2(-20, -14), pos + Vector2(20, -14), Color(0.85, 0.8, 0.65), 3.0)
			canvas.draw_line(pos + Vector2(-20, -14), pos + Vector2(-20, 0), Color(0.45, 0.35, 0.22), 2.0)
			canvas.draw_line(pos + Vector2(20, -14), pos + Vector2(20, 0), Color(0.45, 0.35, 0.22), 2.0)
		"barrel":
			canvas.draw_rect(Rect2(pos + Vector2(-10, -20), Vector2(20, 20)), Color(0.5, 0.36, 0.22))
			canvas.draw_line(pos + Vector2(-10, -14), pos + Vector2(10, -14), Color(0.35, 0.25, 0.15), 2.0)
			canvas.draw_line(pos + Vector2(-10, -6), pos + Vector2(10, -6), Color(0.35, 0.25, 0.15), 2.0)
		"crate":
			canvas.draw_rect(Rect2(pos + Vector2(-12, -18), Vector2(24, 18)), Color(0.6, 0.46, 0.28))
			canvas.draw_line(pos + Vector2(-12, -18), pos + Vector2(12, 0), Color(0.42, 0.32, 0.2), 2.0)
		"hay":
			_draw_ellipse(canvas, pos + Vector2(0, -8), 14.0, 10.0, Color(0.85, 0.75, 0.35), 10)
		"sign":
			canvas.draw_rect(Rect2(pos + Vector2(-2, -20), Vector2(4, 20)), Color(0.45, 0.35, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(-12, -28), Vector2(24, 12)), Color(0.7, 0.58, 0.38))
		"flamingo":
			canvas.draw_line(pos, pos + Vector2(0, -18), Color(0.95, 0.55, 0.65), 3.0)
			canvas.draw_circle(pos + Vector2(0, -22), 5.0, Color(0.95, 0.55, 0.65))
		"turtle":
			_draw_ellipse(canvas, pos + Vector2(0, -6), 14.0, 9.0, Color(0.30, 0.52, 0.34))
			_draw_ellipse(canvas, pos + Vector2(0, -9), 10.0, 6.0, Color(0.42, 0.66, 0.44))
			_draw_ellipse(canvas, pos + Vector2(0, -10), 6.0, 3.5, Color(0.55, 0.78, 0.55))
			_draw_ellipse(canvas, pos + Vector2(13, -8), 4.0, 4.0, Color(0.36, 0.58, 0.38))
			canvas.draw_circle(pos + Vector2(14, -9), 1.2, Color(0.08, 0.10, 0.10))
			_draw_ellipse(canvas, pos + Vector2(-12, -4), 4.0, 2.5, Color(0.30, 0.52, 0.34))
			_draw_ellipse(canvas, pos + Vector2(11, -4), 4.0, 2.5, Color(0.30, 0.52, 0.34))
		"crab":
			_draw_ellipse(canvas, pos + Vector2(0, -5), 12.0, 7.0, Color(0.82, 0.30, 0.24))
			_draw_ellipse(canvas, pos + Vector2(0, -7), 8.0, 4.0, Color(0.92, 0.42, 0.32))
			canvas.draw_circle(pos + Vector2(-5, -10), 1.6, Color(0.10, 0.10, 0.12))
			canvas.draw_circle(pos + Vector2(5, -10), 1.6, Color(0.10, 0.10, 0.12))
			_draw_ellipse(canvas, pos + Vector2(-14, -8), 5.0, 3.5, Color(0.86, 0.34, 0.26))
			_draw_ellipse(canvas, pos + Vector2(14, -8), 5.0, 3.5, Color(0.86, 0.34, 0.26))
			for i in 3:
				var lx: float = -8.0 + float(i) * 8.0
				canvas.draw_line(pos + Vector2(lx, -2), pos + Vector2(lx - 2.0, 2.0), Color(0.62, 0.22, 0.18), 1.5)
		"pumpkin":
			_draw_ellipse(canvas, pos + Vector2(0, -8), 13.0, 10.0, Color(0.88, 0.48, 0.14))
			_draw_ellipse(canvas, pos + Vector2(-5, -9), 6.0, 8.0, Color(0.94, 0.58, 0.20))
			_draw_ellipse(canvas, pos + Vector2(5, -9), 6.0, 8.0, Color(0.94, 0.58, 0.20))
			canvas.draw_line(pos + Vector2(0, -17), pos + Vector2(2, -22), Color(0.34, 0.52, 0.24), 2.5)
			_draw_ellipse(canvas, pos + Vector2(4, -22), 4.0, 2.0, Color(0.40, 0.62, 0.28))
			canvas.draw_circle(pos + Vector2(-4, -9), 1.8, Color(0.20, 0.10, 0.06))
			canvas.draw_circle(pos + Vector2(4, -9), 1.8, Color(0.20, 0.10, 0.06))
			canvas.draw_line(pos + Vector2(-4, -4), pos + Vector2(4, -4), Color(0.20, 0.10, 0.06), 1.5)
		"berrybig":
			_draw_ellipse(canvas, pos + Vector2(0, -7), 11.0, 10.0, Color(0.62, 0.16, 0.34))
			_draw_ellipse(canvas, pos + Vector2(-3, -9), 5.0, 5.0, Color(0.78, 0.24, 0.44))
			_draw_ellipse(canvas, pos + Vector2(4, -6), 4.0, 4.0, Color(0.50, 0.12, 0.28))
			_draw_ellipse(canvas, pos + Vector2(0, -17), 6.0, 2.5, Color(0.34, 0.58, 0.28))
			canvas.draw_line(pos + Vector2(0, -17), pos + Vector2(0, -21), Color(0.30, 0.50, 0.24), 2.0)
		"chest":
			_draw_ellipse(canvas, pos + Vector2(0, 0), 16.0, 6.0, Color(0.0, 0.0, 0.0, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(-15, -16), Vector2(30, 16)), Color(0.46, 0.30, 0.16))
			canvas.draw_rect(Rect2(pos + Vector2(-15, -22), Vector2(30, 8)), Color(0.56, 0.38, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-15, -22), Vector2(30, 3)), Color(0.70, 0.52, 0.28))
			canvas.draw_rect(Rect2(pos + Vector2(-3, -18), Vector2(6, 8)), Color(0.86, 0.72, 0.30))
			canvas.draw_circle(pos + Vector2(0, -14), 1.6, Color(0.30, 0.20, 0.10))
		"cart":
			_draw_ellipse(canvas, pos + Vector2(0, 0), 20.0, 7.0, Color(0.0, 0.0, 0.0, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(-18, -18), Vector2(36, 14)), Color(0.50, 0.34, 0.18))
			canvas.draw_rect(Rect2(pos + Vector2(-18, -18), Vector2(36, 3)), Color(0.66, 0.48, 0.26))
			canvas.draw_line(pos + Vector2(-18, -11), pos + Vector2(18, -11), Color(0.38, 0.24, 0.12), 1.5)
			canvas.draw_circle(pos + Vector2(-11, -2), 5.0, Color(0.30, 0.22, 0.14))
			canvas.draw_circle(pos + Vector2(11, -2), 5.0, Color(0.30, 0.22, 0.14))
			canvas.draw_circle(pos + Vector2(-11, -2), 2.0, Color(0.62, 0.48, 0.30))
			canvas.draw_circle(pos + Vector2(11, -2), 2.0, Color(0.62, 0.48, 0.30))
			canvas.draw_line(pos + Vector2(18, -14), pos + Vector2(28, -20), Color(0.44, 0.30, 0.16), 2.5)
		"obed":
			_draw_ellipse(canvas, pos + Vector2(0, 0), 34.0, 12.0, Color(0.0, 0.0, 0.0, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-32, -26), Vector2(64, 26)), Color(0.52, 0.34, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-32, -34), Vector2(64, 10)), Color(0.62, 0.42, 0.26))
			canvas.draw_rect(Rect2(pos + Vector2(-30, -24), Vector2(60, 22)), Color(0.86, 0.82, 0.72))
			canvas.draw_rect(Rect2(pos + Vector2(-30, -24), Vector2(60, 8)), Color(0.94, 0.90, 0.80))
			canvas.draw_rect(Rect2(pos + Vector2(-28, -22), Vector2(18, 12)), Color(0.98, 0.96, 0.90))
			canvas.draw_rect(Rect2(pos + Vector2(-30, -12), Vector2(60, 10)), Color(0.42, 0.56, 0.68))
		"otable":
			_draw_ellipse(canvas, pos + Vector2(0, 0), 26.0, 9.0, Color(0.0, 0.0, 0.0, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-24, -22), Vector2(48, 8)), Color(0.58, 0.38, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(-24, -22), Vector2(48, 3)), Color(0.72, 0.52, 0.30))
			canvas.draw_rect(Rect2(pos + Vector2(-20, -14), Vector2(5, 14)), Color(0.44, 0.28, 0.16))
			canvas.draw_rect(Rect2(pos + Vector2(15, -14), Vector2(5, 14)), Color(0.44, 0.28, 0.16))
			canvas.draw_circle(pos + Vector2(-8, -24), 3.0, Color(0.86, 0.80, 0.66))
			canvas.draw_circle(pos + Vector2(6, -25), 2.4, Color(0.80, 0.36, 0.30))
		"ochair":
			_draw_ellipse(canvas, pos + Vector2(0, 0), 14.0, 6.0, Color(0.0, 0.0, 0.0, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-11, -18), Vector2(22, 6)), Color(0.60, 0.40, 0.24))
			canvas.draw_rect(Rect2(pos + Vector2(-11, -26), Vector2(22, 10)), Color(0.52, 0.34, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-9, -12), Vector2(4, 12)), Color(0.42, 0.26, 0.14))
			canvas.draw_rect(Rect2(pos + Vector2(5, -12), Vector2(4, 12)), Color(0.42, 0.26, 0.14))
		"oshelf":
			_draw_ellipse(canvas, pos + Vector2(0, 0), 24.0, 8.0, Color(0.0, 0.0, 0.0, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-22, -52), Vector2(44, 52)), Color(0.46, 0.30, 0.18))
			canvas.draw_rect(Rect2(pos + Vector2(-20, -50), Vector2(40, 48)), Color(0.34, 0.22, 0.12))
			for i in 3:
				var sy: float = -46.0 + float(i) * 16.0
				canvas.draw_rect(Rect2(pos + Vector2(-20, sy), Vector2(40, 3)), Color(0.58, 0.40, 0.24))
				for j in 4:
					var bx: float = -17.0 + float(j) * 9.0
					var bh: float = 9.0 + float((i + j) % 3) * 2.0
					var bc: Color = Color(0.72, 0.34, 0.30) if (i + j) % 2 == 0 else Color(0.32, 0.52, 0.62)
					canvas.draw_rect(Rect2(pos + Vector2(bx, sy - bh), Vector2(6, bh)), bc)
		"ohearth":
			_draw_ellipse(canvas, pos + Vector2(0, 0), 30.0, 10.0, Color(0.0, 0.0, 0.0, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(-26, -40), Vector2(52, 40)), Color(0.44, 0.42, 0.44))
			canvas.draw_rect(Rect2(pos + Vector2(-26, -40), Vector2(52, 5)), Color(0.56, 0.54, 0.56))
			canvas.draw_rect(Rect2(pos + Vector2(-16, -26), Vector2(32, 26)), Color(0.14, 0.12, 0.12))
			var flick: float = 0.75 + 0.25 * sin(game_time * 9.0)
			_draw_ellipse(canvas, pos + Vector2(0, -8), 12.0 * flick, 9.0 * flick, Color(0.96, 0.52, 0.16, 0.85))
			_draw_ellipse(canvas, pos + Vector2(0, -10), 7.0 * flick, 6.0 * flick, Color(1.0, 0.82, 0.34, 0.9))
			canvas.draw_circle(pos + Vector2(0, -6), 14.0 * flick, Color(1.0, 0.62, 0.24, 0.10))
		_:
			_draw_ellipse(canvas, pos + Vector2(0, 0), 15.0, 6.0, Color(0.0, 0.0, 0.0, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-14, -20), Vector2(28, 20)), Color(0.56, 0.38, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(-14, -20), Vector2(28, 4)), Color(0.70, 0.52, 0.30))
			canvas.draw_line(pos + Vector2(-14, -10), pos + Vector2(14, -10), Color(0.42, 0.28, 0.16), 1.5)
			canvas.draw_line(pos + Vector2(0, -20), pos + Vector2(0, 0), Color(0.42, 0.28, 0.16), 1.5)


func draw_player_4dir(canvas: Node2D, pos: Vector2, facing_dir: String, walk_phase: float, is_moving: bool, attack_progress: float, cape_color: Color, player_class: String, hit_flash: bool, sprites: Dictionary) -> void:
	var bob: float = sin(walk_phase * 2.0) * 1.5 if is_moving else 0.0
	var step: float = sin(walk_phase) if is_moving else 0.0
	var base: Vector2 = pos + Vector2(0.0, bob)
	var skin: Color = Color(0.94, 0.78, 0.62)
	var hair: Color = Color(0.28, 0.18, 0.12)
	var tunic: Color = Color(0.24, 0.52, 0.62)
	var trim: Color = Color(0.86, 0.74, 0.34)
	if player_class == "Tide Warrior":
		tunic = Color(0.30, 0.46, 0.60)
		trim = Color(0.80, 0.82, 0.86)
	elif player_class == "Tide Mage":
		tunic = Color(0.34, 0.30, 0.62)
		trim = Color(0.62, 0.86, 0.94)
	elif player_class == "Reef Ranger":
		tunic = Color(0.28, 0.52, 0.34)
		trim = Color(0.78, 0.66, 0.32)
	if hit_flash:
		tunic = tunic.lerp(Color(1.0, 0.36, 0.32), 0.7)
		skin = skin.lerp(Color(1.0, 0.72, 0.68), 0.7)
		cape_color = cape_color.lerp(Color(1.0, 0.5, 0.46), 0.7)
	# Grounded contact shadow
	_draw_ellipse(canvas, pos + Vector2(0.0, 1.0), 13.0, 5.0, Color(0.0, 0.0, 0.0, 0.26))
	var dir_x: float = 0.0
	if facing_dir == "left":
		dir_x = -1.0
	elif facing_dir == "right":
		dir_x = 1.0
	# Cape behind body
	var sway: float = sin(walk_phase * 1.5) * 3.0 if is_moving else 0.0
	var cape_pts: PackedVector2Array = PackedVector2Array([
		base + Vector2(-9.0 + dir_x * -2.0, -30.0),
		base + Vector2(9.0 + dir_x * -2.0, -30.0),
		base + Vector2(11.0 + dir_x * -4.0 + sway, -8.0),
		base + Vector2(-11.0 + dir_x * -4.0 + sway, -8.0),
	])
	canvas.draw_colored_polygon(cape_pts, cape_color.darkened(0.12))
	# Legs / boots
	var leg_l: float = step * 3.0
	var leg_r: float = -step * 3.0
	canvas.draw_rect(Rect2(base + Vector2(-7.0, -12.0 + leg_l), Vector2(5.0, 12.0)), Color(0.30, 0.24, 0.20))
	canvas.draw_rect(Rect2(base + Vector2(2.0, -12.0 + leg_r), Vector2(5.0, 12.0)), Color(0.30, 0.24, 0.20))
	canvas.draw_rect(Rect2(base + Vector2(-8.0, -2.0 + leg_l), Vector2(7.0, 4.0)), Color(0.18, 0.14, 0.12))
	canvas.draw_rect(Rect2(base + Vector2(1.0, -2.0 + leg_r), Vector2(7.0, 4.0)), Color(0.18, 0.14, 0.12))
	# Tunic body
	canvas.draw_rect(Rect2(base + Vector2(-9.0, -30.0), Vector2(18.0, 20.0)), tunic)
	canvas.draw_rect(Rect2(base + Vector2(-9.0, -14.0), Vector2(18.0, 4.0)), trim)
	canvas.draw_line(base + Vector2(0.0, -30.0), base + Vector2(0.0, -12.0), trim.darkened(0.2), 1.5)
	# Arms
	canvas.draw_rect(Rect2(base + Vector2(-13.0, -28.0 + leg_r * 0.5), Vector2(4.0, 12.0)), tunic.darkened(0.1))
	canvas.draw_rect(Rect2(base + Vector2(9.0, -28.0 + leg_l * 0.5), Vector2(4.0, 12.0)), tunic.darkened(0.1))
	# Head
	canvas.draw_circle(base + Vector2(0.0, -38.0), 9.0, skin)
	# Hair / hat
	if player_class == "Tide Mage":
		var hat_pts: PackedVector2Array = PackedVector2Array([
			base + Vector2(-11.0, -44.0),
			base + Vector2(11.0, -44.0),
			base + Vector2(0.0, -60.0),
		])
		canvas.draw_colored_polygon(hat_pts, tunic.darkened(0.15))
		canvas.draw_rect(Rect2(base + Vector2(-12.0, -46.0), Vector2(24.0, 4.0)), trim)
	elif player_class == "Reef Ranger":
		canvas.draw_rect(Rect2(base + Vector2(-10.0, -48.0), Vector2(20.0, 5.0)), Color(0.34, 0.44, 0.28))
		canvas.draw_rect(Rect2(base + Vector2(-10.0, -44.0), Vector2(20.0, 3.0)), Color(0.24, 0.32, 0.20))
	else:
		canvas.draw_rect(Rect2(base + Vector2(-9.0, -47.0), Vector2(18.0, 6.0)), hair)
		canvas.draw_rect(Rect2(base + Vector2(-9.0, -42.0), Vector2(4.0, 6.0)), hair)
		canvas.draw_rect(Rect2(base + Vector2(5.0, -42.0), Vector2(4.0, 6.0)), hair)
	# Eyes (hidden when facing up)
	if facing_dir != "up":
		var eye_off: float = 0.0
		if facing_dir == "left":
			eye_off = -2.5
		elif facing_dir == "right":
			eye_off = 2.5
		canvas.draw_circle(base + Vector2(-3.0 + eye_off, -38.0), 1.6, Color(0.10, 0.10, 0.14))
		canvas.draw_circle(base + Vector2(3.0 + eye_off, -38.0), 1.6, Color(0.10, 0.10, 0.14))
	# Attack swing
	if attack_progress > 0.0:
		var ap: float = clampf(attack_progress, 0.0, 1.0)
		var swing: float = sin(ap * PI)
		var reach: float = 26.0 + swing * 14.0
		var ang: float = 0.0
		if facing_dir == "left":
			ang = PI
		elif facing_dir == "up":
			ang = -PI * 0.5
		elif facing_dir == "right":
			ang = 0.0
		else:
			ang = PI * 0.5
		var arc_center: Vector2 = base + Vector2(0.0, -24.0)
		var blade_tip: Vector2 = arc_center + Vector2(cos(ang), sin(ang)) * reach
		canvas.draw_line(arc_center, blade_tip, Color(0.90, 0.94, 1.0, 0.9), 3.0)
		canvas.draw_circle(blade_tip, 3.0, Color(1.0, 0.98, 0.86, 0.85))
		canvas.draw_arc(arc_center, reach * 0.8, ang - 0.7, ang + 0.7, 12, Color(0.86, 0.94, 1.0, 0.35 * swing), 2.0)


static func house_tile_size() -> float:
	return 48.0


static func get_house_origin(layout: Dictionary) -> Vector2:
	var room: Vector2i = layout.get("house_room_size", Vector2i(10, 7))
	var cols: int = maxi(room.x, 1)
	var rows: int = maxi(room.y, 1)
	var size: Vector2 = Vector2(float(cols) * 48.0, float(rows) * 48.0)
	return Vector2(800.0, 520.0) - size * 0.5


func draw_house_interior(canvas: Node2D, layout: Dictionary, game_time: float, player_pos: Vector2, draw_player_cb: Callable) -> void:
	var ts: float = house_tile_size()
	var room: Vector2i = layout.get("house_room_size", Vector2i(10, 7))
	var cols: int = maxi(room.x, 1)
	var rows: int = maxi(room.y, 1)
	var origin: Vector2 = get_house_origin(layout)
	var w: float = float(cols) * ts
	var h: float = float(rows) * ts
	# Dark outer backdrop
	canvas.draw_rect(Rect2(origin - Vector2(120.0, 120.0), Vector2(w + 240.0, h + 240.0)), Color(0.06, 0.07, 0.09))
	# Back wall
	var wall_h: float = 96.0
	canvas.draw_rect(Rect2(origin + Vector2(0.0, -wall_h), Vector2(w, wall_h)), Color(0.42, 0.34, 0.28))
	for i in int(w / 32.0) + 1:
		var px: float = origin.x + float(i) * 32.0
		canvas.draw_line(Vector2(px, origin.y - wall_h), Vector2(px, origin.y), Color(0.34, 0.27, 0.22), 1.5)
	# Side walls
	canvas.draw_rect(Rect2(origin + Vector2(-24.0, -wall_h), Vector2(24.0, h + wall_h)), Color(0.36, 0.29, 0.24))
	canvas.draw_rect(Rect2(origin + Vector2(w, -wall_h), Vector2(24.0, h + wall_h)), Color(0.36, 0.29, 0.24))
	# Baseboard
	canvas.draw_rect(Rect2(origin + Vector2(0.0, -8.0), Vector2(w, 8.0)), Color(0.28, 0.22, 0.18))
	# Daylight windows
	var win_count: int = maxi(1, cols / 4)
	for i in win_count:
		var wx: float = origin.x + w * (float(i) + 0.5) / float(win_count) - 34.0
		var wy: float = origin.y - wall_h + 18.0
		canvas.draw_rect(Rect2(Vector2(wx, wy), Vector2(68.0, 52.0)), Color(0.24, 0.18, 0.14))
		canvas.draw_rect(Rect2(Vector2(wx + 4.0, wy + 4.0), Vector2(60.0, 44.0)), Color(0.72, 0.86, 0.96))
		canvas.draw_rect(Rect2(Vector2(wx + 4.0, wy + 4.0), Vector2(60.0, 20.0)), Color(0.86, 0.94, 1.0))
		canvas.draw_line(Vector2(wx + 34.0, wy + 4.0), Vector2(wx + 34.0, wy + 48.0), Color(0.24, 0.18, 0.14), 3.0)
		canvas.draw_line(Vector2(wx + 4.0, wy + 26.0), Vector2(wx + 64.0, wy + 26.0), Color(0.24, 0.18, 0.14), 3.0)
	# Oak plank floor
	canvas.draw_rect(Rect2(origin, Vector2(w, h)), Color(0.62, 0.46, 0.30))
	var plank_h: float = 24.0
	var row_i: int = 0
	var py: float = origin.y
	while py < origin.y + h:
		canvas.draw_rect(Rect2(Vector2(origin.x, py), Vector2(w, plank_h)), Color(0.66, 0.50, 0.33) if row_i % 2 == 0 else Color(0.58, 0.43, 0.28))
		canvas.draw_line(Vector2(origin.x, py), Vector2(origin.x + w, py), Color(0.44, 0.32, 0.20), 1.5)
		var grain_off: float = float(row_i % 3) * 40.0
		var gx: float = origin.x + grain_off
		while gx < origin.x + w:
			canvas.draw_line(Vector2(gx, py + 4.0), Vector2(gx + 18.0, py + 4.0), Color(0.50, 0.36, 0.22, 0.5), 1.0)
			gx += 96.0
		py += plank_h
		row_i += 1
	# Exit doorway + doormat at bottom center
	var door_x: float = origin.x + w * 0.5
	var door_y: float = origin.y + h
	canvas.draw_rect(Rect2(Vector2(door_x - 34.0, door_y - 6.0), Vector2(68.0, 14.0)), Color(0.30, 0.22, 0.16))
	canvas.draw_rect(Rect2(Vector2(door_x - 28.0, door_y - 2.0), Vector2(56.0, 8.0)), Color(0.52, 0.40, 0.26))
	canvas.draw_rect(Rect2(Vector2(door_x - 26.0, door_y - 26.0), Vector2(52.0, 20.0)), Color(0.46, 0.34, 0.22))
	canvas.draw_rect(Rect2(Vector2(door_x - 22.0, door_y - 22.0), Vector2(44.0, 12.0)), Color(0.62, 0.48, 0.30))
	# Rug items first
	var placed: Array = layout.get("house_placed", []) as Array
	for item in placed:
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var kind: String = str(d.get("t", d.get("kind", "")))
		if kind != "rug_round" and kind != "rug_long" and not bool(d.get("rug", false)):
			continue
		var fw: float = float(d.get("w", 2))
		var fh: float = float(d.get("h", 2))
		var ip: Vector2 = origin + Vector2((float(d.get("x", 0)) + fw * 0.5) * ts, (float(d.get("y", 0)) + fh * 0.5) * ts)
		if kind == "rug_round":
			_draw_ellipse(canvas, ip, fw * ts * 0.48, fh * ts * 0.42, Color(0.56, 0.24, 0.28))
			_draw_ellipse(canvas, ip, fw * ts * 0.36, fh * ts * 0.31, Color(0.72, 0.36, 0.34))
			_draw_ellipse(canvas, ip, fw * ts * 0.22, fh * ts * 0.19, Color(0.86, 0.62, 0.42))
		else:
			var rw: float = fw * ts * 0.94
			var rh: float = fh * ts * 0.88
			canvas.draw_rect(Rect2(ip - Vector2(rw * 0.5, rh * 0.5), Vector2(rw, rh)), Color(0.16, 0.42, 0.46))
			canvas.draw_rect(Rect2(ip - Vector2(rw * 0.43, rh * 0.41), Vector2(rw * 0.86, rh * 0.82)), Color(0.86, 0.68, 0.34), false, 3.0)
			canvas.draw_rect(Rect2(ip - Vector2(rw * 0.34, rh * 0.30), Vector2(rw * 0.68, rh * 0.60)), Color(0.24, 0.56, 0.58))
	# Y-sort remaining items + player
	var draw_list: Array = []
	for item in placed:
		if not (item is Dictionary):
			continue
		var d2: Dictionary = item as Dictionary
		var k2: String = str(d2.get("t", d2.get("kind", "")))
		if k2 == "rug_round" or k2 == "rug_long" or bool(d2.get("rug", false)):
			continue
		var fw2: float = float(d2.get("w", 1))
		var fh2: float = float(d2.get("h", 1))
		var p2: Vector2 = origin + Vector2((float(d2.get("x", 0)) + fw2 * 0.5) * ts, (float(d2.get("y", 0)) + fh2) * ts)
		draw_list.append({"y": p2.y, "kind": k2, "pos": p2, "w": fw2 * ts, "h": fh2 * ts, "is_player": false})
	draw_list.append({"y": player_pos.y, "kind": "", "pos": player_pos, "is_player": true})
	draw_list.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return float(a["y"]) < float(b["y"]))
	for entry in draw_list:
		var e: Dictionary = entry
		var ep: Vector2 = e["pos"]
		if bool(e["is_player"]):
			draw_player_cb.call()
			continue
		var ek: String = String(e["kind"])
		_draw_house_item(canvas, ek, ep, float(e.get("w", 48.0)), float(e.get("h", 48.0)), game_time)



func _draw_house_item(canvas: Node2D, kind: String, pos: Vector2, iw: float, ih: float, game_time: float) -> void:
	match kind:
		"bed":
			_draw_ellipse(canvas, pos + Vector2(0.0, 2.0), iw * 0.5, 16.0, Color(0.0, 0.0, 0.0, 0.24))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.46, -ih * 0.90), Vector2(iw * 0.92, ih * 0.90)), Color(0.42, 0.26, 0.14))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.42, -ih * 0.84), Vector2(iw * 0.84, ih * 0.72)), Color(0.95, 0.92, 0.84))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.42, -ih * 0.56), Vector2(iw * 0.84, ih * 0.44)), Color(0.76, 0.28, 0.30))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.36, -ih * 0.80), Vector2(iw * 0.32, 18.0)), Color(1.0, 0.98, 0.94))
			canvas.draw_rect(Rect2(pos + Vector2(iw * 0.04, -ih * 0.80), Vector2(iw * 0.32, 18.0)), Color(1.0, 0.98, 0.94))
		"chair":
			_draw_ellipse(canvas, pos + Vector2(0.0, 2.0), 16.0, 8.0, Color(0.0, 0.0, 0.0, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(-13.0, -34.0), Vector2(26.0, 20.0)), Color(0.56, 0.36, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-14.0, -18.0), Vector2(28.0, 12.0)), Color(0.70, 0.48, 0.28))
			canvas.draw_rect(Rect2(pos + Vector2(-12.0, -8.0), Vector2(5.0, 8.0)), Color(0.38, 0.24, 0.14))
			canvas.draw_rect(Rect2(pos + Vector2(7.0, -8.0), Vector2(5.0, 8.0)), Color(0.38, 0.24, 0.14))
		"table":
			_draw_ellipse(canvas, pos + Vector2(0.0, 3.0), iw * 0.48, 12.0, Color(0.0, 0.0, 0.0, 0.24))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.44, -14.0), Vector2(8.0, 14.0)), Color(0.38, 0.24, 0.14))
			canvas.draw_rect(Rect2(pos + Vector2(iw * 0.44 - 8.0, -14.0), Vector2(8.0, 14.0)), Color(0.38, 0.24, 0.14))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.48, -32.0), Vector2(iw * 0.96, 20.0)), Color(0.68, 0.46, 0.26))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.48, -32.0), Vector2(iw * 0.96, 5.0)), Color(0.84, 0.62, 0.38))
			canvas.draw_circle(pos + Vector2(0.0, -34.0), 6.0, Color(0.95, 0.72, 0.32))
		"plant":
			_draw_ellipse(canvas, pos + Vector2(0.0, 2.0), 14.0, 7.0, Color(0.0, 0.0, 0.0, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-10.0, -16.0), Vector2(20.0, 16.0)), Color(0.72, 0.36, 0.22))
			_draw_ellipse(canvas, pos + Vector2(-6.0, -26.0), 10.0, 8.0, Color(0.24, 0.62, 0.30))
			_draw_ellipse(canvas, pos + Vector2(6.0, -28.0), 10.0, 8.0, Color(0.32, 0.72, 0.36))
			_draw_ellipse(canvas, pos + Vector2(0.0, -34.0), 9.0, 8.0, Color(0.28, 0.68, 0.32))
		"kadushi":
			_draw_ellipse(canvas, pos + Vector2(0.0, 2.0), 14.0, 7.0, Color(0.0, 0.0, 0.0, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-10.0, -15.0), Vector2(20.0, 15.0)), Color(0.72, 0.38, 0.24))
			canvas.draw_rect(Rect2(pos + Vector2(-5.0, -40.0), Vector2(10.0, 26.0)), Color(0.24, 0.56, 0.34))
			canvas.draw_rect(Rect2(pos + Vector2(-13.0, -30.0), Vector2(8.0, 6.0)), Color(0.28, 0.62, 0.38))
			canvas.draw_rect(Rect2(pos + Vector2(5.0, -32.0), Vector2(8.0, 6.0)), Color(0.28, 0.62, 0.38))
			canvas.draw_circle(pos + Vector2(0.0, -42.0), 3.5, Color(0.98, 0.42, 0.62))
		"lamp", "coral_lamp":
			var glow_col: Color = Color(1.0, 0.58, 0.72, 0.22) if kind == "coral_lamp" else Color(1.0, 0.86, 0.48, 0.22)
			var shade_col: Color = Color(0.98, 0.56, 0.68) if kind == "coral_lamp" else Color(1.0, 0.90, 0.58)
			var pulse: float = 0.9 + 0.1 * sin(game_time * 3.5 + pos.x)
			canvas.draw_circle(pos + Vector2(0.0, -34.0), 46.0 * pulse, glow_col)
			_draw_ellipse(canvas, pos + Vector2(0.0, 2.0), 12.0, 6.0, Color(0.0, 0.0, 0.0, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-3.0, -30.0), Vector2(6.0, 30.0)), Color(0.42, 0.32, 0.22))
			_draw_ellipse(canvas, pos + Vector2(0.0, -34.0), 12.0, 9.0, shade_col)
		"radio":
			_draw_ellipse(canvas, pos + Vector2(0.0, 2.0), 14.0, 6.0, Color(0.0, 0.0, 0.0, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-14.0, -24.0), Vector2(28.0, 22.0)), Color(0.48, 0.30, 0.18))
			canvas.draw_circle(pos + Vector2(-5.0, -13.0), 5.0, Color(0.18, 0.18, 0.22))
			canvas.draw_rect(Rect2(pos + Vector2(3.0, -18.0), Vector2(8.0, 10.0)), Color(0.95, 0.80, 0.42))
		"wardrobe":
			_draw_ellipse(canvas, pos + Vector2(0.0, 2.0), 22.0, 9.0, Color(0.0, 0.0, 0.0, 0.24))
			canvas.draw_rect(Rect2(pos + Vector2(-20.0, -56.0), Vector2(40.0, 56.0)), Color(0.46, 0.30, 0.18))
			canvas.draw_line(pos + Vector2(0.0, -54.0), pos + Vector2(0.0, -2.0), Color(0.28, 0.18, 0.10), 2.0)
			canvas.draw_circle(pos + Vector2(-4.0, -28.0), 2.5, Color(0.95, 0.80, 0.40))
			canvas.draw_circle(pos + Vector2(4.0, -28.0), 2.5, Color(0.95, 0.80, 0.40))
		"bookshelf":
			_draw_ellipse(canvas, pos + Vector2(0.0, 2.0), iw * 0.46, 10.0, Color(0.0, 0.0, 0.0, 0.24))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.44, -56.0), Vector2(iw * 0.88, 56.0)), Color(0.42, 0.26, 0.16))
			for r in range(3):
				var sy: float = pos.y - 48.0 + float(r) * 16.0
				canvas.draw_rect(Rect2(pos.x - iw * 0.38, sy, iw * 0.76, 12.0), Color(0.18, 0.12, 0.09))
				for b in range(5):
					var bc: Color = [Color(0.76, 0.26, 0.24), Color(0.24, 0.52, 0.74), Color(0.36, 0.66, 0.34), Color(0.92, 0.74, 0.32), Color(0.58, 0.38, 0.72)][(r + b) % 5]
					canvas.draw_rect(Rect2(pos.x - iw * 0.35 + float(b) * (iw * 0.14), sy + 2.0, 8.0, 10.0), bc)
		"sofa":
			_draw_ellipse(canvas, pos + Vector2(0.0, 3.0), iw * 0.48, 12.0, Color(0.0, 0.0, 0.0, 0.24))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.46, -34.0), Vector2(iw * 0.92, 22.0)), Color(0.24, 0.48, 0.58))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.48, -18.0), Vector2(iw * 0.96, 16.0)), Color(0.30, 0.58, 0.68))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.48, -24.0), Vector2(10.0, 22.0)), Color(0.20, 0.40, 0.48))
			canvas.draw_rect(Rect2(pos + Vector2(iw * 0.48 - 10.0, -24.0), Vector2(10.0, 22.0)), Color(0.20, 0.40, 0.48))
		"aquarium":
			var pulse_aq: float = 0.92 + 0.08 * sin(game_time * 3.0)
			canvas.draw_circle(pos + Vector2(0.0, -28.0), 54.0 * pulse_aq, Color(0.32, 0.84, 0.98, 0.18))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.44, -18.0), Vector2(iw * 0.88, 18.0)), Color(0.36, 0.24, 0.16))
			canvas.draw_rect(Rect2(pos + Vector2(-iw * 0.42, -52.0), Vector2(iw * 0.84, 34.0)), Color(0.18, 0.62, 0.82))
			var fx: float = sin(game_time * 2.1) * (iw * 0.22)
			canvas.draw_circle(pos + Vector2(fx, -36.0), 5.0, Color(1.0, 0.68, 0.24))
		"hammock":
			canvas.draw_line(pos + Vector2(-iw * 0.44, -22.0), pos + Vector2(-iw * 0.44, 0.0), Color(0.45, 0.30, 0.18), 4.0)
			canvas.draw_line(pos + Vector2(iw * 0.44, -22.0), pos + Vector2(iw * 0.44, 0.0), Color(0.45, 0.30, 0.18), 4.0)
			canvas.draw_arc(pos + Vector2(0.0, -34.0), iw * 0.45, 0.25, PI - 0.25, 16, Color(0.92, 0.56, 0.38), 10.0)
		"statue", "trophy_warden", "trophy_serpent", "trophy_mother":
			var tc: Color = Color(0.98, 0.82, 0.28) if kind == "statue" else Color(0.56, 0.88, 0.98)
			canvas.draw_rect(Rect2(pos + Vector2(-14.0, -18.0), Vector2(28.0, 18.0)), Color(0.48, 0.46, 0.52))
			canvas.draw_circle(pos + Vector2(0.0, -30.0), 11.0, tc)
			if kind == "trophy_mother":
				canvas.draw_circle(pos + Vector2(0.0, -30.0), 28.0, Color(1.0, 0.88, 0.42, 0.22))
		"drawing":
			canvas.draw_rect(Rect2(pos + Vector2(-16.0, -40.0), Vector2(32.0, 26.0)), Color(0.52, 0.34, 0.18))
			canvas.draw_rect(Rect2(pos + Vector2(-12.0, -36.0), Vector2(24.0, 18.0)), Color(0.96, 0.94, 0.88))
			canvas.draw_circle(pos + Vector2(0.0, -27.0), 4.0, Color(0.92, 0.56, 0.24))
		_:
			_draw_ellipse(canvas, pos + Vector2(0.0, 2.0), 16.0, 7.0, Color(0.0, 0.0, 0.0, 0.20))
			canvas.draw_rect(Rect2(pos + Vector2(-14.0, -24.0), Vector2(28.0, 24.0)), Color(0.60, 0.42, 0.24))


func draw_tap_marker(canvas: Node2D, target_pos: Vector2, game_time: float) -> void:
	var pulse: float = fmod(game_time * 1.8, 1.0)
	var r1: float = 10.0 + pulse * 18.0
	var a1: float = (1.0 - pulse) * 0.85
	canvas.draw_arc(target_pos, r1, 0.0, TAU, 24, Color(1.0, 0.88, 0.44, a1), 2.5)
	canvas.draw_circle(target_pos, 4.5, Color(0.45, 0.95, 0.98, 0.85))
