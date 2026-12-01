import re, sys
sys.path.insert(0,'/home/claude/tools')
from parse import lines, paragraphs
import parse2
from parse2 import split_inline, classify
BIS=re.compile(r'\s*-([ABCD]) ?BIS-\s*(?:\((?:voie|Voie)[^)]*\)-?)?\s*')
def clean_text(t):
    t=t.replace('ﬁ','fi').replace('ﬂ','fl')
    t=re.sub(r'^\s*\uf0d8?\s*--\s*\[E\][^\n]*?--\s*','',t)
    return t
def items_of(path):
    out=[]
    for p in paragraphs(lines(path)):
        p=clean_text(p)
        # coupe aux marqueurs de branche
        parts=BIS.split(p)
        # re.split with 1 capture group -> [txt, X, txt, X, txt]
        seq=[]
        i=0
        while i<len(parts):
            if i%2==0:
                if parts[i].strip(): seq.append(('t',parts[i].strip()))
            else: seq.append(('b',parts[i]))
            i+=2 if False else 1
        for kind,val in seq:
            if kind=='b': out.append({'k':'branche','id':val}); continue
            for k2,txt in split_inline(val):
                it=classify(k2,txt)
                # "Ressources d'Aide ... Fin de l'arc narratif ... [ECHO...]" -> fin
                out.append(it)
    # post: ressources -> fin
    res=[]
    skip=False
    for it in out:
        t=it.get('t','')
        if it['k']=='n' and re.search(r"Ressources d.Aide et de Soutien",t):
            before=t.split("Ressources d'Aide")[0].split("Ressources d’Aide")[0].strip()
            if before: res.append({'k':'n','t':before})
            res.append({'k':'fin','code':False}); skip=True; continue
        if skip:
            if it['k']=='n' and re.match(r'^(•|o )\s*(En Belgique|1813|Service inclusif|Écoute)',t): 
                if 'Fin de l' in t and 'ECHO' in t: res[-1]['code']=True
                continue
            if it['k']=='n' and re.match(r'^o ',t): continue
            skip=False
        if it['k']=='n' and 'Fin de l' in t and 'ECHO' in t:
            res.append({'k':'fin','code':True}) if not (res and res[-1]['k']=='fin') else res[-1].__setitem__('code',True)
            continue
        m=re.match(r'^\[([ABCD]) bis\]\s*(.*)$',t,re.S) if it['k']=='n' else None
        if m: it={'k':'opt','id':m.group(1)+'bis','t':m.group(2)}
        res.append(it)
    return res
if __name__=='__main__':
    f=sys.argv[1]; a=int(sys.argv[2]); b=int(sys.argv[3])
    it=items_of(f)
    print('total',len(it))
    for i in range(a,min(b,len(it))):
        x=it[i]; print(i,x['k'],(x.get('p') or x.get('id') or x.get('m') or ''),'|',(x.get('t') or '')[:300].replace('\n',' '))
