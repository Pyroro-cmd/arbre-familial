# Dessine une miniature de la roue (ancêtres, couleurs des branches) pour l'icône du site.
import json, math, sys, cairocffi as cairo
root = sys.argv[1]
w = json.load(open(root + '/public/data/wheels.json'))['direct']
COL = {'vanhille': '#F3CB62', 'leman': '#8FD3C1', 'lepoutre': '#F2A6BE', 'certain': '#9FC0EC',
       'rabourdin': '#B8DA8C', 'pennehouat': '#C6B1EA', 'auffret': '#DCC29E', 'c': '#E2D6BE', 'o': '#C3CEDC'}
def rgb(h): return tuple(int(h[i:i+2], 16) / 255 for i in (1, 3, 5))
rings = w['rings']
NR = 7  # anneaux montrés
Rmax = rings[min(NR, len(rings) - 1)]
def make(size, out, pad_frac=0.06, bg=True):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size)
    c = cairo.Context(s)
    if bg:
        c.set_source_rgb(1, 1, 1); c.paint()
    cx = cy = size / 2
    k = (size / 2 * (1 - 2 * pad_frac)) / Rmax
    for r in w['w']:
        id_, r0, r1, a0, sp, kind, br = r[:7]
        if r0 >= Rmax or kind == 2: continue
        r1 = min(r1, Rmax)
        a = math.radians(a0); b = math.radians(a0 + sp)
        c.new_path()
        c.arc(cx, cy, r1 * k, a, b); c.arc_negative(cx, cy, r0 * k, b, a); c.close_path()
        c.set_source_rgb(*rgb(COL.get(br, '#CBD3DE'))); c.fill_preserve()
        c.set_source_rgb(1, 1, 1); c.set_line_width(max(0.5, size / 300)); c.stroke()
    R0 = rings[0] * k
    for (f, t, col) in ((math.pi / 2, math.pi * 1.5, '#E2D6BE'), (-math.pi / 2, math.pi / 2, '#C3CEDC')):
        c.new_path(); c.move_to(cx, cy); c.arc(cx, cy, R0, f, t); c.close_path()
        c.set_source_rgb(*rgb(col)); c.fill()
    c.set_source_rgb(1, 1, 1); c.set_line_width(size / 90)
    c.move_to(cx, cy - R0); c.line_to(cx, cy + R0); c.stroke()
    s.write_to_png(out)
make(180, root + '/app/apple-icon.png')
make(512, root + '/app/icon.png', bg=False)
