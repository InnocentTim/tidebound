class_name IsoArt
extends RefCounted

# Shared radial glow texture for warm Witchbrook lantern/window/firefly light pools
static var glow_tex: ImageTexture = null

static func get_glow_texture() -> ImageTexture:
	if glow_tex != null:
		return glow_tex
	var sz := 128
	var img := Image.create(sz, sz, false, Image.FORMAT_RGBA8)
	var half := sz * 0.5
	for y in range(sz):
		for x in range(sz):
			var d := Vector2(x + 0.5 - half, y + 0.5 - half).length() / half
			if d < 1.0:
				var a := pow(1.0 - d, 2.2)
				img.set_pixel(x, y, Color(1.0, 1.0, 1.0, a))
			else:
				img.set_pixel(x, y, Color(0, 0, 0, 0))
	glow_tex = ImageTexture.create_from_image(img)
	return glow_tex

# Helper: isometric diamond polygon centered at p
static func iso_diamond(p: Vector2, hw: float, hh: float) -> PackedVector2Array:
	return PackedVector2Array([
		p + Vector2(0, -hh),
		p + Vector2(hw, 0),
		p + Vector2(0, hh),
		p + Vector2(-hw, 0),
	])

# Helper: extruded isometric tile block (top + left + right side bevel for real 3D depth)
static func draw_iso_tile(ci: CanvasItem, p: Vector2, top_col: Color, side_l: Color, side_r: Color, depth: float = 8.0, outline: bool = false) -> void:
	var hw := WorldData.TILE_W * 0.5
	var hh := WorldData.TILE_H * 0.5
	if depth > 0.0:
		var left_face := PackedVector2Array([
			p + Vector2(-hw, 0),
			p + Vector2(0, hh),
			p + Vector2(0, hh + depth),
			p + Vector2(-hw, depth),
		])
		var right_face := PackedVector2Array([
			p + Vector2(0, hh),
			p + Vector2(hw, 0),
			p + Vector2(hw, depth),
			p + Vector2(0, hh + depth),
		])
		ci.draw_colored_polygon(left_face, side_l)
		ci.draw_colored_polygon(right_face, side_r)
	var top := iso_diamond(p, hw, hh)
	ci.draw_colored_polygon(top, top_col)
	if outline:
		ci.draw_polyline(PackedVector2Array([top[0], top[1], top[2], top[3], top[0]]), top_col.darkened(0.25), 1.0)

# Draw long directional Witchbrook sun shadow skewed by time of day
static func draw_cast_shadow(ci: CanvasItem, base: Vector2, rx: float, ry: float, sun_dx: float, alpha: float) -> void:
	if alpha <= 0.02:
		return
	var pts := PackedVector2Array()
	for i in range(12):
		var a := i * TAU / 12.0
		var ox := cos(a) * rx
		var oy := sin(a) * ry
		pts.append(base + Vector2(ox + sun_dx * (0.5 - sin(a) * 0.35), oy + 4.0))
	ci.draw_colored_polygon(pts, Color(0.08, 0.07, 0.22, alpha))

# Witchbrook-style angled 3/4 isometric wooden cottage with pitched shingle roof, glowing windows & chimney
static func draw_cottage(ci: CanvasItem, p: Vector2, sun_dx: float, warm_glow: float, t: float) -> void:
	draw_cast_shadow(ci, p + Vector2(8, 10), 66.0, 28.0, sun_dx * 1.4, 0.30)

	# Stone foundation
	draw_iso_tile(ci, p + Vector2(0, 2), Color("7a7268"), Color("5a534c"), Color("4a443e"), 10.0)

	# Left timber wall (warm lit)
	var wl := PackedVector2Array([
		p + Vector2(-48, -6), p + Vector2(0, 18), p + Vector2(0, -28), p + Vector2(-48, -52)
	])
	ci.draw_colored_polygon(wl, Color("e6c89c"))
	# Right timber wall (cool shaded)
	var wr := PackedVector2Array([
		p + Vector2(0, 18), p + Vector2(48, -6), p + Vector2(48, -52), p + Vector2(0, -28)
	])
	ci.draw_colored_polygon(wr, Color("c4a075"))

	# Timber framing beams
	var beam := Color("5e3a22")
	ci.draw_line(p + Vector2(-48, -6), p + Vector2(-48, -52), beam, 3.0)
	ci.draw_line(p + Vector2(0, 18), p + Vector2(0, -28), beam, 3.0)
	ci.draw_line(p + Vector2(48, -6), p + Vector2(48, -52), beam, 3.0)
	ci.draw_line(p + Vector2(-48, -29), p + Vector2(0, -5), beam, 2.0)
	ci.draw_line(p + Vector2(0, -5), p + Vector2(48, -29), beam, 2.0)

	# Front door (right face)
	var door := PackedVector2Array([
		p + Vector2(14, 10), p + Vector2(30, 2), p + Vector2(30, -24), p + Vector2(14, -16)
	])
	ci.draw_colored_polygon(door, Color("6f4324"))
	ci.draw_polyline(PackedVector2Array([door[0], door[1], door[2], door[3], door[0]]), Color("3b2112"), 2.0)
	ci.draw_circle(p + Vector2(26, -8), 2.0, Color("ffd166"))

	# Glowing cozy windows + flower boxes
	var win_col := Color("ffe68a").lerp(Color("ffbe55"), warm_glow * 0.6)
	var win_l := PackedVector2Array([
		p + Vector2(-34, -22), p + Vector2(-16, -13), p + Vector2(-16, -30), p + Vector2(-34, -39)
	])
	ci.draw_colored_polygon(win_l, win_col)
	ci.draw_polyline(PackedVector2Array([win_l[0], win_l[1], win_l[2], win_l[3], win_l[0]]), beam, 2.0)
	# Flower box under left window
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-36, -19), p + Vector2(-14, -8), p + Vector2(-14, -13), p + Vector2(-36, -24)
	]), Color("7f4f24"))
	for fx in [-30, -24, -18]:
		ci.draw_circle(p + Vector2(fx, -20 + (fx + 30) * 0.45), 3.0, Color("ff758f") if fx == -24 else Color("ffd166"))

	# Stone chimney + curling smoke
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-24, -74), p + Vector2(-10, -74), p + Vector2(-10, -104), p + Vector2(-24, -104)
	]), Color("7d746b"))
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-26, -102), p + Vector2(-8, -102), p + Vector2(-8, -107), p + Vector2(-26, -107)
	]), Color("9c9389"))
	for i in range(4):
		var u := fmod(t * 0.25 + i * 0.25, 1.0)
		var sp := p + Vector2(-17 + sin(u * 5.0 + i) * 6.0 + u * 14.0, -110 - u * 38.0)
		ci.draw_circle(sp, 4.0 + u * 6.0, Color(0.96, 0.94, 0.90, (1.0 - u) * 0.35))

	# Pitched layered shingle roof (left sunlit slope + right warm-terracotta slope)
	var roof_l := PackedVector2Array([
		p + Vector2(-56, -50), p + Vector2(0, -22), p + Vector2(0, -88), p + Vector2(-30, -74)
	])
	var roof_r := PackedVector2Array([
		p + Vector2(0, -22), p + Vector2(56, -50), p + Vector2(30, -74), p + Vector2(0, -88)
	])
	ci.draw_colored_polygon(roof_l, Color("b85d3b"))
	ci.draw_colored_polygon(roof_r, Color("8f4129"))
	# Mossy shingle texture lines + sunlit ridge
	for k in range(3):
		var off := k * 14.0
		ci.draw_line(p + Vector2(-46 + k * 7, -53 - off), p + Vector2(0, -30 - off), Color("d67b4d"), 1.6)
		ci.draw_line(p + Vector2(0, -30 - off), p + Vector2(46 - k * 7, -53 - off), Color("70301e"), 1.6)
	ci.draw_line(p + Vector2(-30, -74), p + Vector2(0, -88), Color("e8a06a"), 2.5)
	ci.draw_line(p + Vector2(0, -88), p + Vector2(30, -74), Color("e8a06a"), 2.5)

	# Glowing porch lantern
	ci.draw_circle(p + Vector2(8, -14), 3.5, Color("ffe89a"))

# Glowing amethyst Crystal Sea-Cave dungeon entrance
static func draw_cave(ci: CanvasItem, p: Vector2, sun_dx: float, t: float) -> void:
	draw_cast_shadow(ci, p + Vector2(4, 12), 56.0, 22.0, sun_dx, 0.32)
	# Layered cliff mound
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-54, 8), p + Vector2(-42, -46), p + Vector2(-10, -68),
		p + Vector2(28, -58), p + Vector2(54, -18), p + Vector2(48, 12), p + Vector2(0, 24)
	]), Color("545b6b"))
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-42, -46), p + Vector2(-10, -68), p + Vector2(24, -56), p + Vector2(8, -28), p + Vector2(-28, -22)
	]), Color("727b8c"))
	# Moss cap
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-34, -46), p + Vector2(-8, -68), p + Vector2(22, -58), p + Vector2(12, -44), p + Vector2(-18, -38)
	]), Color("4d9e56"))
	# Dark cave arch
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-22, 14), p + Vector2(-20, -24), p + Vector2(0, -36), p + Vector2(20, -24), p + Vector2(22, 14)
	]), Color("130a24"))
	# Pulsing amethyst crystals framing the entrance
	var pulse := 0.8 + sin(t * 3.0) * 0.2
	for c in [[-26, 4, 18], [-18, -4, 12], [24, 6, 20], [16, -2, 13]]:
		var cp := p + Vector2(c[0], c[1])
		var h := float(c[2])
		ci.draw_colored_polygon(PackedVector2Array([
			cp + Vector2(-5, 4), cp + Vector2(0, -h), cp + Vector2(5, 4)
		]), Color(0.72 * pulse, 0.38 * pulse, 1.0, 1.0))
		ci.draw_colored_polygon(PackedVector2Array([
			cp + Vector2(-2, 2), cp + Vector2(0, -h), cp + Vector2(1, 2)
		]), Color(0.95, 0.82, 1.0, 0.9))

# Swaying isometric tree (palm or cherry blossom)
static func draw_tree(ci: CanvasItem, p: Vector2, kind: String, sun_dx: float, t: float) -> void:
	var sway := sin(t * 1.8 + p.x * 0.05) * 3.0
	draw_cast_shadow(ci, p + Vector2(4, 4), 26.0, 12.0, sun_dx * 1.2, 0.26)
	if kind == "palm":
		# Curved tropical palm trunk
		var top := p + Vector2(sway + 4, -54)
		ci.draw_line(p, p + Vector2(sway * 0.4 + 2, -26), Color("7f4f24"), 7.0)
		ci.draw_line(p + Vector2(sway * 0.4 + 2, -26), top, Color("9c6644"), 5.5)
		# Lush palm fronds
		for ang in [-2.6, -1.9, -1.0, -0.3, 0.4, 2.5]:
			var tip := top + Vector2(cos(ang) * 28.0 + sway * 0.4, sin(ang) * 14.0 + 6.0)
			ci.draw_line(top, tip, Color("2d8a4e"), 5.0)
			ci.draw_line(top, tip - Vector2(0, 2), Color("52b788"), 2.5)
		ci.draw_circle(top + Vector2(-3, 4), 3.0, Color("6c4320"))
		ci.draw_circle(top + Vector2(3, 5), 3.0, Color("6c4320"))
	else:
		# Cozy cherry blossom / coastal oak
		ci.draw_line(p, p + Vector2(sway * 0.2, -32), Color("6b4423"), 8.0)
		ci.draw_circle(p + Vector2(-14 + sway, -38), 16.0, Color("d47292"))
		ci.draw_circle(p + Vector2(14 + sway, -36), 15.0, Color("c45f82"))
		ci.draw_circle(p + Vector2(sway, -48), 19.0, Color("ff9ebb"))
		ci.draw_circle(p + Vector2(-5 + sway, -54), 11.0, Color("ffd1e0"))

# Striped Harbor Market Stall
static func draw_stall(ci: CanvasItem, p: Vector2, sun_dx: float) -> void:
	draw_cast_shadow(ci, p + Vector2(4, 8), 36.0, 16.0, sun_dx, 0.28)
	# Counter base
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-28, 2), p + Vector2(0, 14), p + Vector2(28, 2), p + Vector2(28, -14), p + Vector2(0, -2), p + Vector2(-28, -14)
	]), Color("9c6644"))
	# Posts
	for px in [-24, 24]:
		ci.draw_line(p + Vector2(px, -12), p + Vector2(px, -42), Color("5e3a22"), 3.5)
	# Striped awning
	for i in range(5):
		var x0 := -30.0 + i * 12.0
		var col := Color("e76f51") if i % 2 == 0 else Color("fff3d6")
		ci.draw_colored_polygon(PackedVector2Array([
			p + Vector2(x0, -34), p + Vector2(x0 + 12, -34), p + Vector2(x0 + 10, -48), p + Vector2(x0 + 2, -48)
		]), col)
	# Display goods (fish & fruit)
	ci.draw_circle(p + Vector2(-10, -10), 4.0, Color("ff758f"))
	ci.draw_circle(p + Vector2(2, -6), 4.5, Color("ffd166"))
	ci.draw_circle(p + Vector2(12, -10), 4.0, Color("4cc9f0"))

# Wooden pier lantern post
static func draw_lantern_post(ci: CanvasItem, p: Vector2, warm_glow: float) -> void:
	ci.draw_line(p, p + Vector2(0, -34), Color("4a2e19"), 4.0)
	ci.draw_line(p + Vector2(0, -32), p + Vector2(8, -32), Color("4a2e19"), 3.0)
	var lc := Color("ffe89a") if warm_glow > 0.1 else Color("d8c3a5")
	ci.draw_rect(Rect2(p + Vector2(4, -30), Vector2(8, 10)), Color("3a2314"))
	ci.draw_rect(Rect2(p + Vector2(5.5, -28.5), Vector2(5, 7)), lc)

# Flickering campfire
static func draw_campfire(ci: CanvasItem, p: Vector2, t: float) -> void:
	for a in range(6):
		var ang := a * TAU / 6.0
		ci.draw_circle(p + Vector2(cos(ang) * 10, sin(ang) * 5), 3.5, Color("7a7e8a"))
	var f := sin(t * 14.0) * 2.5
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-7, 0), p + Vector2(0, -18 - f), p + Vector2(7, 0)
	]), Color("f77f00"))
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-4, 0), p + Vector2(0, -12 - f * 0.7), p + Vector2(4, 0)
	]), Color("ffe066"))

# Bobbing wooden sailboat moored at pier
static func draw_boat(ci: CanvasItem, p: Vector2, t: float, unlocked: bool) -> void:
	var bob := sin(t * 2.2) * 2.5
	var bp := p + Vector2(0, bob)
	# Animated water ripple ring
	var u := fmod(t * 0.5, 1.0)
	ci.draw_arc(p + Vector2(0, 4), 20.0 + u * 18.0, 0.0, TAU, 24, Color(0.85, 0.96, 1.0, (1.0 - u) * 0.45), 1.6)
	# Hull
	ci.draw_colored_polygon(PackedVector2Array([
		bp + Vector2(-24, -4), bp + Vector2(24, -4), bp + Vector2(16, 10), bp + Vector2(-16, 10)
	]), Color("a45c34"))
	ci.draw_colored_polygon(PackedVector2Array([
		bp + Vector2(-26, -6), bp + Vector2(26, -6), bp + Vector2(22, -1), bp + Vector2(-22, -1)
	]), Color("fff3d6"))
	# Mast & sail (sail unfurled if unlocked!)
	ci.draw_line(bp + Vector2(0, -4), bp + Vector2(0, -40), Color("5e3a22"), 3.5)
	if unlocked:
		ci.draw_colored_polygon(PackedVector2Array([
			bp + Vector2(2, -38), bp + Vector2(22, -12), bp + Vector2(2, -10)
		]), Color("fff8e7"))
		ci.draw_colored_polygon(PackedVector2Array([
			bp + Vector2(-1, -38), bp + Vector2(-12, -33), bp + Vector2(-1, -29)
		]), Color("4cc9f0"))

# Chicken coop & cute wandering chicken
static func draw_coop(ci: CanvasItem, p: Vector2, sun_dx: float) -> void:
	draw_cast_shadow(ci, p + Vector2(2, 6), 24.0, 10.0, sun_dx, 0.25)
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-18, 2), p + Vector2(0, 10), p + Vector2(18, 2), p + Vector2(18, -16), p + Vector2(0, -8), p + Vector2(-18, -16)
	]), Color("b07a45"))
	ci.draw_colored_polygon(PackedVector2Array([
		p + Vector2(-22, -14), p + Vector2(0, -28), p + Vector2(22, -14), p + Vector2(0, -4)
	]), Color("8c4828"))
	ci.draw_rect(Rect2(p + Vector2(-4, -4), Vector2(8, 10)), Color("382012"))

static func draw_chicken(ci: CanvasItem, p: Vector2, t: float) -> void:
	var hop: float = absf(sin(t * 5.0 + p.x)) * 2.5
	ci.draw_circle(p + Vector2(0, -5 - hop), 6.0, Color("fff8eb"))
	ci.draw_circle(p + Vector2(5, -8 - hop), 4.0, Color("fff8eb"))
	ci.draw_circle(p + Vector2(8, -8 - hop), 1.8, Color("f77f00"))
	ci.draw_circle(p + Vector2(5, -12 - hop), 2.0, Color("e63946"))

static func draw_crystal_cluster(ci: CanvasItem, p: Vector2, t: float) -> void:
	var pulse: float = 0.85 + sin(t * 3.5 + p.x) * 0.15
	for c in [[-10, 0, 22, Color("9d4edd")], [8, 2, 18, Color("4cc9f0")], [0, 4, 28, Color("c77dff")]]:
		var cp := p + Vector2(c[0], c[1])
		ci.draw_colored_polygon(PackedVector2Array([
			cp + Vector2(-6, 4), cp + Vector2(0, -c[2]), cp + Vector2(6, 4)
		]), c[3] * pulse)

# Expressive caped player adventurer
static func draw_player(ci: CanvasItem, p: Vector2, facing: Vector2, moving: bool, swing_t: float, t: float, sun_dx: float) -> void:
	draw_cast_shadow(ci, p + Vector2(0, 3), 13.0, 6.0, sun_dx * 0.8, 0.28)
	var bob: float = absf(sin(t * 11.0)) * 3.0 if moving else sin(t * 2.4) * 0.8
	var fx := -1.0 if facing.x < -0.1 else 1.0
	var bp := p + Vector2(0, -bob)

	# Flowing teal/gold adventurer cape
	var flutter := sin(t * 10.0) * (3.5 if moving else 1.2)
	ci.draw_colored_polygon(PackedVector2Array([
		bp + Vector2(-fx * 4, -22), bp + Vector2(-fx * 15, -6 + flutter), bp + Vector2(fx * 2, -6)
	]), Color("2a9d8f"))
	# Body tunic
	ci.draw_rect(Rect2(bp + Vector2(-6, -20), Vector2(12, 14)), Color("f4f1de"))
	ci.draw_rect(Rect2(bp + Vector2(-6, -12), Vector2(12, 5)), Color("5e3a22"))
	# Head & warm hair
	ci.draw_circle(bp + Vector2(0, -27), 8.0, Color("f6c89f"))
	ci.draw_arc(bp + Vector2(0, -29), 8.5, PI, TAU, 12, Color("6b3e26"), 4.0)
	# Eyes
	ci.draw_circle(bp + Vector2(fx * 3 - 1, -27), 1.3, Color("241a38"))
	ci.draw_circle(bp + Vector2(fx * 3 + 2.5, -27), 1.3, Color("241a38"))

	# Sword swing visual
	if swing_t > 0.0:
		var ang := facing.angle() + (0.5 - swing_t / 0.22) * 2.4
		ci.draw_arc(bp + Vector2(0, -14), 34.0, ang - 0.8, ang + 0.8, 12, Color(0.55, 0.92, 1.0, swing_t / 0.22), 6.0)
		ci.draw_arc(bp + Vector2(0, -14), 30.0, ang - 0.6, ang + 0.6, 10, Color(1.0, 0.95, 0.72, swing_t / 0.22), 2.5)
