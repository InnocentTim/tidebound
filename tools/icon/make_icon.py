"""Draws the app icon pixel by pixel on a 64x64 canvas (12 colours, light from the upper left, no soft edges)
and writes it at whole scales: 8x = 512, 4x = 256, the middle 48 at 4x = 192, the middle 45 at 4x = 180 for iPhones."""
import sys
from PIL import Image
P=dict(k='#ff9a3d',K='#ffc857',s='#fff0a8',w='#1f97b8',W='#17618f',f='#d6f6ec',n='#f4cb7a',N='#cf8a55',t='#a9633a',T='#4e2430',g='#55b53a',G='#1c6a50')
S=64;c=[['k']*S for _ in range(S)]
def px(x,y,v):
    if 0<=x<S and 0<=y<S:c[y][x]=v
def run(y,x0,x1,v):
    for x in range(x0,x1+1):px(x,y,v)
# sky: two flat bands
for y in range(26,64):run(y,0,63,'K')
# sun, upper left, smooth steps
R=[4,6,7,8,9,9,10,10,10,10]
for i,r in enumerate(R):
    for y in(11+i,30-i):run(y,20-r+1,20+r,'s')
# sea
for y in range(41,64):run(y,0,63,'w')
for y in range(54,64):run(y,0,63,'W')
# sun on the water
for y,a,b in((42,14,26),(44,16,23),(46,12,19)):run(y,a,b,'s')
# waves: foam line with a dark side below it, one step pattern
def wave(y,o):
    for x in range(64):
        d=[1,0,0,0,1,1,2,2,2,2,1,1][(x+o)%12];px(x,y+d,'f');px(x,y+d+1,'W' if y<50 else 'w')
wave(50,3);wave(57,9)
# island: light on the left, shade on the right and below
for y,a,b in((42,31,45),(43,28,49),(44,26,51),(45,25,53),(46,24,54),(47,25,53)):
    run(y,a,b,'n');run(y,b-(3+(y-42)),b,'N')
run(48,26,52,'N');run(49,28,50,'f')
# trunk, four pixels wide, bends to the right and back
tr={43:36,42:36,41:36,40:37,39:37,38:37,37:38,36:38,35:38,34:39,33:39,32:39,31:39,30:40,29:40,28:40,27:40,26:40,25:40,24:40,23:40}
for y,x in tr.items():
    px(x-1,y,'T');px(x,y,'n' if y%4!=0 else 't');px(x+1,y,'t');px(x+2,y,'t');px(x+3,y,'T')
    if y%4==0:run(y,x,x+2,'T')
run(44,34,40,'T')
# leaves: (upper edge per column) drawn as light top, green body, dark underside
def frond(pts,th):
    for i,(x,y) in enumerate(pts):
        n=th[i]
        for j in range(n):px(x,y+j,'g')
        px(x,y+n,'G');px(x,y+n+1,'G') if i%3==1 else None
def left(x0,y0,L,ys,th):frond([(x0-i,y0+ys[i]) for i in range(L)],th)
def right(x0,y0,L,ys,th):frond([(x0+i,y0+ys[i]) for i in range(L)],th)
right(42,20,15,[0,-1,-2,-2,-3,-3,-3,-2,-2,-1,0,1,3,5,7],[4,4,4,4,4,4,4,4,4,3,3,3,3,2,2])
left(41,20,16,[0,-1,-2,-2,-3,-3,-3,-3,-2,-2,-1,0,1,3,5,7],[4,4,4,4,4,4,4,4,4,4,3,3,3,3,2,2])
right(42,23,10,[0,0,1,1,2,3,4,6,8,10],[4,4,4,4,4,4,3,3,3,2])
left(41,23,11,[0,0,1,1,2,3,4,5,7,9,11],[4,4,4,4,4,4,4,3,3,3,2])
right(41,17,9,[1,-1,-3,-4,-5,-5,-5,-4,-3],[4,4,4,3,3,3,2,2,1])
left(41,17,8,[1,-1,-3,-5,-6,-6,-6,-5],[4,4,4,4,3,3,2,2])
# coconuts
for x,y in((38,25),(43,25)):
    for a,b in((0,0),(1,0),(0,1),(1,1)):px(x+a,y+b,'t')
    px(x+1,y+1,'T');px(x,y+2,'T');px(x+1,y+2,'T')
im=Image.new('RGB',(S,S));im.putdata([tuple(int(P[v][i:i+2],16) for i in(1,3,5)) for r in c for v in r])
print(len(set(v for r in c for v in r)),'colours')
o=sys.argv[1]
def out(i,k,n):i.resize((i.width*k,i.height*k),Image.NEAREST).save(f'{o}/{n}.png')
out(im,8,'icon-512');out(im,4,'icon-256');out(im.crop((8,8,56,56)),4,'icon-192');out(im.crop((9,9,54,54)),4,'icon-180')
