class_name BuildEditor extends RefCounted

const TILE_W: float = TideboundSaveDecoder.TILE_W
const TILE_H: float = TideboundSaveDecoder.TILE_H

const OUTDOOR_CATALOG: Array = [
	{"id": "soil", "name": "Soil", "cat": "Farm", "cost": 45, "w": 1, "h": 1},
	{"id": "sprink", "name": "Sprinkler", "cat": "Farm", "cost": 250, "w": 1, "h": 1},
	{"id": "sprink2", "name": "Sprinkler II", "cat": "Farm", "cost": 900, "w": 1, "h": 1},
	{"id": "scarecrow", "name": "Scarecrow", "cat": "Farm", "cost": 30, "w": 1, "h": 1},
	{"id": "coop", "name": "Coop", "cat": "Farm", "cost": 350, "w": 2, "h": 2},
	{"id": "barn", "name": "Barn", "cat": "Farm", "cost": 900, "w": 4, "h": 2},
	{"id": "trough", "name": "Trough", "cat": "Farm", "cost": 120, "w": 2, "h": 1},
	{"id": "oboard", "name": "Order Board", "cat": "Farm", "cost": 80, "w": 2, "h": 1},
	{"id": "beehive", "name": "Beehive", "cat": "Farm", "cost": 60, "w": 1, "h": 1},
	{"id": "jampot", "name": "Jam Pot", "cat": "Machines", "cost": 320, "w": 1, "h": 1},
	{"id": "press", "name": "Press", "cat": "Machines", "cost": 220, "w": 1, "h": 1},
	{"id": "vat", "name": "Vat", "cat": "Machines", "cost": 450, "w": 1, "h": 1},
	{"id": "loom", "name": "Loom", "cat": "Machines", "cost": 700, "w": 2, "h": 1},
	{"id": "mill", "name": "Mill", "cat": "Machines", "cost": 260, "w": 1, "h": 1},
	{"id": "cbin", "name": "Compost Bin", "cat": "Machines", "cost": 90, "w": 1, "h": 1},
	{"id": "cobble", "name": "Cobble", "cat": "Paths", "cost": 4, "w": 1, "h": 1},
	{"id": "brick", "name": "Brick", "cat": "Paths", "cost": 5, "w": 1, "h": 1},
	{"id": "plank", "name": "Plank", "cat": "Paths", "cost": 5, "w": 1, "h": 1},
	{"id": "dirt", "name": "Dirt", "cat": "Paths", "cost": 2, "w": 1, "h": 1},
	{"id": "sand", "name": "Sand", "cat": "Paths", "cost": 2, "w": 1, "h": 1},
	{"id": "pond", "name": "Pond", "cat": "Paths", "cost": 8, "w": 1, "h": 1},
	{"id": "bridge", "name": "Bridge", "cat": "Paths", "cost": 15, "w": 1, "h": 1},
	{"id": "fence", "name": "Fence", "cat": "Fences", "cost": 5, "w": 1, "h": 1},
	{"id": "wall", "name": "Wall", "cat": "Fences", "cost": 8, "w": 1, "h": 1},
	{"id": "hedge", "name": "Hedge", "cat": "Fences", "cost": 8, "w": 1, "h": 1},
	{"id": "gate", "name": "Gate", "cat": "Fences", "cost": 20, "w": 1, "h": 1},
	{"id": "arch", "name": "Arch", "cat": "Fences", "cost": 60, "w": 1, "h": 1},
	{"id": "tree", "name": "Tree", "cat": "Nature", "cost": 25, "w": 1, "h": 1},
	{"id": "pine", "name": "Pine", "cat": "Nature", "cost": 25, "w": 1, "h": 1},
	{"id": "palm", "name": "Palm", "cat": "Nature", "cost": 30, "w": 1, "h": 1},
	{"id": "blossom", "name": "Blossom", "cat": "Nature", "cost": 45, "w": 1, "h": 1},
	{"id": "citrus", "name": "Citrus", "cat": "Nature", "cost": 150, "w": 1, "h": 1},
	{"id": "tulip", "name": "Tulip", "cat": "Nature", "cost": 5, "w": 1, "h": 1},
	{"id": "daisy", "name": "Daisy", "cat": "Nature", "cost": 4, "w": 1, "h": 1},
	{"id": "sunflower", "name": "Sunflower", "cat": "Nature", "cost": 8, "w": 1, "h": 1},
	{"id": "torch", "name": "Torch", "cat": "Decor", "cost": 12, "w": 1, "h": 1},
	{"id": "lamp", "name": "Lamp", "cat": "Decor", "cost": 30, "w": 1, "h": 1},
	{"id": "lantern", "name": "Lantern", "cat": "Decor", "cost": 25, "w": 1, "h": 1},
	{"id": "campfire", "name": "Campfire", "cat": "Decor", "cost": 35, "w": 1, "h": 1},
	{"id": "bench", "name": "Bench", "cat": "Decor", "cost": 30, "w": 2, "h": 1},
	{"id": "well", "name": "Well", "cat": "Decor", "cost": 120, "w": 2, "h": 1},
	{"id": "fountain", "name": "Fountain", "cat": "Decor", "cost": 260, "w": 2, "h": 2},
	{"id": "chest", "name": "Chest", "cat": "Decor", "cost": 60, "w": 1, "h": 1},
	{"id": "shed", "name": "Shed", "cat": "Decor", "cost": 350, "w": 3, "h": 2},
	{"id": "greenhouse", "name": "Greenhouse", "cat": "Decor", "cost": 800, "w": 4, "h": 2},
	{"id": "gazebo", "name": "Gazebo", "cat": "Decor", "cost": 500, "w": 3, "h": 2},
	{"id": "cabin", "name": "Cabin", "cat": "Decor", "cost": 500, "w": 4, "h": 2},
]

const INDOOR_CATALOG: Array = [
	{"id": "bed", "name": "Bed", "cat": "Furniture", "cost": 150, "w": 2, "h": 2},
	{"id": "table", "name": "Table", "cat": "Furniture", "cost": 150, "w": 2, "h": 1},
	{"id": "chair", "name": "Chair", "cat": "Furniture", "cost": 60, "w": 1, "h": 1},
	{"id": "sofa", "name": "Sofa", "cat": "Furniture", "cost": 320, "w": 2, "h": 1},
	{"id": "bookshelf", "name": "Bookshelf", "cat": "Furniture", "cost": 260, "w": 2, "h": 1},
	{"id": "wardrobe", "name": "Wardrobe", "cat": "Furniture", "cost": 240, "w": 1, "h": 1},
	{"id": "radio", "name": "Radio", "cat": "Furniture", "cost": 110, "w": 1, "h": 1},
	{"id": "hammock", "name": "Hammock", "cat": "Furniture", "cost": 380, "w": 3, "h": 1},
	{"id": "aquarium", "name": "Aquarium", "cat": "Furniture", "cost": 350, "w": 2, "h": 1},
	{"id": "statue", "name": "Statue", "cat": "Furniture", "cost": 500, "w": 1, "h": 1},
	{"id": "rug_round", "name": "Round Rug", "cat": "Rugs", "cost": 120, "w": 2, "h": 2},
	{"id": "rug_long", "name": "Long Rug", "cat": "Rugs", "cost": 200, "w": 3, "h": 2},
	{"id": "lamp", "name": "Lamp", "cat": "Lighting", "cost": 90, "w": 1, "h": 1},
	{"id": "coral_lamp", "name": "Coral Lamp", "cat": "Lighting", "cost": 180, "w": 1, "h": 1},
	{"id": "plant", "name": "Plant", "cat": "Lighting", "cost": 50, "w": 1, "h": 1},
	{"id": "kadushi", "name": "Kadushi", "cat": "Lighting", "cost": 80, "w": 1, "h": 1},
]

static func get_catalog(is_house: bool) -> Array:
	return INDOOR_CATALOG if is_house else OUTDOOR_CATALOG

static func get_item_info(is_house: bool, item_id: String) -> Dictionary:
	for e: Dictionary in get_catalog(is_house):
		if String(e.get("id", "")) == item_id:
			return e
	return {}

static func get_categories(is_house: bool) -> Array[String]:
	var out: Array[String] = []
	for e: Dictionary in get_catalog(is_house):
		var c: String = String(e.get("cat", ""))
		if not out.has(c):
			out.append(c)
	out.append("Remove")
	return out

static func _is_ground_id(item_id: String) -> bool:
	return item_id in ["cobble", "brick", "plank", "dirt", "sand", "pond", "bridge"]

static func _is_farm_id(item_id: String) -> bool:
	return item_id == "soil"

static func _is_sprinkler_id(item_id: String) -> bool:
	return item_id == "sprink" or item_id == "sprink2"

static func _tile_origin(tx: int, ty: int) -> Vector2:
	return Vector2(float(tx) * TILE_W, float(ty) * TILE_H)

static func _tile_center(tx: int, ty: int) -> Vector2:
	return Vector2((float(tx) + 0.5) * TILE_W, (float(ty) + 0.5) * TILE_H)

static func _foot_pos(tx: int, ty: int, w: int, h: int) -> Vector2:
	return Vector2((float(tx) + float(w) * 0.5) * TILE_W, (float(ty) + float(h)) * TILE_H)

static func _deco_key(tx: int, ty: int) -> String:
	return "%d,%d" % [tx, ty]

static func _add_deco(raw_save: Dictionary, item_id: String, tx: int, ty: int) -> void:
	if not raw_save.has("deco") or not (raw_save["deco"] is Array):
		raw_save["deco"] = []
	var arr: Array = raw_save["deco"]
	arr.append({"t": item_id, "x": tx, "y": ty})

static func _remove_deco(raw_save: Dictionary, item_id: String, tx: int, ty: int) -> void:
	if not raw_save.has("deco") or not (raw_save["deco"] is Array):
		return
	var arr: Array = raw_save["deco"]
	for i: int in range(arr.size() - 1, -1, -1):
		var d: Dictionary = arr[i]
		if String(d.get("t", "")) == item_id and int(d.get("x", -1)) == tx and int(d.get("y", -1)) == ty:
			arr.remove_at(i)
			return

static func _bump_stats(raw_save: Dictionary, delta: int) -> void:
	if not raw_save.has("stats") or not (raw_save["stats"] is Dictionary):
		raw_save["stats"] = {}
	var st: Dictionary = raw_save["stats"]
	st["built"] = int(st.get("built", 0)) + delta

static func _blocked_outdoor(layout: Dictionary, tx: int, ty: int) -> bool:
	var bm: Dictionary = layout.get("block_map", {})
	if bm.has(TideboundSaveDecoder.gk(tx, ty)):
		return true
	var hb: Dictionary = layout.get("house_block", {})
	if hb.has(TideboundSaveDecoder.gk(tx, ty)):
		return true
	return false

static func can_place_outdoor(layout: Dictionary, item_id: String, tx: int, ty: int) -> Dictionary:
	var info: Dictionary = get_item_info(false, item_id)
	if info.is_empty():
		return {"ok": false, "reason": "Unknown item"}
	var w: int = int(info.get("w", 1))
	var h: int = int(info.get("h", 1))
	for dx: int in range(w):
		for dy: int in range(h):
			var cx: int = tx + dx
			var cy: int = ty + dy
			if cx < 0 or cy < 0:
				return {"ok": false, "reason": "Out of bounds"}
			if _blocked_outdoor(layout, cx, cy):
				return {"ok": false, "reason": "Blocked"}
			var wp: Vector2 = _tile_center(cx, cy)
			if TideboundSaveDecoder.sample_coast(layout, wp) > 0.5:
				return {"ok": false, "reason": "In water"}
	return {"ok": true, "reason": ""}

static func place_outdoor(layout: Dictionary, raw_save: Dictionary, item_id: String, tx: int, ty: int) -> Dictionary:
	var chk: Dictionary = can_place_outdoor(layout, item_id, tx, ty)
	if not bool(chk.get("ok", false)):
		return {"ok": false, "reason": String(chk.get("reason", "")), "cost": 0}
	var info: Dictionary = get_item_info(false, item_id)
	var cost: int = int(info.get("cost", 0))
	var w: int = int(info.get("w", 1))
	var h: int = int(info.get("h", 1))
	var pos: Vector2 = _tile_origin(tx, ty)
	var key: int = TideboundSaveDecoder.gk(tx, ty)
	if _is_ground_id(item_id):
		var gt: Array = layout.get("ground_tiles", [])
		gt.append({"t": item_id, "x": tx, "y": ty, "v": 0, "r": 0, "pos": pos})
		layout["ground_tiles"] = gt
		if item_id == "pond":
			var pm: Dictionary = layout.get("pond_map", {})
			pm[key] = true
			layout["pond_map"] = pm
		elif item_id == "bridge":
			var bm: Dictionary = layout.get("bridge_map", {})
			bm[key] = true
			layout["bridge_map"] = bm
	elif _is_farm_id(item_id):
		var fp: Array = layout.get("farm_plots", [])
		var nid: int = fp.size()
		fp.append({"id": nid, "x": tx, "y": ty, "pos": pos, "crop": "", "timer": 0.0, "watered": false, "stage": 0, "big": 0})
		layout["farm_plots"] = fp
	elif _is_sprinkler_id(item_id):
		var sp: Array = layout.get("sprinklers", [])
		sp.append({"t": item_id, "x": tx, "y": ty, "pos": pos, "range": 1 if item_id == "sprink" else 2})
		layout["sprinklers"] = sp
	else:
		var objs: Array = layout.get("objects", [])
		var meta: Dictionary = TideboundSaveDecoder.get_deco_meta(item_id)
		var obj: Dictionary = {
			"t": item_id, "x": tx, "y": ty, "w": w, "h": h, "v": 0, "r": 0,
			"pos": pos, "foot_pos": _foot_pos(tx, ty, w, h),
			"block": bool(meta.get("block", true)), "cat": String(meta.get("cat", "")),
			"home": bool(meta.get("home", false)), "mach": bool(meta.get("mach", false)),
			"join": bool(meta.get("join", false)), "join_mask": 0,
			"bridge": bool(meta.get("bridge", false)), "flat": bool(meta.get("flat", false)),
			"glow": bool(meta.get("glow", false)),
		}
		objs.append(obj)
		layout["objects"] = objs
		if bool(obj["block"]):
			var bm2: Dictionary = layout.get("block_map", {})
			for dx: int in range(w):
				for dy: int in range(h):
					bm2[TideboundSaveDecoder.gk(tx + dx, ty + dy)] = true
			layout["block_map"] = bm2
	_add_deco(raw_save, item_id, tx, ty)
	_bump_stats(raw_save, 1)
	recompute_join_masks(layout)
	return {"ok": true, "reason": "", "cost": cost}

static func remove_outdoor(layout: Dictionary, raw_save: Dictionary, tx: int, ty: int) -> Dictionary:
	var key: int = TideboundSaveDecoder.gk(tx, ty)
	var objs: Array = layout.get("objects", [])
	for i: int in range(objs.size() - 1, -1, -1):
		var o: Dictionary = objs[i]
		var ox: int = int(o.get("x", 0))
		var oy: int = int(o.get("y", 0))
		var ow: int = int(o.get("w", 1))
		var oh: int = int(o.get("h", 1))
		if tx >= ox and tx < ox + ow and ty >= oy and ty < oy + oh:
			var rid: String = String(o.get("t", ""))
			objs.remove_at(i)
			layout["objects"] = objs
			if bool(o.get("block", false)):
				var bm: Dictionary = layout.get("block_map", {})
				for dx: int in range(ow):
					for dy: int in range(oh):
						bm.erase(TideboundSaveDecoder.gk(ox + dx, oy + dy))
				layout["block_map"] = bm
			_remove_deco(raw_save, rid, ox, oy)
			_bump_stats(raw_save, -1)
			recompute_join_masks(layout)
			var info: Dictionary = get_item_info(false, rid)
			return {"ok": true, "removed_id": rid, "refund": int(info.get("cost", 0)) / 2}
	var sp: Array = layout.get("sprinklers", [])
	for i: int in range(sp.size() - 1, -1, -1):
		var s: Dictionary = sp[i]
		if int(s.get("x", -1)) == tx and int(s.get("y", -1)) == ty:
			var rid2: String = String(s.get("t", ""))
			sp.remove_at(i)
			layout["sprinklers"] = sp
			_remove_deco(raw_save, rid2, tx, ty)
			_bump_stats(raw_save, -1)
			var info2: Dictionary = get_item_info(false, rid2)
			return {"ok": true, "removed_id": rid2, "refund": int(info2.get("cost", 0)) / 2}
	var fp: Array = layout.get("farm_plots", [])
	for i: int in range(fp.size() - 1, -1, -1):
		var p: Dictionary = fp[i]
		if int(p.get("x", -1)) == tx and int(p.get("y", -1)) == ty:
			fp.remove_at(i)
			layout["farm_plots"] = fp
			_remove_deco(raw_save, "soil", tx, ty)
			_bump_stats(raw_save, -1)
			var info3: Dictionary = get_item_info(false, "soil")
			return {"ok": true, "removed_id": "soil", "refund": int(info3.get("cost", 0)) / 2}
	var gt: Array = layout.get("ground_tiles", [])
	for i: int in range(gt.size() - 1, -1, -1):
		var g: Dictionary = gt[i]
		if int(g.get("x", -1)) == tx and int(g.get("y", -1)) == ty:
			var rid4: String = String(g.get("t", ""))
			gt.remove_at(i)
			layout["ground_tiles"] = gt
			if rid4 == "pond":
				var pm: Dictionary = layout.get("pond_map", {})
				pm.erase(key)
				layout["pond_map"] = pm
			elif rid4 == "bridge":
				var bm2: Dictionary = layout.get("bridge_map", {})
				bm2.erase(key)
				layout["bridge_map"] = bm2
			_remove_deco(raw_save, rid4, tx, ty)
			_bump_stats(raw_save, -1)
			var info4: Dictionary = get_item_info(false, rid4)
			return {"ok": true, "removed_id": rid4, "refund": int(info4.get("cost", 0)) / 2}
	return {"ok": false, "removed_id": "", "refund": 0}

static func _house_room_size(layout: Dictionary) -> Vector2i:
	var rs: Variant = layout.get("house_room_size", Vector2i(10, 7))
	if rs is Vector2i:
		return rs
	return Vector2i(10, 7)

static func can_place_indoor(layout: Dictionary, item_id: String, tx: int, ty: int) -> Dictionary:
	var info: Dictionary = get_item_info(true, item_id)
	if info.is_empty():
		return {"ok": false, "reason": "Unknown item"}
	var rs: Vector2i = _house_room_size(layout)
	var w: int = int(info.get("w", 1))
	var h: int = int(info.get("h", 1))
	if tx < 0 or ty < 0 or tx + w > rs.x or ty + h > rs.y:
		return {"ok": false, "reason": "Out of room"}
	var placed: Array = layout.get("house_placed", [])
	for dx: int in range(w):
		for dy: int in range(h):
			var cx: int = tx + dx
			var cy: int = ty + dy
			for p: Dictionary in placed:
				var px: int = int(p.get("x", 0))
				var py: int = int(p.get("y", 0))
				var pw: int = int(p.get("w", 1))
				var ph: int = int(p.get("h", 1))
				if cx >= px and cx < px + pw and cy >= py and cy < py + ph:
					return {"ok": false, "reason": "Occupied"}
	return {"ok": true, "reason": ""}

static func place_indoor(layout: Dictionary, raw_save: Dictionary, item_id: String, tx: int, ty: int) -> Dictionary:
	var chk: Dictionary = can_place_indoor(layout, item_id, tx, ty)
	if not bool(chk.get("ok", false)):
		return {"ok": false, "reason": String(chk.get("reason", "")), "cost": 0}
	var info: Dictionary = get_item_info(true, item_id)
	var w: int = int(info.get("w", 1))
	var h: int = int(info.get("h", 1))
	var is_rug: bool = item_id == "rug_round" or item_id == "rug_long"
	var placed: Array = layout.get("house_placed", [])
	placed.append({
		"t": item_id, "x": tx, "y": ty, "w": w, "h": h, "r": 0,
		"rug": is_rug, "block": not is_rug,
	})
	layout["house_placed"] = placed
	_add_deco(raw_save, item_id, tx, ty)
	_bump_stats(raw_save, 1)
	return {"ok": true, "reason": "", "cost": int(info.get("cost", 0))}

static func remove_indoor(layout: Dictionary, raw_save: Dictionary, tx: int, ty: int) -> Dictionary:
	var placed: Array = layout.get("house_placed", [])
	for i: int in range(placed.size() - 1, -1, -1):
		var p: Dictionary = placed[i]
		var px: int = int(p.get("x", 0))
		var py: int = int(p.get("y", 0))
		var pw: int = int(p.get("w", 1))
		var ph: int = int(p.get("h", 1))
		if tx >= px and tx < px + pw and ty >= py and ty < py + ph:
			var rid: String = String(p.get("t", ""))
			if rid == "bed":
				var beds: int = 0
				for q: Dictionary in placed:
					if String(q.get("t", "")) == "bed":
						beds += 1
				if beds <= 1:
					return {"ok": false, "removed_id": "", "refund": 0}
			placed.remove_at(i)
			layout["house_placed"] = placed
			_remove_deco(raw_save, rid, px, py)
			_bump_stats(raw_save, -1)
			var info: Dictionary = get_item_info(true, rid)
			return {"ok": true, "removed_id": rid, "refund": int(info.get("cost", 0)) / 2}
	return {"ok": false, "removed_id": "", "refund": 0}

static func recompute_join_masks(layout: Dictionary) -> void:
	var objs: Array = layout.get("objects", [])
	var lookup: Dictionary = {}
	for o: Dictionary in objs:
		if bool(o.get("join", false)):
			lookup[TideboundSaveDecoder.gk(int(o.get("x", 0)), int(o.get("y", 0)))] = o
	for o: Dictionary in objs:
		if not bool(o.get("join", false)):
			continue
		var x: int = int(o.get("x", 0))
		var y: int = int(o.get("y", 0))
		var mask: int = 0
		if lookup.has(TideboundSaveDecoder.gk(x + 1, y)):
			mask |= 1
		if lookup.has(TideboundSaveDecoder.gk(x - 1, y)):
			mask |= 2
		if lookup.has(TideboundSaveDecoder.gk(x, y - 1)):
			mask |= 4
		if lookup.has(TideboundSaveDecoder.gk(x, y + 1)):
			mask |= 8
		o["join_mask"] = mask

func draw_build_overlay(canvas: Node2D, layout: Dictionary, is_house: bool, hover_tile: Vector2i, selected_id: String, remove_mode: bool, game_time: float) -> void:
	if canvas == null:
		return
	var w: int = 1
	var h: int = 1
	if selected_id != "" and not remove_mode:
		var info: Dictionary = get_item_info(is_house, selected_id)
		if not info.is_empty():
			w = int(info.get("w", 1))
			h = int(info.get("h", 1))
	var ok: bool = true
	if remove_mode:
		ok = true
	elif selected_id != "":
		var chk: Dictionary = can_place_indoor(layout, selected_id, hover_tile.x, hover_tile.y) if is_house else can_place_outdoor(layout, selected_id, hover_tile.x, hover_tile.y)
		ok = bool(chk.get("ok", false))
	var col: Color = Color(0.25, 0.9, 0.35, 0.45) if ok else Color(0.95, 0.25, 0.25, 0.45)
	var edge: Color = Color(0.35, 1.0, 0.45, 0.95) if ok else Color(1.0, 0.3, 0.3, 0.95)
	if is_house:
		var origin: Vector2 = IsoRenderer.get_house_origin(layout)
		var ts: float = IsoRenderer.house_tile_size()
		var rect: Rect2 = Rect2(origin + Vector2(float(hover_tile.x) * ts, float(hover_tile.y) * ts), Vector2(float(w) * ts, float(h) * ts))
		canvas.draw_rect(rect, col, true)
		canvas.draw_rect(rect, edge, false, 2.0)
		if remove_mode:
			_draw_x(canvas, rect, Color(1.0, 0.2, 0.2, 0.95))
	else:
		var rect2: Rect2 = Rect2(Vector2(float(hover_tile.x) * TILE_W, float(hover_tile.y) * TILE_H), Vector2(float(w) * TILE_W, float(h) * TILE_H))
		canvas.draw_rect(rect2, col, true)
		canvas.draw_rect(rect2, edge, false, 2.0)
		if remove_mode:
			_draw_x(canvas, rect2, Color(1.0, 0.2, 0.2, 0.95))
	var pulse: float = 0.5 + 0.5 * sin(game_time * 4.0)
	if not remove_mode and selected_id != "":
		var c: Color = Color(1.0, 1.0, 1.0, 0.15 + 0.2 * pulse)
		if is_house:
			var o2: Vector2 = IsoRenderer.get_house_origin(layout)
			var ts2: float = IsoRenderer.house_tile_size()
			var r3: Rect2 = Rect2(o2 + Vector2(float(hover_tile.x) * ts2, float(hover_tile.y) * ts2), Vector2(float(w) * ts2, float(h) * ts2))
			canvas.draw_rect(r3.grow(2.0), c, false, 2.0)
		else:
			var r4: Rect2 = Rect2(Vector2(float(hover_tile.x) * TILE_W, float(hover_tile.y) * TILE_H), Vector2(float(w) * TILE_W, float(h) * TILE_H))
			canvas.draw_rect(r4.grow(2.0), c, false, 2.0)

func _draw_x(canvas: Node2D, rect: Rect2, col: Color) -> void:
	var p1: Vector2 = rect.position
	var p2: Vector2 = rect.position + rect.size
	var p3: Vector2 = Vector2(rect.position.x + rect.size.x, rect.position.y)
	var p4: Vector2 = Vector2(rect.position.x, rect.position.y + rect.size.y)
	canvas.draw_line(p1, p2, col, 3.0)
	canvas.draw_line(p3, p4, col, 3.0)
