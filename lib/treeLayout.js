// Mise en page de l'arbre classique : Carole et Olivier en bas, leurs ancêtres au-dessus,
// le père à gauche et la mère à droite. Placement compact (contours), sans chevauchement.
// Un ancêtre qui apparaît plusieurs fois (implexe) n'est développé qu'une fois ; les autres
// occurrences sont des renvois.

// Les frères et sœurs de chaque personne sont dans la même rangée, à côté d'elle :
// à gauche pour un père, à droite pour une mère (vers l'extérieur du couple).
// align : 'centre' (chacun centré sous ses parents) ou 'pere' (chacun sous son père : la lignée
// paternelle monte en colonne, les voisins restent proches, pratique pour parcourir tout l'arbre).
export function layoutTree(P, roots = ['carole', 'olivier'], maxGen = Infinity, gap = 1, align = 'centre', withSibs = true) {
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
  const sibsAll = [];
  const sibSeen = new Set();
  const build = (id, gen, child, side) => {
    const ref = seen.has(id);
    seen.add(id);
    const node = { id, gen, ref, child, kids: [], x: 0, more: false, sibs: [] };
    nodes.push(node);
    if (!ref && withSibs) {
      const ids = ((P[id] && P[id].sib) || []).map((x) => x.id).filter((x) => P[x] && !sibSeen.has(x));
      ids.forEach((x) => sibSeen.add(x));
      const k = ids.length;
      node.sibs = ids.map((x, i) => ({ id: x, gen, sibOf: node, sib: true, dx: side === 'L' ? -(k - i) : i + 1, x: 0 }));
      sibsAll.push(...node.sibs);
    }
    const own = [side === 'L' ? -node.sibs.length : 0, side === 'L' ? 0 : node.sibs.length];
    let ps = ref ? [] : parentsOf(id);
    if (gen >= maxGen && ps.length) { node.more = true; ps = []; }
    if (!ps.length) return { node, contour: [own] };
    const subs = ps.map((p, i) => build(p, gen + 1, node, ps.length === 2 ? (i === 0 ? 'L' : 'R') : P[p].sx === 'F' ? 'R' : 'L'));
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
    const out = [own, ...contour.map(([a, b]) => [a - mid, b - mid])];
    return { node, contour: out };
  };

  const rs = roots.filter((r) => P[r]);
  const trees = rs.map((r, i) => build(r, 0, null, rs.length === 2 && i === 0 ? 'L' : 'R'));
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
    n.sibs.forEach((b) => { b.x = x + b.dx; });
    n.kids.forEach((k) => place(k, x + k.dx));
  };
  trees.forEach((t, i) => place(t.node, offs[i] - mid));
  // étendue de chaque sous-arbre (pour les noms de branches en vue globale)
  const ext = (n) => {
    let a = n.x, b = n.x, g = n.gen;
    n.sibs.forEach((x) => { a = Math.min(a, x.x); b = Math.max(b, x.x); });
    n.kids.forEach((k) => { const [ka, kb, kg] = ext(k); a = Math.min(a, ka); b = Math.max(b, kb); g = Math.max(g, kg); });
    n.ext = [a, b, g];
    return n.ext;
  };
  trees.forEach((t) => ext(t.node));
  const byId = new Map();
  sibsAll.forEach((b) => byId.set(b.id, b));
  nodes.forEach((n) => { if (!n.ref || !byId.has(n.id)) byId.set(n.id, n); });
  nodes.forEach((n) => { if (!n.ref) byId.set(n.id, n); });
  let minX = Infinity, maxX = -Infinity, topGen = 0;
  nodes.concat(sibsAll).forEach((n) => { minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x); topGen = Math.max(topGen, n.gen); });
  return { nodes, sibs: sibsAll, byId, roots: trees.map((t) => t.node), minX, maxX, maxGen: topGen };
}
