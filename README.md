# Tidebound: Saltwater Breeze

A pixel-art farming and dungeon game that runs in the browser.

- `src/`: the game. `src/build.sh` joins it into one HTML file.
- `build-site.sh`: builds the website into `public/`. Run it after changing `src/`, and commit `public/` too.
- `public/`: what Cloudflare puts online on every push to `main`.
- `worker/`: the small server for playing together. Friends share a group code, and each group is one Durable Object that passes messages on. Only `/co/` goes there, everything else is plain files.
- `supabase/migrations/`: the accounts database.
- `tests/`: against a local Supabase and `npx wrangler dev --port 8080 --var SUPABASE_URL:http://127.0.0.1:54321`. `e2e.mjs` login and saves, `pwa.mjs` installing and offline, `room.mjs` the server for groups, `coop.mjs` four players together.

Saves are written by the player's own device. A shared market needs its own tables that only server functions can write.
