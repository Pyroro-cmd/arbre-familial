import asyncio,json,sys,collections
from playwright.async_api import async_playwright
B='http://localhost:3111'
VUES={'roue':'/','roue-carole':'/#c=carole','p-gerard':'/#p=gerard','p-wibaux':'/#p=wibaux_j','branches':'/#f=arbre','branches-g':'/#f=arbre&r=germaine','portraits':'/#v=portraits','lignees':'/#v=lignees','ciel':'/#v=ciel','carte':'/#v=carte','metiers':'/#v=metiers','recits':'/#v=recits&n=le-livre','questions':'/#v=questions','carte-p':'/#v=carte&p=wibaux_j','photos':'/photos','valider':'/photos/valider'}
TAILLES={'se':(320,568,1),'iphone':(375,667,1),'iphone13':(390,664,1),'max':(430,850,1),'couche':(844,340,1),'ipad':(768,1024,1),'ipadL':(1024,768,1),'mac':(1280,720,0),'grand':(1920,1000,0)}
JS=r"""(touch)=>{
 const out={couverts:[],petits:[],coupes:[],sansnom:[],large:0};
 const de=document.documentElement; out.large=Math.max(de.scrollWidth,document.body.scrollWidth)-innerWidth;
 const nom=e=>((e.getAttribute('aria-label')||e.innerText||e.placeholder||e.title||'').trim().replace(/\s+/g,' ').slice(0,40))+' <'+e.tagName.toLowerCase()+'.'+(typeof e.className==='string'?e.className:'').slice(0,30)+'>';
 const vis=e=>{let r=e.getBoundingClientRect(),b={l:Math.max(0,r.left),t:Math.max(0,r.top),r:Math.min(innerWidth,r.right),b:Math.min(innerHeight,r.bottom)};
  const cs=getComputedStyle(e); if(cs.visibility!=='visible'||cs.display==='none'||+cs.opacity<.05||cs.pointerEvents==='none')return null;
  for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p); if(/(auto|scroll|hidden|clip)/.test(s.overflow+s.overflowX+s.overflowY)){const q=p.getBoundingClientRect();b.l=Math.max(b.l,q.left);b.t=Math.max(b.t,q.top);b.r=Math.min(b.r,q.right);b.b=Math.min(b.b,q.bottom);} if(+s.opacity<.05)return null; if(s.position==='fixed')break;}
  const w=b.r-b.l,h=b.b-b.t; if(w<4||h<4||w*h<.35*r.width*r.height)return null; return {r,b,w,h};};
 for(const e of document.querySelectorAll('a[href],button,input,select,textarea,[role=button],[role=switch],summary')){
  const v=vis(e); if(!v)continue; const x=(v.b.l+v.b.r)/2,y=(v.b.t+v.b.b)/2,h=document.elementFromPoint(x,y);
  if(h&&h!==e&&!e.contains(h)&&!h.contains(e)&&!(e.labels&&[...e.labels].some(l=>l.contains(h))))out.couverts.push(nom(e)+' SOUS '+nom(h));
  const inl=e.tagName==='A'&&getComputedStyle(e).display==='inline'; 
  if(touch&&!inl&&(v.r.height<36||v.r.width<30))out.petits.push(nom(e)+' '+Math.round(v.r.width)+'x'+Math.round(v.r.height));
  if(!(e.getAttribute('aria-label')||e.innerText.trim()||e.title||e.placeholder||(e.labels&&e.labels.length)||e.querySelector('img[alt]:not([alt=""])')))out.sansnom.push(nom(e));
 }
 for(const e of document.querySelectorAll('body *')){ if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue; const s=getComputedStyle(e); if(!/hidden|clip/.test(s.overflowX+s.overflowY))continue; const v=vis(e); if(!v)continue; if(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+4)out.coupes.push(nom(e)+(s.textOverflow==='ellipsis'?' (…)':''));}
 return out;}"""
async def main():
    eng=sys.argv[1]; tailles=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else list(TAILLES); vues=sys.argv[3].split(',') if len(sys.argv)>3 else list(VUES)
    axe=open('/tmp/axe.min.js').read(); R={}
    async with async_playwright() as p:
        b=await (p.webkit.launch() if eng=='webkit' else p.chromium.launch(args=['--use-gl=swiftshader']))
        for t in tailles:
            w,h,m=TAILLES[t]; ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=bool(m) if eng!='firefox' else False,has_touch=bool(m),device_scale_factor=1)
            await ctx.route('**/api/souvenirs*',lambda r:r.continue_())
            for v in vues:
                pg=await ctx.new_page(); err=[]
                pg.on('pageerror',lambda e:err.append('JS '+str(e)[:180])); pg.on('console',lambda c:err.append('console '+c.text[:180]) if c.type=='error' and '401' not in c.text else None)
                pg.on('response',lambda r:err.append(f'{r.status} {r.url[:110]}') if r.status>=400 and 'souvenirs' not in r.url else None)
                try:
                    await pg.goto(B+VUES[v]); await pg.wait_for_timeout(3000 if 'carte' not in v else 4500)
                    o=await pg.evaluate(JS,bool(m)); o['err']=sorted(set(err))[:6]
                    if t in('iphone13','mac'):
                        await pg.evaluate(axe); a=await pg.evaluate("async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','best-practice']});return r.violations.map(v=>v.id+' ['+v.impact+'] x'+v.nodes.length+' : '+v.nodes.slice(0,3).map(n=>n.target.join(' ')+(v.id==='color-contrast'?' '+((n.any[0]||{}).data||{}).contrastRatio+' '+((n.any[0]||{}).data||{}).fgColor+'/'+((n.any[0]||{}).data||{}).bgColor:'')).join(' ; '))}"); o['axe']=a
                    await pg.screenshot(path=f'/tmp/vues/a-{eng[:2]}-{t}-{v}.jpg',type='jpeg',quality=70)
                except Exception as e: o={'err':['TEST '+str(e)[:200]]}
                R[t+' '+v]=o; await pg.close()
            await ctx.close()
        await b.close()
    json.dump(R,open(f'/tmp/audit-{eng}-{tailles[0]}.json','w'),ensure_ascii=False,indent=1)
    for q in('err','large','couverts','coupes','sansnom','petits','axe'):
        c=collections.defaultdict(list)
        for k,o in R.items():
            x=o.get(q)
            if q=='large':
                if x and x>0: c[f'{x}px'].append(k)
            else:
                for y in x or []: c[y].append(k)
        print('\n==',q)
        for y,k in sorted(c.items(),key=lambda z:-len(z[1]))[:45]: print(f'{len(k):3}',y,'|',', '.join(k[:4]))
asyncio.run(main())
