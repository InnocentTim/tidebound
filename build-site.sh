#!/bin/sh
# Builds the website into public/. Cloudflare publishes that folder on every push to main.
# For a local Supabase: SB_URL=http://127.0.0.1:54321 SB_KEY=<publishable key> sh build-site.sh
set -e
cd "$(dirname "$0")"
# both or neither, so that a local key never ends up on the real site
[ -n "$SB_URL" ] || unset SB_KEY
url=${SB_URL:-https://pkfeqekujvqiyfqqzado.supabase.co}
# the publishable key is meant to be public: what a player may do is decided in the database
key=${SB_KEY:-sb_publishable_ajdm9MgvnA0zd2-Kk7Ue2Q_AyHDN9HR}
sh src/build.sh
python3 tools/items.py worker/items.js
rm -rf public && mkdir public
cp tools/supabase-2.121.0.js tools/privacy.html tools/manifest.webmanifest public/
python3 tools/icon/make_icon.py public
printf 'window.TB_SITE={url:"%s",key:"%s"};\n' "$url" "$key" > public/site.js
sed "s#SUPABASE_URL#$url#g;s#SUPABASE_WS#$(echo "$url" | sed 's/^http/ws/')#g" tools/_headers > public/_headers
python3 - <<'P'
t=open('tidebound.html').read();a='<link rel="artifact-thumbnail" href="thumb.png">'
assert t.count(a)==1
open('public/index.html','w').write(t.replace(a,'<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Tidebound"><script src="supabase-2.121.0.js"></script><script src="site.js"></script>'))
P
# the name of the offline copy follows the contents, so every new version replaces the old one
v=$(cat public/index.html public/site.js public/supabase-2.121.0.js public/icon-512.png tools/sw.js | sha256sum | cut -c1-12)
sed "s/VERSION/$v/" tools/sw.js > public/sw.js
echo "public/ is ready"
