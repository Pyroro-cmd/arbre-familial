// Mise en page de l'arbre classique : Carole et Olivier en bas, leurs ancêtres au-dessus,
// le père à gauche et la mère à droite. Placement compact (contours), sans chevauchement.
// Un ancêtre qui apparaît plusieurs fois (implexe) n'est développé qu'une fois ; les autres
// occurrences sont des renvois.

// align : 'centre' (chacun centré sous ses parents) ou 'pere' (chacun sous son père : la lignée
// paternelle monte en colonne, les voisins restent proches, pratique pour parcourir tout l'arbre).
export function layoutTree(P, roots = ['carole', 'olivier'], maxGen = Infinity, gap = 1, align = 'centre') {
  const seen = new Set();
  const nodes = [];
  const parentsOf = (id) => {
    const par = (P[id] && P[id].par) || [];
    const ps = par.map((x) => x.id).filter((x) => P[x]);
    // père à gauche, mère à droite
    ps.sort((a, b) => (P[a].sx === 'M' ? 0 : 1) - (P[b].sx === 'M' ? 0 : 1));
    return ps.slice(0, 2);
  };

  // construit le sous-arbre et renvoie { node, contour } ; contour[d] = [gauche, droite] relatifs à node.x
  const build = (id, gen, child) => {
    const ref = seen.has(id);
    seen.add(id);
    const node = { id, gen, ref, child, kids: [], x: 0, more: false };
    nodes.push(node);
    let ps = ref ? [] : parentsOf(id);
    if (gen >= maxGen && ps.length) { node.more = true; ps = []; }
    if (!ps.length) return { node, contour: [[0, 0]] };
    const subs = ps.map((p) => build(p, gen + 1, node));
    node.kids = subs.map((s) => s.node);
    let contour = subs[0].contour.slice();
    const offs = [0];
    for (let i = 1; i < subs.length; i++) {
      const c2 = subs[i].contour;
      let shift = 0;
      for (let d = 0; d < Math.min(contour.length, c2.length); d++) shift = Math.max(shift, contour[d][1] - c2[d][0] + gap);
      offs.push(shift);
      const merged = [];
      for (let d = 0; d < Math.max(contour.length, c2.length); d++) {
        const a = contour[d], b = c2[d] && [c2[d][0] + shift, c2[d][1] + shift];
        merged.push(a && b ? [Math.min(a[0], b[0]), Math.max(a[1], b[1])] : a || b);
      }
      contour = merged;
    }
    // le nœud est centré sous ses parents, ou placé sous son père
    const mid = align === 'pere' ? offs[0] : (offs[0] + offs[offs.length - 1]) / 2;
    subs.forEach((s, i) => { s.node.dx = offs[i] - mid; });
    const out = [[0, 0], ...contour.map(([a, b]) => [a - mid, b - mid])];
    return { node, contour: out };
  };

  const trees = roots.filter((r) => P[r]).map((r) => build(r, 0, null));
  // les deux arbres côte à côte, au plus près
  let contour = trees[0].contour.slice();
  const offs = [0];
  for (let i = 1; i < trees.length; i++) {
    const c2 = trees[i].contour;
    let shift = 0;
    for (let d = 0; d < Math.min(contour.length, c2.length); d++) shift = Math.max(shift, contour[d][1] - c2[d][0] + gap * 1.6);
    offs.push(shift);
    contour = contour.map((a, d) => (c2[d] ? [Math.min(a[0], c2[d][0] + shift), Math.max(a[1], c2[d][1] + shift)] : a))
      .concat(c2.slice(contour.length).map(([a, b]) => [a + shift, b + shift]));
  }
  const mid = (offs[0] + offs[offs.length - 1]) / 2;
  // positions absolues
  const place = (n, x) => {
    n.x = x;
    n.kids.forEach((k) => place(k, x + k.dx));
  };
  trees.forEach((t, i) => place(t.node, offs[i] - mid));
  const byId = new Map();
  nodes.forEach((n) => { if (!n.ref || !byId.has(n.id)) byId.set(n.id, n); });
  nodes.forEach((n) => { if (!n.ref) byId.set(n.id, n); });
  let minX = Infinity, maxX = -Infinity, topGen = 0;
  nodes.forEach((n) => { minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x); topGen = Math.max(topGen, n.gen); });
  return { nodes, byId, roots: trees.map((t) => t.node), minX, maxX, maxGen: topGen };
}
