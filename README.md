# Tidebound: Saltwater Breeze

A pixel-art farming and dungeon game that runs in the browser.

- `src/`: the game. `src/build.sh` joins it into one HTML file.
- `build-site.sh`: builds the website into `public/`. Run it after changing `src/`, and commit `public/` too.
- `public/`: what Cloudflare puts online on every push to `main`.
- `worker/`: the small server. Playing together: friends share a group code, and each group is one Durable Object that passes messages on. The player market: one Durable Object with its own database, rules and limits in `market.js`; `items.js` is made from the running game by `sh src/build.sh && node tools/items.cjs`, before a commit. Only `/co/` and `/market` go there, everything else is plain files.
- `supabase/migrations/`: the accounts database.
- `tests/`: against a local Supabase and `npx wrangler dev --port 8080 --var SUPABASE_URL:http://127.0.0.1:54321`. `e2e.mjs` login and saves, `pwa.mjs` installing and offline, `room.mjs` the server for groups, `coop.mjs` four players together (PART=1 to 4), `lost.mjs` losing to every boss, `restart.mjs` what must survive a restart, `offline.mjs` playing without internet, `pack.mjs` the bag and treasures, `fish.mjs` fishing with a friend watching, `fish2.mjs` new fish, the fish board and what a visitor sees, `cape.mjs` capes, moods and stars, `newer.mjs` an old copy of the game and a newer save, `hall.mjs` the practice hall, `photo.mjs` pictures, `xmas.mjs` Christmas and New Year, `rare.mjs` the rare boss tools, `intro.mjs` the introductions, `design.mjs` ready designs, `use.mjs` furniture that works, `market.mjs` the player market.

Saves are written by the player's own device and can be changed there. The market therefore keeps its goods and gold itself, and limits what one account can bring in on one day.
