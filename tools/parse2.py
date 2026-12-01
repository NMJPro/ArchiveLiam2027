import re, json, sys
sys.path.insert(0,'/home/claude/tools')
from parse import lines, paragraphs
NAMES={'LIAM':'liam','CLARA':'clara','LA MÈRE DE CLARA':'mere','MÈRE DE CLARA':'mere','LE CONSEILLER DE L\'ESI':'conseiller','LE CONSEILLER DE L’ESI':'conseiller',
 'LE DOUBLE':'double','LA SILHOUETTE':'ombre','LA SILHOUETTE DE LA PEUR':'peur','LE PSYCHOLOGUE':'conseiller'}
MARK=re.compile(r'^(-{1,2}\s*(?:FIN DU |DÉBUT DU )?(?:DÉPLACEMENT|COMBAT RPG)[^-–]*?(?:-{1,2}|–))\s*(.*)$',re.S)
def split_inline(p):
    out=[]
    m=MARK.match(p)
    while m:
        out.append(('marker',m.group(1).strip(' -–')))
        p=m.group(2).strip()
        m=MARK.match(p)
    # marqueur en milieu de paragraphe
    parts=re.split(r'\s(-{1,2}\s*(?:FIN DU |DÉBUT DU )(?:DÉPLACEMENT|COMBAT RPG)[^-–]*?(?:-{1,2}|–))\s',' '+p+' ')
    if len(parts)>1:
        for i,x in enumerate(parts):
            x=x.strip()
            if not x: continue
            out.append(('marker',x.strip(' -–')) if i%2==1 else ('text',x))
        return out
    if p: out.append(('text',p))
    return out
def classify(kind,p):
    if kind=='marker': return {'k':'marker','m':p}
    m=re.match(r'^\[ ?([A-ZÉÈÀÂÊÎÔÛÇ\'’ \-—ÉÔ]+?) ?\]\s*(.*)$',p,re.S)
    if m and not re.match(r'^[A-E]( bis)?$',m.group(1).strip()):
        name=m.group(1).strip(); rest=m.group(2)
        if name.startswith('TEXTE'): return {'k':'ecran','t':rest}
        return {'k':'d','name':name,'p':NAMES.get(name,name.lower()),'t':rest}
    m=re.match(r'^[•\-–]\s*(?:\[ ?([A-E])( bis)? ?\]|--\s*\[ ?([A-E]) ?\])\s*(.*)$',p)
    if m: return {'k':'opt','id':(m.group(1) or m.group(3))+('bis' if m.group(2) else ''),'t':m.group(4)}
    m=re.match(r"^Tu choisis l['’]option \[ ?([A-E])( bis)? ?\]\s*(?:\(Chemin secret\))?\s*:?\s*(.*)$",p,re.S)
    if m: return {'k':'choisi','id':m.group(1)+('bis' if m.group(2) else ''),'t':m.group(3)}
    m=re.match(r'^\d\.\s*\[(?:Interaction|Pendant|Action)[^\]]*\]\s*(.*)$',p,re.S)
    if m: return {'k':'inter','desc':p[:p.index(']')+1],'t':m.group(1)}
    if re.match(r'^[•o]?\s*Objets? ramass',p): return {'k':'objets','t':p}
    return {'k':'n','t':p}
def parse(path):
    items=[]
    for p in paragraphs(lines(path)):
        for kind,txt in split_inline(p):
            items.append(classify(kind,txt))
    return items
if __name__=='__main__':
    it=parse(sys.argv[1]); a=int(sys.argv[2]) if len(sys.argv)>2 else 0; b=int(sys.argv[3]) if len(sys.argv)>3 else len(it)
    for i in range(a,min(b,len(it))):
        x=it[i]; 
        print(i,x['k'],(x.get('p') or x.get('id') or x.get('m') or ''),'|',(x.get('t') or '')[:62].replace('\n',' '))
