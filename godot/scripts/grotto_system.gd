class_name GrottoSystem
extends RefCounted

const MAX_FLOOR: int = 25
const BOSS_FLOORS: Array[int] = [5, 10, 15, 20]

var current_floor: int = 1
var max_floor_reached: int = 1
var enemies: Array = []
var projectiles: Array = []
var telegraphs: Array = []
var stairs_unlocked: bool = false
var stairs_pos: Vector2 = Vector2(800.0, 325.0)
var boss_banner: String = ""

const MOB_TYPES: Array[String] = ["slime", "crab", "bat", "golem", "eel", "jelly", "angler"]
const MOB_DROPS: Array[String] = ["gel", "shell", "wing", "coral", "core", "fang", "pearl", "ink", "lantern"]
const BOSS_DATA: Dictionary = {
	5: {"name": "Grotto Warden", "hp": 220.0, "drop": "scale", "kind": "warden"},
	10: {"name": "Tide Serpent", "hp": 360.0, "drop": "heart", "kind": "serpent"},
	15: {"name": "Lantern Mother", "hp": 520.0, "drop": "lantern", "kind": "mother"},
	20: {"name": "Drowned Bell", "hp": 680.0, "drop": "pearl", "kind": "bell"},
}

func _ell(c: Node2D, center: Vector2, rx: float, ry: float, col: Color) -> void:
	var pts: PackedVector2Array = PackedVector2Array()
	for i in range(16):
		var a: float = TAU * float(i) / 16.0
		pts.append(center + Vector2(cos(a) * rx, sin(a) * ry))
	c.draw_colored_polygon(pts, col)

func _rand_pos() -> Vector2:
	var c: Vector2 = WorldData.DUNGEON_CENTER
	for _i in range(24):
		var p: Vector2 = c + Vector2(randf_range(-260.0, 260.0), randf_range(-180.0, 180.0))
		if WorldData.is_walkable(WorldData.ZONE_DUNGEON, p):
			return p
	return c

func _make_enemy(kind: String, pos: Vector2, hp: float, spd: float, dmg: float, gold: int, drop: String, is_boss: bool = false) -> Dictionary:
	return {
		"kind": kind, "pos": pos, "hp": hp, "max_hp": hp, "speed": spd, "dmg": dmg,
		"gold": gold, "drop": drop, "is_boss": is_boss, "radius": 34.0 if is_boss else 16.0,
		"hit_flash": 0.0, "attack_cd": 0.0, "ai_timer": randf_range(0.5, 2.0), "phase": randf() * TAU,
		"knock": Vector2.ZERO, "dead": false,
	}

func enter_floor(floor_num: int) -> Dictionary:
	enemies.clear()
	projectiles.clear()
	telegraphs.clear()
	current_floor = clampi(floor_num, 1, MAX_FLOOR)
	max_floor_reached = maxi(max_floor_reached, current_floor)
	stairs_unlocked = false
	boss_banner = ""
	var is_boss: bool = current_floor % 5 == 0
	var title: String = "GROTTO B%d" % current_floor
	var boss_name: String = ""
	if is_boss:
		var key: int = current_floor if BOSS_DATA.has(current_floor) else 20
		var bd: Dictionary = BOSS_DATA[key]
		boss_name = String(bd["name"])
		var scale: float = 1.0 + float(maxi(0, current_floor - 20)) * 0.15
		var bhp: float = float(bd["hp"]) * scale
		var bpos: Vector2 = _rand_pos()
		enemies.append(_make_enemy(String(bd["kind"]), bpos, bhp, 62.0, 16.0 + float(current_floor) * 0.8, 120 + current_floor * 8, String(bd["drop"]), true))
		boss_banner = boss_name
		for _m in range(randi_range(1, 2)):
			var mk: String = MOB_TYPES[randi() % 3]
			enemies.append(_make_enemy(mk, _rand_pos(), 40.0 + float(current_floor) * 6.0, 70.0, 8.0 + float(current_floor) * 0.5, 12, MOB_DROPS[randi() % MOB_DROPS.size()]))
	else:
		var count: int = randi_range(3, 5)
		var tier: int = clampi((current_floor - 1) / 3, 0, MOB_TYPES.size() - 1)
		for _i in range(count):
			var idx: int = clampi(tier + randi_range(-1, 1), 0, MOB_TYPES.size() - 1)
			var kind: String = MOB_TYPES[idx]
			var hp: float = 28.0 + float(current_floor) * 9.0
			var spd: float = 58.0 + float(current_floor) * 1.6
			var dmg: float = 6.0 + float(current_floor) * 0.7
			var gold: int = 6 + current_floor * 2
			var drop: String = MOB_DROPS[randi() % MOB_DROPS.size()]
			enemies.append(_make_enemy(kind, _rand_pos(), hp, spd, dmg, gold, drop))
	return {"title": title, "is_boss_floor": is_boss, "boss_name": boss_name}

func update(delta: float, player_pos: Vector2, hurt_invuln: float) -> Dictionary:
	var out: Dictionary = {"player_damage": 0.0, "hit_pos": player_pos, "cleared_now": false, "boss_telegraphed": false}
	var was_cleared: bool = enemies.is_empty()
	for e in enemies:
		var ed: Dictionary = e
		if bool(ed["dead"]):
			continue
		ed["hit_flash"] = maxf(0.0, float(ed["hit_flash"]) - delta)
		ed["attack_cd"] = maxf(0.0, float(ed["attack_cd"]) - delta)
		ed["ai_timer"] = float(ed["ai_timer"]) - delta
		var pos: Vector2 = ed["pos"]
		var to_p: Vector2 = player_pos - pos
		var dist: float = to_p.length()
		var dir: Vector2 = to_p / maxf(dist, 0.001)
		var spd: float = float(ed["speed"])
		var kind: String = String(ed["kind"])
		var move: Vector2 = dir * spd
		if kind == "bat":
			var perp: Vector2 = Vector2(-dir.y, dir.x)
			move += perp * sin(float(ed["phase"]) + float(ed["ai_timer"]) * 6.0) * spd * 0.8
		var knock: Vector2 = ed["knock"]
		knock = knock.lerp(Vector2.ZERO, clampf(delta * 8.0, 0.0, 1.0))
		ed["knock"] = knock
		var np: Vector2 = pos + (move + knock) * delta
		if WorldData.is_walkable(WorldData.ZONE_DUNGEON, np):
			ed["pos"] = np
		if bool(ed["is_boss"]):
			if float(ed["attack_cd"]) <= 0.0 and dist < 420.0:
				ed["attack_cd"] = 2.6
				telegraphs.append({"pos": player_pos, "radius": 96.0, "timer": 1.1, "max_timer": 1.1, "dmg": float(ed["dmg"]) * 1.4, "color": Color(1.0, 0.25, 0.2)})
				out["boss_telegraphed"] = true
				var n: int = 8
				for i in range(n):
					var a: float = TAU * float(i) / float(n) + float(ed["phase"])
					projectiles.append({"pos": pos, "vel": Vector2(cos(a), sin(a)) * 150.0, "dmg": float(ed["dmg"]) * 0.7, "life": 3.0, "radius": 9.0, "color": Color(1.0, 0.45, 0.3)})
		elif kind == "jelly" or kind == "angler":
			if float(ed["attack_cd"]) <= 0.0 and dist < 300.0:
				ed["attack_cd"] = 2.2
				telegraphs.append({"pos": player_pos, "radius": 58.0, "timer": 0.9, "max_timer": 0.9, "dmg": float(ed["dmg"]), "color": Color(1.0, 0.3, 0.3)})
		elif dist < float(ed["radius"]) + 26.0 and float(ed["attack_cd"]) <= 0.0:
			ed["attack_cd"] = 1.0
			if hurt_invuln <= 0.0:
				out["player_damage"] = float(out["player_damage"]) + float(ed["dmg"])
				out["hit_pos"] = player_pos
	for t in telegraphs:
		var td: Dictionary = t
		td["timer"] = float(td["timer"]) - delta
		if float(td["timer"]) <= 0.0:
			var tp: Vector2 = td["pos"]
			if player_pos.distance_to(tp) <= float(td["radius"]) and hurt_invuln <= 0.0:
				out["player_damage"] = float(out["player_damage"]) + float(td["dmg"])
				out["hit_pos"] = player_pos
	telegraphs = telegraphs.filter(func(t: Dictionary) -> bool: return float(t["timer"]) > 0.0)
	for p in projectiles:
		var pd: Dictionary = p
		pd["pos"] = (pd["pos"] as Vector2) + (pd["vel"] as Vector2) * delta
		pd["life"] = float(pd["life"]) - delta
		if player_pos.distance_to(pd["pos"]) <= float(pd["radius"]) + 14.0 and hurt_invuln <= 0.0:
			out["player_damage"] = float(out["player_damage"]) + float(pd["dmg"])
			out["hit_pos"] = player_pos
			pd["life"] = 0.0
	projectiles = projectiles.filter(func(p: Dictionary) -> bool: return float(p["life"]) > 0.0)
	if not was_cleared and enemies.is_empty():
		stairs_unlocked = true
		out["cleared_now"] = true
	return out

func apply_player_attack(attack_pos: Vector2, dir: Vector2, reach: float, dmg: float, is_skill: bool, _player_class: String) -> Dictionary:
	var res: Dictionary = {"hit_any": false, "kills": [], "gold_gained": 0, "drops": {}, "cleared_now": false, "boss_killed": false}
	var was_cleared: bool = enemies.is_empty()
	var d: Vector2 = dir.normalized() if dir.length() > 0.01 else Vector2.RIGHT
	for e in enemies:
		var ed: Dictionary = e
		if bool(ed["dead"]):
			continue
		var ep: Vector2 = ed["pos"]
		var to_e: Vector2 = ep - attack_pos
		var dist: float = to_e.length()
		var in_arc: bool = dist <= reach + float(ed["radius"]) and (is_skill or dist < 56.0 or to_e.normalized().dot(d) > -0.1)
		if not in_arc:
			continue
		res["hit_any"] = true
		var mult: float = 1.6 if is_skill else 1.0
		ed["hp"] = float(ed["hp"]) - dmg * mult
		ed["hit_flash"] = 0.18
		var kb: float = 90.0 if bool(ed["is_boss"]) else 260.0
		ed["knock"] = to_e.normalized() * kb
		if float(ed["hp"]) <= 0.0:
			ed["dead"] = true
			res["kills"].append(String(ed["kind"]))
			res["gold_gained"] = int(res["gold_gained"]) + int(ed["gold"])
			var drops: Dictionary = res["drops"]
			var drop: String = String(ed["drop"])
			drops[drop] = int(drops.get(drop, 0)) + (3 if bool(ed["is_boss"]) and drop == "pearl" else 1)
			if bool(ed["is_boss"]):
				res["boss_killed"] = true
	enemies = enemies.filter(func(e: Dictionary) -> bool: return not bool(e["dead"]))
	if not was_cleared and enemies.is_empty():
		stairs_unlocked = true
		res["cleared_now"] = true
	return res

func get_active_boss() -> Dictionary:
	for e in enemies:
		var ed: Dictionary = e
		if bool(ed["is_boss"]):
			return ed
	return {}

func is_near_stairs(player_pos: Vector2, max_dist: float = 78.0) -> bool:
	return stairs_unlocked and player_pos.distance_to(stairs_pos) <= max_dist

func draw_grotto_extras(canvas: Node2D, game_time: float, font: Font) -> void:
	for t in telegraphs:
		var td: Dictionary = t
		var tp: Vector2 = td["pos"]
		var r: float = float(td["radius"])
		var frac: float = 1.0 - clampf(float(td["timer"]) / maxf(float(td["max_timer"]), 0.01), 0.0, 1.0)
		var col: Color = td["color"]
		_ell(canvas, tp, r, r * 0.62, Color(col.r, col.g, col.b, 0.16 + 0.14 * frac))
		_ell(canvas, tp, r * frac, r * 0.62 * frac, Color(col.r, col.g, col.b, 0.42))
		canvas.draw_arc(tp, r, 0.0, TAU, 32, Color(col.r, col.g, col.b, 0.85), 2.5)
	for p in projectiles:
		var pd: Dictionary = p
		var pp: Vector2 = pd["pos"]
		var pr: float = float(pd["radius"])
		var pc: Color = pd["color"]
		_ell(canvas, pp, pr * 1.7, pr * 1.7, Color(pc.r, pc.g, pc.b, 0.22))
		_ell(canvas, pp, pr, pr, pc)
		_ell(canvas, pp, pr * 0.45, pr * 0.45, Color(1, 1, 1, 0.9))
	if stairs_unlocked:
		var pulse: float = 0.6 + 0.4 * sin(game_time * 4.0)
		_ell(canvas, stairs_pos, 46.0, 30.0, Color(0.1, 0.9, 1.0, 0.18 + 0.14 * pulse))
		_ell(canvas, stairs_pos, 32.0, 20.0, Color(0.3, 1.0, 1.0, 0.35 + 0.25 * pulse))
		canvas.draw_arc(stairs_pos, 40.0, 0.0, TAU, 28, Color(0.5, 1.0, 1.0, 0.9), 3.0)
		canvas.draw_string(font, stairs_pos + Vector2(-34.0, -40.0), "DESCEND", HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color(0.7, 1.0, 1.0))
	canvas.draw_string(font, Vector2(24.0, 40.0), "GROTTO B%d" % current_floor, HORIZONTAL_ALIGNMENT_LEFT, -1, 22, Color(0.85, 0.95, 1.0))

func draw_enemy(canvas: Node2D, e: Dictionary, sprites: Dictionary, player_pos: Vector2, game_time: float) -> void:
	var pos: Vector2 = e["pos"]
	var kind: String = String(e["kind"])
	var flash: float = float(e["hit_flash"])
	var r: float = float(e["radius"])
	var face: float = 1.0 if player_pos.x >= pos.x else -1.0
	var tint: Color = Color(1, 1, 1, 1) if flash <= 0.0 else Color(1.0, 0.55, 0.55, 1.0)
	if sprites.has(kind) and sprites[kind] is Texture2D and not bool(e["is_boss"]):
		var tex: Texture2D = sprites[kind] as Texture2D
		var raw_sz: Vector2 = tex.get_size()
		var target_h: float = 68.0 if kind == "golem" else 50.0
		var sc: float = target_h / maxf(1.0, raw_sz.y)
		var sz: Vector2 = raw_sz * sc
		var ebob: float = absf(sin(game_time * 4.2 + pos.x)) * 3.5
		_ell(canvas, pos + Vector2(0.0, 2.0), sz.x * 0.34, 8.0, Color(0.04, 0.03, 0.08, 0.34))
		var dst: Rect2 = Rect2(pos.x - sz.x * 0.5, pos.y - sz.y - ebob, sz.x, sz.y)
		if face < 0.0:
			dst.position.x += dst.size.x
			dst.size.x = -dst.size.x
		canvas.draw_texture_rect(tex, dst, false, tint)
		if float(e["hp"]) < float(e["max_hp"]):
			var mbw: float = 44.0
			var mby: float = pos.y - sz.y - 14.0
			var mratio: float = clampf(float(e["hp"]) / maxf(1.0, float(e["max_hp"])), 0.0, 1.0)
			canvas.draw_rect(Rect2(pos.x - mbw * 0.5, mby, mbw, 6.0), Color(0.1, 0.06, 0.1, 0.85))
			canvas.draw_rect(Rect2(pos.x - mbw * 0.5 + 1.0, mby + 1.0, (mbw - 2.0) * mratio, 4.0), Color(0.95, 0.26, 0.30))
	else:
		match kind:
			"bat":
				var flap: float = sin(game_time * 16.0 + float(e["phase"])) * 10.0
				_ell(canvas, pos, 12.0, 9.0, Color(0.25, 0.2, 0.35) * tint)
				canvas.draw_colored_polygon(PackedVector2Array([pos + Vector2(-8, 0), pos + Vector2(-26, -flap), pos + Vector2(-6, 6)]), Color(0.3, 0.24, 0.42) * tint)
				canvas.draw_colored_polygon(PackedVector2Array([pos + Vector2(8, 0), pos + Vector2(26, -flap), pos + Vector2(6, 6)]), Color(0.3, 0.24, 0.42) * tint)
				_ell(canvas, pos + Vector2(face * 4.0, -2.0), 2.0, 2.0, Color(1, 0.9, 0.3))
			"eel":
				var seg: int = 6
				for i in range(seg):
					var t: float = float(i) / float(seg)
					var off: Vector2 = Vector2(-face * t * 34.0, sin(game_time * 8.0 + t * 5.0 + float(e["phase"])) * 8.0)
					_ell(canvas, pos + off, 9.0 - t * 4.0, 7.0 - t * 3.0, Color(0.2, 0.55, 0.6) * tint)
				_ell(canvas, pos + Vector2(face * 6.0, 0), 3.0, 3.0, Color(1, 0.95, 0.4))
			"jelly":
				var bob: float = sin(game_time * 3.0 + float(e["phase"])) * 4.0
				var jp: Vector2 = pos + Vector2(0, bob)
				_ell(canvas, jp, 20.0, 16.0, Color(0.6, 0.4, 1.0, 0.45) * tint)
				_ell(canvas, jp, 14.0, 11.0, Color(0.8, 0.65, 1.0, 0.6) * tint)
				for i in range(4):
					var tx: float = -12.0 + float(i) * 8.0
					canvas.draw_line(jp + Vector2(tx, 12.0), jp + Vector2(tx + sin(game_time * 5.0 + float(i)) * 4.0, 30.0), Color(0.75, 0.6, 1.0, 0.7), 2.0)
			"angler":
				_ell(canvas, pos, 18.0, 15.0, Color(0.12, 0.14, 0.2) * tint)
				canvas.draw_line(pos + Vector2(face * 6.0, -12.0), pos + Vector2(face * 16.0, -24.0), Color(0.3, 0.3, 0.35), 2.0)
				_ell(canvas, pos + Vector2(face * 17.0, -25.0), 5.0, 5.0, Color(1.0, 0.9, 0.4, 0.9))
				_ell(canvas, pos + Vector2(face * 8.0, -3.0), 2.5, 2.5, Color(1, 0.3, 0.3))
			"warden", "serpent", "mother", "bell":
				var aura: Color = Color(1.0, 0.35, 0.3, 0.25 + 0.15 * sin(game_time * 4.0))
				_ell(canvas, pos, r * 1.6, r * 1.1, aura)
				_ell(canvas, pos, r, r * 0.85, Color(0.35, 0.2, 0.3) * tint)
				_ell(canvas, pos, r * 0.6, r * 0.5, Color(0.6, 0.35, 0.45) * tint)
				canvas.draw_colored_polygon(PackedVector2Array([pos + Vector2(-r * 0.7, -r * 0.6), pos + Vector2(-r * 0.3, -r * 1.3), pos + Vector2(0, -r * 0.7)]), Color(1.0, 0.85, 0.3))
				canvas.draw_colored_polygon(PackedVector2Array([pos + Vector2(r * 0.7, -r * 0.6), pos + Vector2(r * 0.3, -r * 1.3), pos + Vector2(0, -r * 0.7)]), Color(1.0, 0.85, 0.3))
				_ell(canvas, pos + Vector2(-r * 0.3, -r * 0.1), 4.0, 4.0, Color(1, 0.9, 0.3))
				_ell(canvas, pos + Vector2(r * 0.3, -r * 0.1), 4.0, 4.0, Color(1, 0.9, 0.3))
			_:
				_ell(canvas, pos, r, r * 0.85, Color(0.4, 0.7, 0.5) * tint)
				_ell(canvas, pos + Vector2(face * 5.0, -3.0), 3.0, 3.0, Color(0.1, 0.1, 0.1))
	if bool(e["is_boss"]):
		var hp: float = float(e["hp"])
		var mhp: float = maxf(float(e["max_hp"]), 1.0)
		var w: float = 120.0
		var bar: Vector2 = pos + Vector2(-w * 0.5, -r - 26.0)
		canvas.draw_rect(Rect2(bar, Vector2(w, 10.0)), Color(0.1, 0.1, 0.12, 0.85))
		canvas.draw_rect(Rect2(bar, Vector2(w * clampf(hp / mhp, 0.0, 1.0), 10.0)), Color(0.9, 0.25, 0.3))
