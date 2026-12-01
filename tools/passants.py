from lpc import *
from npcs import perso, LONG, POLO, TS, PANTS, SKIRT, FORMAL
import random
random.seed(7)
specs=[('teen','light','messy2','chestnut',TS,'blue',PANTS,'navy','white'),
('teenf','light','bangslong','blonde',LONG,'red',PANTS,'charcoal','black'),
('male','amber','buzzcut','black',POLO,'forest',PANTS,'slate','brown'),
('female','light','long','ginger',LONG,'yellow',SKIRT,'charcoal','black'),
('teen','olive','curly_short','dark_brown',TS,'orange',PANTS,'gray','white'),
('female','taupe','bob','black',LONG,'purple',PANTS,'black','black'),
('male','light','parted','gray',LONG,'tan',PANTS,'brown','black'),
('teenf','bronze','pigtails','black',TS,'teal',SKIRT,'navy','white')]
for i,s in enumerate(specs):
    try:
        im=compose(perso(*s)); im.save(f'/home/claude/proj/public/lpc/passant{i}.png'); print(i,im.size)
    except Exception as e: print(i,'ERR',e)
