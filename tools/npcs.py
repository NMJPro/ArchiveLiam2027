from lpc import *
BODY='body/body_ulpc.json'; CL='cloth/cloth_ulpc.json'; HR='hair/hair_ulpc.json'
def perso(kind, skin, hair_style, hair_col, top, top_col, bottom, bottom_col, shoe_col, extras=(), face='neutral', head=None):
    k = {'teen':('teen','male','thin','thin','teen'),'teenf':('teen','female','thin','thin','teen'),
         'female':('female','female','thin','thin','female'),'male':('male','male','male','male','male')}[kind]
    body,headk,legs,shoes,cl=k
    L=[(0,'shadow/adult/',None,None),
       (10,f'body/bodies/{body}/',BODY,skin),
       (15,f'feet/shoes/sara/{shoes}/',CL,shoe_col),
       (35,top.replace('{c}',cl),CL,top_col),
       (100,f'head/heads/human/{head or headk}/',BODY,skin),
       (101,f'head/faces/{head or headk}/{face}/',BODY,skin),
       (120,f'hair/{hair_style}/adult/',HR,hair_col)]
    if bottom: L.append((20,bottom.replace('{l}',legs if 'skirts' not in bottom else 'thin' if legs=='thin' else 'thin'),CL,bottom_col))
    L+=list(extras)
    return L
LONG='torso/clothes/longsleeve/longsleeve2/{c}/'
POLO='torso/clothes/shortsleeve/shortsleeve_polo/{c}/'
TS='torso/clothes/shortsleeve/tshirt_vneck/{c}/'
PANTS='legs/pants/{l}/'; FORMAL='legs/formal/{l}/'; SKIRT='legs/skirts/plain/{l}/'
chars={
 'clara': perso('teenf','light','long_straight','black',LONG,'charcoal',SKIRT,'charcoal','black'),
 'mere': perso('female','light','long','black',LONG,'gray',PANTS,'black','black'),
 'conseiller': perso('male','light','messy2','dark_brown',POLO,'black',FORMAL,'black','black',[(130,'beards/mustache/basic/',HR,'dark_brown')]),
 'nathan': perso('teen','light','messy2','gray',TS,'gray',PANTS,'charcoal','black'),
 'prof': perso('female','light','bob','black',LONG,'charcoal',SKIRT,'charcoal','white'),
 'archiviste': perso('male','light','balding','white',LONG,'slate',FORMAL,'charcoal','black',[(130,'beards/mustache/basic/',HR,'white')]),
 'grandmere': perso('female','light','bob','white',LONG,'gray',SKIRT,'charcoal','black'),
 'double': perso('teen','light','natural','blue',TS,'black',FORMAL,'black','blue',face='neutral'),
 'ombre': perso('teen','light','natural','white',TS,'black',FORMAL,'black','white'),
 'peur': perso('teen','light','natural','red',TS,'black',FORMAL,'black','red'),
}
import sys
for n,L in chars.items():
    im=compose(L)
    if n in('double','ombre','peur'):
        # visage noir : on assombrit les calques peau
        px=im.load()
        for y in range(im.size[1]):
            for x in range(im.size[0]):
                r,g,b,a=px[x,y]
                if a and r>150 and g>110 and b>80 and r>g>b and r-b>40: px[x,y]=(22,20,28,a)
    im.save(f'/home/claude/lpc_out/{n}_walk.png'); print(n,im.size)
