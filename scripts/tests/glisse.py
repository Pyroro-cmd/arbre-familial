# Gestes du téléphone : pousser et tirer la petite fiche et la fiche, balayer un récit, pincer, toucher deux fois.
import asyncio
from playwright.async_api import async_playwright
O='/tmp/vues/'; L='http://localhost:3111/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader'])
        c=await b.new_context(viewport={'width':390,'height':664},is_mobile=True,has_touch=True); pg=await c.new_page(); err=[]; pg.on('pageerror',lambda e:err.append(str(e)[:200])); cdp=await c.new_cdp_session(pg)
        async def gl(x0,y0,x1,y1,pas=8,dt=16,photo=None):
            T=lambda t,x,y: cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1}] if t!='touchEnd' else []})
            await T('touchStart',x0,y0)
            for i in range(1,pas+1):
                await T('touchMove',x0+(x1-x0)*i/pas,y0+(y1-y0)*i/pas); await pg.wait_for_timeout(dt)
            if photo: await pg.screenshot(path=O+photo,type='jpeg')
            await T('touchEnd',0,0); await pg.wait_for_timeout(700)
        v=lambda s: pg.locator(s).count()
        async def ouvrir(u): await pg.goto('about:blank'); await pg.goto(L+u); await pg.wait_for_timeout(2800)
        def dit(q,ok): print('  ' if ok else 'ÉCHEC',q)
        await ouvrir('#p=wibaux_j')
        await gl(195,350,195,390,photo='gl-carte.jpg'); dit('tirer un peu : la petite fiche reste',await v('.carte')==1 and await pg.evaluate("document.querySelector('.carte').style.transform")=='')
        await gl(195,350,195,200); dit('pousser vers le haut : la fiche',await v('.fiche')==1)
        await gl(195,300,195,120); dit('la fiche défile',await pg.evaluate("document.querySelector('.fiche').scrollTop")>50)
        await gl(195,250,195,520); await gl(195,250,195,520); dit('tirer en haut de la fiche : retour à la petite fiche',await v('.fiche')==0 and await v('.carte')==1)
        dit('… avec sa photo et ses proches',await v('.carte-proches button')>3)
        await gl(300,540,120,540); dit('faire défiler les proches sur le côté : rien ne se ferme',await v('.carte')==1)
        await gl(320,445,120,445); dit('la ligne de boutons glisse sur le côté',await pg.evaluate("document.querySelector('.carte-actions').scrollLeft")>20 and await v('.carte')==1)
        haut=lambda q: pg.evaluate("(q)=>Math.round(document.querySelector(q).getBoundingClientRect().height)",q)
        await gl(195,350,195,480,photo='gl-tire.jpg'); dit('tirer vers le bas : une ligne, la roue se voit',await v('.carte')==1 and await haut('.carte')<100)
        await gl(100,570,100,480); dit('pousser la ligne vers le haut : la petite fiche revient',await v('.carte')==1 and await v('.fiche')==0 and await haut('.carte')>200)
        await gl(195,350,195,480); await gl(100,570,100,650); dit('tirer encore : fermée',await v('.carte')==0)
        await ouvrir('#v=carte'); await pg.wait_for_timeout(2500); h=await haut('.map-panel'); y=int(await pg.evaluate("document.querySelector('.map-panel').getBoundingClientRect().top"))
        await gl(195,y+8,195,y+140,photo='gl-carte2.jpg'); dit('carte : tirer le panneau, seuls les trois choix restent',await haut('.map-panel')<110<h)
        y=int(await pg.evaluate("document.querySelector('.map-panel').getBoundingClientRect().top")); await gl(195,y+8,195,y-90); dit('pousser : le panneau revient',await haut('.map-panel')==h)
        y=int(await pg.evaluate("document.querySelector('.map-panel').getBoundingClientRect().top")); await gl(195,y+8,195,y-90); dit('pousser encore : tout le panneau',await haut('.map-panel')>h)
        await ouvrir('#v=carte'); await pg.wait_for_timeout(2500)
        for (x,yy) in ((192,132),(150,170),(220,190),(120,180)):
            await pg.touchscreen.tap(x,yy); await pg.wait_for_timeout(700)
            if await v('.map-pop'): break
        dit('toucher un rond : sa fiche de lieu',await v('.map-pop')==1); y=int(await pg.evaluate("document.querySelector('.map-pop').getBoundingClientRect().top")); await gl(195,y+8,195,y+150); dit('la tirer vers le bas la ferme, le panneau revient',await v('.map-pop')==0 and await pg.locator('.map-panel').is_visible())
        await ouvrir(''); await pg.locator('.tools-toggle').tap(); await pg.wait_for_timeout(500); y=int(await pg.evaluate("document.querySelector('.wheel-tools').getBoundingClientRect().top")); await gl(195,y+20,195,y+150); dit('réglages tirés vers le bas : fermés',await v('.wheel-tools.closed')==1)
        await pg.locator('.tools-toggle').tap(); await pg.wait_for_timeout(300); await pg.locator('.branch-all').first.tap(); await pg.wait_for_timeout(500); y=int(await pg.evaluate("document.querySelector('.legend').getBoundingClientRect().top")); await gl(150,y+20,150,y+200); dit('couleurs tirées vers le bas : fermées',await v('.legend')==0)
        await ouvrir('#v=recits&n=le-livre'); t=await pg.inner_text('.recit h2')
        await gl(320,400,90,410); u=await pg.inner_text('.recit h2'); dit(f'balayer : récit suivant ({u})',u!=t)
        await gl(90,400,320,410); dit('balayer dans l’autre sens : retour au premier',await pg.inner_text('.recit h2')==t)
        await gl(5,400,300,410); dit('depuis le bord de l’écran : laissé au téléphone',await pg.inner_text('.recit h2')==t)
        await gl(195,500,195,200); dit('lire en descendant ne change pas de récit',await pg.inner_text('.recit h2')==t)
        print('erreurs',err); await b.close()
asyncio.run(main())
