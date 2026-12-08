import re, json, math, sys, html
W = re.compile(r'<g class="w([^"]*)" data-id="([^"]+)"><path d="([^"]+)" fill="([^"]+)" stroke="([^"]+)" stroke-width="[^"]+"( stroke-dasharray="[^"]+")?/>(.*?)</g></g>' , re.S)
T = re.compile(r'<text[^>]*font-size="([0-9.]+)"[^>]*font-weight="([0-9]+)"[^>]*>(.*?)</text>')
NUM = re.compile(r'-?[0-9.]+')
def ang(x,y):
    return math.degrees(math.atan2(y,x)) % 360
def parse(fn):
    s = open(fn, encoding='utf-8').read()
    out = []; bad = 0
    for m in W.finditer(s):
        cls, pid, d, fill, stroke, dash, inner = m.groups()
        nums = list(map(float, NUM.findall(d)))
        # M x0 y0 A R R 0 0 1 x1 y1 L x2 y2 A r r 0 0 0 x3 y3 Z
        try:
            x0,y0,R,_,_,_,_,x1,y1,x2,y2,r,_,_,_,_,x3,y3 = nums[:18]
        except ValueError:
            bad += 1; continue
        a0 = ang(x0,y0); a1 = ang(x1,y1)
        span = (a1 - a0) % 360
        if span == 0 and abs(x0-x1)<1e-6: span = 360
        lines = [[html.unescape(t[2]), int(t[1])] for t in T.findall(inner)]
        k = 'r' if 'ref' in cls else 'x' if (dash and stroke.upper()=='#85B7EB') else 'w'
        out.append(dict(i=pid, r0=round(r,1), r1=round(R,1), a0=round(a0,3), s=round(span,3), f=fill, k=k, L=lines))
    return out, bad
res = {}
for name, fn in [('full','parts/SVG_FULL.txt'),('direct','parts/SVG_DIRECT.txt'),('synth','parts/SVG_SYNTH.txt')]:
    w, bad = parse(fn); res[name] = w
    print(name, len(w), 'bad', bad, 'count <g class="w', open(fn).read().count('<g class="w'))
json.dump(res, open('/home/claude/prep/wheels.json','w'), ensure_ascii=False, separators=(',',':'))
