# Ce que voit la famille quand quelque chose ne marche pas : base en panne, fond de carte bloqué, images absentes, tout en panne ; et la page du code.
import asyncio
from playwright.async_api import async_playwright
O='/tmp/vues/'
async def main():
    async with async_playwright() as p:
        b=await p.webkit.launch()
        async def page(nom,url,regles,ms=4000,sel=None):
            c=await b.new_context(viewport={'width':390,'height':664},is_mobile=True,has_touch=True); err=[]
            for u,st in regles: await c.route(u,(lambda st:(lambda r: r.abort() if st==0 else r.fulfill(status=st,body='{}')))(st))
            pg=await c.new_page(); pg.on('pageerror',lambda e:err.append(str(e)[:150])); await pg.goto(url); await pg.wait_for_timeout(ms); await pg.screenshot(path=O+'x-'+nom+'.jpg',type='jpeg',quality=75)
            print(nom,'|',(await pg.inner_text(sel or 'body'))[:170].replace('\n',' / '),'|',err); await c.close()
        L='http://localhost:3111/'
        await page('base',L,[('**/api/arbre',500)])
        await page('carte',L+'#v=carte',[('**/tiles.openfreemap.org/**',0)],5000,'.map-view')
        await page('images',L+'#v=portraits',[('**/storage/v1/**',404),('**/upload.wikimedia.org/**',429)],4000,'.portraits')
        await page('tout',L,[('**/api/arbre',500),('**/data/**',500)])
        await page('inconnu',L+'#p=personne_inconnue&v=nimporte',[])
        await page('inconnu2',L+'#f=arbre&r=zzz',[])
        c=await b.new_context(viewport={'width':390,'height':664},is_mobile=True,has_touch=True); pg=await c.new_page(); err=[]; pg.on('console',lambda m:err.append(m.text[:120]) if m.type=='error' else None)
        await pg.goto(L); await pg.wait_for_timeout(1500)
        for _ in range(6):
            for k in ('Carte','Métiers'): await pg.locator('.burger').tap(); await pg.locator(f'.menu nav > button:text-is("{k}")').tap(); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(1500); print('carte quittée vite',err); await b.close()
asyncio.run(main())
