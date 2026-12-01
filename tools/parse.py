import re, json, sys
def lines(path):
    out=[]
    for l in open(path,encoding='utf-8'):
        l=l.rstrip('\n')
        if re.match(r'^\s*\d{1,2}\s*$',l): continue
        if not l.strip(): continue
        out.append(l.strip())
    return out
TERM=tuple('.!?»…:)')
def paragraphs(ls):
    ps=[]; cur=''
    for l in ls:
        newp = (l.startswith('[') and re.match(r'^\[ ?[A-ZÉÈÀÂÊÎÔÛÇ\'’ ,\-]+ ?\]',l)) or l.startswith('--') or l.startswith('- ') and 'DÉPLACEMENT' in l or l.startswith('•') or l.startswith('-- ') 
        if cur and (newp or (cur.endswith(TERM) and len(cur_last)<86)):
            ps.append(cur); cur=''
        cur = (cur+' '+l) if cur else l
        cur_last=l
    if cur: ps.append(cur)
    return ps
if __name__=='__main__':
    f=sys.argv[1]
    ls=lines(f)
    ps=paragraphs(ls)
    for i,p in enumerate(ps): print(i, p[:130])
