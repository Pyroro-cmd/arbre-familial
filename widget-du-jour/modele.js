// Widget « La famille, chaque jour » (application Claude, iPhone et iPad). widget.js est fabriqué par `node widget-du-jour/faire.mjs`
// à partir de ce modèle, des dates de l'arbre et de faits.json : modifier ce fichier ou faits.json, puis relancer.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(when))) p[type] = +value; return dayAt(p.year, p.month, p.day); };
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));

// Les couleurs du site (DESIGN.md) : page blanche, bloc bleu nuit pour l'histoire, une couleur par grand-parent pour la roue.
const GROUND = { light: "#FFFFFF", dark: "#16232B" }, NUIT = "#2E4552", INK = { light: "#1B2A32", dark: "#FFFFFF" }, GRAY = { light: "#566872", dark: "#C3D0D6" }, OR = "#E3C577", EAU = "#4F9B8F", BLANC = "#FFFFFF", PALE = "#DCE6EA";
const PARENTS = { c: "#F4DE9F", o: "#BDE1DB" }, GRANDS = { c: ["#E3C577", "#E8A66C", "#E3C577", "#D87659"], o: ["#7FAAC0", "#4F9B8F", "#98D3C5", "#BCD088"] };
const root = { containerBackground: GROUND, tint: { light: "#2A756B", dark: OR }, color: INK, lineGap: 3, fullBleed: true, padding: 0, ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

const SITE = "https://arbre-familial-indol.vercel.app/#";
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
// une date par ligne : mois, jour, N(aissance) M(ariage) D(écès), année, sexe, ancêtre direct ou non | nom | lieu | chemin | fiche
const DATES = `@DATES@`.split("\n").map(l => { const [a, nom, lieu, cle, id] = l.split("|"); return { jour: a.slice(0, 4), quoi: a[4], an: +a.slice(5, 9), f: a[9] === "F", direct: a[10] === "1", nom, lieu, cle, id }; });
// un fait par ligne : côté (c, o, b pour les deux) | titre | texte | récit du site
const FAITS = `@FAITS@`.split("\n").map(l => { const [cote, titre, texte, recit] = l.split("|"); return { cote, titre, texte, recit }; });

const CHOIX = ["Les deux", "Carole", "Olivier"];
const cote = ctx => ({ Carole: "c", Olivier: "o" })[settingsOf(ctx).option] || "";
const jourDe = ctx => dayOf(ctx.now, ctx.timeZone);
const cran = ctx => (ctx.state.jour === jourDe(ctx) ? ctx.state.cran : 0); // combien de fois on a demandé une autre histoire aujourd'hui
const dit = day => { const p = partsOf(day); return (p.n === 1 ? "1er" : p.n) + " " + MOIS[p.month - 1]; };
const mmjj = day => { const p = partsOf(day); return String(p.month * 100 + p.n).padStart(4, "0"); };
const du = (ctx, day) => DATES.filter(d => d.jour === mmjj(day) && d.cle.startsWith(cote(ctx)));
// la date du jour, sinon la prochaine
const anniversaire = ctx => {
  const today = jourDe(ctx);
  for (let i = 0; i < 366; i++) { const l = du(ctx, today + i); if (l.length) return { ...l[0], dans: i, day: today + i, ans: partsOf(today + i).year - l[0].an }; }
  return null;
};
const fait = (ctx, k) => { const c = cote(ctx), l = FAITS.filter(f => !c || f.cote === c || f.cote === "b"); return l[(jourDe(ctx) * 29 + k * 17) % l.length]; };
const quand = (a, court) => (court || !a.dans ? (court ? "" : "Ce jour-là, ") : a.dans === 1 ? "Demain, " : "Dans " + a.dans + " jours, ") + dit(a.day);
const bref = a => (quoi(a).length > 32 ? (a.quoi === "M" ? "Marié : " : a.f ? "Née : " : "Né : ") + a.nom : quoi(a)); // la place manque
const quoi = a => ({ N: "Naissance", M: "Mariage", D: "Décès" })[a.quoi] + (/^[AEIOUYÉÈÊÎ]/.test(a.nom) ? " d'" : " de ") + a.nom;
const parente = a => {
  const g = a.cle.length - 1, de = a.cle[0] === "c" ? " de Carole" : " d'Olivier", nom = a.cle[0] === "c" ? "Carole" : "Olivier", fin = a.direct ? (a.f ? "mère" : "père") : (a.f ? "tante" : "oncle");
  if (g === 1) return fin[0].toUpperCase() + fin.slice(1) + de;
  if (g <= 4) return ["Grand-", "Arrière-grand-", "Arrière-arrière-grand-"][g - 2] + fin + de;
  return g + " générations avant " + nom;
};
const parenteCourte = a => (a.cle.length > 3 && a.cle.length < 6 ? (a.direct ? a.cle.length - 1 + " générations avant " : "Famille de ") + (a.cle[0] === "c" ? "Carole" : "Olivier") : parente(a));
const ou = a => "Il y a " + a.ans + " ans" + (a.lieu ? (a.lieu.startsWith("Le ") ? ", au " + a.lieu.slice(3) : ", à " + a.lieu) : "");

// Un quart de la roue du site, dans le coin : quatre ou cinq générations du côté de la personne du jour, une couleur par grand-parent.
// Le chemin est en pleine couleur jusqu'à elle, le reste pâle ; sa case est foncée, comme une personne choisie sur le site.
const roue = (R, a) => {
  const N = R < 100 ? 4 : 5, r0 = R * 0.2, e = (R - r0) / N, c = a ? a.cle[0] : "c", box = { width: R, height: R }, paint = { lineWidth: e * 0.84, ...box };
  const arc = (r, a0, a1) => { const g = 80 / (r * R), x = (a0 + g) * Math.PI / 180; return [["M", 1 + Math.cos(x) * r, Math.sin(x) * r], ["A", 1, 0, r, a0 + g, a1 - g]]; };
  const rang = k => (r0 + e * (k + 0.5)) / R, part = (k, i) => { const w = 90 / 2 ** (k + 1); return arc(rang(k), 90 + i * w, 90 + (i + 1) * w); };
  const place = k => parseInt(a.cle.slice(1, k + 2).replace(/p/g, "0").replace(/m/g, "1"), 2), pale = color => (a ? { color: { light: color, dark: "#8FB0C0" }, opacity: 0.32 } : color);
  const fond = [Path({ d: [...part(0, 0), ...part(0, 1)], stroke: pale(PARENTS[c]), ...paint }), GRANDS[c].map((color, q) => Path({ d: [1, 2, 3, 4].slice(0, N - 1).flatMap(k => Array.from({ length: 2 ** (k - 1) }, (_, i) => part(k, q * 2 ** (k - 1) + i)).flat()), stroke: pale(color), ...paint }))];
  const g = a ? a.cle.length - 1 : 0, chemin = Array.from({ length: Math.min(g, N) }, (_, k) => Path({ d: part(k, place(k)), stroke: a.direct && k === g - 1 ? INK : k ? GRANDS[c][place(1)] : PARENTS[c], ...paint }));
  return ZStack({ ...box, label: a ? "Place dans la roue : " + parente(a) : "Roue de la famille" }, fond, chemin, Path({ d: [["M", 1 - r0 * 0.45 / R, 0], ["A", 1, 0, r0 * 0.45 / R, 180, 90]], stroke: { light: NUIT, dark: "#5B7888" }, lineWidth: r0 * 0.9, ...box }));
};
const fiche = (a, o, ...kids) => Link(SITE + "p=" + a.id, VStack({ align: "leading", spacing: 2, minHeight: 32, ...LEFT, ...o }, kids));
const recit = (f, node, o) => Link(SITE + "v=recits&n=" + f.recit, VStack({ minHeight: 32, ...LEFT, frameAlign: "topLeading", ...o }, node));
const autre = o => Button({ action: "autre" }, Icon("shuffle", { label: "Une autre histoire", font: 17, weight: "semibold", color: NUIT, background: OR, clip: "circle", width: 32, height: 32, ...o }));

const grand = (a, h) => VStack({ padding: { top: 20, horizontal: 20 }, height: h, maxWidth: "infinity", frameAlign: "topLeading" }, fiche(a, {},
  second(quand(a), 15, { maxWidth: 190, frameAlign: "leading", minScale: 0.87 }), t(a.an, 34, "bold", { accentable: true, contentTransition: "numericText" }),
  t(quoi(a), 20, "semibold", { lineLimit: 2, maxWidth: 236, frameAlign: "leading", minScale: 0.8, privacy: true }), second(parente(a) + "\n" + ou(a), 15, { padding: { top: 6 }, lineLimit: 2, minScale: 0.87 })));
// l'histoire : un panneau bleu nuit, arrondi du côté de la page et qui touche les bords du widget, comme la carte d'une personne sur le site
const panneau = (w, h, haut, ...kids) => {
  const x = 24 / w, y = 24 / h, r = 24 / Math.min(w, h);
  const d = haut ? [["M", 0, 1], ["L", 0, y], ["A", x, y, r, 180, 270], ["L", 1 - x, 0], ["A", 1 - x, y, r, 270, 360], ["L", 1, 1], ["Z"]] : [["M", 1, 1], ["L", x, 1], ["A", x, 1 - y, r, 90, 180], ["L", 0, y], ["A", x, y, r, 180, 270], ["L", 1, 0], ["Z"]];
  return ZStack({ align: "topLeading", width: w, height: h }, Path({ d, fill: NUIT, width: w, height: h }), kids);
};
const bande = (f, h, bouton) => VStack({ align: "leading", spacing: 6, height: h, maxWidth: "infinity", frameAlign: "topLeading", padding: { top: 16, horizontal: 20, bottom: 16 } },
  HStack({ align: "top", spacing: 8 }, t(f.titre, 17, "semibold", { color: OR, lineLimit: 2, ...LEFT, minScale: 0.9 }), bouton ? VStack({ margin: { trailing: -4 } }, autre()) : null),
  recit(f, second(f.texte, 15, { color: BLANC, lineLimit: 4, ...LEFT })));
const enBas = (ctx, f, h) => panneau(ctx.width, h, true, bande(f, h, true));
// le mois : un point par jour, plein quand la famille y a une date
const mois = (ctx, o) => {
  const today = jourDe(ctx), p = partsOf(today), n = partsOf(dayAt(p.year, p.month + 1, 0)).n, jours = Array.from({ length: n }, (_, i) => dayAt(p.year, p.month, i + 1)), pleins = jours.filter(d => du(ctx, d).length).length;
  const vide = (partsOf(jours[0]).weekday + 6) % 7;
  return HStack({ spacing: 20, padding: { horizontal: 20 }, maxWidth: "infinity", ...o }, Dots({ data: [...Array(vide).fill(null), ...jours.map(d => (du(ctx, d).length ? 1 : 0))], columns: 7, gap: 0.3, color: EAU, today: vide + p.n - 1, width: 166, height: 142, label: pleins + " jours avec une date de famille" }),
    VStack({ align: "leading", spacing: 2, ...LEFT }, second(MOIS[p.month - 1][0].toUpperCase() + MOIS[p.month - 1].slice(1)), t(pleins + " jours", 28, "bold", { minScale: 0.75 }), second("avec une date de famille", 15, { lineLimit: 2 })));
};

widget = {
  layout: 2,
  settings: { option: { title: "Côté de la famille", type: "list", choices: CHOIX, default: "Les deux" } },
  initialState: { jour: 0, cran: 0 },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); }, // une nouvelle page chaque jour, à minuit
  actions: { autre(ctx) { const k = cran(ctx); ctx.state.jour = jourDe(ctx); ctx.state.cran = k + 1; } },
  lockScreen: {
    circular: ctx => { const a = anniversaire(ctx); return VStack({ spacing: 0 }, Icon("tree", { font: 17, style: "fill", label: "Famille" }), Text(String(a.an), { font: 17, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const a = anniversaire(ctx); return VStack({ align: "leading", spacing: 0, ...LEFT }, Text(dit(a.day) + " " + a.an, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 }), Text(quoi(a), { font: 15, lineLimit: 2, minScale: 0.8, privacy: true })); },
    inline: ctx => { const a = anniversaire(ctx); return Text(a.an + " : " + (a.nom.length > 16 ? a.nom.split(" ")[0] : a.nom), { lineLimit: 1, privacy: true }); },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const a = anniversaire(ctx), k = cran(ctx), F = ctx.family, coin = (R, x) => VStack({ width: R, height: R, offset: { x: x || 0 } }, roue(R, a));
    if (F === "small") {
      const f = k ? fait(ctx, k - 1) : null;
      return ZStack({ ...root, align: "topTrailing" }, roue(44, f ? null : a),
        VStack({ align: "leading", spacing: 0, ...FULL, padding: 20 },
          second(f ? "En famille" : quand(a, true), 15, { height: 18 }),
          f ? recit(f, t(f.titre, 13, "semibold", { lineLimit: 4, minScale: 0.9, ...LEFT }), { padding: { top: 4 } }) : t(a.an, 28, "bold", { accentable: true, height: 36 }),
          Spacer({ minLength: 0 }),
          HStack({ align: "bottom", spacing: 6 }, f ? second(f.cote === "c" ? "Côté Carole" : f.cote === "o" ? "Côté Olivier" : "", 13, { ...LEFT, minScale: 0.9 }) : fiche(a, {}, t(bref(a), 13, "semibold", { lineLimit: 4, minScale: 0.85, ...LEFT, privacy: true })), VStack({ margin: { trailing: -4, bottom: -4 } }, autre()))));
    }
    if (F === "medium") {
      const f = fait(ctx, k), w = Math.round(ctx.width * 0.57);
      return HStack({ ...root, spacing: 0 },
        ZStack({ align: "topTrailing", width: w, maxHeight: "infinity" }, roue(58, a),
          VStack({ padding: { vertical: 20, leading: 20, trailing: 8 }, ...FULL }, fiche(a, { maxHeight: "infinity", spacing: 0 }, second(quand(a, true), 15, { height: 18 }), t(a.an, 28, "bold", { accentable: true, height: 36 }), t(bref(a), 15, "semibold", { lineLimit: 2, minScale: 0.87, ...LEFT, privacy: true }), Spacer({ minLength: 0 }), second(parenteCourte(a), 13, { minScale: 0.85 })))),
        panneau(ctx.width - w, ctx.height, false, VStack({ align: "leading", spacing: 0, ...FULL, padding: { vertical: 20, leading: 16, trailing: 20 } }, recit(f, t(f.titre, 15, "semibold", { color: OR, lineLimit: 4, minScale: 0.87, ...LEFT })), Spacer({ minLength: 4 }), HStack({ maxWidth: "infinity", frameAlign: "trailing", margin: { trailing: -4, bottom: -4 } }, autre()))));
    }
    const f = fait(ctx, k), haut = 188, bas = ctx.height - haut;
    if (F === "extraWide") return HStack({ ...root, spacing: 0 },
      ZStack({ align: "topTrailing", width: ctx.width / 2, maxHeight: "infinity" }, coin(124), VStack({ spacing: 0, ...FULL, frameAlign: "top" }, grand(a, 188), mois(ctx, { height: 150 }))),
      panneau(ctx.width / 2, ctx.height, false, VStack({ spacing: 0, ...FULL }, bande(f, ctx.height / 2, true), bande(fait(ctx, k + 1), ctx.height / 2))));
    if (F === "extraLarge") return ZStack({ ...root, align: "topTrailing" }, coin(124), VStack({ spacing: 0, ...FULL, frameAlign: "top" }, grand(a, 196), mois(ctx, { height: ctx.height - 196 - 172 }), enBas(ctx, f, 172)));
    return ZStack({ ...root, align: "topTrailing" }, coin(124), VStack({ spacing: 0, ...FULL, frameAlign: "top" }, grand(a, haut), enBas(ctx, f, bas)));
  },
};
