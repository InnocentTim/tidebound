"""Writes worker/items.js: what may be traded and what it is worth, read from the game's own item lists.
An item with nt:1 stays out. tests/market.mjs compares the result with the running game."""
import re,sys,os
src=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src')
files=re.search(r'cat core\.js (.*?);',open(src+'/build.sh').read()).group(1).split()
one=re.compile(r"(\w+)[:=]\{n:(?:'(?:\\.|[^'\\])*'|\"[^\"]*\"),e:'[^']*',sell:(\d+)([^{}]*)\}")
out={}
for f in files:
    t=open(f'{src}/{f}').read()
    for m in re.finditer(r"(?:const ITEMS=|Object\.assign\(ITEMS,|const FISH=)\{.*?\}\}?\)?;|ITEMS\.\w+=\{[^{}]*\};",t,re.S):
        for i,v,rest in one.findall(m.group(0)):
            if not re.search(r'\bnt:1\b',rest): out[i]=int(v)
assert len(out)>50,out
open(sys.argv[1],'w').write('/* made by tools/items.py from the item lists of the game: id and value */\nexport const ITEMS={'+','.join(f'{k}:{v}' for k,v in out.items())+'};\n')
print(len(out),'items can be traded')
