"""Recopie des fiches de la base vers public/data/people.json, avec contrôles et trace dans scripts/archives/.

1. Écrire dans la base (execute_sql, avec _save_result_to_file) et finir la requête par :
   select id,name n,birth b,death d,uncertain unc,job,sources src,archives arc,line,gen,sex sx,direct,imp,anc,
   spouse_text sp,parents par,children ch,siblings sib,spouses spl,note,anecdote an,decorations dec,
   (select count(*) from persons) total,0 reste from persons where id in (toutes les fiches touchées);
2. python3 scripts/sync/fiches.py <fichier du résultat> AAAA-MM-JJ-sujet "<tâche en une phrase>" <Roman ou Nils>
3. « casses », « asym », « dup » et « sans date » doivent être vides, et le total de la base égal à celui du fichier.

Conflit git sur people.json : ne jamais le régler à la main. Prendre la version de GitHub
(git checkout --ours public/data/people.json pendant un rebase), puis relancer cette commande.
"""
import json,sys
import datetime
RES,N,TACHE,QUI=sys.argv[1:5]
JOUR=datetime.date.today().isoformat()
f='public/data/people.json';raw=open(f).read();P=json.loads(raw)
r=json.load(open(RES))['result']
D,_=json.JSONDecoder().raw_decode(r[r.index('[{',r.index('<untrusted-data')):])
av={};new=[];ks=set();T=set()
E={'par','ch','sib','spl','src','arc','dec'}
for d in D:
  i=d['id'];T.add(i);v={k:x for k,x in d.items() if k not in('id','total','reste')}
  if i in P:
    ch={k:P[i].get(k) for k in v if (v[k] or None)!=(P[i].get(k) or None)}
    av[i]=ch;ks|=set(ch);P[i].update({k:v[k] for k in ch})
    if any(k in ch for k in('gen','line','direct','sx','anc')): print('INATTENDU',i,ch)
    if 'n' in ch: print('nom',i,ch['n'],'->',v['n'])
  else:
    t=P['fv_jollivet1779']
    P[i]={**{k:([] if isinstance(x,list) else '' if isinstance(x,str) else False if isinstance(x,bool) else x) for k,x in t.items()},**{k:(x if x is not None else ([] if k in E else '')) for k,x in v.items()},'imp':bool(v.get('imp'))};new.append(i)
print(len(D),D[0]['total'],D[0]['reste'],len(P),len(new),ks)
G=lambda p,k:p.get(k) or []
print('casses',[(i,k,q['id']) for i,p in P.items() for k in('par','ch','sib','spl') for q in G(p,k) if q['id'] not in P or (q['n']!=P[q['id']]['n'])][:10])
print('asym',[(i,k,q['id']) for i in T for k,b in(('par','ch'),('ch','par'),('sib','sib'),('spl','spl')) for q in G(P[i],k) if i not in [z['id'] for z in G(P[q['id']],b)]][:10])
print('dup',[i for i in T for k in('ch','sib') if len({q['id'] for q in G(P[i],k)})!=len(G(P[i],k))])
print('sans date',[(d['id'],a['t'][:60]) for d in D for a in d['arc'] or [] if not a.get('d')][:8])
json.dump(P,open(f,'w'),ensure_ascii=False,separators=(',',':') if '":"' in raw[:300] else None)
N='scripts/archives/'+N
json.dump({'date':JOUR,'auteur':QUI,'tache':TACHE,'fiches_creees':{i:P[i] for i in new},'avant':av},open(N+'.json','w'),ensure_ascii=False,indent=1)
C=dict(n='name',b='birth',d='death',note='note',sp='spouse_text',spl='spouses',par='parents',ch='children',sib='siblings',unc='uncertain',src='sources',line='line',gen='gen',direct='direct',sx='sex',job='job',arc='archives')
CU={**C,'an':'anecdote','anc':'anc','imp':'imp','dec':'decorations'}
def lit(k,x):
  if k in E: return '$j$'+json.dumps(x or [],ensure_ascii=False,separators=(',',':'))+'$j$::jsonb'
  if isinstance(x,bool): return str(x).lower()
  return str(x) if isinstance(x,int) else f"$t${x or ''}$t$"
q=f"-- {JOUR}, {QUI} : {TACHE} (même résultat que le SQL appliqué)\nbegin;\n"
for i in new: q+=f"insert into persons (id,{','.join(C.values())},imp,anc,anecdote,decorations) values ('{i}',{','.join(lit(k,P[i].get(k)) for k in C)},{lit('imp',bool(P[i]['imp']))},'{P[i]["anc"]}','','[]');\n"
for i,ch in av.items():
  if ch: q+=f"update persons set {','.join(CU[k]+'='+lit(k,P[i][k]) for k in ch)} where id='{i}';\n"
open(N+'.sql','w').write(q+"commit;\n")
