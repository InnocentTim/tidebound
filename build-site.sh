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
mkdir -p public
if [ -d public/assets ]; then
  rm -rf /tmp/tb_public_assets_bak
  mv public/assets /tmp/tb_public_assets_bak
fi
rm -rf public && mkdir -p public/.well-known
if [ -d /tmp/tb_public_assets_bak ]; then
  mv /tmp/tb_public_assets_bak public/assets
fi
cp tools/supabase-2.121.0.js tools/privacy.html tools/manifest.webmanifest public/
[ -f tools/assetlinks.json ] && cp tools/assetlinks.json public/.well-known/assetlinks.json
python3 tools/icon/make_icon.py public
printf 'window.TB_SITE={url:"%s",key:"%s"};\n' "$url" "$key" > public/site.js
sed "s#SUPABASE_URL#$url#g;s#SUPABASE_WS#$(echo "$url" | sed 's/^http/ws/')#g" tools/_headers > public/_headers
python3 - <<'P'
import os, re, shutil, subprocess, tempfile
t=open('tidebound.html').read();a='<link rel="artifact-thumbnail" href="thumb.png">'
assert t.count(a)==1
t=t.replace(a,'<link rel="manifest" href="manifest.webmanifest"><link rel="icon" type="image/png" sizes="192x192" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Tidebound"><script src="supabase-2.121.0.js"></script><script src="site.js"></script>')
if shutil.which('bun'):
    # Minify the large main game <script> safely (whitespace/comments only, preserving all globals)
    ms=list(re.finditer(r'(<script>\n)(.*?)(\n</script>)',t,re.S))
    if ms:
        m=max(ms,key=lambda x:len(x.group(2)))
        with tempfile.NamedTemporaryFile(suffix='.js',mode='w',delete=False) as f:
            f.write(m.group(2));p=f.name
        try:
            r=subprocess.run(['bun','-e','const fs=require("fs");const out=new Bun.Transpiler({loader:"js",minifyWhitespace:true,deadCodeElimination:false}).transformSync(fs.readFileSync(process.argv[1],"utf8"));process.stdout.write(out);',p],capture_output=True,text=True)
            if r.returncode==0 and r.stdout and '</script>' not in r.stdout.lower():
                t=t[:m.start(2)]+r.stdout.strip()+t[m.end(2):]
        finally:
            os.unlink(p)
    # Strip CSS comments and extra whitespace inside <style>
    t=re.sub(r'(<style>)(.*?)(</style>)',lambda m:m.group(1)+re.sub(r'\s+',' ',re.sub(r'/\*.*?\*/','',m.group(2),flags=re.S)).strip()+m.group(3),t,count=1,flags=re.S)
open('public/index.html','w').write(t)
P
# the name of the offline copy follows the contents, so every new version replaces the old one
v=$(cat public/index.html public/site.js public/supabase-2.121.0.js public/icon-512.png tools/sw.js | sha256sum | cut -c1-12)
sed "s/VERSION/$v/" tools/sw.js > public/sw.js
echo "public/ is ready"
