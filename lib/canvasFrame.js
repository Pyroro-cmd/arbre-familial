// Fluidité des dessins (roue, arbre, arbre ancien).
// Pendant qu'on fait glisser ou qu'on zoome, on ne redessine pas des milliers de cases :
// on déplace et on agrandit l'image de la dernière vue complète. Dès que le mouvement
// s'arrête (150 ms), on redessine tout, net.
const IDLE = 150;

export function renderFrame(S, canvas, draw, bg = null) {
  if (!canvas) return;
  const now = performance.now();
  if (S.s !== S._ps || S.tx !== S._ptx || S.ty !== S._pty) {
    S._lastMove = now;
    S._ps = S.s; S._ptx = S.tx; S._pty = S.ty;
    S.dirty = true;
  }
  if (!S.dirty && !S._needFull) return;
  const moving = now - (S._lastMove || 0) < IDLE;
  const snap = S._snap;
  if (moving && snap && !S.content && snap.width === canvas.width && snap.height === canvas.height) {
    // image de la dernière vue, déplacée et mise à l'échelle
    const ctx = canvas.getContext('2d');
    const k = S.s / snap._s;
    const dpr = S.dpr;
    const dx = (S.w / 2 + S.tx - (S.w / 2 + snap._tx) * k) * dpr;
    const dy = (S.h / 2 + S.ty - (S.h / 2 + snap._ty) * k) * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height); } else ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(snap, dx, dy, canvas.width * k, canvas.height * k);
    S._needFull = true;
    S.dirty = false;
    return;
  }
  if (moving && !snap) S._needFull = true;
  draw();
  S.dirty = false;
  S.content = false;
  S._needFull = moving; // encore en mouvement : on refera une vue nette à l'arrêt
  // mémoriser cette vue
  let c = S._snap;
  if (!c || c.width !== canvas.width || c.height !== canvas.height) {
    c = document.createElement('canvas');
    c.width = canvas.width;
    c.height = canvas.height;
  }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(canvas, 0, 0);
  c._s = S.s; c._tx = S.tx; c._ty = S.ty;
  S._snap = c;
}
