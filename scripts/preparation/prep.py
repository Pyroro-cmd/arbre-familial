import json, re, html, math, collections
SRC='/home/claude/src/work/'
OUT='/home/claude/arbre-familial/public/data/'
P=json.load(open(SRC+'data/people.json'))
W=json.load(open('/home/claude/prep/wheels.json'))

def clean(s):
    if not isinstance(s,str): return s
    s=re.sub(r'(\d|\?)\s*[–—]\s*(\d|v\.|ap\.|av\.|\?)', r'\1-\2', s)
    s=re.sub(r'\s+[—–]\s+', ', ', s)
    s=s.replace('—','-').replace('–','-')
    return s
def deep(o):
    if isinstance(o,str): return clean(o)
    if isinstance(o,list): return [deep(x) for x in o]
    if isinstance(o,dict): return {k:deep(v) for k,v in o.items()}
    return o

P=deep(P)
# ancestors
anc={'carole':set(),'olivier':set()}
for root in anc:
    st=[root]
    while st:
        i=st.pop()
        for x in P[i]['par']:
            if x['id'] in P and x['id'] not in anc[root]:
                anc[root].add(x['id']); st.append(x['id'])
ANC=anc['carole']|anc['olivier']

GP={'andre':'vanhille','noel':'vanhille','leman_jeanne':'leman','germaine':'lepoutre',
    'gabriel_c':'certain','rb_therese':'rabourdin','pen_p':'pennehouat','pen_m':'auffret'}
def wheel(view):
    ws=W[view]
    radii=sorted(set(w['r0'] for w in ws))
    ring={r:i for i,r in enumerate(radii)}
    # grandparent ring = 2
    gpr=ring[next(w['r0'] for w in ws if w['i']=='andre')]
    ranges=collections.defaultdict(list)
    for w in ws:
        if ring[w['r0']]!=gpr: continue
        pid=w['i']; g=None
        if pid in GP: g=GP[pid]
        else:
            for gid in GP:
                if any(x['id']==pid for x in P[gid]['sib']): g=GP[gid]
        if g: ranges[g].append((w['a0'], w['a0']+w['s']))
    rng=ranges
    def inr(a,iv):
        return any(((a-lo)%360) <= (hi-lo)+1e-6 for lo,hi in iv)
    out=[]
    for w in ws:
        rk=ring[w['r0']]; mid=(w['a0']+w['s']/2)%360
        if rk<gpr:
            br='c' if 90<=mid<270 else 'o'
        else:
            br=None
            for g,iv in rng.items():
                if inr(mid,iv): br=g; break
            if br is None: br='c' if 90<=mid<270 else 'o'
        pid=w['i']
        kind=2 if w['k']=='r' else (0 if pid in ANC else 1)
        lines=[[clean(t), 1 if wt>=600 else 0] for t,wt in w['L']]
        out.append([pid, w['r0'], w['r1'], round(w['a0'],2), round(w['s'],3), kind, br, rk-gpr, lines])
    print(view, len(out), {g:len(v) for g,v in rng.items()}, collections.Counter(o[6] for o in out))
    return {'rings':radii+[max(w['r1'] for w in ws)], 'w':out}
wheels={v:wheel(v) for v in ['full','direct','synth']}
json.dump(wheels, open(OUT+'wheels.json','w'), ensure_ascii=False, separators=(',',':'))

# allied families from SIDE
side=open(SRC+'parts/SIDE.txt',encoding='utf-8').read()
af=[]
for m in re.finditer(r'<button data-id="([^"]+)"><i style="background:linear-gradient\(90deg,(#[0-9A-Fa-f]+) 50%,(#[0-9A-Fa-f]+) 50%\)"></i><span><b style="color:(#[0-9A-Fa-f]+)">([^<]+)</b> <small[^>]*>(\d+) gén\.</small>', side):
    pid,c1,c2,c3,name,g=m.groups()
    af.append({'id':pid,'name':html.unescape(name),'gens':int(g),'line':P.get(pid,{}).get('line')})
print('afam',len(af), af[:3])

# persons compact: keep all fields, mark ancestors & side
for k,v in P.items():
    v['anc']= 'c' if k in anc['carole'] and k not in anc['olivier'] else 'o' if k in anc['olivier'] and k not in anc['carole'] else 'co' if k in ANC else ''
json.dump(P, open(OUT+'people.json','w'), ensure_ascii=False, separators=(',',':'))

G=deep(json.load(open(SRC+'data/geo.json')))
geo={'places':G['places'],'ev':G['ev'],'moves':G['moves'],'regions':[{'n':r['n'],'tl':r['tl']} for r in G['regions']]}
json.dump(geo, open(OUT+'geo.json','w'), ensure_ascii=False, separators=(',',':'))
json.dump(deep(json.load(open(SRC+'data/frise_reperes.json'))), open(OUT+'frise.json','w'), ensure_ascii=False, separators=(',',':'))
json.dump(deep(json.load(open(SRC+'data/notdata.json'))), open(OUT+'notices.json','w'), ensure_ascii=False, separators=(',',':'))
json.dump(deep(json.load(open(SRC+'data/cieldata.json'))), open(OUT+'ciel.json','w'), ensure_ascii=False, separators=(',',':'))
json.dump(af, open(OUT+'allies.json','w'), ensure_ascii=False, separators=(',',':'))
# em dash check
import glob
for f in glob.glob(OUT+'*.json'):
    s=open(f).read(); print(f.split('/')[-1], len(s), 'emdash', s.count('—'), 'endash', s.count('–'))
