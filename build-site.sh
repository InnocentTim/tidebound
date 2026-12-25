#!/bin/sh
# Builds the website into public/. Cloudflare publishes that folder on every push to main.
# For a local Supabase: SB_URL=http://127.0.0.1:54321 SB_KEY=<publishable key> sh build-site.sh
set -e
cd "$(dirname "$0")"
url=${SB_URL:-https://pkfeqekujvqiyfqqzado.supabase.co}
# the publishable key is meant to be public: what a player may do is decided in the database
key=${SB_KEY:-sb_publishable_ajdm9MgvnA0zd2-Kk7Ue2Q_AyHDN9HR}
sh src/build.sh
rm -rf public && mkdir public
cp tools/supabase-2.121.0.js tools/privacy.html public/
printf 'window.TB_SITE={url:"%s",key:"%s"};\n' "$url" "$key" > public/site.js
sed "s#SUPABASE_URL#$url#g;s#SUPABASE_WS#$(echo "$url" | sed 's/^http/ws/')#g" tools/_headers > public/_headers
python3 - <<'P'
t=open('tidebound.html').read();a='<link rel="artifact-thumbnail" href="thumb.png">'
assert t.count(a)==1
open('public/index.html','w').write(t.replace(a,'<script src="supabase-2.121.0.js"></script><script src="site.js"></script>'))
P
echo "public/ is ready"
