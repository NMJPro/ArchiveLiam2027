import json, os, sys
from PIL import Image
R='/home/claude/liberatedpixelcup/universal-lpc-spritesheet-character-generator/'
S=R+'spritesheets/'
PAL={}
def pal(path):
    if path not in PAL: PAL[path]=json.load(open(R+'palette_definitions/'+path))
    return PAL[path]
def hexrgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def recolor(img, palfile, target):
    p=pal(palfile)
    cols={tuple(c[:3]) for c in img.getdata() if c[3]>0}
    best,bs=None,-1
    for name,v in p.items():
        s=sum(1 for c in v if hexrgb(c) in cols)
        if s>bs: best,bs=name,s
    dst=[hexrgb(c) for c in p[target]]
    m={}
    if bs>=2:
        src=[hexrgb(c) for c in p[best]]
        for a,b in zip(src,dst): m[a]=b
    else:
        # couleurs de base hors palette : on classe par luminance et on repartit sur la palette cible
        lum=lambda c:0.3*c[0]+0.59*c[1]+0.11*c[2]
        us=sorted(cols,key=lum); ds=sorted(dst,key=lum)
        for i,c in enumerate(us):
            j=round(i*(len(ds)-1)/max(1,len(us)-1)) if len(us)>1 else len(ds)//2
            m[c]=ds[min(len(ds)-1,max(1,j) if len(us)>1 else j)]
    px=img.load(); w,h=img.size
    for y in range(h):
        for x in range(w):
            r,g,b,a=px[x,y]
            if a and (r,g,b) in m: px[x,y]=m[(r,g,b)]+(a,)
    return img
def layer(rel, anim='walk', palfile=None, target=None):
    f=S+rel+anim+'.png'
    if not os.path.exists(f): print('MISSING',f); return None
    im=Image.open(f).convert('RGBA')
    if palfile and target: im=recolor(im,palfile,target)
    return im
def compose(layers, anim='walk'):
    out=None
    for z,rel,pf,t in sorted(layers,key=lambda x:x[0]):
        im=layer(rel,anim,pf,t)
        if im is None: continue
        if out is None: out=Image.new('RGBA',im.size)
        out.alpha_composite(im)
    return out
