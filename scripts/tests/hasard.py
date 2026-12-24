import asyncio,random,sys,time
from playwright.async_api import async_playwright
ENG,GR,DUREE=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); random.seed(GR)
B='http://localhost:3111/'
LISTE="""()=>{const o=[];document.querySelectorAll('button:not(:disabled),a[href],select,input[type=range],input[type=checkbox],summary').forEach((e)=>{const r=e.getBoundingClientRect();if(r.width<4||r.height<4)return;const x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>innerWidth||y>innerHeight)return;if(e.tagName==='A')return;const h=document.elementFromPoint(x,y);if(!h||!(e===h||e.contains(h)))return;const t=(e.getAttribute('aria-label')||e.innerText||e.title||'').slice(0,40);if(/^(Envoyer|Retirer|Imprimer la feuille|Imprimer ou|Enregistrer|Rejoindre)/.test(t)&&e.type==='submit')return;if(/Imprimer la feuille|Imprimer ou enregistrer/.test(t))return;o.push([x,y,t])});return o}"""
async def main():
    async with async_playwright() as p:
        b=await (p.webkit.launch() if ENG=='webkit' else p.chromium.launch(args=['--use-gl=swiftshader']))
        for tel in (True,False):
            c=await b.new_context(viewport={'width':390,'height':664} if tel else {'width':1280,'height':720},is_mobile=tel,has_touch=tel,device_scale_factor=1)
            async def r(route):
                q=route.request
                if q.method in('GET','HEAD','OPTIONS') and 'rpc' not in q.url: return await route.continue_()
                return await route.fulfill(status=200,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},json={'ok':True,'id':'1','chemin':'x'})
            await c.route('**/*supabase.co/**',r); await c.route('**/api/souvenirs**',lambda q:q.fulfill(json={'souvenirs':[],'ok':True,'id':'1','chemin':'x'}))
            pg=await c.new_page(); err=[]; trace=[]
            pg.on('pageerror',lambda e:err.append(('JS',str(e)[:250],trace[-6:]))); pg.on('console',lambda m:err.append(('console',m.text[:250],trace[-6:])) if m.type=='error' and 'Failed to load' not in m.text else None)
            await pg.goto(B); await pg.wait_for_timeout(2500); t0=time.time(); n=0; sorties=0
            while time.time()-t0<DUREE:
                n+=1; k=random.random()
                try:
                    if k<.72:
                        l=await pg.evaluate(LISTE)
                        if l:
                            x,y,t=random.choice(l); trace.append(t); await (pg.touchscreen.tap(x,y) if tel else pg.mouse.click(x,y))
                    elif k<.84:
                        x,y=random.randint(5,385 if tel else 1275),random.randint(60,655); trace.append(f'point {x},{y}'); await (pg.touchscreen.tap(x,y) if tel else pg.mouse.click(x,y))
                    elif k<.92 and await pg.evaluate("(history.state||{}).prof>0||((history.state||{}).couches||[]).length>0||history.length>3"):
                        trace.append('RETOUR'); await pg.evaluate('history.back()')
                    elif k<.96: trace.append('Echap'); await pg.keyboard.press('Escape')
                    else: trace.append('molette'); await pg.mouse.wheel(0,random.choice([-600,600])) if not (tel and ENG=='webkit') else None
                    await pg.wait_for_timeout(random.choice([30,120,300,500]))
                    if not await pg.evaluate("!!document.querySelector('.app')&&document.querySelector('.stage').children.length>0"):
                        await pg.wait_for_timeout(1500)
                        if not await pg.evaluate("!!document.querySelector('.app')&&document.querySelector('.stage').children.length>0"):
                            sorties+=1; err.append(('PAGE VIDE',pg.url,trace[-6:])) if pg.url.startswith(B) else None; await pg.goto(B); await pg.wait_for_timeout(2500)
                except Exception as e:
                    if 'navigat' in str(e) or 'context' in str(e): await pg.wait_for_timeout(800); 
                    else: err.append(('TEST',str(e)[:200],trace[-4:]))
                    if not pg.url.startswith(B): sorties+=1; await pg.goto(B); await pg.wait_for_timeout(2500)
            u=[]; [u.append(e) for e in err if e[:2] not in [z[:2] for z in u]]
            print(ENG,'téléphone' if tel else 'ordinateur','graine',GR,':',n,'gestes, sorties du site',sorties,', erreurs',len(err)); [print('   ',e) for e in u[:8]]
            await c.close()
        await b.close()
asyncio.run(main())
