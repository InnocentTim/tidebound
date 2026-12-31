# Tidebound visual identity — Batch 7

## North star
**Handcrafted tropical adventure pixel art.** Keep the recognizable Saltwater Breeze world—its warm island mood, playful silhouettes, bright sea, familiar characters, and cozy farming/RPG personality—while raising the craft, readability, and consistency of every asset.

This is an evolution of Tidebound, not a replacement game and not a generic retro template.

## Non-negotiable preservation
- Keep the existing world coordinate system, tile/collision logic, interaction anchors, camera behavior, and save format.
- Keep the recognizable character proportions, island silhouettes, signature color accents, and existing animation intent wherever possible.
- New detail belongs inside art assets and render layers; it must not move gameplay hitboxes or boat mooring coordinates.
- Existing assets remain available as source material. Retire or replace them only after a matching upgraded asset is integrated and checked in-game.

## Art rules
- **Pixel scale:** retain the current world grid for terrain and collision. Use selective higher-density pixel clusters for hero characters, boats, focal props, and landmarks. Do not globally resample the world.
- **Silhouette first:** every character, tree, building, boat, and interactable must read clearly at normal phone scale before texture is added.
- **Material ramps:** wood, stone, cloth, foliage, metal, sand, and water each get a compact, reusable ramp. Highlights describe shape and material; they are not random speckles.
- **Outlines:** deep blue-green outlines and contact shadows; avoid pure black except where a scene specifically needs it.
- **Lighting:** one warm upper-left key light, cool blue-green shade, readable contact shadows, and restrained emissive accents.
- **Texture:** use deliberate clusters aligned to wood grain, stone facets, leaf groups, cloth folds, and water movement.
- **Color:** preserve the existing turquoise sea, warm timber, lush tropical greens, and coral accents, but unify their saturation and value ranges.

## Harbor showcase
The harbor establishes the shared material language:
- Pier boards are individually readable, with varied timber tones, grain, fasteners, pilings, rope lashings, and a clear deck silhouette.
- The movable boat and decorative boat share one silhouette and material palette; only their state/animation differs.
- Water remains behind the pier and boat; reflections, ripples, and foam never obscure gameplay cues.
- Shoreline, sand, and vegetation should transition naturally into the existing island art rather than looking like a separate asset pack.

## Production sequence
1. **Batch 7 foundation:** shared palette/material tokens and one coherent harbor showcase.
2. Player and NPC redesign using current silhouettes and bottom-center anchors.
3. Terrain/shoreline and vegetation upgrade using the same ramps and cluster rules.
4. Buildings, interiors, props, inventory art, and UI.
5. Consolidation: remove obsolete duplicate art only after parity checks.

## Acceptance gates
- No save migration or data-format change.
- No changes to collision, movement, interaction, boat placement, or multiplayer logic.
- Correct bottom-center anchors and draw order on all four directions.
- No seams, blur, palette drift, or detail that disappears at mobile scale.
- Verify web build, Android build, harbor gameplay, boat pickup/place/sail, day/night, rain, and a second player observing the scene.
