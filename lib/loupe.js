// « Zoom continu » (essai demandé par Roman, 25 décembre 2026) : la roue vue à travers une loupe posée au milieu de l'écran. Ce qui est au
// milieu est grand et lisible, le reste rapetisse vers les bords, et toute la roue reste à l'écran. On se déplace, on ne zoome plus.
// Points en pixels de la roue au zoom 1 ; la loupe grossit `s` fois en son milieu, posé sur le point (fx, fy) de la roue.
export function loupe({ s, fx, fy, A, B }) {
  const N = 2.6; // entre l'ellipse et le rectangle : les coins de l'écran servent aussi
  const bord = (c, d) => 1 / (Math.abs(c / A) ** N + Math.abs(d / B) ** N) ** (1 / N);
  const PLAT = 0.4; // au milieu, rien n'est déformé ; après, tout se resserre peu à peu, sans jamais dépasser le bord
  // point de la roue → { x, y } à l'écran depuis le milieu de la loupe, et grossissement : fr vers le bord, ft en travers
  const T = (x, y) => {
    const dx = (x - fx) * s, dy = (y - fy) * s, u = Math.hypot(dx, dy);
    if (u < 1e-6) return { x: 0, y: 0, fr: 1, ft: 1, c: 1, d: 0 };
    const c = dx / u, d = dy / u, L = bord(c, d), a = L * PLAT;
    if (u <= a) return { x: dx, y: dy, fr: 1, ft: 1, c, d };
    const v = (u - a) / (L - a), r = a + (L - a) * (v / (1 + v));
    return { x: c * r, y: d * r, fr: 1 / (1 + v) ** 2, ft: r / u, c, d };
  };
  // point de l'écran (depuis le milieu de la loupe) → point de la roue ; null au bord
  const inverse = (x, y) => {
    const r = Math.hypot(x, y);
    if (r < 1e-6) return [fx, fy];
    const c = x / r, d = y / r, L = bord(c, d), a = L * PLAT, w = (r - a) / (L - a);
    if (w >= 0.995) return null;
    const u = r <= a ? r : a + (L - a) * (w / (1 - w));
    return [fx + (c * u) / s, fy + (d * u) / s];
  };
  // ce que devient une direction (cos, sin) à cet endroit : [x, y], longueur = grossissement dans cette direction
  const dir = (t, x, y) => { const p = (x * t.c + y * t.d) * t.fr, q = (-x * t.d + y * t.c) * t.ft; return [(p * t.c - q * t.d) * s, (p * t.d + q * t.c) * s]; };
  return { T, inverse, dir };
}

// Grossissement au milieu selon la distance au centre de la roue : juste ce qu'il faut pour lire le cercle où l'on est.
// l : [[rayon, zoom], …], du centre vers le bord ; entre deux cercles, on passe de l'un à l'autre peu à peu.
export function autoZoom(l) {
  const p = [];
  for (const [r, z] of [...l].sort((a, b) => a[0] - b[0])) p.push([r, Math.log(Math.max(z, p.length ? Math.exp(p[p.length - 1][1]) : 0))]);
  return (r) => {
    let i = p.findIndex((x) => x[0] >= r);
    if (i < 0) return Math.exp(p[p.length - 1][1]);
    if (!i) return Math.exp(p[0][1]);
    const [r0, a] = p[i - 1], [r1, b] = p[i], k = r1 > r0 ? (r - r0) / (r1 - r0) : 1;
    return Math.exp(a + (b - a) * k);
  };
}
