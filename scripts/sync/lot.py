"""Fabrique un lot (scripts/archives/<nom>-lot.json) à partir d'une description courte, pour scripts/sync/lot.sql.

python3 scripts/sync/lot.py <description.txt> AAAA-MM-JJ-sujet "<titre>"
Une ligne par chose, champs séparés par « | » :
  R|clé|adresse de base (finit par /)|source, jusqu'à la cote           un registre
  P|id|nom|naissance|décès|M ou F|génération|c, o ou vide|métier|incertain|note      une nouvelle fiche (c ou o = ancêtre direct)
  F|père|mère|enfant enfant …                                           une famille : parents, enfants, époux, frères et sœurs
  A|date|clé du registre|vue|image|confiance|fiche fiche …|texte|suite de la source (facultatif)|image de l'acte (facultatif)
  U|id|birth, death, uncertain, note ou job|nouvelle valeur              l'ancienne est lue dans people.json
Les liens sont écrits dans les deux sens. Ensuite : pousser, puis suivre scripts/sync/lot.sql et scripts/sync/fiches.py.
"""
import json,sys,datetime
SRC,NOM,TITRE=sys.argv[1:4]
P=json.load(open('public/data/people.json'));JOUR=datetime.date.today()
MOIS='janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split()
LU=f' ; lu le {JOUR.day} {MOIS[JOUR.month-1]} {JOUR.year}'
R={};new=[];upd={};acts=[];rel={k:[] for k in('parents','children','siblings','spouses')};N={i:x['n'] for i,x in P.items()};F=[];img={}
for l in open(SRC):
  l=l.rstrip('\n')
  if not l or l[0]=='#': continue
  t=l.split('|');k=t[0];t=[x.strip() for x in t[1:]]+['']*8
  if k=='R': R[t[0]]=(t[1],t[2])
  elif k=='P':
    assert t[0] not in P,('existe déjà',t[0])
    N[t[0]]=t[1];new.append(dict(id=t[0],name=t[1],birth=t[2],death=t[3],note=t[9],spouse_text='',uncertain=t[8],sex=t[4],job=t[7],gen=int(t[5]),direct=bool(t[6]),line='all',anc=t[6]))
  elif k=='F': F.append((t[0],t[1],t[2].split()))
  elif k=='A':
    b,s=R[t[1]];u=b+t[3];acts.append(dict(ids=t[5].split(),x=dict(d=t[0],k='document',s=s+(f', vue {t[2]}' if t[2] else '')+(' ('+t[7]+')' if t[7] else '')+LU,t=t[6],u=u,conf=int(t[4]))))
    if t[8]: img[u+'#'+t[0]]={'f':'/images/actes/'+t[8]+'.jpg'}
  elif k=='U':
    c={'birth':'b','death':'d','uncertain':'unc','note':'note','job':'job'}[t[1]];upd.setdefault(t[0],{'id':t[0]})[t[1]]=dict(avant=P[t[0]].get(c) or '',apres=t[2])
  else: raise SystemExit('ligne inconnue : '+l)
def lien(k,a,b):
  if a and b and a!=b: rel[k].append(dict(id=a,n=N[b],b=b))
for p,m,e in F:
  lien('spouses',p,m);lien('spouses',m,p)
  for c in e:
    for q in(p,m): lien('parents',c,q);lien('children',q,c)
    for d in e: lien('siblings',c,d)
for a in acts:
  for i in a['ids']: N[i]
json.dump(dict(titre=TITRE,new=new,upd=list(upd.values()),rel=rel,acts=acts,rep=[]),open(f'scripts/archives/{NOM}-lot.json','w'),ensure_ascii=False,separators=(',',':'))
if img:
  f='public/data/apercus.json';A=json.load(open(f));A['images'].update(img);json.dump(A,open(f,'w'),ensure_ascii=False,indent=1)
T=sorted({x['id'] for x in new}|set(upd)|{r[k] for v in rel.values() for r in v for k in('id','b')}|{i for a in acts for i in a['ids']})
print(len(new),'fiches,',len(acts),'actes');print("'"+"','".join(T)+"'")
