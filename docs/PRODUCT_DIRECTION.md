# Tidebound — Product Direction

## North star

Tidebound is a living island-adventure MMO-lite: a personal island life with the long-term mastery and discovery of an old-school RPG, the warmth and creative ownership of a farming-life sim, and the magical atmosphere of a witchy fantasy adventure.

The island is not a lobby or a disposable plot. It is a player's home, public identity, creative project, and social anchor. The wider world supplies danger, mystery, progression, and prestige.

## Core pillars

1. **A home worth showing off.** Players shape their shoreline, move major structures, build and furnish distinctive homes, landscape, and create recognizable places. Visual quality must support pride, screenshots, tours, and fair island/house competitions.
2. **A four-part island community.** A home island can connect to three neighboring player parcels. Each parcel remains owned by its player; friends and guild members may be invited to live beside one another. Shared access is permission-based, not ownership transfer. The cluster should feel like one inhabited archipelago while preserving each player's identity and save.
3. **A living world with progression.** Skills, equipment, collections, rare discoveries, NPC relationships, quests, crafting, and exploration form a durable progression loop. Fishing is a first-class skill and collection pursuit, not a decorative minigame.
4. **Cooperation and competition.** Players can compete in island and house showcases, guild-versus-guild activities, Grotto completion ladders, and Titan records. Competition rewards skill, creativity, teamwork, and verified achievement.
5. **Lore with consequences.** The world needs a coherent history, mysteries, factions, memorable characters, and discoveries that change what players understand or can access. Lore should be delivered through play, not only exposition.

## Fishing design

- No fishing rack or fishing-spot furniture. Do not spend valuable island build space on it.
- Every player owns or can acquire a fishing rod; rods and upgrades are bought, earned, crafted, or discovered.
- Fishing begins from valid world geometry: natural shoreline, a movable pier, suitable decks, boats, and designated world locations.
- Water depth, biome/sea identity, time, weather, bait, rod, skill, and local fish density should influence species and catch quality.
- Fish schools should be natural environmental life, not target markers or orbiting UI props.
- Preserve the existing cast-distance and reeling skill loop where possible; improve its feedback and the meaning of location choice.
- Fishing on a friend's island should be possible where permissions allow, while catches and progression belong to the visiting player.

## Movable pier requirements

The pier is one complete structural object, not a fixed map landmark and not a fishing rack. Moving it must move its complete visual and functional assembly together, including deck, supports, lantern/sign details, mooring points, interaction points, NPC approach point, and any boat attachment.

Implementation must:
- Persist its placement in the island owner's save and restore legacy saves to the current default location.
- Validate shoreline/deck support, water access, island boundaries, collision, and access routes before committing a move.
- Keep fishing cast origins, mooring/boat logic, NPC navigation, spawn/travel points, and render anchors synchronized with the same authoritative transform.
- Replicate the owner's placement to visitors without allowing visitors to move it.
- Provide a safe undo/cancel path and prevent placement that strands players or blocks required routes.
- Avoid moving the pier when only its visual sprite is animated; gameplay and visuals must share one transform.

## The connected island cluster

The intended social layout is one home parcel plus up to three neighbor parcels, forming a four-part island community. A player may invite friends or guild members into available neighboring parcels. The model should distinguish:
- **Owner:** controls parcel layout, major structures, permissions, and access.
- **Resident/invitee:** appears as a neighbor and can use explicitly granted shared facilities.
- **Visitor:** can visit and interact with public activities, but cannot edit the owner's parcel.
- **Guild/friend relationship:** an invitation and social relationship, never implicit ownership.

Parcel placement, permissions, residency, and presence need server-authoritative persistence before this becomes a public feature.

## Competitive systems

### Island and house showcases
- Separate island and interior/house judging so one does not overwhelm the other.
- Use rotating themes and scheduled seasons.
- Score clear dimensions such as composition, theme, craftsmanship, originality, and visitor experience.
- Prevent simple spam-placement exploits; retain snapshots or a judged submission state for the contest window.
- Rewards should be prestigious cosmetics, titles, trophies, and showcase visibility. Avoid making contest rewards mandatory combat power.

### Guild versus guild
- Build as opt-in, scheduled or queue-based competitive activities with clear objectives and match records.
- Keep home parcels safe from direct griefing.
- Track team composition, result, season, and meaningful contribution; reward participation as well as victory.

### Grotto completion ladder
- Record server-verified clear times, floor/depth, party size, difficulty/modifiers, and season.
- Separate solo, group-size, and ruleset categories so comparisons are fair.
- Use fixed or versioned encounter rules and reject impossible client-submitted times.
- Preserve historical records when balance changes; identify the ruleset/version.

### Titan records
- Titan is the toughest boss and a long-term mastery target.
- Record verified clear time, party size, encounter version, and optionally damage/role contribution.
- Maintain personal bests, guild records, and global seasonal records.
- Make the record board legible in-world and in the UI; do not rely on untrusted client clocks.

## Visual direction

Premium hybrid craft: richer, more atmospheric environmental forms and water, with crisp authored detail where it adds clarity and character. Preserve Tidebound's warm island palette and handcrafted personality. Avoid indiscriminate smoothing, generic fantasy UI, noisy pixel density, and decorative markers that misrepresent gameplay.

The art system must make the hierarchy clear:
- Environment: depth, lighting, foliage, shoreline, water life, weather.
- Architecture: readable silhouettes, material variation, believable construction.
- Characters and creatures: expressive silhouettes and readable animation.
- Interaction: subtle, contextual feedback rather than permanent floating clutter.

## Controlled terrain sculpting

Island terrain editing will use **controlled sculpting brushes**, not unrestricted Minecraft-style voxel digging. Players shape natural land with Raise, Lower, and Smooth tools, with small/medium/large brush sizes and a clear preview before committing. The intended result is gentle hills, overlooks, terraces, cut-in coves, beaches, and connected lagoons that retain Tidebound's handcrafted visual identity.

The terrain system must use a compact editable height field over the existing authored island shape, three principal elevation bands with smooth transitions, deterministic brush falloff, sparse chunked save data, and chunk-local rendering updates. Water must respond to connected low areas and channels without a costly full fluid simulation. The island perimeter, critical structures, spawn points, navigation corridors, and parcel boundaries remain protected. Terrain, collision, navigation, structures, water, save state, and visitor replication must agree; a visual-only implementation is not acceptable.

See [TERRAIN_SCULPTING.md](TERRAIN_SCULPTING.md) for the design, staged delivery plan, and acceptance criteria.

## Build order and acceptance gates

### Gate 1 — Foundation and regressions
- Audit current save compatibility, build placement, island visits, fishing, boat/mooring, Grotto, and Titan flows.
- Remove the fishing-rack concept from the build catalogue and recipes.
- Make natural shoreline fishing available with a personal rod; retain pier fishing as one valid location.
- Fix visitor fishing and visitor ocean-life visibility without leaking host inventory/progression.
- Add automated regression coverage before structural movement work.

### Gate 2 — Movable pier
- Introduce a persisted pier transform with legacy fallback.
- Integrate it into the existing move/place workflow as a single structural group.
- Rebind every gameplay anchor and visitor replication to that transform.
- Test placement, invalid shoreline rejection, reload, visit, boat mooring, fishing, collision, and undo.

### Gate 3 — Premium harbor milestone
- Finish the harbor art pass with hybrid rendering, living water, natural fish schools, boat motion, and readable interaction states.
- Verify performance on mobile and desktop; keep gameplay hitboxes stable.

### Gate 4 — Social island cluster
- Formalize parcel ownership, invitation, resident permissions, presence, and four-part island rendering.
- Test simultaneous residents, owner offline behavior, save isolation, and permission abuse.

### Gate 5 — Prestige and lore loops
- Ship contest snapshots and scoring, Grotto ladders, guild match records, and Titan verified records.
- Expand lore through quest arcs, NPC schedules/dialogue, environmental clues, collectible histories, and faction consequences.

### Gate 6 — Terrain sculpting
- Complete the current terrain, save, collision, navigation, and visitor-replication audit.
- Ship a gated visual prototype for Raise, Lower, and Smooth with a deterministic brush preview and natural terrain rendering.
- Add sparse, persistent, owner-authoritative terrain edits with legacy-save fallback.
- Add connected-water updates, then integrate foundations, retaining edges, pier support, and parcel permissions.
- Do not enable the feature for normal players until all terrain acceptance criteria pass.

## QA standard

A separate automated player client should independently complete a repeatable route on the same preview build as the human playtest. It should capture failures, screenshots, interaction outcomes, and save/replication checks. Compare its findings with the human playtest before promoting a build. It is a QA client, not a persistent in-world AI player.

## Non-negotiable implementation principles

- Preserve existing player saves and current gameplay while introducing systems incrementally.
- Server-authoritative for ownership, permissions, competition records, and any reward with economic value.
- Never ship a visual-only fix when gameplay anchors remain stale.
- Keep production deployment separate from preview verification; production requires explicit approval.
