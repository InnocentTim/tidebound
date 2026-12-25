# Tidebound: Saltwater Breeze

A pixel-art farming and dungeon game that runs in the browser.

- `src/`: the game. `src/build.sh` joins it into one HTML file.
- `build-site.sh`: builds the website into `public/`. Run it after changing `src/`, and commit `public/` too.
- `public/`: what Cloudflare puts online on every push to `main`.
- `supabase/migrations/`: the accounts database.
- `tests/`: the login and save test, against a local Supabase.

Saves are written by the player's own device. A shared market needs its own tables that only server functions can write.
