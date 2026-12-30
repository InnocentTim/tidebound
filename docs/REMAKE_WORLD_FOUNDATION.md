# Tidebound Remake — World Foundation Charter

**Status:** Approved direction / discovery and extraction in progress  
**Working branch:** `remake/world-foundation`  
**Reference implementation:** `batch-6/visual-restoration-harbor`  
**Visual target:** Premium handcrafted hybrid pixel art  
**Scope:** Rebuild the game foundation and world presentation while preserving Tidebound's identity, content, mechanics, and player progression.

## Decision

Tidebound should move toward a clean remake rather than continuing to stack major new systems onto the legacy web implementation. The current game remains the canonical reference implementation during discovery and migration. It must not be deleted, overwritten, or treated as disposable.

The repository already contains an early Godot 4 project under `godot/` with scenes, player controls, world data, save decoding, touch controls, farm life, NPC quests, Grotto systems, water and atmosphere shaders, and tile assets. The remake should audit and evaluate this foundation before deciding what to keep, replace, or expand. Do not assume the Godot prototype is production-ready.

## Preservation contract

Before migration, create a versioned Game Bible and content catalogue that records:

1. **World and lore:** setting, chronology, regions, island identities, factions, mysteries, important events, terminology, environmental storytelling, and unresolved narrative threads.
2. **Characters:** player identity/roles, NPCs, relationships, schedules, dialogue, quest links, and unlock conditions.
3. **Creatures and encounters:** monster and animal catalogue, habitats, behavior, combat roles, drops, boss mechanics, encounter phases, and difficulty.
4. **Progression:** every skill, XP curve, level gate, mastery loop, unlock, collection, title, achievement, and prestige system.
5. **Items and economy:** equipment, tools, rods, weapons, armor, crafting recipes, resources, consumables, shops, currencies, drops, and trade rules.
6. **World mechanics:** movement, interaction, farming, fishing, gathering, crafting, building, terrain, water, boats, exploration, combat, dungeons, Grotto, Titan, and multiplayer.
7. **Player-owned world:** island ownership, decoration, house interiors, movable pier, parcel cluster, permissions, visitor behavior, save boundaries, and competitions.
8. **Technical contracts:** save fields, IDs, network messages, authority rules, coordinate systems, interaction anchors, animation intent, and asset references.

Every entry must be labelled **implemented**, **partially implemented**, **designed but not implemented**, or **unknown / needs confirmation**. Distinguish observed code behavior from intended design. Never invent missing lore or silently convert a proposal into canon.

## Existing source map for extraction

### Product and design canon
- `docs/PRODUCT_DIRECTION.md` — product pillars, fishing, island community, competition, terrain, visual direction, and QA principles.
- `docs/ART_DIRECTION.md` — premium handcrafted pixel-art rules and harbor visual benchmark.
- `docs/TERRAIN_SCULPTING.md` — approved sculpting design and implementation limits.

### Legacy web game systems to catalogue
- Lore, NPCs, relationships, quests: `src/tale.js`, `src/npc.js`, `src/love.js`, `src/lovedata.js`, `src/people.js`, `src/persons.js`, `src/guide.js`, `src/goals.js`.
- Skills and progression: `src/skills.js`, `src/master.js`, `src/hero.js`, `src/hero2.js`, `src/rare.js`, `src/hoard.js`, `src/museum.js`.
- Creatures, combat, bosses: `src/foes.js`, `src/fight.js`, `src/bosses.js`, `src/titan.js`, `src/dungeon.js`, `src/raid.js`, `src/deep.js`, `src/deepdata.js`.
- Fishing and natural world: `src/fish.js`, `src/fish2.js`, `src/fishdata.js`, `src/isle.js`, `src/island.js`, `src/land.js`, `src/landdata.js`, `src/tides.js`, `src/lush.js`.
- Items, crafting, farming, building: `src/gear.js`, `src/brew.js`, `src/brewdata.js`, `src/farm.js`, `src/build.js`, `src/garden.js`, `src/house.js`, `src/furnish.js`, `src/pack.js`, `src/shoplist.js`.
- Multiplayer, saves, player state: `src/coop.js`, `src/online.js`, `src/players.js`, `src/world.js`, `src/secrets.js`.

### Existing Godot foundation to audit
- Project and scenes: `godot/project.godot`, `godot/scenes/Main.tscn`, `godot/scenes/TestWorld.tscn`.
- Runtime: `godot/scripts/main.gd`, `player_controller.gd`, `world_data.gd`, `save_decoder.gd`, `touch_controls.gd`, `build_editor.gd`.
- Gameplay prototypes: `farm_life.gd`, `npc_quests.gd`, `grotto_system.gd`, `auth_client.gd`, `scripts/data/crop_data.gd`.
- Rendering: `godot/shaders/water.gdshader`, `godot/shaders/atmosphere.gdshader`, `godot/tilesets/overworld_tileset.tres`.

## Remake architecture principles

- Build around data-driven definitions for creatures, items, skills, recipes, NPCs, quests, regions, encounters, and loot tables. Keep content separate from presentation and runtime logic.
- Use stable content IDs so legacy saves and future content updates can map reliably.
- Define one authoritative world-state model for terrain, water, collision, navigation, building support, and interaction.
- Treat multiplayer ownership and permissions as server-authoritative. A visitor's progression and inventory remain their own.
- Target mobile and desktop from the start; touch controls and performance budgets are first-class requirements.
- Design rendering for premium hybrid pixel art: authored crisp sprites and clusters over richer layered environments, with consistent lighting, depth, silhouettes, and material language.
- Keep simulation, collision, and interaction coordinates independent of visual pixel density.
- Make import/migration repeatable and testable. Never rely on manual copying of content between projects.

## New-world vertical slice

The first remake milestone is a small, complete, playable harbor region, not a giant empty map. It should establish:
- A coherent island shoreline, ocean, beach, vegetation, paths, pier, boats, and a readable harbor settlement.
- A player character with all-direction movement, responsive animation, camera follow, interaction, and mobile controls.
- At least one NPC with dialogue and a small quest loop.
- One gatherable resource, one craftable item, and one meaningful progression reward.
- Natural fishing from the shoreline/pier using the player's rod, with catch data and inventory integration.
- A creature encounter with readable behavior and combat feedback if combat is included in the slice scope.
- Save/load of player and world state.
- A content pipeline proving that legacy definitions can be imported without hardcoding each object into the scene.

## Migration sequence and gates

### Gate A — Complete discovery
Produce the Game Bible, content catalogue, mechanics specifications, data schema inventory, asset inventory, and a list of contradictions/unknowns. No broad legacy feature expansion during this gate; critical crash fixes may continue only where needed to keep the reference build usable.

### Gate B — Engine and architecture decision
Audit the existing Godot prototype against mobile performance, multiplayer needs, content tooling, save migration, rendering quality, and build/deployment requirements. Retain or replace individual pieces based on evidence. Do not rewrite the whole prototype merely for stylistic consistency.

### Gate C — Art and world benchmark
Create a production-quality harbor scene and player character in-engine. Verify scale, animation, lighting, water, terrain materials, depth sorting, UI and touch interactions on phone-sized and desktop displays.

### Gate D — Content import proof
Import representative legacy content in data-driven form: a role/class definition if the existing game has one, a monster, an NPC, an item, a skill, a recipe, a fish species, and a quest. Prove stable IDs, localization-ready text, save compatibility mapping, and runtime behavior.

### Gate E — Playable vertical slice
Complete the harbor loop, persistence, mobile input, and automated QA. Compare the new slice with the reference game for identity and intended mechanics.

### Gate F — Progressive world migration
Expand regions, lore, roles, creatures, systems, social play, and endgame only after the slice passes quality gates. Keep the reference branch intact until migration coverage is demonstrated.

## Non-goals

- Do not discard the current game or its source data.
- Do not invent lore to fill gaps.
- Do not migrate bugs simply because they exist in the old implementation.
- Do not recreate legacy UI or visual limitations.
- Do not ship a beautiful static world with missing gameplay.
- Do not enable risky unfinished terrain editing in the reference game as a substitute for a complete terrain system in the remake.
- Do not deploy the remake to production before explicit approval and migration verification.

## Immediate discovery tasks

1. Read and classify all lore, NPC, quest, creature, boss, item, skill, fishing, crafting, world, and save definitions in the legacy source.
2. Inspect the Godot scenes and scripts to identify reusable foundations and missing systems.
3. Build machine-readable content manifests with stable IDs and source references.
4. Record conflicting or ambiguous rules for explicit design resolution.
5. Produce the first full Game Bible draft and an import mapping before major new-world implementation.
