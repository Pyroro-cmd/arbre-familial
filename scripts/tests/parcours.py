# Parcours réels, sans rien écrire dans la vraie base : tous les envois sont simulés.
import asyncio,json,sys,traceback
from playwright.async_api import async_playwright
B='http://localhost:3111'; ENG=sys.argv[1] if len(sys.argv)>1 else 'webkit'; SEUL=sys.argv[2].split(',') if len(sys.argv)>2 else None
TAPS=[]; RES=[]; POSTS=[]
class S:
    def __init__(s,nom,pg,tel): s.nom,s.pg,s.tel,s.err=nom,pg,tel,[]
    def ok(s,quoi,cond,plus=''): RES.append((bool(cond),s.nom,quoi,str(plus)[:200])); 
    async def w(s,ms=500): await s.pg.wait_for_timeout(ms)
    async def go(s,h='/',ms=2600): await s.pg.goto(B+h); await s.pg.wait_for_selector('.app, .photos-page'); await s.w(ms)
    async def tx(s,sel): 
        e=s.pg.locator(sel).first; return (await e.inner_text()) if await e.count() else None
    async def n(s,sel): return await s.pg.locator(sel).count()
    async def vis(s,sel): return await s.pg.locator(sel).first.is_visible() if await s.n(sel) else False
    async def t(s,sel,ms=600):
        e=s.pg.locator(sel).first
        if s.tel: await e.tap(timeout=4000)
        else: await e.click(timeout=4000)
        await s.w(ms)
    async def h(s): return await s.pg.evaluate('location.hash')
    async def back(s,ms=900): await s.pg.go_back(wait_until='commit') ; await s.w(ms)
    async def photo(s,n): await s.pg.screenshot(path=f'/tmp/vues/p-{ENG[:2]}-{s.nom}-{n}.jpg',type='jpeg',quality=70)
async def ouvrir_famille(s):
    await s.t('#f-famille summary',400)
P={}
def parcours(tel=None):
    def d(f): P[f.__name__]=(f,tel); return f
    return d
async def roue_centre(s,dx,dy):
    b=await s.pg.locator('canvas.wheel').bounding_box(); return b['x']+b['width']/2+dx,b['y']+b['height']/2+dy

@parcours(True)
async def tel_personne(s):
    await s.go('/')
    x,y=await roue_centre(s,-32,36); await s.pg.touchscreen.tap(x,y); await s.w(1300)
    s.ok('toucher une case ouvre la petite carte',await s.vis('.carte'),await s.tx('.carte h2'))
    await s.t('.carte-actions .plein'); s.ok('« Voir sa fiche » ouvre la fiche',await s.vis('.fiche'))
    await s.back(); s.ok('retour du téléphone : ferme la fiche, reste sur le site',(await s.n('.app'))>0 and not await s.vis('.fiche'),s.pg.url)
    await s.go('/#p=gerard'); await s.t('.carte-actions .plein'); await s.t('.fiche > .close'); s.ok('fermer la fiche',not await s.vis('.fiche') and not await s.vis('.carte'))
    s.ok('commandes de la roue revenues',await s.vis('.choix') and await s.vis('.tools-toggle'))
    await s.go('/#p=gerard'); await s.t('.carte-actions button:has-text("Ses ancêtres")',1500); s.ok('« Voir ses ancêtres » : la roue seule',not await s.vis('.carte') and not await s.vis('.fiche')); await s.photo('ancetres')
@parcours(True)
async def tel_retour(s):
    # suite de retours : fiche > petite carte > roue, puis fermer avec la croix ne laisse pas d'étape morte
    await s.go('/'); L0=await s.pg.evaluate('history.length')
    x,y=await roue_centre(s,-32,36); await s.pg.touchscreen.tap(x,y); await s.w(1300); a=await s.tx('.carte h2')
    await s.t('.carte-actions .plein'); await s.back(); s.ok('retour 1 : petite carte',await s.vis('.carte') and not await s.vis('.fiche'),await s.tx('.carte h2'))
    await s.back(); s.ok('retour 2 : la roue seule',await s.n('.app')>0 and not await s.vis('.carte'),s.pg.url)
    if await s.vis('.zoom .z-text'): await s.t('.zoom .z-text',1000)
    await s.pg.touchscreen.tap(x,y); await s.w(1300); await s.t('.carte-actions .plein'); await ouvrir_famille(s); await s.pg.locator('.fiche .chip:not([disabled])').first.tap(); await s.w(900); b=await s.tx('.fiche h2'); await s.back(); s.ok('retour dans la fiche : la personne d\'avant',await s.vis('.fiche') and await s.tx('.fiche h2')!=b,(b,await s.tx('.fiche h2')))
    await ouvrir_famille(s); await s.pg.locator('.fiche .chip:not([disabled])').first.tap(); await s.w(700); await s.t('.fiche > .close',900); s.ok('croix : tout est fermé',not await s.vis('.fiche') and not await s.vis('.carte') and await s.h()=='',await s.h())
    await s.t('.sous-tel button:text-is(\"Métiers\")',900); await s.back(); s.ok('après la croix, une autre page, puis retour : la roue',await s.vis('canvas.wheel') and not await s.vis('.carte') and not await s.vis('.fiche'),s.pg.url)
    # menu, recherche, image, formulaire : retour les ferme sans changer de page
    await s.t('.onglets button:has-text("Plus")'); await s.back(); s.ok('retour ferme le menu',not await s.vis('.menu nav') and await s.vis('canvas.wheel'))
    await s.t('.search input'); await s.pg.keyboard.type('moulin'); await s.w(600); await s.back(); s.ok('retour ferme la recherche',not await s.vis('.results') and await s.vis('canvas.wheel'))
    await s.go('/#p=pf1851'); 
    if await s.vis('.carte'): await s.t('.carte-actions .plein')
    await s.t('.fiche .portrait',900); s.ok('grande image',await s.vis('.visionneuse')); await s.back(); s.ok('retour ferme l\'image, la fiche reste',not await s.vis('.visionneuse') and await s.vis('.fiche'))
    await s.pg.locator('.souvenir-plus').scroll_into_view_if_needed(); await s.t('.souvenir-plus'); await s.pg.locator('.souvenir-form textarea').fill('Il sifflait en marchant.'); await s.back(); s.ok('retour ferme le formulaire, la fiche reste',not await s.vis('.souvenir-form') and await s.vis('.fiche')); s.ok('le texte pas envoyé est gardé','Reprendre' in await s.tx('.souvenir-plus'),await s.tx('.souvenir-plus')); await s.t('.souvenir-plus'); s.ok('… et revient',await s.pg.locator('.souvenir-form textarea').input_value()=='Il sifflait en marchant.')
    await s.t('.modal .close'); await s.t('.fiche .portrait',700); await s.t('.visionneuse .close'); await s.t('.fiche > .close',900); s.ok('après des fenêtres fermées à la croix, tout est propre',not await s.vis('.fiche') and await s.vis('canvas.wheel'),await s.h())
@parcours(True)
async def tel_retour_recits(s):
    await s.go('/#v=recits'); s.ok('liste',await s.vis('.recits-list')); await s.t('.recits-list ol button >> nth=3',800); a=await s.tx('.recit h2'); s.ok('l\'adresse contient le récit','n=' in await s.h(),await s.h())
    await s.t('article .r-apres:not(.r-avant)',600); await s.t('.chips .chip',900); s.ok('fiche',await s.vis('.fiche')); await s.back(); s.ok('retour : le récit est là',await s.vis('.recit h2') and not await s.vis('.fiche')); await s.back(); s.ok('retour : la liste',await s.vis('.recits-list'),await s.h())
    await s.t('.recits-list ol button >> nth=3',800); await s.t('.recit > .close',700); s.ok('croix : la liste',await s.vis('.recits-list') and 'n=' not in await s.h(),await s.h()); await s.t('.onglets button:has-text(\"Carte\")',3500); await s.back(); s.ok('carte puis retour : la liste',await s.vis('.recits-list'),await s.h())
    await s.t('.recits-list ol button >> nth=5',800); t=await s.tx('.recit h2'); await s.t('.onglets button:has-text(\"Arbre\")',900); await s.t('.sous-tel button:text-is(\"Métiers\")',900); await s.back(1200); await s.back(1200); s.ok('retour : le même récit',await s.tx('.recit h2')==t,(t,await s.tx('.recit h2')))
    await s.t('.onglets button:has-text("Carte")',2500); await s.back(1500); s.ok('encore une fois : le même récit',await s.tx('.recit h2')==t,await s.tx('.recit h2')); await s.back(1000); s.ok('puis la liste',await s.vis('.recits-list') and not await s.vis('.recit'),await s.h())
    await s.t('.recits-list ol button >> nth=5',800); await s.t('.onglets button:has-text("Anecdotes")',900); s.ok('l\'onglet Récits touché encore : la liste',await s.vis('.recits-list') and not await s.vis('.recit') and 'n=' not in await s.h(),await s.h()); await s.t('.recits-list ol button >> nth=5',800)
    u=s.pg.url; await s.pg.goto('about:blank'); await s.pg.goto(u); await s.w(3000); s.ok('lien d\'un récit envoyé à quelqu\'un',await s.tx('.recit h2')==t,u)
@parcours(True)
async def tel_onglets(s):
    await s.go('/'); s.ok('première visite : une phrase explique la roue','au centre' in (await s.tx('.astuce') or ''),await s.tx('.astuce'))
    for nom,vue in (('Anecdotes','.recits'),('Carte','.map-view')):
        await s.t(f'.onglets button:has-text("{nom}")',900); s.ok('un toucher : '+nom,await s.vis(vue)); s.ok('onglet allumé : '+nom,nom in (await s.tx('.onglets button.on') or ''),await s.tx('.onglets button.on'))
    await s.t('.onglets button:has-text("Plus")'); s.ok('« Plus » ouvert',await s.vis('.menu nav')); await s.photo('plus'); await s.t('.menu nav > button:has-text("Questions")',900); s.ok('Plus > Questions',await s.vis('.questions, .view-questions') and not await s.vis('.menu'))
    await s.back(); s.ok('retour : page précédente (Carte)',await s.vis('.map-view'),s.pg.url)
    await s.t('.onglets button:has-text("Arbre")',900); s.ok('Arbre',await s.vis('canvas.wheel'))
    for nom,vue in (('Branches','.branches'),('Portraits','.portraits'),('Métiers','.metiers'),('Lignées','.lignees'),('Constellation','.ciel')):
        await s.t(f'.sous-tel button:text-is("{nom}")',900); s.ok('un toucher : '+nom,await s.vis(vue)); s.ok('… et on voit où l\'on est',await s.vis('.sous-tel button.on') and await s.tx('.sous-tel button.on')==nom,await s.tx('.sous-tel button.on'))
    await s.t('.onglets button:has-text("Arbre")',900); s.ok('Arbre, déjà ouvert : revient à la roue',await s.vis('canvas.wheel'))
    await s.t('.onglets button:has-text("Plus")'); await s.pg.touchscreen.tap(200,150); await s.w(400); s.ok('toucher à côté ferme « Plus »',not await s.vis('.menu'))
    await s.t('.onglets button:has-text("Plus")'); await s.t('.menu button:has-text("couleurs")',900); s.ok('Plus > couleurs',await s.vis('.legend .legende'))
    await s.t('.onglets button:has-text("Plus")'); await s.t('.onglets button:has-text("Anecdotes")',900); s.ok('« Plus » ouvert, un autre onglet : la page',await s.vis('.recits-list') and not await s.vis('.menu'))
    await s.t('.onglets button:has-text("Plus")'); await s.t('.menu button:has-text("Personnalités")',900); s.ok('Plus > personnalités : une page',await s.n('.persos .pc')>8); await s.back(); s.ok('retour : la liste des anecdotes',not await s.vis('.persos') and await s.vis('.recits-list')); await s.t('.r-une button >> nth=1',900); s.ok('« Pour commencer » : un récit',await s.vis('.recit h2')); await s.back()
    await s.t('.logo-tel',900); s.ok('le logo ramène à la roue',await s.vis('canvas.wheel'))
@parcours(True)
async def tel_proches(s):
    await s.go('/',2600); await s.pg.evaluate("location.hash='p=wibaux_j'"); await s.w(1500); a=await s.tx('.carte h2'); n=await s.n('.carte-proches button'); s.ok('petite fiche : ses proches',n>=4,n); s.ok('ses photos',await s.n('.carte-proches img')>=3,await s.n('.carte-proches img'))
    await s.t('.carte-proches .est-pere',1300); b=await s.tx('.carte h2'); s.ok('un toucher : son père','Bonami' in (b or ''),b); await s.photo('pere'); await s.t('.carte-proches .est-pere',1300); s.ok('encore un : le père de celui-ci','Désiré' in (await s.tx('.carte h2') or ''),await s.tx('.carte h2'))
    await s.t('.carte-tete > button',800); s.ok('toucher le nom ouvre la fiche',await s.vis('.fiche')); await s.back(); s.ok('retour : petite fiche',await s.vis('.carte') and not await s.vis('.fiche')); await s.back(); s.ok('retour : la personne d\'avant','Bonami' in (await s.tx('.carte h2') or ''),await s.tx('.carte h2')); await s.back(); s.ok('retour : la première',await s.tx('.carte h2')==a,await s.tx('.carte h2')); await s.back(); s.ok('retour : la roue',await s.vis('canvas.wheel') and not await s.vis('.carte'),s.pg.url)
    x,y=await roue_centre(s,-32,36); await s.pg.touchscreen.tap(x,y); await s.w(1300); await s.t('.carte-proches button >> nth=0',1300); await s.t('.carte-proches button >> nth=0',1300); await s.t('.carte > .close',900); s.ok('la croix ferme tout d\'un coup',await s.h()=='' and not await s.vis('.carte'),await s.h())
@parcours(None)
async def fiche_ordre(s):
    await s.go('/#p=wibaux_j',3000)
    if await s.vis('.carte'): s.ok('petite fiche : dates',"1854" in (await s.tx('.carte-dates') or ''),await s.tx('.carte-dates')); await s.t('.carte-actions .plein')
    o=await s.pg.evaluate("""()=>{const y=(q)=>{const e=document.querySelector(q);return e?e.getBoundingClientRect().top:null};return ['.fiche-head','.facts','#f-vie','.ligne-recit','.fiche-voir','#f-archives','#f-famille','#ses-recits','#f-perso','#f-images','#f-plus','#f-participer'].map(y)}"""); s.ok('l\'essentiel d\'abord, puis les parties repliées',None not in o and o==sorted(o),o)
    s.ok('tout est replié à l\'ouverture',await s.n('.volet[open]')==0,await s.n('.volet[open]')); v=await s.pg.locator('.volet').all_inner_texts(); s.ok('chaque partie dit ce qu\'elle contient',len(v)>4 and all('\n' in x.strip() for x in v),v)
    h=await s.pg.evaluate("(()=>{const f=document.querySelector('.fiche');return f.scrollHeight/f.clientHeight})()"); s.ok('la fiche repliée tient en trois écrans',h<3.2,round(h,2))
    a=len(await s.tx('#f-vie')); await s.t('.vie-suite',400); s.ok('sa vie se déplie',len(await s.tx('#f-vie'))>a+200); await s.t('.vie-suite',400); s.ok('… et se replie',len(await s.tx('#f-vie'))==a)
    for nom,q in (('Famille','#f-famille'),('Anecdotes','#ses-recits'),('Personnalités','#f-perso'),('Images','#f-images'),('En savoir plus','#f-plus')):
        await s.t(q+' > summary',500); s.ok(nom+' s\'ouvre',await s.vis(q+' .volet-corps') and len((await s.tx(q+' .volet-corps')).strip())+await s.n(q+' .volet-corps img')>3); await s.t(q+' > summary',300); s.ok(nom+' se ferme',not await s.vis(q+' .volet-corps'))
    await s.t('.facts .linkbtn:has-text("connus")',1200); s.ok('« 5 connus » ouvre la famille',await s.vis('#f-famille .volet-corps')); await s.t('#f-archives > summary',500)
    await s.t('.arc-suite',400); s.ok('« Lire la suite » déplie',(await s.tx('.arc-suite'))=='Réduire'); s.ok('… et la source est entière',await s.n('.arc-source:not(.arc-ligne)')>0)
    await s.go('/#p=dodet_a',3000)
    if await s.vis('.carte'): await s.t('.carte-actions .plein')
    await s.t('#f-archives > summary',500); s.ok('longue liste : huit éléments',await s.n('.fil-temps > li')==8,await s.n('.fil-temps > li')); await s.t('#f-archives .perso-toutes',500); s.ok('… puis tous',await s.n('.fil-temps > li')>20,await s.n('.fil-temps > li'))
@parcours(True)
async def tel_reglages(s):
    await s.go('/'); await s.t('.tools-toggle'); s.ok('réglages ouverts',await s.vis('.wheel-tools .fratries')); await s.photo('reglages')
    await s.t('.wheel-tools .fratries:has-text("Frères")',1200); s.ok('frères et sœurs allumé',await s.pg.locator('.fratries:has-text("Frères")').get_attribute('aria-checked')=='true')
    await s.t('.wheel-tools .close'); s.ok('réglages fermés, commandes revenues',await s.vis('.choix')); await s.photo('fratries')
    await s.t('.tools-toggle'); await s.t('.branch-all:has-text("couleurs")'); s.ok('sens des couleurs affiché',await s.vis('.legend .legende')); await s.photo('couleurs')
    c=await s.pg.evaluate("""()=>{const l=document.querySelector('.legend').getBoundingClientRect(),o=[];for(const q of ['.choix','.zoom','.wheel-tools']){const e=document.querySelector(q);if(!e||!e.offsetParent)continue;const r=e.getBoundingClientRect();if(r.left<l.right&&r.right>l.left&&r.top<l.bottom&&r.bottom>l.top)o.push(q)}return o}"""); s.ok('la légende ne couvre pas les commandes',not c,c)
    await s.t('.legend .close'); s.ok('légende fermée',not await s.vis('.legend .legende'))
    await s.t('.cotes button:has-text("Carole")',1200); s.ok('côté Carole',await s.h()=='#c=carole'); await s.t('.cotes button:has-text("Olivier")',900); await s.t('.cotes button:has-text("Les deux")',900); s.ok('les deux',await s.h()=='')
    await s.t('.tools-toggle'); await s.t('.branch-all:has-text("Imprimer")',5000); s.ok('fenêtre d\'impression',await s.vis('.impression')); await s.photo('impression'); s.ok('aperçu dessiné',await s.vis('.impression-vue img'),await s.tx('.impression-vue p'))
    await s.t('.impression .close'); s.ok('impression fermée',not await s.vis('.impression'))
@parcours(True)
async def tel_recherche(s):
    await s.go('/'); await s.t('.search input'); s.ok('champ ouvert et prêt à écrire',await s.pg.evaluate("document.activeElement.type")=='search'); await s.pg.keyboard.type('notaire'); await s.w(900); s.ok('réponses',await s.n('.results button')>5); await s.photo('reponses')
    await s.t('.results li:has(h3:text-is("Dans les fiches")) ul button',1500); s.ok('la fiche s\'ouvre au bon endroit',await s.vis('.fiche') and await s.n('.trouve')>0); await s.photo('passage')
    await s.t('.fiche > .close'); await s.t('.search input',700); s.ok('le mot est gardé',await s.pg.locator('.search input').input_value()=='notaire')
    await s.pg.locator('.search input').fill('zzzzqq'); await s.w(600); s.ok('rien trouvé : message',await s.vis('.results.empty'))
    await s.pg.locator('.search input').fill('Joseph Lepoutre'); await s.w(800); await s.t('.results button',1500); s.ok('personne trouvée : petite carte',await s.vis('.carte') or await s.vis('.fiche'),await s.tx('.carte h2'))
    await s.pg.keyboard.press('Escape'); None
    await s.pg.mouse.click(200,500); await s.w(500); s.ok('toucher ailleurs ferme la recherche',not await s.vis('.results'))
@parcours(None)
async def croix_anecdote(s):
    # la croix d'une anecdote ramène là où on l'a ouverte (Roman, 25 décembre 2026)
    croix=lambda ms=1500: s.t('.recit > .close',ms); suite='.r-apres:not(.r-avant)'
    if s.tel:
        await s.go('/#p=wibaux_j'); await s.t('.carte-recit',1200); await croix(); s.ok('petite fiche, anecdote, croix : la roue et la petite fiche',await s.vis('canvas.wheel') and await s.vis('.carte') and 'Jeanne' in (await s.tx('.carte h2') or '') and not await s.vis('.recits'),await s.h())
        await s.t('.carte-recit',1200); await s.t(suite); await s.t(suite); await croix(); s.ok('… même après « suivante »',await s.vis('.carte') and not await s.vis('.recits'),await s.h())
        await s.t('.carte .close',900); s.ok('la petite fiche se ferme ensuite',not await s.vis('.carte') and await s.vis('canvas.wheel') and await s.h()=='',await s.h())
        await s.go('/#p=wibaux_j'); await s.t('.carte-actions .plein',900)
    else: await s.go('/#p=wibaux_j')
    await s.t('.ligne-recit',1200); await croix(); s.ok('fiche entière, anecdote, croix : la même fiche sur la roue',await s.vis('.fiche') and 'Jeanne' in (await s.tx('.fiche h2') or '') and await s.vis('canvas.wheel') and not await s.vis('.recits'),await s.h())
    await s.t('.ligne-recit',1200); await s.t('.recit .chips .chip >> nth=1',900); q=await s.tx('.fiche h2')
    if await s.n('.ligne-recit'):
        await s.t('.ligne-recit',1200); await croix(); s.ok('anecdote, personne, autre anecdote, croix : la roue',await s.vis('canvas.wheel') and 'Jeanne' in (await s.tx('.fiche h2') or '') and not await s.vis('.recits'),(q,await s.h(),await s.tx('.fiche h2')))
        await s.t('.ligne-recit',1200); await s.t('.recit .chips .chip >> nth=1',900); await s.t('.ligne-recit',1200); await s.t('.r-retour',1500); s.ok('« Revenir à la roue » fait la même chose',await s.vis('canvas.wheel') and not await s.vis('.recits'),await s.h())
    else: s.ok('une personne de l\'anecdote en a une autre',False,q)
    await s.go('/#v=portraits'); await s.pg.locator('.search input').click(); await s.pg.keyboard.type('caisse'); await s.w(900); await s.t('.results button:has-text("livre de caisse")',1200); s.ok('anecdote trouvée par la recherche',await s.vis('.recit h2')); await croix(); s.ok('recherche, anecdote, croix : la page d\'avant',await s.vis('.portraits') and not await s.vis('.recits'),await s.h())
    if s.tel:
        await s.go('/'); await s.t('.onglets button:has-text("Plus")'); await s.t('.menu button:has-text("Personnalités")',900); await s.t('.persos .pc-lire',1300); s.ok('anecdote d\'une personnalité',await s.vis('.recit h2')); await croix(); s.ok('personnalités, anecdote, croix : la page des personnalités',await s.vis('.persos') and not await s.vis('.recits'),await s.h())
        await s.go('/#p=wibaux_j'); await s.t('.carte-recit',1200); await s.t('.onglets button:has-text("Anecdotes")',900); await s.t('.recits-list ol button >> nth=3',800); await croix(); s.ok('choisie dans la liste : la croix ramène à la liste',await s.vis('.recits-list') and not await s.vis('.recit'),await s.h())
@parcours(None)
async def demandes_noel(s):
    # demandes de Roman, 25 décembre 2026
    if s.tel: await s.go('/#p=certain_m'); s.ok('petite fiche : l\'anecdote dit de qui elle parle','grand-père' in (await s.tx('.carte-recit') or ''),await s.tx('.carte-recit')); await s.t('.carte-actions .plein',900)
    else: await s.go('/#p=certain_m')
    s.ok('fiche : « une anecdote sur son grand-père, … »','sur son grand-père, Guillaume' in (await s.tx('.ligne-recit') or ''),await s.tx('.ligne-recit')); f=await s.tx('.facts'); s.ok('décès, jamais mort ou morte','Décès' in f and 'Mort' not in f,f)
    s.ok('sans photo : une silhouette de femme',await s.n('.portrait-add .sil path')==1); await s.go('/#p=bernadette'); 
    if s.tel: await s.t('.carte-actions .plein',900)
    s.ok('Bernadette : le pétrolier, pas les ancêtres en double','pétrolier' in (await s.tx('.ligne-recit') or ''),await s.tx('.ligne-recit')); s.ok('Bernadette : plus de Kelly Family','Kelly' not in (await s.tx('.fiche') or ''))
    await s.go('/#v=recits&n=un-commando'); s.ok('la photo de Gérard n\'illustre pas la mort de son frère',await s.n('.recit img:not(.rond img)')==0,await s.n('.recit img:not(.rond img)'))
    if s.tel:
        await s.go('/#v=lignees',2000); h=await s.pg.evaluate("document.querySelector('.fam-nav').offsetHeight"); s.ok('lignées : deux lignes de noms',h<120,h); d=await s.pg.evaluate("[...document.querySelectorAll('.fam-ligne')].map(e=>e.scrollWidth>e.clientWidth)"); s.ok('… qui glissent sur le côté',all(d),d)
        await s.go('/#v=carte',4500); await s.t('.play',100); await s.w(4000); t=await s.tx('.time-top strong'); await s.w(6500); u=await s.tx('.time-top strong'); s.ok('la frise défile en moins de dix secondes','aujourd' in u,(t,u))
    await s.go('/#v=personnalites',2500); l=await s.pg.locator('.pc-lien').all_inner_texts(); s.ok('chaque personnalité : le lien avec la famille, en une phrase',len(l)>8 and all(len(x)>30 for x in l),l[:2]); s.ok('plus de « Pour untel »',"Pour " not in ' '.join(await s.pg.locator('.pc').all_inner_texts()))
    await s.t('.persos .seg button:has-text("Olivier")',400); s.ok('côté Olivier',0<await s.n('.pc')<len(l)); await s.t('.persos .seg button:has-text("Toutes")',400); await s.t('.pl li button',600); s.ok('un cousin lointain s\'ouvre',await s.vis('.pl-plus .pc-lien')); await s.photo('personnalites')
    await s.go('/#v=ciel',2000); await s.t('.ciel-outils button'); s.ok('constellation : on peut l\'arrêter','Faire tourner' in (await s.tx('.ciel-outils') or ''))
    await s.go('/'); await (s.t('.tools-toggle') if s.tel else s.w(10)); b=s.pg.locator('button.fratries:has-text("Zoom continu")').first; s.ok('zoom continu : éteint au départ',await b.get_attribute('aria-checked')=='false'); await (b.tap() if s.tel else b.click()); await s.w(700); s.ok('… s\'allume',await b.get_attribute('aria-checked')=='true')
    await s.go('/#p=wibaux_j',3000); s.ok('… reste allumé, la recherche d\'une personne marche',await s.vis('.carte' if s.tel else '.fiche')); await s.photo('continu')
@parcours(True)
async def tel_recit(s):
    await s.go('/#p=wibaux_j'); await s.t('.carte-recit',1200); s.ok('récit ouvert',await s.vis('.recit h2'),await s.tx('.recit h2')); s.ok('lien de retour',await s.vis('.r-retour'),await s.tx('.r-retour'))
    await s.t('.r-apres:not(.r-avant)'); a=await s.tx('.recit h2'); s.ok('récit suivant',a and 'caisse' not in a,a); y=await s.pg.evaluate("document.querySelector('.recit').scrollTop"); s.ok('le récit suivant commence en haut',y==0,y)
    await s.t('.r-retour',1500); s.ok('retour à la personne',await s.vis('.carte'),await s.tx('.carte h2'))
    await s.go('/#v=recits'); s.ok('liste des récits',await s.vis('.recits-list')); await s.t('.r-hasard:has-text("hasard")'); s.ok('au hasard',await s.vis('.recit h2'))
    await s.back(); s.ok('retour : revient à la liste, reste sur le site',await s.n('.recits')>0 and await s.vis('.recits-list'),s.pg.url)
    if await s.n('.recit'): await s.t('.recit > .close')
    if await s.n('.recits-list'): 
        await s.pg.locator('.theme-pick select').select_option('Industrie'); await s.w(300); n=await s.n('.recits-list ol button'); s.ok('thème Industrie filtre',0<n<40,n)
        await s.t('.recits-list ol button'); await s.t('.chips .chip',900); s.ok('personne du récit : fiche',await s.vis('.fiche')); await s.t('.fiche > .close'); s.ok('on retrouve le récit',await s.vis('.recit h2'))
@parcours(True)
async def tel_branches(s):
    await s.go('/#f=arbre'); await s.photo('0')
    await s.t('.br-suite',900); s.ok('« suite » mène plus loin','r=' in await s.h(),await s.h()); await s.t('.br-suite',900); a=await s.h(); await s.back(); s.ok('retour : une étape en arrière',await s.h()!=a and 'r=' in await s.h(),await s.h())
    await s.t('.z-retour',900); s.ok('bouton retour en bas',await s.vis('.branches'))
    await s.t('.br-nom',700); s.ok('toucher une carte ouvre la fiche',await s.vis('.fiche'))
    await s.t('.fiche > .close'); await s.t('.br-suite >> nth=1',1000); await s.t('.br-carte .etoile-p',700); s.ok('étoile : fenêtre des personnalités',await s.vis('dialog[open]')); await s.photo('etoile'); await s.t('dialog .close',500); s.ok('fenêtre fermée',not await s.vis('dialog[open]'))
@parcours(True)
async def tel_carte(s):
    await s.go('/#v=carte',5000)
    s.ok('titre Lieux',await s.tx('.map-dit h2')=='Où ont-ils vécu ?'); await s.t('.map-panel .seg button:has-text("Trajets")',1500); s.ok('Trajets',await s.tx('.map-dit h2')=='Comment ont-ils bougé ?'); await s.photo('trajets')
    await s.t('.map-plus-btn',500); s.ok('panneau déplié',await s.vis('.voyages')); await s.photo('deplie'); await s.t('.voyages button',3500); s.ok('grand voyage : titre',await s.vis('.map-dit .linkbtn'),await s.tx('.map-dit h2')); await s.photo('voyage'); await s.t('.map-dit .linkbtn',1500); s.ok('revenir aux trajets',await s.tx('.map-dit h2')=='Comment ont-ils bougé ?')
    await s.t('.map-panel .seg button:has-text("Origines")',1500); await s.photo('origines'); await s.t('.map-plus-btn'); await s.t('.orig-list button',1800); s.ok('région choisie : histoire',await s.n('.couches li')>0); await s.photo('region')
    await s.t('.map-panel .seg button:has-text("Lieux")',1500); await s.t('.play',1500); a=await s.tx('.time-top strong'); s.ok('lecture : les années avancent',a!="De 1300 à aujourd'hui",a); await s.t('.play'); 
@parcours(True)
async def tel_carte_personne(s):
    await s.go('/#p=wibaux_j'); await s.t('.carte-actions .plein'); b=s.pg.locator('.fiche-voir button:has-text("lieux")').first
    if await b.count():
        await b.tap(); await s.w(5000); await s.photo('parcours'); t=await s.pg.locator('.map-panel').inner_text(); s.ok('la carte dit de qui on suit le parcours','Wibaux' in t and await s.pg.locator('.map-panel >> text=Wibaux').first.is_visible(),t[:150])
        await s.t('.onglets button:has-text(\"Anecdotes\")'); await s.t('.onglets button:has-text(\"Carte\")',4000); s.ok('rouvrir la carte par le menu : toute la famille',not await s.n('.map-panel .focus'),await s.n('.map-panel .focus'))
    else: s.ok('bouton carte sur la fiche',False,await s.pg.locator('.fiche .actions').first.inner_text() if await s.n('.fiche .actions') else '')
@parcours()
async def fiche_formulaires(s):
    await s.go('/#p=pf1851',3000)
    if await s.vis('.carte'): await s.t('.carte-actions .plein')
    bt=await s.pg.locator('.fiche .actions button, .fiche .actions a').all_inner_texts(); s.ok('actions de la fiche',len(bt)>1,bt)
    await s.t('.souvenir-plus'); s.ok('souvenir : fenêtre',await s.vis('.souvenir-form')); await s.photo('souvenir')
    f=await s.pg.evaluate("document.querySelector('.modal').contains(document.activeElement)"); s.ok('le clavier entre dans la fenêtre',f)
    await s.t('.souvenir-form button[type=submit]'); s.ok('envoi vide : message',"phrase" in (await s.pg.locator('.souvenir-form .state').last.inner_text()))
    await s.pg.locator('.souvenir-form textarea').fill('Essai automatique'); await s.t('.souvenir-form button[type=submit]',900); s.ok('souvenir envoyé (simulé) : merci',await s.vis('.sent'),await s.tx('.sent')); s.ok('un seul envoi',len([p for p in POSTS if 'souvenirs' in p])==1,POSTS)
    await s.t('.souvenir-plus'); await s.t('.souvenir-form .seg button:has-text("Parler")'); await s.photo('parler'); await s.t('.souvenir-form .seg button:has-text("Document")'); await s.t('.souvenir-form button[type=submit]'); s.ok('document vide : message','fichier' in (await s.pg.locator('.souvenir-form .state').last.inner_text()))
    await s.pg.keyboard.press('Escape'); await s.w(300); s.ok('Échap ferme la fenêtre',not await s.vis('.modal'))
    if await s.vis('.modal'): await s.t('.modal .close')
    await s.pg.evaluate("document.querySelector('.fiche').scrollTop=0")
    for nom in ('erreur','photo'):
        b=s.pg.locator(f'.fiche button:has-text("{nom}")').last
        if not await b.count(): s.ok('bouton '+nom,False,bt); continue
        await b.scroll_into_view_if_needed(); await b.click(); await s.w(400); s.ok('fenêtre '+nom,await s.vis('.modal')); await s.photo('form-'+nom)
        await s.t('.modal button[type=submit]',700); s.ok(nom+' : envoi vide refusé',await s.vis('.modal'))
        await s.t('.modal .close'); s.ok(nom+' : la croix ferme',not await s.vis('.modal'))
@parcours()
async def photos_envoi(s):
    await s.go('/photos',2500); inp=s.pg.locator('.drop input[type=file]')
    await inp.set_input_files([{'name':'Emile Rabourdin.jpg','mimeType':'image/jpeg','buffer':b'\xff\xd8\xff\xe0'+b'0'*2000},{'name':'IMG_1234.heic','mimeType':'image/heic','buffer':b'00'},{'name':'IMG_5.jpg','mimeType':'image/jpeg','buffer':b'\xff\xd8\xff\xe0'+b'0'*2000}]); await s.w(500); await s.photo('liste')
    t=await s.pg.locator('.ph-list').inner_text(); s.ok('reconnaît Émile Rabourdin','Rabourdin' in t,t[:200]); s.ok('format refusé expliqué','Format' in t)
    s.ok('bouton : une photo prête','Envoyer la photo' in (await s.tx('.ph-send button')))
    await s.pg.locator('.pick input').last.fill('Lepoutre Joseph'); await s.w(400); await s.t('.pick li button'); s.ok('deux photos prêtes','2 photos' in (await s.tx('.ph-send button')),await s.tx('.ph-send button'))
    await s.t('.ph-send button',1500); s.ok('envoyées (simulé)','2 photos' in (await s.tx('.ph-send .ph-ok') or ''),await s.tx('.ph-send'))
    await s.t('.ph-x') if await s.n('.ph-x') else None; await s.photo('fin'); await s.t('.back',2500); s.ok("retour à l'arbre",await s.n('.app')>0)
@parcours()
async def photos_valider(s):
    await s.go('/photos/valider',800); await s.pg.locator('input[type=password]').fill('mauvais'); await s.t('.code-form button',700); s.ok('mauvais code : message','Code incorrect' in await s.pg.inner_text('main'))
    await s.pg.locator('input[type=password]').fill('bon'); await s.t('.code-form button',900); s.ok('liste (simulée)',await s.n('.ph-list li')==2); await s.photo('liste'); await s.t('.ph-actions .primary',600); s.ok('validée : message et ligne enlevée','validée' in (await s.tx('.lead[role=status]') or '') and await s.n('.ph-list li')==1,await s.tx('.lead[role=status]'))
@parcours()
async def divers(s):
    await s.go('/#v=questions',2000); n=await s.n('.questions button:has-text("Raconter"), .stage button:has-text("Raconter")'); s.ok('questions : boutons Raconter',n>20,n)
    await s.t('.stage button:has-text("Raconter")',1200); s.ok('Raconter : fenêtre avec la question',await s.vis('.souvenir-question'),await s.tx('.souvenir-question')); await s.t('.modal .close'); 
    if await s.vis('.fiche'): await s.t('.fiche > .close')
    await s.go('/#v=metiers',2000); await s.t('.met-bar',500); s.ok('métier : liste ouverte',await s.vis('.met-open')); await s.t('.met-open button',900); s.ok('métier > personne : fiche',await s.vis('.fiche')); await s.t('.fiche > .close')
    await s.t('.met-seg button:has-text("Femmes")',500); s.ok('métiers des femmes',await s.n('.met-bar')>0); await s.t('.metiers .volet > summary >> nth=0',400); s.ok('métiers : une question s\'ouvre',await s.vis('.met-table')); await s.pg.locator('.met-table td button').first.click(); await s.w(400); await s.photo('metiers')
    await s.go('/#v=lignees',2000); await s.t('.fam-nav button:has-text("Certain")',800); s.ok('lignée Certain','Certain' in (await s.tx('.fam-head h2')),await s.tx('.fam-head h2')); await s.t('.fam-autres',400); await s.t('.allies-grid button',800); s.ok('famille alliée',await s.vis('.fam-head h2'),await s.tx('.fam-head h2')); await s.photo('allie'); await s.t('.gen-name',900); s.ok('lignée > personne : fiche',await s.vis('.fiche')); 
    await s.go('/#v=portraits',2500); a=await s.n('.portraits li'); await s.t('.portraits .seg button:has-text("Olivier")',500); b=await s.n('.portraits li'); s.ok('portraits : côté Olivier',0<b<a,(a,b)); await s.t('.perso-toutes',900); s.ok('toutes les personnalités',await s.n('.persos .pc')>8); await s.photo('perso'); await s.back(1200); s.ok('retour : on retrouve les portraits',await s.vis('.portraits') and not await s.vis('.persos'))
    await s.t('.linkbtn:has-text("pas encore de photo")',1200); await s.t('.portraits li button',900); s.ok('portrait : fiche',await s.vis('.fiche'))
@parcours(False)
async def mac(s):
    await s.go('/'); x,y=await roue_centre(s,120,-60)
    await s.pg.mouse.move(x,y); await s.w(400); s.ok('info-bulle au survol',await s.vis('.tip'),await s.tx('.tip strong')); await s.pg.mouse.click(x,y); await s.w(1500); s.ok('clic : fiche',await s.vis('.fiche'),await s.tx('.fiche h2'))
    await s.pg.keyboard.press('Escape'); await s.w(500); s.ok('Échap ferme la fiche',not await s.vis('.fiche'))
    for _ in range(4): await s.pg.mouse.wheel(0,-400); await s.w(120)
    await s.w(600); s.ok('molette : zoom et « Vous êtes ici »','Vous êtes ici' in (await s.tx('.fil-panneau h2') or ''),await s.tx('.fil-panneau h2')); await s.photo('zoom'); await s.t('.zoom .z-text:has-text("toute")',1200); s.ok('toute la roue',"L'arbre" in (await s.tx('.fil-panneau h2')))
    await s.t('.sous button:text-is("Métiers")',900); s.ok('Métiers est dans l\'Arbre',await s.vis('.metiers') and await s.tx('.tabs button.on')=='Arbre',await s.tx('.tabs button.on'))
    for k in ('Carte','Anecdotes'): await s.t(f'.tabs button:text-is("{k}")',900)
    t=await s.tx('.recit h2'); await s.t('.tabs button:text-is("Arbre")',900)
    await s.back(); s.ok('retour du navigateur : onglet précédent (Anecdotes), même récit',await s.n('.recits')>0 and await s.tx('.recit h2')==t,(s.pg.url,t,await s.tx('.recit h2')))
    await s.pg.go_forward(); await s.w(900); s.ok('avancer : la roue',await s.vis('canvas.wheel'))
    await s.go('/#p=gerard'); await ouvrir_famille(s); await s.pg.locator('.fiche .chip:not([disabled])').first.click(); await s.w(700); b=await s.tx('.fiche h2'); await s.back(); s.ok('retour dans la fiche : Gérard','Gérard' in (await s.tx('.fiche h2') or ''),b)
    await s.t('.fiche > .close'); s.ok('fiche fermée',not await s.vis('.fiche') and await s.h()=='',await s.h())
    await s.go('/#p=gerard'); await s.t('.tabs button:text-is("Carte")',4500); await s.photo('carte-fiche'); await s.t('.fiche > .close'); await s.t('.tabs button:text-is("Arbre")',900)
    await s.pg.keyboard.press('Tab'); await s.pg.locator('.search input').click(); await s.pg.keyboard.type('Dixmude'); await s.w(700); await s.pg.keyboard.press('ArrowDown'); await s.pg.keyboard.press('Enter'); await s.w(1200); s.ok('recherche au clavier',await s.vis('.fiche') or await s.vis('.recit'))
    await s.go('/#p=gerard'); await s.t('.fiche .actions button:has-text("mprimer")',5000) if await s.n('.fiche .actions button:has-text("mprimer")') else None; s.ok('imprimer sa roue',await s.vis('.impression-vue img')); await s.pg.keyboard.press('Escape'); await s.w(300); s.ok('Échap ferme l\'impression',not await s.vis('.impression'))
@parcours(True)
async def tel_panneaux(s):
    ht="(q)=>Math.round(document.querySelector(q).getBoundingClientRect().height)"
    await s.go('/#p=wibaux_j'); a=await s.pg.evaluate(ht,'.carte'); await s.t('.carte .poignee',500); b=await s.pg.evaluate(ht,'.carte'); s.ok('petite fiche réduite : une ligne, avec le nom',b<100<a and await s.vis('.carte h2') and await s.vis('.carte .close'),(a,b)); await s.photo('reduite')
    await s.t('.carte .poignee',500); s.ok('… et rendue',await s.vis('.carte-actions')); await s.t('.carte .poignee',500); await s.t('.carte .close',700); s.ok('réduite, la croix ferme aussi',not await s.vis('.carte'))
    await s.go('/#v=carte',4500); a=await s.pg.evaluate(ht,'.map-panel'); await s.t('.map-panel .poignee',500); b=await s.pg.evaluate(ht,'.map-panel'); s.ok('carte : panneau réduit aux trois choix',b<110<a and await s.vis('.map-panel .seg') and not await s.vis('.map-dit'),(a,b)); await s.photo('carte-reduite')
    await s.t('.map-panel .seg button:has-text("Trajets")',900); s.ok('un choix touché : le panneau revient, avec sa question',await s.vis('.map-dit h2'),await s.tx('.map-dit h2'))
    await s.t('.map-panel .poignee',400); await s.t('.map-panel .poignee',400); s.ok('la poignée le rend',await s.vis('.map-dit h2'))
@parcours(None)
async def croix(s):
    # la même croix partout : même rond, même taille, jamais le mot « Fermer »
    vus={}
    async def note(ou,sel):
        await s.w(400); e=s.pg.locator(sel).first
        if not await e.count(): vus[ou]='absente'; return
        vus[ou]=await e.evaluate("(e)=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return [e.className,Math.round(r.width),Math.round(r.height),c.backgroundColor,c.borderRadius,e.innerText.trim()].join('|')}")
    await s.go('/#p=pf1851',3000)
    if s.tel: await note('petite fiche','.carte .close'); await s.t('.carte-actions .plein')
    await note('fiche','.fiche > .close'); await s.t('.fiche .portrait',700); await note('image','.visionneuse .close'); await s.t('.visionneuse .close')
    for nom,q in (('souvenir','.souvenir-plus'),('erreur','.participer button:has-text("erreur")'),('photo','.participer button:has-text("photo")')): await s.t(q,700); await note(nom,'.modal .close'); await s.t('.modal .close')
    if s.tel: await s.go('/'); await s.t('.tools-toggle'); await note('réglages','.wheel-tools .close'); await s.t('.branch-all:has-text("couleurs")'); await note('couleurs','.legend .close')
    await s.go('/#v=recits&n=le-livre'); await note('anecdote','.recit > .close')
    await s.go('/#p=wibaux_j'); await (s.t('.carte .etoile-p',700) if s.tel else s.t('#f-perso > summary',500)); await (note('personnalités','dialog .close') if s.tel else s.w(10))
    s.ok('la même croix partout',len(set(vus.values()))==1 and 'close' in list(vus.values())[0],vus); t=await s.pg.locator('button:visible').all_inner_texts(); s.ok('jamais le mot Fermer',not [x for x in t if x.strip()=='Fermer'])
@parcours(True)
async def tel_tourner(s):
    await s.go('/#p=wibaux_j'); await s.pg.set_viewport_size({'width':844,'height':340}); await s.w(1500); await s.photo('couche'); s.ok('couché : la fiche ou la carte reste',await s.vis('.fiche') or await s.vis('.carte')); await s.pg.set_viewport_size({'width':390,'height':664}); await s.w(1500); s.ok('redressé : la petite carte revient',await s.vis('.carte')); await s.photo('droit')
    await s.go('/#v=recits&n=le-livre'); await s.pg.set_viewport_size({'width':844,'height':340}); await s.w(900); s.ok('récit gardé en tournant','caisse' in (await s.tx('.recit h2') or '')); 
IMG=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../public/images/actes/certain-guillaume-1642.jpg')
if not __import__('os').path.exists(IMG): IMG='public/images/actes/certain-guillaume-1642.jpg'
async def simuler(ctx):
    async def r(route):
        q=route.request; u=q.url
        if '/apercus/' in u: return await route.fulfill(path=IMG,content_type='image/jpeg')
        if q.method in('GET','HEAD','OPTIONS') and 'rpc' not in u: return await route.continue_()
        POSTS.append(q.method+' '+u.split('?')[0][-60:]); c={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
        if 'photos_en_attente' in u:
            if 'mauvais' in (q.post_data or ''): return await route.fulfill(status=400,headers=c,json={'message':'Code incorrect','code':'P0001'})
            return await route.fulfill(headers=c,json=[{'id':str(i),'person_id':'gerard','person_name':'Gérard','path':'x','author':'essai','note':'note','created_at':'2026-12-20T10:00:00Z'} for i in (1,2)])
        if 'souvenirs_en_attente' in u: return await route.fulfill(headers=c,json=[])
        if '/rpc/' in u: return await route.fulfill(headers=c,json='ok')
        if '/api/' in u: return await route.fulfill(json={'ok':True,'id':'1','chemin':'x'})
        return await route.fulfill(status=201,headers=c,json={'Key':'x','Id':'1'})
    await ctx.route('**/*supabase.co/**',r); await ctx.route('**/api/souvenirs',r); await ctx.route('**/api/photo-url',r)
    await ctx.route('**/api/souvenirs?**',lambda q:q.fulfill(json={'souvenirs':[]}))
@parcours(False)
async def liens_mac(s):
    # un aperçu par lien, et la fiche que l'on élargit vers la gauche

    await s.go('/#p=dodet_a'); await s.t('#f-archives > summary',500); await s.t('#f-archives .perso-toutes',700)
    n=await s.n('.fil-temps > li'); s.ok('chaque lien a son aperçu',await s.n('.lien-vue')==await s.n('.lien-ouvrir')>20,(n,await s.n('.lien-vue'),await s.n('.lien-ouvrir')))
    s.ok('chaque lien dit où il mène',all(len(x.strip())>12 for x in await s.pg.locator('.lien-ouvrir').all_inner_texts()))
    l=lambda: s.pg.evaluate("document.querySelector('.fiche').offsetWidth")
    async def tirer(dx):
        b=await s.pg.locator('.fiche-bord').bounding_box(); x,y=b['x']+8,b['y']+b['height']/2
        await s.pg.mouse.move(x,y); await s.pg.mouse.down(); await s.pg.mouse.move(x+dx/2,y,steps=4); await s.pg.mouse.move(x+dx,y,steps=4); await s.pg.mouse.up(); await s.w(600)
    s.ok('largeur de départ',await l()==410,await l()); await tirer(-300); s.ok('tirer vers la gauche agrandit',abs(await l()-710)<4,await l())
    await s.pg.reload(); await s.pg.wait_for_selector('.fiche'); await s.w(1500); s.ok('la largeur est retenue',abs(await l()-710)<4,await l())
    z=await s.pg.evaluate("(()=>{const a=document.querySelector('.zoom').getBoundingClientRect(),f=document.querySelector('.fiche').getBoundingClientRect();return a.left>=0&&a.right<=f.left})()"); s.ok('les boutons de la roue restent visibles',z)
    await tirer(-900); m=await l(); s.ok('il reste un bout de roue',m<=1280-330,m); await tirer(1200); s.ok('pas plus étroite que la normale',await l()==410,await l())
    await s.t('.fiche-bord',600); s.ok('un clic sur la poignée : grande',await l()>700,await l()); await s.t('.fiche-bord',600); s.ok('un autre clic : normale',await l()==410)
    await s.pg.locator('.fiche-bord').focus(); await s.pg.keyboard.press('ArrowLeft'); await s.w(400); s.ok('au clavier',await l()==470,await l())
    for v in ('carte','recits','portraits','questions','personnalites','lignees','metiers','ciel'):
        await s.go(f'/#v={v}&p=dodet_a',1500); 
        if await s.vis('.fiche'): 
            await tirer(-200); d=await s.pg.evaluate("document.documentElement.scrollWidth-innerWidth"); s.ok(f'{v} : rien ne déborde',d<=0,d); await tirer(200)
@parcours(True)
async def liens_tel(s):

    await s.go('/#p=pf1735'); await s.t('.carte-fiche',900) if await s.n('.carte-fiche') else None
    if not await s.vis('.fiche'): await s.t('.carte button:has-text("fiche")',900)
    s.ok('pas de poignée sur téléphone',await s.n('.fiche-bord')==0); await s.t('#f-archives > summary',600); s.ok('des aperçus',await s.n('.lien-vue')>3,await s.n('.lien-vue'))
    g=await s.pg.evaluate("Math.max(...[...document.querySelectorAll('.lien')].map(e=>e.getBoundingClientRect().right))"); s.ok('rien ne dépasse de l\'écran',g<=390,g)
    await s.go('/#p=dodet_a'); await s.t('.carte button:has-text("fiche")',900); await s.t('#f-archives > summary',600); await s.t('button.lien-vue',900); s.ok('toucher l\'image l\'agrandit',await s.vis('.visionneuse')); await s.back(); s.ok('retour : la fiche',await s.vis('.fiche') and not await s.vis('.visionneuse'))
async def main():
    async with async_playwright() as p:
        b=await (p.webkit.launch() if ENG=='webkit' else p.chromium.launch(args=['--use-gl=swiftshader']))
        for nom,(f,tel) in P.items():
            for t in ([True,False] if tel is None else [tel]):
                n=nom+('' if tel is not None else ('_tel' if t else '_mac'))
                if SEUL and n not in SEUL and nom not in SEUL: continue
                POSTS.clear()
                ctx=await b.new_context(viewport={'width':390,'height':664} if t else {'width':1280,'height':720},is_mobile=t,has_touch=t,device_scale_factor=1); await simuler(ctx)
                pg=await ctx.new_page(); s=S(n,pg,t); pg.on('pageerror',lambda e,s=s:s.err.append(str(e)[:200])); pg.on('console',lambda m,s=s:s.err.append('console '+m.text[:200]) if m.type=='error' and not any(z in m.text for z in('401','429','404','Failed to load')) else None)
                await pg.goto('about:blank')
                try: await asyncio.wait_for(f(s),150)
                except Exception as e: s.ok('le parcours va au bout',False,(type(e).__name__+' '+str(e)).replace('\n',' ')[:260]); await s.photo('echec')
                s.ok('aucune erreur du site',not s.err,s.err[:3]); await ctx.close()
        await b.close()
    ko=[r for r in RES if not r[0]]; print(ENG,len(RES)-len(ko),'justes sur',len(RES))
    for _,n,q,x in ko: print('  ÉCHEC',n,'|',q,'|',x)
asyncio.run(main())
