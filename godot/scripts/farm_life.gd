class_name FarmLifeSystem extends RefCounted

const ANIMAL_DEFS: Dictionary = {
	"hen": {"name": "Hen", "cost": 220, "keep": "hen", "out": "egg", "grow_sec": 45.0, "sell": 26, "rare": "gegg"},
	"goat": {"name": "Goat", "cost": 500, "keep": "big", "out": "milk", "grow_sec": 65.0, "sell": 58},
	"sheep": {"name": "Sheep", "cost": 900, "keep": "big", "out": "wool", "grow_sec": 80.0, "sell": 92},
}
const COMPANION_DEFS: Dictionary = {
	"cat": {"name": "Island Cat", "cost": 350, "gift": "berry"},
	"parrot": {"name": "Reef Parrot", "cost": 450, "gift": "shell"},
}
const MACHINE_RECIPES: Dictionary = {
	"jampot": {"inputs": ["turnip", "sunfruit", "strawberry", "banana", "coconut", "orange"], "in_qty": 1, "out": "jam", "out_qty": 1, "secs": 10.0, "sell": 95},
	"press": {"inputs": ["turnip", "sunfruit", "tomato", "carrot", "aloe"], "in_qty": 1, "out": "juice", "out_qty": 1, "secs": 8.0, "sell": 60},
	"vat": {"inputs": ["milk"], "in_qty": 2, "out": "cheese", "out_qty": 1, "secs": 14.0, "sell": 185},
	"loom": {"inputs": ["wool"], "in_qty": 2, "out": "cloth", "out_qty": 1, "secs": 16.0, "sell": 300},
	"mill": {"inputs": ["corn", "turnip", "sunfruit", "pumpkin"], "in_qty": 1, "out": "feed", "out_qty": 4, "secs": 6.0, "sell": 0},
	"cbin": {"inputs": ["turnip", "sunfruit", "corn", "carrot", "tomato", "pumpkin", "strawberry", "banana", "coconut", "orange", "pepper", "aloe"], "in_qty": 1, "out": "compost", "out_qty": 2, "secs": 8.0, "sell": 0},
	"beehive": {"inputs": [], "in_qty": 0, "out": "honey", "out_qty": 1, "secs": 30.0, "sell": 85},
}
const MEAL_DEFS: Dictionary = {
	"stew": {"name": "Island Stew", "desc": "Hearty veggie stew", "need": [["turnip", 2], ["sunfruit", 2]], "hp": 35, "mp": 25, "buff": 45.0, "buff_pct": 20},
	"tonic": {"name": "Herb Tonic", "desc": "Restores vitality", "need": [["aloe", 2], ["carrot", 2]], "hp": 70, "mp": 60, "buff": 0.0, "buff_pct": 0},
	"grill": {"name": "Grilled Catch", "desc": "Fresh fish or egg", "need": [["fish", 1], ["sardine", 1], ["egg", 1]], "hp": 50, "mp": 45, "buff": 0.0, "buff_pct": 0},
	"smoothie": {"name": "Reef Smoothie", "desc": "Creamy fruit blend", "need": [["milk", 1], ["turnip", 1], ["sunfruit", 1]], "hp": 100, "mp": 50, "buff": 60.0, "buff_pct": 20},
	"pepperpot": {"name": "Pepper Pot", "desc": "Spicy pumpkin stew", "need": [["carrot", 1], ["pepper", 1], ["pumpkin", 1]], "hp": 60, "mp": 40, "buff": 90.0, "buff_pct": 30},
	"starpie": {"name": "Star Pie", "desc": "Legendary feast", "need": [["cheese", 1], ["jam", 1]], "hp": 120, "mp": 80, "buff": 120.0, "buff_pct": 50},
}
const PET_NAMES: Array[String] = ["Pika", "Dushi", "Bolo", "Kokolishi", "Suku", "Chichi", "Luna", "Solo", "Koko", "Funchi"]

var animals: Array = []
var companions: Array = []
var feed_stock: int = 4
var machine_jobs: Dictionary = {}
var _rng_idx: int = 0

func _next_name() -> String:
	var n: String = PET_NAMES[_rng_idx % PET_NAMES.size()]
	_rng_idx += 1
	return n

func _decode_objects(layout: Dictionary, kind: String) -> Array:
	var out: Array = []
	var objs: Array = layout.get("objects", []) as Array
	for o: Variant in objs:
		if o is Dictionary:
			var d: Dictionary = o as Dictionary
			if str(d.get("t", d.get("type", ""))) == kind:
				out.append(d)
	return out

func init_defaults(layout: Dictionary) -> void:
	animals.clear()
	companions.clear()
	machine_jobs.clear()
	feed_stock = 4
	var spawn: Vector2 = Vector2(960.0, 760.0)
	if layout.has("landmarks") and layout["landmarks"] is Dictionary:
		var lm: Dictionary = layout["landmarks"] as Dictionary
		if lm.has("spawn") and lm["spawn"] is Vector2:
			spawn = lm["spawn"] as Vector2
	elif layout.has("spawn") and layout["spawn"] is Vector2:
		spawn = layout["spawn"] as Vector2
	var coop_pos: Vector2 = spawn + Vector2(-90.0, 40.0)
	var coops: Array = _decode_objects(layout, "coop")
	if coops.size() > 0:
		var c0: Dictionary = coops[0] as Dictionary
		coop_pos = c0.get("foot_pos", c0.get("pos", spawn)) as Vector2
	for i: int in range(2):
		var off: Vector2 = Vector2(28.0 * float(i) - 14.0, 18.0)
		animals.append({
			"id": i, "kind": "hen", "name": _next_name(),
			"pos": coop_pos + off, "home": coop_pos + off,
			"dir": 1, "state": "ready", "timer": 0.0, "love": 1, "pet_cd": 0.0,
		})

func get_capacity(layout: Dictionary, keep: String) -> int:
	if keep == "hen":
		var coops: Array = _decode_objects(layout, "coop")
		return maxi(4, coops.size() * 4)
	var barns: Array = _decode_objects(layout, "barn")
	return barns.size() * 5

func _count_kind(kind: String) -> int:
	var c: int = 0
	for a: Variant in animals:
		var d: Dictionary = a as Dictionary
		if String(d.get("kind", "")) == kind:
			c += 1
	return c

func buy_animal(kind: String, layout: Dictionary) -> Dictionary:
	if not ANIMAL_DEFS.has(kind):
		return {"ok": false, "reason": "Unknown animal", "cost": 0, "animal": {}}
	var def: Dictionary = ANIMAL_DEFS[kind] as Dictionary
	var keep: String = String(def.get("keep", "hen"))
	var cap: int = get_capacity(layout, keep)
	if _count_kind(kind) >= cap:
		return {"ok": false, "reason": "No room in %s" % keep, "cost": 0, "animal": {}}
	var home: Vector2 = Vector2(960.0, 760.0)
	if layout.has("landmarks") and layout["landmarks"] is Dictionary:
		var lm: Dictionary = layout["landmarks"] as Dictionary
		if lm.has("spawn") and lm["spawn"] is Vector2:
			home = (lm["spawn"] as Vector2) + Vector2(-90.0, 40.0)
	elif layout.has("spawn") and layout["spawn"] is Vector2:
		home = (layout["spawn"] as Vector2) + Vector2(-90.0, 40.0)
	var objs: Array = _decode_objects(layout, "coop" if keep == "hen" else "barn")
	if objs.size() > 0:
		var o0: Dictionary = objs[0] as Dictionary
		home = o0.get("foot_pos", o0.get("pos", home)) as Vector2
	var idx: int = animals.size()
	var a: Dictionary = {
		"id": idx, "kind": kind, "name": _next_name(),
		"pos": home + Vector2(20.0, 14.0), "home": home + Vector2(20.0, 14.0),
		"dir": 1, "state": "hungry", "timer": 0.0, "love": 0, "pet_cd": 0.0,
	}
	animals.append(a)
	return {"ok": true, "reason": "", "cost": int(def.get("cost", 0)), "animal": a}

func buy_companion(kind: String, player_pos: Vector2) -> Dictionary:
	if not COMPANION_DEFS.has(kind):
		return {"ok": false, "reason": "Unknown companion", "cost": 0}
	var def: Dictionary = COMPANION_DEFS[kind] as Dictionary
	companions.append({
		"kind": kind, "pos": player_pos + Vector2(24.0, 10.0),
		"home_offset": Vector2(24.0, 10.0), "dir": 1,
		"gift_timer": 0.0, "gift_ready": false,
	})
	return {"ok": true, "reason": "", "cost": int(def.get("cost", 0))}

func add_feed(qty: int) -> void:
	feed_stock = maxi(0, feed_stock + qty)

func get_nearest_animal_action(player_pos: Vector2, max_dist: float = 82.0) -> Dictionary:
	var best: int = -1
	var best_d: float = max_dist
	for i: int in range(animals.size()):
		var a: Dictionary = animals[i] as Dictionary
		var p: Vector2 = a.get("pos", Vector2.ZERO) as Vector2
		var d: float = p.distance_to(player_pos)
		if d < best_d:
			best_d = d
			best = i
	if best < 0:
		return {"ok": false, "index": -1, "label": "", "kind": ""}
	var an: Dictionary = animals[best] as Dictionary
	var st: String = String(an.get("state", "hungry"))
	var label: String = "Pet"
	if st == "ready":
		label = "Collect"
	elif st == "hungry":
		label = "Feed"
	return {"ok": true, "index": best, "label": label, "kind": String(an.get("kind", ""))}

func interact_animal(index: int, inv: Dictionary) -> Dictionary:
	if index < 0 or index >= animals.size():
		return {"ok": false, "msg": "No animal", "item_got": "", "qty": 0, "gold_hint": 0}
	var a: Dictionary = animals[index] as Dictionary
	var kind: String = String(a.get("kind", "hen"))
	var def: Dictionary = ANIMAL_DEFS.get(kind, {}) as Dictionary
	var st: String = String(a.get("state", "hungry"))
	if st == "ready":
		var out_item: String = String(def.get("out", "egg"))
		var qty: int = 1
		var love: int = int(a.get("love", 0))
		if kind == "hen" and love >= 5 and def.has("rare"):
			out_item = String(def["rare"])
		inv[out_item] = int(inv.get(out_item, 0)) + qty
		a["state"] = "hungry"
		a["timer"] = 0.0
		return {"ok": true, "msg": "Collected %s" % out_item, "item_got": out_item, "qty": qty, "gold_hint": int(def.get("sell", 0))}
	if st == "hungry":
		var used: bool = false
		if feed_stock > 0:
			feed_stock -= 1
			used = true
		elif int(inv.get("feed", 0)) > 0:
			inv["feed"] = int(inv["feed"]) - 1
			used = true
		if not used:
			return {"ok": false, "msg": "No feed!", "item_got": "", "qty": 0, "gold_hint": 0}
		a["state"] = "busy"
		a["timer"] = float(def.get("grow_sec", 45.0))
		return {"ok": true, "msg": "Fed %s" % String(a.get("name", "animal")), "item_got": "", "qty": 0, "gold_hint": 0}
	var cd: float = float(a.get("pet_cd", 0.0))
	if cd > 0.0:
		return {"ok": false, "msg": "Already petted", "item_got": "", "qty": 0, "gold_hint": 0}
	a["love"] = int(a.get("love", 0)) + 1
	a["pet_cd"] = 12.0
	return {"ok": true, "msg": "Petted %s <3" % String(a.get("name", "animal")), "item_got": "", "qty": 0, "gold_hint": 0}

func get_machine_recipes(mach_id: String, inv: Dictionary) -> Array:
	var out: Array = []
	if not MACHINE_RECIPES.has(mach_id):
		return out
	var rec: Dictionary = MACHINE_RECIPES[mach_id] as Dictionary
	var inputs: Array = rec.get("inputs", []) as Array
	var in_qty: int = int(rec.get("in_qty", 1))
	for it: Variant in inputs:
		var item: String = String(it)
		var have: int = int(inv.get(item, 0))
		out.append({
			"id": "%s_%s" % [mach_id, item], "in_item": item, "in_qty": in_qty,
			"out_item": String(rec.get("out", "")), "out_qty": int(rec.get("out_qty", 1)),
			"secs": float(rec.get("secs", 10.0)), "can_craft": have >= in_qty,
		})
	return out

func start_machine(key: String, mach_id: String, recipe: Dictionary, inv: Dictionary) -> bool:
	if machine_jobs.has(key):
		return false
	var in_item: String = String(recipe.get("in_item", ""))
	var in_qty: int = int(recipe.get("in_qty", 1))
	if int(inv.get(in_item, 0)) < in_qty:
		return false
	inv[in_item] = int(inv[in_item]) - in_qty
	var secs: float = float(recipe.get("secs", 10.0))
	machine_jobs[key] = {
		"t": mach_id, "out": String(recipe.get("out_item", "")),
		"qty": int(recipe.get("out_qty", 1)), "timer": secs, "total": secs, "ready": false,
	}
	return true

func collect_machine(key: String, inv: Dictionary) -> Dictionary:
	if not machine_jobs.has(key):
		return {"ok": false, "out_item": "", "out_qty": 0}
	var j: Dictionary = machine_jobs[key] as Dictionary
	if not bool(j.get("ready", false)):
		return {"ok": false, "out_item": "", "out_qty": 0}
	var out_item: String = String(j.get("out", ""))
	var qty: int = int(j.get("qty", 1))
	inv[out_item] = int(inv.get(out_item, 0)) + qty
	machine_jobs.erase(key)
	return {"ok": true, "out_item": out_item, "out_qty": qty}

func get_machine_status(key: String) -> Dictionary:
	if not machine_jobs.has(key):
		return {"active": false, "ready": false, "out": "", "timer": 0.0}
	var j: Dictionary = machine_jobs[key] as Dictionary
	return {"active": true, "ready": bool(j.get("ready", false)), "out": String(j.get("out", "")), "timer": float(j.get("timer", 0.0))}

func _has_any(inv: Dictionary, need: Array) -> bool:
	for pair: Variant in need:
		var p: Array = pair as Array
		if int(inv.get(String(p[0]), 0)) >= int(p[1]):
			return true
	return false

func get_cooking_recipes(inv: Dictionary) -> Array:
	var out: Array = []
	for id: Variant in MEAL_DEFS.keys():
		var mid: String = String(id)
		var def: Dictionary = MEAL_DEFS[mid] as Dictionary
		var need: Array = def.get("need", []) as Array
		out.append({
			"id": mid, "name": String(def.get("name", mid)),
			"desc": String(def.get("desc", "")), "need": need,
			"can_cook": _has_any(inv, need),
		})
	return out

func cook_meal(meal_id: String, inv: Dictionary) -> Dictionary:
	if not MEAL_DEFS.has(meal_id):
		return {"ok": false, "name": "", "hp_heal": 0, "mp_heal": 0, "dmg_buff_sec": 0.0}
	var def: Dictionary = MEAL_DEFS[meal_id] as Dictionary
	var need: Array = def.get("need", []) as Array
	var chosen: Array = []
	for pair: Variant in need:
		var p: Array = pair as Array
		if int(inv.get(String(p[0]), 0)) >= int(p[1]):
			chosen = p
			break
	if chosen.is_empty():
		return {"ok": false, "name": "", "hp_heal": 0, "mp_heal": 0, "dmg_buff_sec": 0.0}
	inv[String(chosen[0])] = int(inv[String(chosen[0])]) - int(chosen[1])
	return {
		"ok": true, "name": String(def.get("name", meal_id)),
		"hp_heal": int(def.get("hp", 0)), "mp_heal": int(def.get("mp", 0)),
		"dmg_buff_sec": float(def.get("buff", 0.0)),
	}

func tick(delta: float, layout: Dictionary, player_pos: Vector2, inv: Dictionary) -> Array:
	var events: Array = []
	var has_trough: bool = _decode_objects(layout, "trough").size() > 0
	for a: Variant in animals:
		var an: Dictionary = a as Dictionary
		var st: String = String(an.get("state", "hungry"))
		var cd: float = float(an.get("pet_cd", 0.0))
		if cd > 0.0:
			an["pet_cd"] = maxf(0.0, cd - delta)
		if st == "hungry" and has_trough and feed_stock > 0:
			feed_stock -= 1
			var def: Dictionary = ANIMAL_DEFS.get(String(an.get("kind", "hen")), {}) as Dictionary
			an["state"] = "busy"
			an["timer"] = float(def.get("grow_sec", 45.0))
		elif st == "busy":
			var t: float = float(an.get("timer", 0.0)) - delta
			an["timer"] = t
			if t <= 0.0:
				an["state"] = "ready"
				an["timer"] = 0.0
				events.append("%s is ready!" % String(an.get("name", "Animal")))
		var home: Vector2 = an.get("home", Vector2.ZERO) as Vector2
		var pos: Vector2 = an.get("pos", home) as Vector2
		var drift: Vector2 = Vector2(sin(float(an.get("id", 0)) + pos.x * 0.05), cos(pos.y * 0.05)) * 6.0 * delta
		var np: Vector2 = pos + drift
		if np.distance_to(home) > 26.0:
			np = home + (np - home).normalized() * 26.0
		an["pos"] = np
		an["dir"] = 1 if drift.x >= 0.0 else -1
	for c: Variant in companions:
		var comp: Dictionary = c as Dictionary
		var off: Vector2 = comp.get("home_offset", Vector2(24.0, 10.0)) as Vector2
		var target: Vector2 = player_pos + off
		var cp: Vector2 = comp.get("pos", target) as Vector2
		var to: Vector2 = target - cp
		if to.length() > 4.0:
			comp["pos"] = cp + to.normalized() * minf(to.length(), 90.0 * delta)
			comp["dir"] = 1 if to.x >= 0.0 else -1
		var gt: float = float(comp.get("gift_timer", 0.0)) + delta
		if gt >= 40.0 and not bool(comp.get("gift_ready", false)):
			comp["gift_ready"] = true
			gt = 0.0
			events.append("%s found a gift!" % String(comp.get("kind", "pet")).capitalize())
		comp["gift_timer"] = gt
	for key: Variant in machine_jobs.keys():
		var j: Dictionary = machine_jobs[key] as Dictionary
		if bool(j.get("ready", false)):
			continue
		var t: float = float(j.get("timer", 0.0)) - delta
		j["timer"] = maxf(0.0, t)
		if t <= 0.0:
			j["ready"] = true
			events.append("%s ready!" % String(j.get("out", "item")).capitalize())
	return events

func _ell(c: Node2D, center: Vector2, rx: float, ry: float, col: Color) -> void:
	var pts: PackedVector2Array = PackedVector2Array()
	for i: int in range(12):
		var ang: float = TAU * float(i) / 12.0
		pts.append(center + Vector2(cos(ang) * rx, sin(ang) * ry))
	c.draw_colored_polygon(pts, col)

func _draw_entity_sprite(canvas: Node2D, tex: Texture2D, foot_pos: Vector2, scale_val: float, flip_x: bool) -> void:
	var sz: Vector2 = tex.get_size() * scale_val
	var dst: Rect2 = Rect2(foot_pos.x - sz.x * 0.5, foot_pos.y - sz.y, sz.x, sz.y)
	if flip_x:
		dst.position.x += dst.size.x
		dst.size.x = -dst.size.x
	canvas.draw_texture_rect(tex, dst, false, Color.WHITE)

func append_draw_entities(extras: Array, canvas: Node2D, _layout: Dictionary, sprites: Dictionary, game_time: float) -> void:
	for a: Variant in animals:
		var an: Dictionary = a as Dictionary
		var p: Vector2 = an.get("pos", Vector2.ZERO) as Vector2
		var kind: String = String(an.get("kind", "hen"))
		var st: String = String(an.get("state", "hungry"))
		var facing_left: bool = int(an.get("dir", 1)) < 0
		var bob_walk: float = absf(sin(game_time * 4.0 + float(an.get("id", 0)))) * 2.0
		extras.append({
			"y": p.y,
			"cb": func() -> void:
				_ell(canvas, p + Vector2(0.0, 2.0), 13.0 if kind == "hen" else 18.0, 5.5, Color(0.0, 0.0, 0.0, 0.28))
				if kind == "hen" and sprites.has("chicken") and sprites["chicken"] is Texture2D:
					_draw_entity_sprite(canvas, sprites["chicken"] as Texture2D, p + Vector2(0.0, -bob_walk), 0.20, facing_left)
				elif kind == "goat":
					var dir_s: float = -1.0 if facing_left else 1.0
					_ell(canvas, p + Vector2(0.0, -14.0 - bob_walk), 16.0, 11.0, Color(0.86, 0.83, 0.78))
					_ell(canvas, p + Vector2(dir_s * 14.0, -23.0 - bob_walk), 8.0, 7.0, Color(0.82, 0.78, 0.72))
					canvas.draw_line(p + Vector2(dir_s * 12.0, -28.0 - bob_walk), p + Vector2(dir_s * 7.0, -35.0 - bob_walk), Color(0.42, 0.32, 0.22), 2.5)
					canvas.draw_line(p + Vector2(-8.0, -5.0), p + Vector2(-8.0, 2.0), Color(0.48, 0.42, 0.36), 3.0)
					canvas.draw_line(p + Vector2(8.0, -5.0), p + Vector2(8.0, 2.0), Color(0.48, 0.42, 0.36), 3.0)
				elif kind == "sheep":
					var dir_sh: float = -1.0 if facing_left else 1.0
					_ell(canvas, p + Vector2(0.0, -15.0 - bob_walk), 18.0, 13.0, Color(0.98, 0.97, 0.93))
					_ell(canvas, p + Vector2(-8.0, -20.0 - bob_walk), 9.0, 8.0, Color(1.0, 0.99, 0.96))
					_ell(canvas, p + Vector2(7.0, -20.0 - bob_walk), 9.0, 8.0, Color(1.0, 0.99, 0.96))
					_ell(canvas, p + Vector2(dir_sh * 14.0, -18.0 - bob_walk), 7.0, 6.0, Color(0.28, 0.24, 0.24))
				else:
					_ell(canvas, p + Vector2(0.0, -10.0), 11.0, 9.0, Color(0.95, 0.9, 0.8))
				if st == "ready":
					var bob: float = sin(game_time * 4.5) * 3.0
					_ell(canvas, p + Vector2(0.0, -40.0 + bob), 6.0, 6.0, Color(1.0, 0.88, 0.24))
				elif st == "hungry":
					_ell(canvas, p + Vector2(0.0, -38.0), 4.5, 4.5, Color(0.95, 0.32, 0.30))
		})
	for c: Variant in companions:
		var comp: Dictionary = c as Dictionary
		var cp: Vector2 = comp.get("pos", Vector2.ZERO) as Vector2
		var ck: String = String(comp.get("kind", "cat"))
		var gift_ok: bool = bool(comp.get("gift_ready", false))
		var col: Color = Color(0.92, 0.60, 0.28) if ck == "cat" else Color(0.24, 0.84, 0.92)
		extras.append({
			"y": cp.y,
			"cb": func() -> void:
				var cbob: float = absf(sin(game_time * 6.0)) * (4.0 if ck == "parrot" else 2.0)
				_ell(canvas, cp + Vector2(0.0, 2.0), 10.0, 4.5, Color(0.0, 0.0, 0.0, 0.24))
				var yoff: float = -18.0 if ck == "parrot" else -9.0
				_ell(canvas, cp + Vector2(0.0, yoff - cbob), 9.0, 7.5, col)
				_ell(canvas, cp + Vector2(0.0, yoff - 7.0 - cbob), 5.5, 5.0, col.lightened(0.15))
				if ck == "parrot":
					canvas.draw_colored_polygon(PackedVector2Array([cp + Vector2(4.0, yoff - 8.0 - cbob), cp + Vector2(10.0, yoff - 6.0 - cbob), cp + Vector2(4.0, yoff - 4.0 - cbob)]), Color(1.0, 0.84, 0.2))
				if gift_ok:
					_ell(canvas, cp + Vector2(0.0, yoff - 20.0 + sin(game_time * 5.0) * 2.5), 5.0, 5.0, Color(1.0, 0.92, 0.3))
		})
	for key: Variant in machine_jobs.keys():
		var j: Dictionary = machine_jobs[key] as Dictionary
		var ready: bool = bool(j.get("ready", false))
		var parts: PackedStringArray = String(key).split(",")
		if parts.size() < 2:
			continue
		var tx: float = float(parts[0].to_int())
		var ty: float = float(parts[1].to_int())
		var mp: Vector2 = Vector2((tx + 0.5) * TideboundSaveDecoder.TILE_W, (ty + 0.2) * TideboundSaveDecoder.TILE_H)
		var rem: float = float(j.get("timer", 0.0))
		var total: float = maxf(0.1, float(j.get("total", 1.0)))
		extras.append({
			"y": mp.y + 42.0,
			"cb": func() -> void:
				if ready:
					var bob2: float = sin(game_time * 5.5) * 3.0
					_ell(canvas, mp + Vector2(0.0, -24.0 + bob2), 8.0, 8.0, Color(0.32, 1.0, 0.48, 0.94))
					_ell(canvas, mp + Vector2(0.0, -24.0 + bob2), 4.0, 4.0, Color.WHITE)
				else:
					var frac: float = clampf(1.0 - rem / total, 0.0, 1.0)
					canvas.draw_rect(Rect2(mp + Vector2(-16.0, -22.0), Vector2(32.0, 6.0)), Color(0.1, 0.1, 0.14, 0.85))
					canvas.draw_rect(Rect2(mp + Vector2(-15.0, -21.0), Vector2(30.0 * frac, 4.0)), Color(0.98, 0.78, 0.28))
		})

func _vec_to_arr(v: Variant) -> Array:
	if v is Vector2:
		var vv: Vector2 = v as Vector2
		return [vv.x, vv.y]
	return [0.0, 0.0]

func _arr_to_vec(v: Variant, fallback: Vector2 = Vector2.ZERO) -> Vector2:
	if v is Vector2:
		return v as Vector2
	if v is Array and (v as Array).size() >= 2:
		var a: Array = v as Array
		return Vector2(float(a[0]), float(a[1]))
	return fallback

func to_save_dict() -> Dictionary:
	var an_out: Array = []
	for a: Variant in animals:
		var ad: Dictionary = (a as Dictionary).duplicate(true)
		ad["pos"] = _vec_to_arr(ad.get("pos", Vector2.ZERO))
		ad["home"] = _vec_to_arr(ad.get("home", Vector2.ZERO))
		an_out.append(ad)
	var co_out: Array = []
	for c: Variant in companions:
		var cd: Dictionary = (c as Dictionary).duplicate(true)
		cd["pos"] = _vec_to_arr(cd.get("pos", Vector2.ZERO))
		cd["home_offset"] = _vec_to_arr(cd.get("home_offset", Vector2(24.0, 10.0)))
		co_out.append(cd)
	return {
		"animals": an_out,
		"companions": co_out,
		"feed_stock": feed_stock,
		"machine_jobs": machine_jobs.duplicate(true),
		"rng_idx": _rng_idx,
	}

func from_save_dict(d: Dictionary, layout: Dictionary) -> void:
	animals.clear()
	var an_in: Variant = d.get("animals", [])
	if an_in is Array:
		for a: Variant in (an_in as Array):
			if a is Dictionary:
				var ad: Dictionary = (a as Dictionary).duplicate(true)
				ad["pos"] = _arr_to_vec(ad.get("pos"), Vector2(800.0, 600.0))
				ad["home"] = _arr_to_vec(ad.get("home"), ad["pos"] as Vector2)
				animals.append(ad)
	companions.clear()
	var co_in: Variant = d.get("companions", [])
	if co_in is Array:
		for c: Variant in (co_in as Array):
			if c is Dictionary:
				var cd: Dictionary = (c as Dictionary).duplicate(true)
				cd["pos"] = _arr_to_vec(cd.get("pos"), Vector2(800.0, 600.0))
				cd["home_offset"] = _arr_to_vec(cd.get("home_offset"), Vector2(24.0, 10.0))
				companions.append(cd)
	feed_stock = int(d.get("feed_stock", 4))
	var mj: Variant = d.get("machine_jobs", {})
	machine_jobs = (mj as Dictionary).duplicate(true) if mj is Dictionary else {}
	_rng_idx = int(d.get("rng_idx", 0))
	if animals.is_empty():
		init_defaults(layout)
