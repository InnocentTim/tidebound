# Tidebound — Controlled Terrain Sculpting

## Decision

Terrain editing is **controlled, brush-based sculpting**. It is not a freeform voxel world and it is not limited to placing raised floor tiles. Players reshape the island's natural ground with broad, soft-edged tools that preserve Tidebound's authored island silhouette and handcrafted look.

The result should feel like landscaping a real island: a raised overlook, a gentle hillside, a terraced garden, a cut-in cove, a low beach shelf, or a small lagoon—not a stack of square blocks.

## Player tools

The first sculpting toolset is deliberately small and legible:

- **Raise:** add ground height under a circular/elliptical brush, strongest in the center and fading smoothly at the edge.
- **Lower:** remove ground height with the same falloff, revealing lower ground and eventually water where the water rules permit it.
- **Smooth:** reduce abrupt height differences while preserving the broad shape of a hill, slope, or hollow.
- **Level (later):** grade a selected area to a chosen height for foundations, paths, and terraces.

Brush sizes should be small, medium, and large. A clear ghost preview shows the affected footprint, expected height change, and any protected/invalid area before the player commits. The preview must remain readable on touch screens without covering the landscape.

## Terrain shape and visual language

- Use a compact height field over the existing island terrain, not a full voxel simulation.
- Keep three principal buildable elevation bands above the coastal base, with smooth transitions and authored cliff/rock faces where slopes become too steep.
- Blend grass, soil, exposed earth, rock, sand, and shoreline materials according to height, slope, moisture, and biome.
- Hills should have broad natural shoulders; cliffs should have readable strata and shadow; raised ground should cast a restrained contact shadow.
- Preserve Tidebound's warm palette and crisp authored details. Do not blur the whole island or replace its existing art direction with generic procedural terrain.
- Brush falloff should be deterministic so the same edit renders identically after reload and for every visitor.

## Water behavior

Water is a connected surface system, not a full per-pixel fluid simulation.

1. Lowering terrain below the water plane creates a candidate basin.
2. The water solver identifies whether that basin connects to the surrounding ocean or another valid water body.
3. Connected low areas fill to the appropriate water level; channels and cuts that open to the sea become visibly connected.
4. Water surface, shoreline foam, depth tint, and nearby fish habitat update only in affected chunks.
5. Sealed depressions do not magically fill from nowhere. Their behavior must be explicit and consistent.

The first release should support connected coastal inlets and simple basins. More advanced flow, waterfalls, and isolated freshwater ponds can follow after the core system is stable.

## Safety and build restrictions

- The outer island footprint and ocean boundary remain protected; players cannot erase the island or expand it into the world edge.
- Protect required spawn points, major world structures, cave entrances, parcel boundaries, and critical navigation corridors.
- Do not allow edits that strand the player, bury required entrances, undermine a structure, or break a pier/boat route.
- Foundations and retaining edges need explicit support rules. A structure cannot silently float or become buried after a terrain edit.
- Visitors see the owner's terrain but cannot edit it unless a future permission explicitly grants that ability.
- Undo must restore the exact prior terrain and water state. Invalid previews must explain why they cannot be committed.

## Data and runtime architecture

- Keep the authored island field as the immutable base shape. Store player edits as sparse, chunked height deltas over that base.
- Use deterministic brush kernels and fixed-point/integer height steps where practical; avoid per-frame floating-point simulation drift.
- Rebuild only dirty terrain chunks and neighboring edge chunks. Never regenerate the full island for every brush stroke.
- Store compact terrain deltas with the owning island save, keyed by island identity. Legacy saves with no terrain data must load unchanged.
- Treat the owner as the authority for edit validation and persistence. Visitors receive versioned terrain chunk data and cannot submit owner edits.
- Terrain edits, water connectivity, collision/navigation updates, and rendered chunk versions must commit as one transaction. No visual-only terrain changes.
- Keep the representation mobile-friendly: bounded brush work, compact deltas, cached chunk meshes/canvases, and no continuous fluid simulation.

## Delivery sequence

### Stage 0 — Design and invariants
- Record the controlled-brush decision and define protected zones, elevation bands, water rules, and save compatibility.
- Audit the current generated island field, ground rendering, collision, navigation, save model, and visit replication before code changes.

### Stage 1 — Visible sculpting prototype
- Add the brush preview and Raise, Lower, and Smooth controls in island build mode.
- Apply edits to a small, bounded terrain test area with deterministic falloff.
- Render height changes as natural slopes and authored earth/rock faces, not tile stacks.
- Keep this stage behind a development/test gate until collision, save, and visitor behavior are ready.
- Capture matched before/after screenshots on mobile-sized and desktop viewports.

### Stage 2 — Persistent island terrain
- Add sparse chunked deltas to each island save with legacy fallback.
- Validate ownership, undo, protected zones, structures, and navigation.
- Verify reload, island switching, and visiting another player's island.

### Stage 3 — Connected water
- Add chunk-local connectivity/fill updates for coastal cuts and basins.
- Rebuild shoreline, depth shading, foam, and local fish habitat.
- Test sea connection, sealed depressions, edge boundaries, and repeated edits.

### Stage 4 — Building and social integration
- Add terrain-aware foundations, retaining walls, stairs/ramps, pier support, and parcel permission checks.
- Replicate versioned chunks to visitors and verify that edits cannot leak between island saves.

## Acceptance criteria

The feature is not ready to ship until all of the following are true:

- Raise, Lower, and Smooth create visibly natural terrain changes with soft transitions.
- The same edit produces the same result after save/reload and on a visitor's view.
- No edit can damage the protected island footprint or critical world access.
- Player movement, collision, pathfinding, building placement, pier access, fishing, and boat mooring agree with the edited terrain.
- Water fills only valid connected basins and updates without rebuilding the entire island.
- Undo and cancel restore the exact previous state.
- Legacy saves load without migration prompts or lost island data.
- Mobile frame time and memory remain within the project's existing performance budget.

## Visual quality bar

A successful first screenshot should show a recognizable Tidebound island with a newly shaped, gentle hill or overlook, layered soil/rock at its edge, and a naturally blended shoreline. The brush preview should look like a refined landscaping tool—not a debug circle or generic editor gizmo. The player should immediately understand what the brush will change and feel confident committing the edit.

## Current engine audit (December 2026)

The first pass through the current branch confirms these integration boundaries:

- `src/isle.js` builds each island's authored base shape as a `Float32Array` field on a 10-pixel sample grid (`FC = 10`). `sampleF` bilinearly samples that field, and `coast(x,y)` currently reads it directly.
- `src/lush.js` rasterizes the island into a cached canvas in `buildIsland()`. Its shoreline, sand, exposed bank, and grass bands are derived from the signed-distance field. A terrain edit therefore needs dirty-chunk rendering; rebuilding this entire canvas on every brush movement would be the wrong approach.
- `src/garden.js` already has touch-friendly drag/brush input for placing and erasing build pieces. That interaction model can inform sculpting, but it edits the `gGround` placement layer, not the natural island height field.
- `src/build.js` has `liftTile` and `lower` for placed ground pieces only. They change a piece's `u` value (currently capped at two levels) and draw tile faces. They are not a natural-terrain system and will not be repurposed as one.
- `src/world.js` saves the owning player object through the existing save/profile flow. The island save model currently stores island type, structures, and decorations; there is no terrain-delta format or terrain migration path yet.
- `src/coop.js` serializes a visiting island through the `isleCode` / `isleFrom` exchange. That snapshot currently reconstructs island layout and decoration data, not edited terrain. Visitor terrain replication must be added deliberately.
- `src/isle.js` also owns the geometry used by shoreline checks, structure placement, and island navigation. The renderer, `coast()`, collision, route validation, and water/fishing systems must all consume the same edited terrain source.

### Consequence

The initial brush must be backed by a shared terrain-delta API, not the `gGround` floor-tile layer or a visual-only overlay. The preview implementation now uses that separate height-delta field; it does not mutate the authored coast field.

The first playable prototype is available on the isolated development preview. It is deliberately not a finished terrain release: connected-water simulation, height-aware collision/navigation, foundation support, and full multiplayer stress validation remain gated follow-up work.


## Implemented preview prototype

The current Batch 7 preview includes:

- Raise, Lower, and Smooth brushes with small, medium, and large footprints.
- Deterministic soft falloff on the existing 10-pixel island field, stored as sparse quarter-level deltas with three positive elevation bands and shallow negative cuts.
- A live brush footprint preview, owner-only editing, and up to eight undo strokes.
- Per-island save data with a legacy-safe empty default.
- Versioned compact terrain data in the existing island-visit snapshot, so visitors see the owner's sculpted land without gaining edit rights.
- A rebuilt premium island canvas after each committed stroke, with height tinting and exposed earth/rock shading.

### Explicit prototype limits

This preview is a real saved and shared height-field sculpting prototype, but it is not yet the complete terrain-and-water system. Lowering currently creates a visible depression; it does not open a water channel or flood a basin. Existing top-down movement remains on the current island plane, and foundations, retaining walls, vertical pathfinding, and height-aware structure support are not yet integrated. Keep the feature on the preview branch until those systems and mobile/multiplayer stress tests are complete.
