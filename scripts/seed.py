"""Charge les données de public/data dans Supabase (à lancer une seule fois).
Usage : SUPABASE_URL=... SUPABASE_KEY=... python3 scripts/seed.py"""
import json, os, urllib.request
URL = os.environ['SUPABASE_URL'].rstrip('/'); KEY = os.environ['SUPABASE_KEY']
D = os.path.join(os.path.dirname(__file__), '..', 'public', 'data')
def load(n): return json.load(open(os.path.join(D, n), encoding='utf-8'))
def post(table, rows, chunk=500):
    for i in range(0, len(rows), chunk):
        body = json.dumps(rows[i:i+chunk], ensure_ascii=False).encode()
        req = urllib.request.Request(f'{URL}/rest/v1/{table}', data=body, method='POST', headers={
            'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal'})
        urllib.request.urlopen(req).read()
    print(table, len(rows))
P = load('people.json')
post('persons', [dict(id=k, name=v['n'], line=v['line'], gen=v['gen'], sex=v['sx'], birth=v['b'], death=v['d'], job=v['job'],
    note=v['note'], anecdote=v['an'], uncertain=v['unc'], anc=v['anc'], spouse_text=v['sp'], parents=v['par'], children=v['ch'],
    siblings=v['sib'], spouses=v['spl'], sources=v['src'], decorations=v['dec'], direct=v['direct'], imp=v['imp']) for k, v in P.items()])
G = load('geo.json')
post('places', [dict(name=k, lat=v[0], lon=v[1], country=v[2], extra=v[3]) for k, v in G['places'].items()])
post('events', [dict(year=e['y'], approx=e['a'], type=e['t'], place=e['pl'], person_ids=e['ids'], line=e['line'], txt=e['txt']) for e in G['ev']])
post('moves', [dict(from_place=m['f'], to_place=m['to'], year0=m['y0'], year=m['y'], person_id=m['id'], parent_id=m.get('par'), line=m['line'], kind=m['k']) for m in G['moves']])
post('notices', [dict(ord=i, data=n) for i, n in enumerate(load('notices.json'))])
post('site_assets', [dict(key=k, value=load(f)) for k, f in [('frise', 'frise.json'), ('ciel', 'ciel.json'), ('allies', 'allies.json'), ('wheels', 'wheels.json'), ('regions', None)] if f] + [dict(key='regions', value=G['regions'])], chunk=1)
