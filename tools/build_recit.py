import re, json, sys, csv
sys.path.insert(0,'/home/claude/tools')
from items import items_of
H='/tmp/hist/'
FILES={k:items_of(H+k+'.clean.txt') for k in ['A','B','C','D','E_Secret']}
N={}          # id -> node
CNT={}
def nid(p):
    CNT[p]=CNT.get(p,0)+1; return f'{p}.{CNT[p]}'
def add(p,node):
    i=nid(p); node['id']=i; N[i]=node; return i
def cap(t): return t[:1].upper()+t[1:] if t else t
def chunks(t,mx=270):
    t=t.strip()
    if len(t)<=mx: return [t]
    sent=re.split(r'(?<=[.!?…»”])\s+(?=[A-ZÉÈÀÂÊÎÔÛÇ«"“\(\[])',t)
    out=[];cur=''
    for s in sent:
        if cur and len(cur)+len(s)+1>mx: out.append(cur);cur=s
        else: cur=(cur+' '+s).strip()
    if cur: out.append(cur)
    # coupe dure si phrase trop longue
    res=[]
    for c in out:
        while len(c)>mx*1.5:
            k=c.rfind(' ',0,mx+40); res.append(c[:k]); c=c[k+1:]
        res.append(c)
    return res
EMO={'liam':{'tri':3,'larm':3,'brisé':3,'tremb':3,'rauque':3,'sourir':6,'léger':6,'surpris':2,'hésit':5,'honte':5},
     'clara':{'larm':4,'brisé':4,'pleur':4,'sourir':3,'lumineu':3,'radieu':3,'doux':3,'tendre':3,'sec':2,'murmur':3},
     'mere':{'choqu':1,'sec':2,'sourir':3,'inquiet':1}}
def emotion(p,dida,t):
    s=((dida or '')+' ').lower()
    for k,v in EMO.get(p,{}).items():
        if k in s: return v
    return None
PERSOS={'liam':'liam','clara':'clara','mere':'mere','conseiller':'conseiller','double':'double','ombre':'ombre','peur':'peur'}
def perso_key(p,name):
    n=name.lower()
    if 'voix de liam' in n: return 'liam'
    if 'écoutant' in n: return 'ecoutant'
    if 'policier' in n or 'police' in n: return 'policier'
    if 'psychologue' in n: return 'conseiller'
    if 'archiviste' in n: return 'archiviste'
    return PERSOS.get(p,p)
OBJ=re.compile(r"(?:^|\s)[•o]?\s*Objets?\s+(?:ramassés?|remis)[^:]{0,90}:\s*(.+?)(?:\.\s*$|\.\s+(?=[A-ZÉ])|$)")
def split_obj(t):
    m=OBJ.search(t)
    if not m: return t,None
    names=[x.strip(' .') for x in re.split(r'\s&\s|,\s',m.group(1)) if x.strip(' .')]
    rest=(t[:m.start()]+' '+t[m.end():]).strip()
    return rest,names
STAGE=re.compile(r"^\((?:Le joueur|L.écran|Le jeu|Visuel|Fondu|Le son|Cette branche|Le joueur dispose)[^)]*\)\s*:?\s*")
def conv(it,pfx,opts=None):
    """item -> liste de noeuds (sans liens)"""
    k=it['k']; out=[]
    if k in('marker','opt','branche','choisi_skip'): return out
    if k=='ecran': return out
    t=(it.get('t') or '').strip()
    if k=='choisi': t=cap(t)
    t=STAGE.sub('',t).strip()
    t=re.sub(r'\s*\((?:\.\.\.\)\s*\()?(?:L.emprise|Le monstre)[^)]*\)','',t).strip()
    t=t.replace('(...)','').strip()
    am=re.match(r"^[•]?\s*Action du joueur\s*:\s*Le joueur clique sur \[ ?([^\]]+?) ?\]\s*(.*)$",t,re.S)
    if am:
        lab=am.group(1).strip().upper(); rest=am.group(2).strip()
        cs=[{'texte':x,'suite':None,'verrou':True,'indice':'Le brouillard mental t’en empêche.'} for x in ['AFFRONTER','ARCHIVES','CONTACTS',"S'ISOLER"] if x!=lab]
        cs.append({'texte':lab,'suite':'$next'})
        out.append({'t':'choix','texte':'Ton cerveau est figé. Que fais-tu ?','choix':cs,'action':True})
        t=rest
    if k=='n':
        if re.match(r'^(Commencement du jeu|Histoire [A-E])',t): return out
        if re.match(r'^[•o]\s*(Rôle|En Belgique|1813|Service inclusif|Écoute)',t) or t.startswith('Récapitulatif'): return out
        t,obj=split_obj(t)
        t=re.sub(r'^--LE PARCOURS C BIS VERS LE PARCOURS E secret--\s*','',t)
    t=t.replace('(Parcours D - C bis ET Parcours C C BIS également)','|||')
    if k in('n','choisi'):
        if t and not re.fullmatch(r'[\W_…]*',t):
            for part in t.split('|||'):
                if part.strip():
                    for c in chunks(part): out.append({'t':'n','texte':c})
        if k=='n' and obj: out.append({'t':'objets','liste':obj})
        return out
    if k=='objets':
        _,obj=split_obj(t)
        if obj: out.append({'t':'objets','liste':obj})
        return out
    if k=='d':
        p=perso_key(it['p'],it['name']); txt=t
        dida=None
        m=re.match(r'^\(([^)]*)\)\s*(.*)$',txt,re.S)
        if m: dida,txt=m.group(1),m.group(2)
        m=re.match(r'^:\s*(.*)$',txt,re.S)
        if m: txt=m.group(1)
        # citation « ... » -> dialogue ; reste -> narration
        q=re.match(r'^[«"“]\s*(.*?)\s*[»”"]\s*(.*)$',txt,re.S)
        rest=''
        if q and '«' in txt[:3]+txt[:2]: txt,rest=q.group(1),q.group(2)
        elif q and txt[:1] in '"“': txt,rest=q.group(1),q.group(2)
        txt=txt.strip('« »')
        if not rest and not re.search(r'[«»]',it.get('t','')):
            ss=re.split(r'(?<=[.!?…])\s+(?=[A-ZÉÈÀÂÊÎÔÛÇ])',txt)
            for si in range(1,len(ss)):
                if re.match(r"^(Clara |La mère |Elle |Sa |Son |Ses |Le conseiller |L.atmosphère|Le monde |La masse |Les larmes |Une bouffée |Un silence|Le silence|Ses )",ss[si]):
                    rest=' '.join(ss[si:]); txt=' '.join(ss[:si]); break
        for i,c in enumerate(chunks(txt)):
            nd={'t':'d','perso':p,'texte':c}
            if dida and i==0: nd['dida']=dida
            e=emotion(p,dida,c)
            if e: nd['emotion']=e
            out.append(nd)
        rest,obj=split_obj(rest)
        if rest.strip():
            for c in chunks(rest): out.append({'t':'n','texte':c})
        return out
    return out
STEP=re.compile(r"(?:•\s*)?\d\.\s*\[([^\]]*)\]\s*:?")
def lieux(marker,desc,carte_prec):
    s=(marker+' '+desc).lower()
    L=[]
    studio=[('table basse',(380,300,'La table basse')),('caisse',(206,352,'La caisse en bois')),('radiateur',(470,150,'Le radiateur')),
      ('fenêtre',(547,120,'La fenêtre')),('placard',(86,515,'La kitchenette')),('kitchenette',(86,515,'La kitchenette')),
      ("salle d'eau",(620,470,"La salle d'eau")),('miroir',(620,470,'Le miroir')),('matelas',(150,352,'Le matelas')),('lit',(150,352,'Le lit')),
      ('chargeur',(150,352,'Le chargeur')),('téléphone',(150,352,'Le téléphone')),
      ('prise',(806,228,'La prise murale')),('bureau',(806,228,'Le bureau')),('chaise',(806,228,'Le bureau')),('ordi',(806,228,'Le bureau')),('table de dessin',(806,228,'La table de dessin')),
      ('porte',(480,500,"La porte d'entrée"))]
    rue=[('supérette',(1180,330,'La supérette')),('banc',(840,380,'Le banc')),('terrasse',(1250,330,'La terrasse')),('trottoir',(560,340,'Le trottoir')),('meuse',(840,380,'Le banc, face à la Meuse')),('quai',(840,380,'Le banc, face à la Meuse'))]
    esi=[('esi',(690,235,'Le bureau de l’ESI')),('service inclusif',(690,235,'Le bureau de l’ESI')),('conseiller',(690,235,'Le bureau de l’ESI'))]
    labyr=[('labyrinthe',None)]
    if 'labyrinthe' in s or 'couloir bleu' in s or 'couloir noir' in s or 'couloir incliné' in s:
        return [('secret',560,300,'Au bout du couloir')]
    in_esi=any(k in s for k,_ in esi)
    in_rue=any(k in s for k,_ in rue) or 'chemin' in s or 'extérieur' in s or 'rues de' in s or 'rue ' in s
    in_studio=any(k in s for k,_ in studio) or 'maison' in s or 'kot' in s or 'studio' in s
    def first_in(seg,table):
        best=None
        for k,v in table:
            i=seg.find(k)
            if i>=0 and (best is None or i<best[0]): best=(i,v)
        return best
    if in_studio and not ('map le chemin' in s and not any(k in s for k,_ in studio)):
        found=[]
        segs=re.split(r'\bpuis\b|\bensuite\b',s)
        for q,seg in enumerate(segs):
            r=first_in(seg,studio)
            if r and not any(x[1]==r[1] for x in found): found.append((q,r[1]))
        found.sort()
        if 'map maison' in s or 'kot' in s or not in_esi:
            for i,v in found: L.append(('studio',)+v)
    if in_rue and not L:
        found=[]
        for q,seg in enumerate(re.split(r'\bpuis\b|\bensuite\b',s)):
            r=first_in(seg,rue)
            if r: found.append((q,r[1]))
        found.sort()
        for i,v in found: L.append(('rue',)+v)
    if in_esi:
        if not any(l[0]=='rue' for l in L) : L.append(('rue',1600,330,'Bâtiment A (HEAJ)'))
        L.append(('info_etage',690,235,'Le bureau de l’ESI'))
    if 'école' in s and not in_esi and not L:
        L.append(('rue',1600,330,'Bâtiment A (HEAJ)')); L.append(('info_rdc',640,560,'Le couloir de l’école'))
    if not L:
        L=[('rue',1600,330,'Bâtiment A (HEAJ)')] if 'chemin' in s else [('studio',806,228,'Le bureau')]
    # dedoublonne
    res=[]
    for l in L:
        if not res or res[-1][1:]!=l[1:]: res.append(l)
    return res
ENTREE={'studio':'depart','rue':'immeuble','info_rdc':'rue','info_etage':'escalier','secret':'depart'}
def chain(pfx,items,combat_end=30,emprise_default="L'ANXIÉTÉ DÉPRESSIVE"):
    """Construit une chaine lineaire de noeuds ; retourne (head, tail) """
    nodes=[]; i=0
    combat=None
    while i<len(items):
        it=items[i]
        if it['k']=='marker' and re.match(r'DÉPLACEMENT',it['m']):
            j=i+1
            while j<len(items) and not (items[j]['k']=='marker' and 'FIN DU DÉPLACEMENT' in items[j]['m']): j+=1
            if j>=len(items):  # pas de fin explicite : jusqu'a la prochaine rupture
                j=i+1
                while j<len(items) and items[j]['k'] not in('marker','fin'): j+=1
            nodes.append(build_carte(pfx,it['m'],items[i+1:j]))
            i=j+1; continue
        if it['k']=='marker' and 'DÉBUT DU COMBAT' in it['m']:
            m=re.search(r'VS\s+(.+)$',it['m']); boss=(m.group(1) if m else emprise_default).strip().upper()
            j=i+1
            while j<len(items) and not (items[j]['k']=='marker' and 'FIN DU COMBAT' in items[j]['m']): j+=1
            seg=[]
            for x in items[i+1:j]: seg+=conv(x,pfx)
            # emprise: 100 -> combat_end
            n=max(1,len(seg))
            for q,sn in enumerate(seg):
                sn['combat']={'boss':boss,'emp':round(100-(100-combat_end)*(q+1)/n)}
            nodes+=seg; i=j+1; continue
        if it['k']=='fin':
            nodes.append({'t':'fin','victoire':bool(it.get('code'))}); i+=1; break
        nodes+=conv(it,pfx); i+=1
    return nodes
def build_carte(pfx,marker,items):
    steps=[]  # (desc, [items])
    cur=None
    pre=[]
    for it in items:
        k=it['k']
        txt=(it.get('t') or '')
        if k in('n','d','objets'):
            if k=='n':
                txt=re.sub(r'^\(Le joueur[^)]*\)\s*:?\s*','',txt).strip()
                txt=re.sub(r'^>[^)]*\)?\s*-{1,2}\s*','',txt).strip()
                txt=re.sub(r'^-{1,2}\s*','',txt).strip()
                txt=re.sub(r'^\(Le joueur[^)]*\)\s*:?\s*','',txt).strip()
                if k=='n' and not txt: continue
                # coupe aux en-tetes d'etape
                pos=0; parts=[]
                for m in STEP.finditer(txt):
                    parts.append(('t',txt[pos:m.start()])); parts.append(('h',m.group(1))); pos=m.end()
                parts.append(('t',txt[pos:]))
                for kind,val in parts:
                    val=val.strip()
                    if kind=='h': cur={'desc':val,'items':[]}; steps.append(cur); continue
                    if not val: continue
                    val=re.sub(r'^:\s*','',val)
                    tgt=cur['items'] if cur else pre
                    tgt.append({'k':'n','t':val})
                continue
        if k=='inter':
            cur={'desc':it.get('desc',''),'items':[]}; steps.append(cur)
            if it.get('t'): cur['items'].append({'k':'n','t':it['t']})
            continue
        (cur['items'] if cur else pre).append(it)
    if not steps: steps=[{'desc':'','items':pre}]; pre=[]
    elif pre: steps[0]['items']=pre+steps[0]['items']
    pas=[]; carte0=None
    for st in steps:
        L=lieux(marker,st['desc'],carte0)
        body=[]
        for x in st['items']: body+=conv(x,pfx)
        for q,l in enumerate(L):
            p={'carte':l[0],'x':l[1],'y':l[2],'label':l[3]}
            if q==len(L)-1: p['corps']=body
            pas.append(p)
        carte0=L[-1][0]
    ded=[]
    for p in pas:
        if ded and (ded[-1]['carte'],ded[-1]['x'],ded[-1]['y'])==(p['carte'],p['x'],p['y']):
            if not ded[-1].get('corps'): ded[-1]['corps']=p.get('corps',[]); continue
            if not p.get('corps'): continue
            ded[-1]['corps']=ded[-1]['corps']+p['corps']; continue
        ded.append(p)
    pas=ded
    m=re.search(r'(\d{1,2}h\d{0,2})',marker)
    titre=re.sub(r'^DÉPLACEMENT\s*\d*\s*','',marker); titre=re.sub(r'\(.*$','',titre).strip(' :-–')
    return {'t':'carte','pas':pas,'titre':titre or 'Déplacement','entree':ENTREE.get(pas[0]['carte'],'depart')}
def link(pfx,nodes,addfin=True):
    """enregistre les noeuds et les relie ; retourne (head,tail)"""
    ids=[]
    if nodes and nodes[-1]['t'] not in('fin','choix') and not (nodes[-1]['t']=='carte'): 
        if addfin and pfx not in('OUV','Q') and not any(n['t']=='fin' for n in nodes) and len(nodes)>8: nodes=nodes+[{'t':'fin','victoire':True}]
    for nd in nodes:
        if nd['t']=='carte':
            for p in nd['pas']:
                body=p.pop('corps',[])
                if body:
                    bids=[add(pfx,b) for b in body]
                    for a,b in zip(bids,bids[1:]): N[a]['suite']=b
                    end=add(pfx,{'t':'pas_fin'}); N[bids[-1]]['suite']=end
                    p['debut']=bids[0]
                else: p['debut']=None
        ids.append(add(pfx,nd))
    for a,b in zip(ids,ids[1:]):
        if N[a]['t']=='choix' and N[a].get('action'):
            for c in N[a]['choix']:
                if c['suite']=='$next': c['suite']=b
        elif N[a]['t']!='fin': N[a]['suite']=b
    return (ids[0],ids[-1]) if ids else (None,None)
def find(items,k,id=None):
    for i,x in enumerate(items):
        if x['k']==k and (id is None or x.get('id')==id): return i
    raise KeyError((k,id))
def end_idx(items):
    for i,x in enumerate(items):
        if x['k']=='n' and x['t'].startswith('Récapitulatif'): return i
    return len(items)
def opts_before(items,i):
    """options 'bis' consecutives a partir de i"""
    o=[]
    while i<len(items) and items[i]['k']=='opt' and items[i]['id'].endswith('bis'):
        o.append(items[i]); i+=1
    return o,i
def branches(items):
    d={}
    pos=[(i,x['id']) for i,x in enumerate(items) if x['k']=='branche']
    e=end_idx(items)
    for q,(i,b) in enumerate(pos):
        j=pos[q+1][0] if q+1<len(pos) else e
        d[b]=items[i+1:j]
    return d
def good(head):
    """une branche est 'bonne' si elle atteint une fin victorieuse"""
    seen=set(); cur=head; stack=[head]
    while stack:
        c=stack.pop()
        if not c or c in seen: continue
        seen.add(c); n=N[c]
        if n['t']=='fin': return n['victoire']
        if n['t']=='carte':
            for p in n['pas']:
                if p.get('debut'): stack.append(p['debut'])
        for ch in n.get('choix',[]):
            if ch.get('suite'): stack.append(ch['suite'])
        if n.get('suite'): stack.append(n['suite'])
    return False
def split_question(texte):
    ss=re.split(r'(?<=[.!?])\s+',texte.strip())
    if ss and ss[-1].endswith('?'): return ' '.join(ss[:-1]),ss[-1]
    return texte,'Que fais-tu ?'
def build_parcours(letter,key,extra=None):
    items=FILES[key]
    a=find(items,'choisi',letter)
    e=end_idx(items)
    # y a-t-il une question bis ?
    try: o0=next(i for i,x in enumerate(items) if x['k']=='opt' and x['id'].endswith('bis'))
    except StopIteration: o0=None
    if o0 is None:
        head,tail=link(letter,chain(letter,items[a:e]))
        return head,tail,None,None,None,{}
    opts,_=opts_before(items,o0)
    prev=items[o0-1]
    main=items[a:o0-1]
    pre,question=split_question(prev['t'])
    nodes=chain(letter,main)
    if pre: nodes+= [{'t':'n','texte':c} for c in chunks(pre)]
    head,tail=link(letter,nodes,addfin=False)
    br=branches(items)
    heads={}
    for b,its in br.items():
        heads[b]=link(letter+b.lower(),chain(letter+b.lower(),its,combat_end=30))[0]
    return head,tail,question,opts,br,heads

def clean_opt(t):
    t=re.sub(r'\s*\((?:La|Le|L\'|l\'|l’|L’)[^()]*\)\s*\.?$','',t).strip()
    return t
def redirect(head,startswith,target):
    cur=head; prev=None; n=0
    while cur and n<400:
        nd=N[cur]
        if nd['t']=='n' and nd['texte'].startswith(startswith):
            if prev: N[prev]['suite']=target
            return True
        prev=cur; cur=nd.get('suite'); n+=1
    return False
def attach_choix(tail,question,opts,heads,gate=None,extra=None):
    cs=[]
    for o in opts:
        b=o['id'][0]
        h=heads.get(b)
        if not h: continue
        bon=good(h)
        cs.append({'texte':clean_opt(o['t']),'suite':h,'bon':bon,'couleur':6 if bon else 0,'branche':b})
    cid=add('Q',{'t':'choix','texte':question,'choix':cs})
    if tail: N[tail]['suite']=cid
    return cid
def assemble():
    A=FILES['A']
    # ouverture
    i0=next(i for i,x in enumerate(A) if x['k']=='n' and x['t'].startswith('Studio de Liam. 14h12'))
    ouv=[]
    for x in A[i0:i0+3]:
        if x['k']=='n' and 'Que fais-tu' in x['t']:
            x=dict(x); x['t']=x['t'].replace('Que fais-tu ?','').strip()
        ouv+=conv(x,'OUV')
    ohead,otail=link('OUV',ouv)
    # parcours
    ph={}
    ph['A']=build_parcours('A','A')[0]
    B=build_parcours('B','B'); C=build_parcours('C','C'); D=build_parcours('D','D')
    for L,P in (('B',B),('C',C),('D',D)):
        head,tail,q,opts,br,heads=P
        attach_choix(tail,q,opts,heads)
        ph[L]=head
    # E
    E=FILES['E_Secret']
    a=find(E,'choisi','E')
    ia=next(i for i,x in enumerate(E) if x['k']=='opt' and x['id']=='Abis')
    prompt=E[ia-1]
    mainE=E[a:ia-1]
    nodes=chain('E',mainE)
    for c in chunks(prompt['t']): nodes.append({'t':'n','texte':c})
    ehead,etail=link('E',nodes,addfin=False)
    eb=branches(E)
    eh={b:link('E'+b.lower(),chain('E'+b.lower(),its,combat_end=8))[0] for b,its in eb.items()}
    copts=[]
    for x in E[ia:ia+3]:
        copts.append({'id':x['id'],'t':x['t']})
    copts.append({'id':'Dbis','t':'Refuser toute aide, par orgueil : tu choisis de rester seul avec ton projet.'})
    attach_choix(etail,'Quel chemin choisis-tu d’emprunter ?',copts,eh)
    ph['E']=ehead
    # redirections vers E (C-bis et D-bis)
    sommeil=None
    cur=ehead
    for _ in range(40):
        if N[cur]['t']=='n' and N[cur]['texte'].startswith('Mais le sommeil'): sommeil=cur;break
        cur=N[cur].get('suite')
    for L,P,bb in (('C',C,'C'),('D',D,'D')):
        h=P[5].get(bb)
        if h: redirect(h,'Mais le sommeil',sommeil)
    # choix initial
    opts=[x for x in A if x['k']=='opt' and not x['id'].endswith('bis')]
    cs=[{'texte':o['t'],'suite':ph[o['id']],'branche':o['id'],'bon':True,'couleur':3} for o in opts]
    cs.append({'texte':'Éteindre le téléphone à 2h15 du matin et basculer dans la Brèche de l’Ombre.','suite':ph['E'],'branche':'E','secret':True,'bon':True,'couleur':3})
    cid=add('Q',{'t':'choix','texte':'Que fais-tu ?','choix':cs})
    N[otail]['suite']=cid
    # finitions
    for i,n in N.items():
        if n['t'] in('n','d'): n['voix']=i.replace('.','-')
        if n['t']=='fin':
            n['code']='ECHO-0200-00B' if n['victoire'] else None
            n.pop('suite',None)
    seen=set(); st=[ohead]
    while st:
        c=st.pop()
        if not c or c in seen: continue
        seen.add(c); n=N[c]
        if n['t']=='carte':
            for p in n['pas']:
                if p.get('debut'): st.append(p['debut'])
        for ch in n.get('choix',[]):
            if ch.get('suite'): st.append(ch['suite'])
        if n.get('suite'): st.append(n['suite'])
    for k in list(N):
        if k not in seen: del N[k]
    out={'depart':ohead,'noeuds':N}
    json.dump(out,open('/home/claude/tools/recit.json','w'),ensure_ascii=False,separators=(',',':'))
    print('noeuds',len(N),'taille',len(json.dumps(out,ensure_ascii=False)))
    return out
if __name__=='__main__':
    assemble()
