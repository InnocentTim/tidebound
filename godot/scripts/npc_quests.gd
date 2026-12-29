class_name NpcQuestSystem
extends RefCounted

const NPCS: Dictionary = {
	"teo": {"name": "Teo", "role": "Fisherman", "shirt": Color(0.95, 0.78, 0.18), "hat": Color(0.98, 0.85, 0.25), "loves": ["sunfruit", "jam", "fish", "starpie"], "likes": ["turnip", "juice", "egg"], "sched": ["pier", "market"]},
	"marco": {"name": "Marco", "role": "Blacksmith", "shirt": Color(0.28, 0.32, 0.38), "hat": Color(0.78, 0.18, 0.16), "loves": ["core", "fang", "pearl", "pepperpot"], "likes": ["coral", "shell", "cheese"], "sched": ["forge", "market"]},
	"kiki": {"name": "Kiki", "role": "Island Kid", "shirt": Color(0.98, 0.72, 0.80), "hat": Color(0.95, 0.45, 0.65), "loves": ["starfruit", "strawberry", "cloth", "starpie"], "likes": ["turnip", "milk", "shell"], "sched": ["nbench", "farmside", "market"]},
	"nana": {"name": "Nana", "role": "Storyteller", "shirt": Color(0.55, 0.38, 0.72), "hat": Color(0.62, 0.42, 0.80), "loves": ["tonic", "smoothie", "honey", "cheese"], "likes": ["aloe", "jam", "wool"], "sched": ["nbench", "market"]},
	"mira": {"name": "Mira", "role": "Shopkeeper", "shirt": Color(0.20, 0.68, 0.66), "hat": Color(0.96, 0.55, 0.72), "loves": ["jam", "honey", "cloth", "starpie"], "likes": ["egg", "milk", "carrot", "pumpkin"], "sched": ["stall"]},
}

const QUEST_DEFS: Array = [
	{"id": "plant_3", "title": "Plant 3 crops", "desc": "Till and plant three seeds.", "stat_key": "planted", "goal": 3, "gold_reward": 60, "xp_reward": 20},
	{"id": "water_3", "title": "Water 3 crops", "desc": "Keep the fields hydrated.", "stat_key": "watered", "goal": 3, "gold_reward": 45, "xp_reward": 15},
	{"id": "ship_5", "title": "Ship 5 goods", "desc": "Fill the shipping bin.", "stat_key": "shipped", "goal": 5, "gold_reward": 110, "xp_reward": 30},
	{"id": "cook_1", "title": "Cook a meal", "desc": "Use the stove once.", "stat_key": "cooked", "goal": 1, "gold_reward": 75, "xp_reward": 25},
	{"id": "animal_1", "title": "Adopt an animal", "desc": "Welcome a farm animal.", "stat_key": "animals_bought", "goal": 1, "gold_reward": 120, "xp_reward": 35},
	{"id": "machine_1", "title": "Craft with a machine", "desc": "Run a farm machine.", "stat_key": "machines_used", "goal": 1, "gold_reward": 130, "xp_reward": 40},
	{"id": "grotto_b5", "title": "Reach Grotto B5", "desc": "Descend to floor B5.", "stat_key": "max_floor", "goal": 5, "gold_reward": 220, "xp_reward": 60},
	{"id": "boss_warden", "title": "Defeat the Warden", "desc": "Beat the Grotto Warden.", "stat_key": "boss_wins", "goal": 1, "gold_reward": 450, "xp_reward": 120},
]

const ORDER_ITEMS: Array = ["turnip", "carrot", "egg", "milk", "fish", "shell", "coral", "jam", "cheese", "cloth", "honey", "strawberry"]
const ORDER_NOTES: Array = ["Fresh for the pot!", "The forge needs this.", "For a story night.", "Shelf restock!", "A special request."]

var npc_pos: Dictionary = {}
var friendship: Dictionary = {"teo": 0, "marco": 0, "kiki": 0, "nana": 0, "mira": 0}
var talked_today: Dictionary = {}
var gifted_today: Dictionary = {}
var claimed_quests: Dictionary = {}
var stats: Dictionary = {"planted": 0, "watered": 0, "shipped": 0, "cooked": 0, "animals_bought": 0, "machines_used": 0, "max_floor": 0, "boss_wins": 0}
var orders: Array = []

var _target_pos: Dictionary = {}
var _rng: RandomNumberGenerator = RandomNumberGenerator.new()
var _order_counter: int = 0

func init_for_layout(layout: Dictionary) -> void:
	_rng.randomize()
	var lm: Dictionary = layout.get("landmarks", {}) as Dictionary
	for id in NPCS.keys():
		var npc_id: String = String(id)
		var info: Dictionary = NPCS[npc_id] as Dictionary
		var sched: Array = info.get("sched", []) as Array
		var spot: String = String(sched[0]) if sched.size() > 0 else "market"
		var p: Vector2 = _landmark_pos(lm, spot)
		npc_pos[npc_id] = p
		_target_pos[npc_id] = p
	while orders.size() < 3:
		orders.append(_make_order())

func _landmark_pos(lm: Dictionary, key: String) -> Vector2:
	var mapped: String = key
	var offset: Vector2 = Vector2.ZERO
	if key == "pier":
		mapped = "pier_pos"
		offset = Vector2(-28.0, -36.0)
	elif key == "market":
		mapped = "stall"
		offset = Vector2(36.0, 48.0)
	elif key == "farmside":
		mapped = "spawn"
		offset = Vector2(88.0, 42.0)
	elif key == "forge":
		offset = Vector2(-38.0, 44.0)
	elif key == "nbench":
		offset = Vector2(0.0, 36.0)
	elif key == "stall":
		offset = Vector2(0.0, 34.0)
	if lm.has(mapped):
		var v: Variant = lm[mapped]
		if v is Vector2:
			return (v as Vector2) + offset
		if v is Array and (v as Array).size() >= 2:
			var a: Array = v as Array
			return Vector2(float(a[0]), float(a[1])) + offset
	if lm.has("spawn") and lm["spawn"] is Vector2:
		return (lm["spawn"] as Vector2) + Vector2(60.0, 30.0)
	return Vector2(960.0, 760.0)

func on_new_day() -> void:
	talked_today.clear()
	gifted_today.clear()
	while orders.size() < 3:
		orders.append(_make_order())

func add_stat(key: String, amount: int = 1, set_max: bool = false) -> void:
	if not stats.has(key):
		stats[key] = 0
	var cur: int = int(stats[key])
	if set_max:
		stats[key] = maxi(cur, amount)
	else:
		stats[key] = cur + amount

func get_hearts(npc_id: String) -> int:
	return clampi(int(friendship.get(npc_id, 0)) / 50, 0, 10)

func get_damage_bonus() -> float:
	var h: int = get_hearts("marco")
	if h >= 6:
		return 8.0
	if h >= 2:
		return 4.0
	return 0.0

func get_hp_bonus() -> float:
	var h: int = get_hearts("nana")
	if h >= 5:
		return 30.0
	if h >= 2:
		return 15.0
	return 0.0

func get_gold_multiplier() -> float:
	return 1.15 if get_hearts("kiki") >= 3 else 1.0

func get_seed_discount() -> float:
	return 0.88 if get_hearts("mira") >= 3 else 1.0

func get_nearest_npc(player_pos: Vector2, max_dist: float = 88.0) -> String:
	var best: String = ""
	var best_d: float = max_dist
	for id in npc_pos.keys():
		var npc_id: String = String(id)
		var p: Vector2 = npc_pos[npc_id] as Vector2
		var d: float = player_pos.distance_to(p)
		if d <= best_d:
			best_d = d
			best = npc_id
	return best

func talk_to(npc_id: String, day: int) -> Dictionary:
	var info: Dictionary = NPCS.get(npc_id, {}) as Dictionary
	var nm: String = String(info.get("name", "Villager"))
	var hearts: int = get_hearts(npc_id)
	var gained: int = 0
	var reward_msg: String = ""
	if not talked_today.has(npc_id):
		talked_today[npc_id] = true
		gained = 8
		friendship[npc_id] = int(friendship.get(npc_id, 0)) + gained
		var old_h: int = hearts
		hearts = get_hearts(npc_id)
		if hearts > old_h:
			reward_msg = "%s's heart grew! (%d hearts)" % [nm, hearts]
	var lines: Array = [
		"Morning, sailor! The tide's kind today.",
		"Good to see you, %s." % nm,
		"Have you tried the market yet?",
		"The grotto hums beneath us...",
		"Bring me something tasty sometime!",
	]
	var line: String = String(lines[(day + npc_id.length()) % lines.size()])
	return {"line": "%s: %s" % [nm, line], "hearts": hearts, "gained_pts": gained, "reward_msg": reward_msg}

func gift_to(npc_id: String, item_id: String, inv: Dictionary) -> Dictionary:
	if gifted_today.has(npc_id):
		return {"ok": false, "line": "Already gifted today.", "hearts": get_hearts(npc_id), "pts": 0}
	if int(inv.get(item_id, 0)) <= 0:
		return {"ok": false, "line": "You don't have that.", "hearts": get_hearts(npc_id), "pts": 0}
	var info: Dictionary = NPCS.get(npc_id, {}) as Dictionary
	var loves: Array = info.get("loves", []) as Array
	var likes: Array = info.get("likes", []) as Array
	var pts: int = 10
	var react: String = "Thanks, I suppose."
	if loves.has(item_id):
		pts = 40
		react = "Oh! This is my favorite!"
	elif likes.has(item_id):
		pts = 22
		react = "How thoughtful, thank you!"
	inv[item_id] = int(inv.get(item_id, 0)) - 1
	gifted_today[npc_id] = true
	friendship[npc_id] = int(friendship.get(npc_id, 0)) + pts
	var nm: String = String(info.get("name", "Villager"))
	return {"ok": true, "line": "%s: %s" % [nm, react], "hearts": get_hearts(npc_id), "pts": pts}

func get_quests() -> Array:
	var out: Array = []
	for q in QUEST_DEFS:
		var qd: Dictionary = q as Dictionary
		var qid: String = String(qd.get("id", ""))
		var key: String = String(qd.get("stat_key", ""))
		var goal: int = int(qd.get("goal", 1))
		var prog: int = clampi(int(stats.get(key, 0)), 0, goal)
		var claimed: bool = claimed_quests.has(qid)
		out.append({
			"id": qid, "title": String(qd.get("title", "")), "desc": String(qd.get("desc", "")),
			"progress": prog, "goal": goal, "can_claim": (prog >= goal and not claimed), "claimed": claimed,
			"gold_reward": int(qd.get("gold_reward", 0)), "xp_reward": int(qd.get("xp_reward", 0)),
		})
	return out

func claim_quest(quest_id: String) -> Dictionary:
	if claimed_quests.has(quest_id):
		return {"ok": false, "gold": 0, "xp": 0, "title": ""}
	for q in QUEST_DEFS:
		var qd: Dictionary = q as Dictionary
		if String(qd.get("id", "")) == quest_id:
			var key: String = String(qd.get("stat_key", ""))
			var goal: int = int(qd.get("goal", 1))
			if int(stats.get(key, 0)) < goal:
				return {"ok": false, "gold": 0, "xp": 0, "title": ""}
			claimed_quests[quest_id] = true
			return {"ok": true, "gold": int(qd.get("gold_reward", 0)), "xp": int(qd.get("xp_reward", 0)), "title": String(qd.get("title", ""))}
	return {"ok": false, "gold": 0, "xp": 0, "title": ""}

func _make_order() -> Dictionary:
	_order_counter += 1
	var npc_ids: Array = NPCS.keys()
	var npc_id: String = String(npc_ids[_rng.randi_range(0, npc_ids.size() - 1)])
	var item: String = String(ORDER_ITEMS[_rng.randi_range(0, ORDER_ITEMS.size() - 1)])
	var qty: int = _rng.randi_range(2, 5)
	var gold: int = qty * _rng.randi_range(18, 34)
	var xp: int = qty * 6
	var note: String = String(ORDER_NOTES[_rng.randi_range(0, ORDER_NOTES.size() - 1)])
	return {"npc": npc_id, "item": item, "qty": qty, "gold": gold, "xp": xp, "note": note}

func get_orders(inv: Dictionary) -> Array:
	var out: Array = []
	for o in orders:
		var od: Dictionary = o as Dictionary
		var item: String = String(od.get("item", ""))
		var qty: int = int(od.get("qty", 1))
		var have: int = int(inv.get(item, 0))
		out.append({
			"npc": String(od.get("npc", "")), "item": item, "qty": qty,
			"gold": int(od.get("gold", 0)), "xp": int(od.get("xp", 0)), "note": String(od.get("note", "")),
			"have": have, "can_complete": have >= qty,
		})
	return out

func complete_order(index: int, inv: Dictionary) -> Dictionary:
	if index < 0 or index >= orders.size():
		return {"ok": false, "gold": 0, "npc": "", "pts": 0}
	var od: Dictionary = orders[index] as Dictionary
	var item: String = String(od.get("item", ""))
	var qty: int = int(od.get("qty", 1))
	if int(inv.get(item, 0)) < qty:
		return {"ok": false, "gold": 0, "npc": String(od.get("npc", "")), "pts": 0}
	inv[item] = int(inv.get(item, 0)) - qty
	var npc_id: String = String(od.get("npc", ""))
	friendship[npc_id] = int(friendship.get(npc_id, 0)) + 25
	var gold: int = int(od.get("gold", 0))
	orders[index] = _make_order()
	return {"ok": true, "gold": gold, "npc": npc_id, "pts": 25}

func update(delta: float, layout: Dictionary, time_of_day: float) -> void:
	var lm: Dictionary = layout.get("landmarks", {}) as Dictionary
	var norm_t: float = time_of_day / 24.0 if time_of_day > 1.0 else time_of_day
	var t: float = clampf(norm_t, 0.0, 1.0)
	for id in NPCS.keys():
		var npc_id: String = String(id)
		var info: Dictionary = NPCS[npc_id] as Dictionary
		var sched: Array = info.get("sched", []) as Array
		if sched.size() == 0:
			continue
		var idx: int = int(floor(t * float(sched.size()))) % sched.size()
		var spot: String = String(sched[idx])
		var target: Vector2 = _landmark_pos(lm, spot)
		_target_pos[npc_id] = target
		var cur: Vector2 = npc_pos.get(npc_id, target) as Vector2
		var step: float = 60.0 * delta
		npc_pos[npc_id] = cur.move_toward(target, step)

func _ell(c: CanvasItem, center: Vector2, rx: float, ry: float, col: Color) -> void:
	var pts: PackedVector2Array = PackedVector2Array()
	for i in range(12):
		var a: float = TAU * float(i) / 12.0
		pts.append(center + Vector2(cos(a) * rx, sin(a) * ry))
	c.draw_colored_polygon(pts, col)

func append_draw_entities(extras: Array, canvas: Node2D, game_time: float) -> void:
	var font: Font = ThemeDB.fallback_font
	for id in npc_pos.keys():
		var npc_id: String = String(id)
		var info: Dictionary = NPCS.get(npc_id, {}) as Dictionary
		var p: Vector2 = npc_pos[npc_id] as Vector2
		var shirt: Color = info.get("shirt", Color(0.8, 0.8, 0.8)) as Color
		var hat: Color = info.get("hat", Color(0.9, 0.9, 0.9)) as Color
		var nm: String = String(info.get("name", npc_id))
		var untalked: bool = not talked_today.has(npc_id)
		var phase: float = float(npc_id.length()) * 1.3
		extras.append({
			"y": p.y,
			"cb": func() -> void:
				var bob: float = sin(game_time * 3.0 + phase) * 1.5
				_ell(canvas, p + Vector2(0.0, 2.0), 13.0, 5.5, Color(0.04, 0.03, 0.08, 0.34))
				# Legs
				canvas.draw_rect(Rect2(p + Vector2(-6.0, -10.0), Vector2(4.5, 11.0)), Color(0.22, 0.20, 0.26))
				canvas.draw_rect(Rect2(p + Vector2(1.5, -10.0), Vector2(4.5, 11.0)), Color(0.22, 0.20, 0.26))
				# Torso
				canvas.draw_rect(Rect2(p + Vector2(-9.0, -28.0 + bob), Vector2(18.0, 20.0)), shirt)
				canvas.draw_rect(Rect2(p + Vector2(-9.0, -28.0 + bob), Vector2(18.0, 20.0)), shirt.darkened(0.32), false, 1.5)
				# Head
				_ell(canvas, p + Vector2(0.0, -35.0 + bob), 8.5, 8.0, Color(0.92, 0.76, 0.62))
				_ell(canvas, p + Vector2(-3.0, -34.5 + bob), 1.4, 1.4, Color(0.14, 0.12, 0.16))
				_ell(canvas, p + Vector2(3.0, -34.5 + bob), 1.4, 1.4, Color(0.14, 0.12, 0.16))
				# Hat
				_ell(canvas, p + Vector2(0.0, -41.5 + bob), 11.0, 4.0, hat.darkened(0.18))
				_ell(canvas, p + Vector2(0.0, -43.5 + bob), 7.5, 5.0, hat)
				# Nameplate
				canvas.draw_string(font, p + Vector2(-24.0, -52.0 + bob), nm, HORIZONTAL_ALIGNMENT_CENTER, 48.0, 11, Color(1.0, 0.96, 0.86, 0.95))
				if untalked:
					var qbob: float = sin(game_time * 5.0 + phase) * 2.5
					_ell(canvas, p + Vector2(0.0, -64.0 + qbob), 6.0, 6.0, Color(1.0, 0.86, 0.24))
					canvas.draw_string(font, p + Vector2(-4.0, -60.0 + qbob), "!", HORIZONTAL_ALIGNMENT_CENTER, 8.0, 12, Color(0.22, 0.14, 0.04))
		})

func to_save_dict() -> Dictionary:
	return {
		"friendship": friendship.duplicate(true),
		"claimed_quests": claimed_quests.duplicate(true),
		"stats": stats.duplicate(true),
		"orders": orders.duplicate(true),
		"talked_today": talked_today.duplicate(true),
		"gifted_today": gifted_today.duplicate(true),
	}

func from_save_dict(d: Dictionary) -> void:
	var f: Variant = d.get("friendship", null)
	if f is Dictionary:
		for k in (f as Dictionary).keys():
			friendship[String(k)] = int((f as Dictionary)[k])
	var cq: Variant = d.get("claimed_quests", null)
	if cq is Dictionary:
		claimed_quests = (cq as Dictionary).duplicate(true)
	var st: Variant = d.get("stats", null)
	if st is Dictionary:
		for k in (st as Dictionary).keys():
			stats[String(k)] = int((st as Dictionary)[k])
	var od: Variant = d.get("orders", null)
	if od is Array:
		orders = (od as Array).duplicate(true)
	var tt: Variant = d.get("talked_today", null)
	if tt is Dictionary:
		talked_today = (tt as Dictionary).duplicate(true)
	var gt: Variant = d.get("gifted_today", null)
	if gt is Dictionary:
		gifted_today = (gt as Dictionary).duplicate(true)
	while orders.size() < 3:
		orders.append(_make_order())
