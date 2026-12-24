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
const DATES = `0101N1756F1|Jeanne Moyne|Géanges|cmmmpmm|moyne_l
0102N1867M0|Jean Marie Pennehouat|Lanrivain|ompp|pen_jm67
0106D1895F1|Victoire Faucheron|Chaumont|opppmm|faucheron_vp
0107N1802M1|Étienne Noël Vimont|Néron|opmmmp|vimont_en1802
0107M1734M1|Antoine Charlet|Conflans-Sainte-Honorine|oppmppmpp|fv_charlet0_3
0107D1866F1|Théodorine Morelot|Beaune|cmmmpm|morelot_t
0110N1882F0|Anna Boncors|Rostrenen|ommm|bon_sib7
0111N1747M1|Barthélémy Grivot|Châteauneuf-sur-Loire|opmpmppp|grivot_ba
0111D1917F0|Claire Rabourdin||opmpp|rb_em_sib4
0112M1855M1|Marcelin Jollivet|Paris|oppmp|jollivet_d
0113N1717M1|Jean Baptiste Lecomte||cpmpmpppp|fv_lecomte1717
0114D1784M1|Hervé Pinsivy|Mûr-de-Bretagne|ompmmpp|pensivy_h
0114D1688M1|Corneille van Hille|Werken|cpppppppppp|corn1624
0115M1890M1|Guillaume Marie Pennehouat|Lanrivain|ompp|pen_guill
0115D1790M1|Jean Baptiste Muûls|Bruges ou Eernegem|cpppppmmp|muuls_jb
0115D1841F0|Florence Certain|Le Havre|opppp|certain_florence
0116D1862M1|Jean Adrien Grivot|Chécy|opmpmpp|grivot_ja
0117D1843F1|Rose Dechaux|Beaune|cmmmppm|dechaux_r
0119N1759F1|Marie Autret|Lopérec|ommpmpm|autret_m
0120D1827M1|Jérôme Auffret|Saint-Ségal|ommppp|auffret_jerome
0120D1866F0|Clara van Hille|Poperinge|cppp|wil_sib0
0122D1887F1|Adèle Agache|Roubaix|cppmm|agache_ac
0123M1775M1|Pierre Charlet|Conflans-Sainte-Honorine|oppmppmp|fv_charlet0_2
0123D1905M0|Yves Marie Saladin|Brest|ommmm|sal_yv38
0124N1677M1|Nicolas Rabourdin|Dommerville|opmppppppp|rb_nic1677
0125M1827M1|Louis Marcellin Jollivet||oppmpp|jollivet_lm
0125N1839F0|Florence Certain|Le Havre|opppp|certain_florence
0128N1819M1|Paul Auffret|Saint-Ségal|ommpp|auffret_p
0129D1871M1|Pierre-Édouard Dagoty|Bordeaux|cmmmmmp|pe_dagoty
0130M1823M1|Joseph Certain|Sainte-Adresse|oppppp|fv_certain1799
0130M1792M1|Jacques Le Coedic|Saint-Mayeux|ompmmmp|lecoe_jac
0130D1826M1|Jean-Baptiste Certain|Le Havre|oppppppp|fv_certain1744
0130D1844M0|Arthur Rabourdin|Orléans|opmpp|rb_art43
0131M1940M1|Paul Pennehouat|Rostrenen|omp|pen_p
0202D1905M1|Émile Rabourdin|Orléans|opmpp|rb_emile
0203N1797M0|Pierre François Fery|Athesans|ompmp|fery_pf
0203N1843M0|Arthur Rabourdin|Orléans|opmpp|rb_art43
0204D1811M1|Étienne Alexis Vimont|Néron|opmmmpp|vimont_ea1765
0204D1844M1|Jean Saladin|Rostrenen|ommmmpp|saladin_jn
0205M1755M1|Jean François Boncors||ommmpppp|boncors_jf
0205M1742M1|Jean Louis Jollivet|Conflans-Sainte-Honorine|oppmppppp|fv_jollivet1709
0205N1833F0|Amélie Rabourdin|Orléans|opmpp|rb_em_sib3
0208N1778F1|Marie Étiennette Le Bihan|Mellionnec|ommmmmm|lebihan_me
0208D1868F1|Marie Renée Perrot|Lanrivain|omppm|fv_perrot1838
0210N1841F1|Marie Louise Destombes|Tourcoing|cpmmm|destombes_ml
0210M1836M1|Charles-Louis-Cornil van Renynghe||cpppmp|renynghe_cl
0210D1899F1|Victoire Grivot|Orléans|opmpm|grivot_a
0210D1714M1|Louis Lecomte|Dottignies|cpmpmpppppp|fv_lecomte0_4
0212N1832M1|Marcelin Jollivet|Conflans-Sainte-Honorine|oppmp|jollivet_d
0212N1825F0|Honorine Certain|Sainte-Adresse|opppp|certain_honorine
0212N1809F0|Généreuse Fery|Athesans|ompmp|fery_gen
0213N1828M0|Joseph Besnard|Allainville|opmmp|besn_je
0213D1742M1|Jean Baptiste Dujardin|Mouscron|cpmmppmpp|fv_dujardin1696
0215D1847F1|Marie Catherine Dazin|Roubaix|cmmppmm|dazin_mc
0215D1735F1|Jeanne Mullier|Néchin|cppmmmpmm|fv_mullier1680
0216N1787M1|Désiré Wibaux|Roubaix|cmmpmpp|wibaux_dh
0216M1700M1|Nicolas Rabourdin||opmppppppp|rb_nic1677
0216N1879F0|Camille Boncors|Rostrenen|ommm|bon_sib6
0216D1861M1|Louis Leman|Tourcoing|cpmppp|leman_l
0217N1867M1|William Jules van Hille|Dixmude|cppp|william
0217M1784M1|Pierre Cochon|Conflans-Sainte-Honorine|oppmpmp|cochon_plm
0217N1737M1|Pierre Philippe van Hille|Dixmude|cppppppp|pp
0217D1781F1|Angélique Decraene|Leers|cpmmmmpm|fv_decraene1747
0217D1759M1|François Jacquot|Pont-de-Roide|ompmpmpp|jacquot_fr
0218N1832F1|Éléonore Lepeuvre|Conflans-Sainte-Honorine|oppmm|lepeuvre_e
0218D1910F1|Rose-Marie Piat|Saint-Josse-ten-Noode|cppm|piat_rm
0219N1831M1|Émile Rabourdin|Orléans|opmpp|rb_emile
0219D1870M1|César Besnard|Dreux|opmmpp|fv_besnard1803
0220N1838F1|Justa van Renynghe|Poperinge|cpppm|renynghe_je
0222N1759M1|Jean Baptiste Spriet||cppmmmp|spriet_jb
0222D1812M1|Didier Jacquot|Athesans|ompmpmp|jacquot_did
0222D1872M0|Jean Louis Cévaër|Quimerch|ommpm|cevaer_jl_fils
0223N1840F1|Adèle Agache|Roubaix|cppmm|agache_ac
0223D1845M1|Jean Hervo|Rostrenen|ommmmmp|hervo_jn
0223D1804M1|Barthélémy Grivot|Combleux|opmpmppp|grivot_ba
0225N1863F1|Marie Angèle Boncors|Rostrenen|ommm|boncors_ma
0225N1809M1|Charles Lecomte|Bousbecque|cpmpmp|lecomte_c
0225N1794F1|Catherine Desmettre|Tourcoing|cppmpm|desmettre_cj
0225D1883F1|Angélique Dodet|Saint-Étienne-du-Rouvray|opppm|dodet_a
0226N1727F1|Marie Christine Dumortier|Tourcoing|cpmppmpm|fv_dumortier1727
0226N1718M1|Pierre Jacques François Cadock|Eggewaartskapelle|cppppmmmp|cadock_pjf
0227N1768F1|Marie Madeleine Du Flocq||cpppmpm|duflocq_mm
0227N1870F0|Jenny Boncors|Rostrenen|ommm|bon_sib2
0227D1847M1|Charles Louis Lecomte|Bousbecque|cpmpmpp|lecomte_ad
0228M1821M1|Julien René Corentin Boncors|Rostrenen|ommmpp|boncors_jrc
0228D1847M1|Charles van Hille|Dixmude|cppppp|crs
0228D1848M0|Ange Saladin|Rostrenen|ommmm|sal_an48
0229N1840F1|Marie Françoise Saladin|Rostrenen|ommmm|saladin_mf
0301N1787M1|Nicolas Cuginaud|Brantôme|cmmmmpp|cuginaud_n
0302N1809F1|Marie Anne Ligneau|Orléans|opmppm|ligneau_s
0302D1850M1|Jean-Baptiste Certain|Bléville|opppppp|fv_certain1769
0303D1824M1|Jean Michel Cévaër|Quimerch|ommpmpp|cevaer_jm
0305D1873M1|Michel Fery|Saint-Nicolas-du-Pélem|ompmp|fv_fery1805
0306D1853F1|Angélique Fouant|Tourcoing|cpmppm|fouant_a
0307N1840M0|Achille van Renynghe|Poperinge|cpppm|ren_sib1
0308N1833M1|Auguste Marie Boncors|Rostrenen|ommmp|boncors_aug
0309N1748F1|Marie-Caroline Cadock|Poperinge|cppppmmm|cadock_mc
0310N1776M1|Julien Delreux|Leers|cpmmmmp|fv_delreux1776
0310N1843F0|Marie Jacquette Perrot|Lanrivain|omppm|per_mj43
0310D1843F0|Euphrosine Certain|Le Havre|opppp|certain_euphrosine
0312N1827F0|Euphrosine Certain|Sainte-Adresse|opppp|certain_euphrosine
0313D1829M0|Jean Marie Boncors|Rostrenen|ommmp|bon_ja29
0315N1862F0|Clara van Hille|Dixmude|cppp|wil_sib0
0315D1916F1|Céleste Vimont|Dreux|opmmm|fv_vimont1833
0316D1833M1|Dominique Besnard|Abondant|opmmppp|fv_besnard1769
0317N1865M0|Louis Pennehouat|Lanrivain|ompp|pen_lo65
0319N1879M1|Joseph Lepoutre|Roubaix|cmmp|joseph_l
0320N1805M1|Louis Marcellin Jollivet|Conflans-Sainte-Honorine|oppmpp|jollivet_lm
0320D1900F0|Marie Caroline Dodet|Verzy|opppm|dodet_mc
0321D1766M1|Pierre Delreux|Leers|cpmmmmppp|fv_delreux1710
0323N1896M0|Marcel Certain|Paris|opp|certain_marcel
0324D1939M0|Jules Rabourdin|Orléans|opmp|rb_he_sib0
0324D1939M0|Désiré Jollivet||oppm|jollivet_desire61
0325N1778F1|Marie-Angéline van Woumen|Dixmude|cpppppm|woumen_maf
0326N1819F1|Mathurine Pinsivy|Mûr-de-Bretagne|ompmm|fv_pinsivy1819
0328N1893M1|Paul Pennehouat|Lanrivain|omp|pen_p
0330N1851M1|Pierre-François Lepoutre|Roubaix|cmmpp|pf1851
0330N1811M1|Pierre Jean Saladin|Rostrenen|ommmmp|fv_saladin0
0330D1844F1|Rosalie Voreux|Tourcoing|cpmppmm|fv_voreux1767
0402D1755M1|Michel Bouchard|Beaune|cmmmppppp|michel1691
0404D1891F0|Louise Saladin|Callac|ommmm|sal_lr
0405N1834M1|Joseph Désiré Certain|Sainte-Adresse|opppp|certain_js
0405N1735F1|Marguerite Dhaze||cpmmppmm|fv_dhaze1745
0406N1820F1|Catherine Cévère|Quimerch|ommpm|cevere_c
0406D1917F1|Éléonore Lepeuvre|Conflans-Sainte-Honorine|oppmm|lepeuvre_e
0406D1851M1|Jean Louis Cévaër|Quimerch|ommpmp|cevaer_jl
0406D1820M1|Josse Joseph Desmettre|Tourcoing|cppmpmp|desmettre_jj
0407N1833M1|Julien Bouchard|Beaune|cmmmp|julien
0407N1833F1|Céleste Vimont|Le Boullay-les-Deux-Églises|opmmm|fv_vimont1833
0407D1800M1|Pierre Antoine Leman|Tourcoing|cpmpppp|fv_leman1752
0407D1741M1|Nicolas Rabourdin|Vert-Saint-Denis|opmppppppp|rb_nic1677
0409N1775M1|Antoine Florentin Rabourdin||opmpppp|rb_florentin
0409D1887F1|Émilie Gautier-Dagoty|Bordeaux|cmmmmm|emilie_gd
0409D1828M0|Pierre Boncors|Rostrenen|ommmp|bon_pm28
0410N1770M1|Joseph Pinsivy|Mûr-de-Bretagne|ompmmp|fv_pinsivy0
0410N1841F0|Louise Certain|Le Havre|opppp|certain_louise
0412D1915M0|Théophile Pennehouat|Vienne-le-Château|omp|pen_p_sib1
0413N1800M1|Pierre Joseph Piat|Tourcoing|cppmpp|piat_pj
0413D1799M1|Yves Guillamot|Saint-Ségal|ommpmmp|guillamot_yv
0414N1838M0|Yves Marie Saladin|Rostrenen|ommmm|sal_yv38
0415N1677M1|Jacques Lecomte||cpmpmppppp|fv_lecomte1677
0415D1858M1|Jean François Agache|Roubaix|cppmmp|agache_jf
0416N1870F1|Marie Geneviève Jollivet|Paris|oppm|jollivet_e
0416N1791F1|Théodorine Morelot|Beaune|cmmmpm|morelot_t
0417N1850F0|Marie Caroline Dodet|Paris|opppm|dodet_mc
0418D1947M1|Joseph Lepoutre|La Roche-Guyon|cmmp|joseph_l
0419N1892F0|Maria Pennehouat|Lanrivain|omp|pen_maria92
0420M1830M1|Antoine Alexandre Rabourdin|Orléans|opmppp|rb_alexandre
0420D1853M0|Adolphe Boncors|Rostrenen|ommmp|bon_ad53
0422M1865M1|César Besnard|Paris|opmmpp|fv_besnard1803
0422D1730M1|Jacques Mullier|Néchin|cppmmmpmmp|fv_mullier1648
0423N1742M1|Charles Delreux|Leers|cpmmmmpp|fv_delreux1742
0424N1895F1|Marie Anne Auffret|Rostrenen|omm|pen_m
0429M1799M1|Pierre Louis Jollivet|Conflans-Sainte-Honorine|oppmppp|fv_jollivet1779
0430N1894M0|Théophile Pennehouat|Lanrivain|omp|pen_p_sib1
0430N1863M0|Joseph Pennehouat|Lanrivain|ompp|pen_jo63
0501N1800F1|Pauline Dufour|Chécy|opmpmm|fv_dufour0
0501D1934F0|Marie Jeanne Certain|Montgeron|opp|certain_marie97
0502N1831M1|Charles van Hille|Dixmude|cpppp|crj
0502M1673M1|Liphard Rabourdin|Dommerville|opmpppppppp|rb_liphard
0502D1904M1|Auguste Marie Boncors|Rostrenen|ommmp|boncors_aug
0503N1824M1|Bonami Désiré Wibaux|Roubaix|cmmpmp|wibaux_b
0503N1744M1|Didier Jacquot|Villafans|ompmpmp|jacquot_did
0504N1725F1|Jeanne Bracaval|Néchin|cppmmmpm|fv_bracaval1725
0504N1861M0|Désiré Jollivet|Conflans-Sainte-Honorine|oppm|jollivet_desire61
0505D1824M1|Pierre Louis Jollivet|Andrésy|oppmppp|fv_jollivet1779
0507D1863M1|Pierre Jean Saladin|Rostrenen|ommmmp|fv_saladin0
0508N1733F1|Marie Catherine Dervaux||cpmmmmmpm|fv_dervaux1733
0509N1854F1|Jeanne Wibaux|Roubaix|cmmpm|wibaux_j
0510N1815F1|Marie Françoise Hervault|Rostrenen|ommmmm|fv_hervault0
0510N1765M1|Étienne Alexis Vimont|Néron|opmmmpp|vimont_ea1765
0510N1929F0|Geneviève Pennehouat|Saint-Nicolas-du-Pélem|om|pen_sib2
0511D1777F1|Jossine Buisse|Leers|cpmmmmppm|fv_buisse1710
0512N1865M0|Jules Boncors|Rostrenen|ommm|bon_sib0
0514N1802F1|Marie Opportune Cochon|Conflans-Sainte-Honorine|oppmpm|cochon_mo
0515M1811M1|Désiré Wibaux|Roubaix|cmmpmpp|wibaux_dh
0515D1913M0|Pierre Rabourdin|Dreux|opm|rb_th_sib0
0516N1845M0|Julien Marie Perrot|Lanrivain|omppm|per_ju45
0517N1751M1|Simon Morelot|Beaune|cmmmpmp|morelot_s
0518N1896F0|Lucie Pennehouat|Lanrivain|omp|pen_lucie96
0520N1798M0|Jean Baptiste Fery|Athesans|ompmp|fery_jb
0520D1904M1|Gabriel Auffret|Rostrenen|ommp|auffret_g
0520D1893F1|Marie Anne Ligneau|Saint-Jean-de-Braye|opmppm|ligneau_s
0521M1858M1|Louis Pennehouat|Lanrivain|omppp|fv_pennehouat1832
0521N1793M1|Jean Hervo|Ploërdut|ommmmmp|hervo_jn
0521D1885M1|Jean-Baptiste Dodet|Paris|opppmp|dodet_j
0523M1807M1|Nicolas Cuginaud|Bordeaux|cmmmmpp|cuginaud_n
0523D1829M1|Simon Morelot|Beaune|cmmmpmp|morelot_s
0523D1842F1|Mathurine Hervé|Rostrenen|ommmmpm|herve_mat
0525D1889F0|Généreuse Fery|Saulnot|ompmp|fery_gen
0527N1799M1|Charles van Hille|Dixmude|cppppp|crs
0527M1796M1|Jean-Baptiste Certain|Le Havre-Bléville|opppppp|fv_certain1769
0528M1892M1|Henri Rabourdin|Dreux|opmp|rb_henri
0528N1802F1|Virginie van Woumen|Beerst|cppppm|woumen_vl
0528D1742M1|Jacques Lecomte|Dottignies|cpmpmppppp|fv_lecomte1677
0531N1673F1|Marie Jacqueline Spriet||cpmpmppppm|fv_spriet1673
0531D1888M1|Auguste Leman|Tourcoing|cpmpp|leman_a
0531D1841F1|Caroline van Hille|Beerst|cppppmm|vh_caroline
0531D1833F0|Anaïs Certain|Sainte-Adresse|opppp|certain_anais
0531D1827F0|Marie Louise Boncors|Rostrenen|ommmp|bon_ml27
0602N1810F1|Nathalie Vercamer|Poperinge|cpppmm|vercamer_n
0603D1888M1|Joseph Désiré Certain|Le Havre|opppp|certain_js
0603D1849M1|Louis Claude Lepeuve|Conflans-Sainte-Honorine|oppmmpp|fv_lepeuve1787
0603D1806M1|Hervé Auffret|Saint-Ségal|ommpppp|auffret_hv
0604N1844F1|Marie-Élise Lecomte|Bousbecque|cpmpm|lecomte_me
0604N1841F0|Marie Louise Perrot|Lanrivain|omppm|per_ml41
0604D1865F1|Marie Louise Hure|Conflans-Sainte-Honorine|oppmmpm|fv_hure1786
0605N1834F0|Fanny Rabourdin|Orléans|opmpp|rb_fan34
0606N1898F1|Thérèse Rabourdin|Dreux|opm|rb_therese
0606N1860M1|Guillaume Marie Pennehouat|Lanrivain|ompp|pen_guill
0606M1823M1|Charles van Hille|Beerst|cppppp|crs
0608D1689M1|Liphard Rabourdin||opmpppppppp|rb_liphard
0609N1881F1|Émilie Bouchard|Bordeaux|cmmm|emilie_b
0610N1875M0|Yves Boncors|Rostrenen|ommm|bon_sib4
0612M1747M1|Pierre Jacques François Cadock|Poperinge|cppppmmmp|cadock_pjf
0614N1776M1|Jean Adrien Grivot|Chécy|opmpmpp|grivot_ja
0615M1895M1|Joseph Henri Certain|Paris|oppp|certain_jh
0616M1921M1|Gabriel Certain||opp|gabriel_c
0616N1897F0|Marie Jeanne Certain|Paris|opp|certain_marie97
0618N1769M1|Jean-Baptiste Certain|Le Havre|opppppp|fv_certain1769
0619D1893M1|Nicolas Jules Cuginaud|Bordeaux|cmmmmp|cuginaud_nj
0620M1719M1|Pierre Jean van Hille|Dixmude|cpppppppp|pj
0622N1803M1|César Besnard|Abondant|opmmpp|fv_besnard1803
0623N1790M1|Jean Louis Cévaër|Quimerch|ommpmp|cevaer_jl
0623D1745M1|Georges Dujardin|Mouscron|cpmmppmppp|fv_dujardin1660_1
0624N1820M1|Auguste Leman|Tourcoing|cpmpp|leman_a
0624N1671F1|Jeanne Baron||opmppppppm|baron_j
0625N1838M1|Jean Baptiste Trentesaux|Tourcoing|cpmmp|trentesaux_jb
0625D1809F1|Marie Louise Roisneau|Néron|opmmmpm|roisneau_mlc
0626N1759M1|Hervé Auffret||ommpppp|auffret_hv
0626D1839F1|Marie Bonne Destombes|Tourcoing|cpmpppm|fv_destombes1754
0628N1859F1|Léonie Féry|Saint-Nicolas-du-Pélem|ompm|fery_l
0628D1933F0|Laure Rabourdin|Pithiviers|opmpp|rb_em_sib1
0630M1920M1|Paul Pennehouat|Rostrenen|omp|pen_p
0630N1824F0|Virginie van Hille|Dixmude|cpppp|vh_vir
0701D1848M1|Désiré Wibaux|Roubaix|cmmpmpp|wibaux_dh
0702N1724M1|Hervé Pinsivy|Saint-Guen|ompmmpp|pensivy_h
0703M1733M1|Jean Rabourdin|Fleury-Mérogis|opmpppppp|rb_jean1708
0708N1871F1|Marguerite Trentesaux|Tourcoing|cpmm|trentesaux_m
0709N1784M1|Bernard Bouchard|Beaune|cmmmpp|bernard
0711N1792F1|Christine Gueudet|Bordeaux|cmmmmpm|gueudet_c
0711N1673M1|Pierre Bracaval||cppmmmpmp|fv_bracaval1673
0712N1898M1|André van Hille|Capinghem|cpp|andre
0712N1700M1|Antoine Trentesaux||cpmmppppp|fv_trentesaux1700
0715N1871M1|Joseph Henri Certain|Le Havre|oppp|certain_jh
0715N1820F1|Émilie Gautier-Dagoty|Bordeaux|cmmmmm|emilie_gd
0715N1757M1|Nicolas dit Descourières Cuginaud|Brantôme|cmmmmppp|cuginaud_nd
0715D1877M1|Louis Grivot|Chécy|opmpmp|fv_grivot0
0716N1872F0|Marie Julia Boncors|Rostrenen|ommm|bon_sib3
0716N1856M0|Jules Rabourdin|Orléans|opmp|rb_he_sib0
0716N1856M0|Émile Auguste Rabourdin|Orléans|opmp|rb_he_sib1
0717D1913M1|Henri Rabourdin|Paris|opmp|rb_henri
0718M1804M1|Charles Louis Lecomte|Linselles|cpmpmpp|lecomte_ad
0719N1898M1|Gabriel Certain|Paris|opp|gabriel_c
0719D1868F1|Marie Opportune Cochon|Conflans-Sainte-Honorine|oppmpm|cochon_mo
0721N1784M1|Jérôme Auffret|Saint-Ségal|ommppp|auffret_jerome
0722N1773F1|Caroline van Hille|Dixmude|cppppmm|vh_caroline
0723N1842F0|Sidonie van Renynghe|Poperinge|cpppm|ren_sib2
0724D1894F0|Françoise Boncors|Rostrenen|ommm|bon_sib1
0725N1747F1|Angélique Decraene|Leers|cpmmmmpm|fv_decraene1747
0727M1767M1|Jean-Baptiste Certain|Le Havre-Bléville|oppppppp|fv_certain1744
0727N1691M1|Michel Bouchard|Le Monêtier-les-Bains|cmmmppppp|michel1691
0727N1823M0|Adrien Grivot|Chécy|opmpm|grivot_aa
0729N1738F1|Julienne Hervo|Saint-Mayeux|ompmmpm|hervo_j
0730D1886M0|Yves Perrot|Maël-Pestivien|omppm|per_yv47
0801N1693M1|Pierre Jean van Hille|Dixmude|cpppppppp|pj
0802N1903F1|Jeanne Leman|Béthune|cpm|leman_jeanne
0803N1835M1|Augustin Piat|Roubaix|cppmp|piat_au
0806D1910F0|Sidonie van Renynghe|Dixmude|cpppm|ren_sib2
0807D1878F1|Nathalie Vercamer|Poperinge|cpppmm|vercamer_n
0808M1867M1|Joseph Désiré Certain|Paris|opppp|certain_js
0808M1860M1|Augustin Piat|Roubaix|cppmp|piat_au
0808D1884F1|Sophie Catry|Bousbecque|cpmpmm|catry_s
0811N1811M1|Nicolas Jules Cuginaud|Brantôme|cmmmmp|cuginaud_nj
0811D1834F0|Fanny Rabourdin|Orléans|opmpp|rb_fan34
0813M1798M1|Louis Joseph van Woumen|Dixmude|cppppmp|woumen_lja
0813M1798M1|Pierre Clément van Hille|Dixmude|cpppppp|pce
0816N1775M1|Louis Joseph van Woumen|Dixmude|cppppmp|woumen_lja
0819N1743M1|Jean-Baptiste Certain|Le Havre|oppppppp|fv_certain1744
0819N1659M1|Jean van Hille|Werken|cppppppppp|jean1659
0819D1801M0|Jean Baptiste Fery|Athesans|ompmp|fery_jb
0820N1705M1|Barthélemy Kesteman||cpppmmpmp|be_kbj
0820D1842M0|Ernest Rabourdin|Orléans|opmpp|rb_ern40
0821M1744M1|Guy Carre|Conflans-Sainte-Honorine|oppmppmmp|fv_carre0_1
0823N1836F0|Marie Anne Perrot|Lanrivain|omppm|per_ma36
0824N1766F1|Henriette Dujardin|Mouscron|cpmmppm|fv_dujardin1766
0824N1814M0|Jean Louis Cévaër|Quimerch|ommpm|cevaer_jl_fils
0824D1916M1|Marcelin Jollivet|Contrisson|oppmp|jollivet_d
0826M1761M1|Martin Cochon|Conflans-Sainte-Honorine|oppmpmpp|fv_cochon0
0827N1784F1|Marie Catherine Dazin|Roubaix|cmmppmm|dazin_mc
0827N1760F1|Rose Dechaux|Dijon|cmmmppm|dechaux_r
0827N1761M1|Augustin Louis Boncors|Rostrenen|ommmppp|boncors_al
0828N1739M1|Jean Jacques Lecomte||cpmpmppp|fv_lecomte1739
0831N1870F1|Rose-Marie Piat|Roubaix|cppm|piat_rm
0831D1847F1|Félicité Florin|Roubaix|cmmpmpm|florin_fh
0831D1788F1|Julienne Hervo|Mûr-de-Bretagne|ompmmpm|hervo_j
0901N1779M1|Pierre Louis Jollivet|Conflans-Sainte-Honorine|oppmppp|fv_jollivet1779
0901D1915M0|Alfred Rabourdin|Orléans|opmpp|rb_em_sib2
0902D1730M1|Pierre Bracaval|Néchin|cppmmmpmp|fv_bracaval1673
0904N1868F0|Angèle Certain|Le Havre|oppp|certain_angele
0905N1759M1|Louis Joseph Trentesaux||cpmmppp|fv_trentesaux1759
0906N1790F1|Félicité Florin|Roubaix|cmmpmpm|florin_fh
0906N1711M1|Jacques-Fabien Gautier-Dagoty|Marseille|cmmmmmppp|jacques_fabien
0906N1696M1|Jean Baptiste Dujardin||cpmmppmpp|fv_dujardin1696
0906N1836M0|Louis Certain|Sainte-Adresse|opppp|certain_louisalphonse
0907N1833F0|Anne Perrot|Kerien|omppm|per_an33
0908N1735F1|Anne Thérèse Kesteman||cpppmmpm|kesteman_at
0909N1721M1|Nicolas Cuginaud|Brantôme|cmmmmpppp|cuginaud_n21
0912N1775M1|Pierre-Édouard Dagoty|Florence|cmmmmmp|pe_dagoty
0912D1827F1|Jeanne Moyne|Beaune|cmmmpmm|moyne_l
0914M1932M1|Joseph Henri Certain|Paris|oppp|certain_jh
0914N1799F1|Jeanne Georges|Rostrenen|ommmpm|georges_jma
0916N1793F1|Marie Marguerite Hache|Gironville-et-Neuville|opmmpm|fv_hache1793
0916N1654M1|Liphard Rabourdin|Autruy-sur-Juine|opmpppppppp|rb_liphard
0916D1760F1|Jeanne Bossaert|Steenkerke|cppppmmmpm|bossaert_jt
0917N1781F1|Marie Louise Guillamot|Saint-Ségal|ommpmm|guillamot_ml
0918D1806M1|Nicolas Rabourdin|Orsay|opmppppp|rb_nic1738
0919N1928M1|Gérard van Hille|Tourcoing|cp|gerard
0919N1816M1|Jean-Baptiste Dodet|Villenavotte|opppmp|dodet_j
0920D1739F1|Marie Françoise Moulin|Mouscron|cpmmppmpm|fv_moulin1703
0921N1805M1|Michel Fery|Athesans|ompmp|fv_fery1805
0921D1752F1|Johanna Mergaert|Eernegem|cpppppmmm|mergaert_j
0923N1777F1|Marie Victoire Belthoise|Combleux|opmpmpm|belthoise_v
0924N1804M1|Antoine Alexandre Rabourdin|Le Coudray-Montceaux|opmppp|rb_alexandre
0924D1902M1|Louis Pennehouat|Lanrivain|omppp|fv_pennehouat1832
0925N1758M1|Jean François Joseph Agache|Roubaix|cppmmpp|agache_jf1758
0926D1947F1|Marie Angèle Boncors|Rostrenen|ommm|boncors_ma
0929N1715F1|Pétronille Ferraille||cpmpmpppm|fv_ferraille1715
0929N1895M0|Maurice Rabourdin|Dreux|opm|rb_th_sib1
0929D1842F0|Marie Rose Saladin|Rostrenen|ommmm|sal_mr42
0930N1748M1|Jean Michel Cévaër|Quimerch|ommpmpp|cevaer_jm
1001N1844F1|Marguerite Cuginaud|Bordeaux|cmmmm|clara
1004N1803F1|Sophie Catry|Bousbecque|cpmpmm|catry_s
1004D1817F1|Marie Autret|Quimerch|ommpmpm|autret_m
1005N1735M1|Pierre-François Lepoutre|Linselles|cpmpmpmp|pf1735
1005N1839F0|Laure Rabourdin|Orléans|opmpp|rb_em_sib1
1007D1846M1|Pierre-Martin Parent|Roubaix|cmmppmp|parent_pm
1009N1829M1|Eugène Besnard|Allainville|opmmp|fv_besnard1829
1009D1913F1|Marie Louise Destombes|Tourcoing|cpmmm|destombes_ml
1010N1805F1|Marie Honorine Saint-Requier|Sainte-Adresse|oppppm|fv_saintrequi1805
1010D1752M1|Pierre Jean van Hille|Dixmude|cpppppppp|pj
1011M1894M1|Émile Leman|Tourcoing|cpmp|leman_e
1011D1866M1|Bernard Bouchard|Beaune|cmmmpp|bernard
1012M1785M1|Augustin Louis Boncors|Rostrenen|ommmppp|boncors_al
1012D1848M1|Charles Lecomte|Bousbecque|cpmpmp|lecomte_c
1012D1854F0|Louise Certain|Le Havre|opppp|certain_louise
1013N1860M1|Gabriel Auffret|Saint-Ségal|ommp|auffret_g
1013D1897F0|Honorine Certain|Le Havre|opppp|certain_honorine
1014M1812M1|Pierre-Martin Parent|Roubaix|cmmppmp|parent_pm
1015N1799F1|Victoire Hoddé|Le Boullay-les-Deux-Églises|opmmmm|hodde_vc1799
1015N1829F0|Anaïs Certain|Sainte-Adresse|opppp|certain_anais
1016M1825M1|Pierre Joseph Piat|Tourcoing|cppmpp|piat_pj
1016D1848F1|Marie Delreux|Tourcoing|cpmmmm|fv_delreux1814
1017D1930F1|Jeanne Wibaux|Lomme|cmmpm|wibaux_j
1017D1822M1|Noël Belletoise|Combleux|opmpmpmp|belletoise_n
1018N1747F1|Anne Angéline Muûls|Eernegem|cpppppmm|muuls_aa
1018D1849M1|Ferdinand Trentesaux|Tourcoing|cpmmpp|fv_trentesaux1805
1020N1890M0|Henri Pennehouat|Lanrivain|omp|pen_p_sib0
1020D1826F1|Catherine Chaudeau|Chécy|opmpmppm|chaudeau_c
1021N1798F1|Marie Rose Le Coedic|Saint-Mayeux|ompmmm|fv_lecoedic0
1022M1778M1|Jean Louis Jollivet|Conflans-Sainte-Honorine|oppmpppp|fv_jollivet1748
1022D1857F1|Victorine Bulteau|Pont-à-Marcq|cmmpmm|bulteau_v
1023N1817F1|Victoire Faucheron|Paris|opppmm|faucheron_vp
1023N1845F0|Claire Rabourdin|Orléans|opmpp|rb_em_sib4
1025D1918M0|Marcel Certain|Caen|opp|certain_marcel
1026D1903M1|Augustin Piat|Roubaix|cppmp|piat_au
1027N1847F1|Angélique Dodet|Paris|opppm|dodet_a
1027N1826M0|Mathurin Besnard|Allainville|opmmp|besn_ma
1028N1877F0|Louise Boncors|Rostrenen|ommm|bon_sib5
1030N1773M1|Pierre-François Lepoutre|Linselles|cmmpppp|pf1773
1031D1834F1|Louise Guédès|Saint-Ségal|ommppm|guedes_louise
1101D1851F1|Geneviève Poret|Bléville|opppppm|fv_poret1773
1101D1741F1|Jeanne Baron|Vert-Saint-Denis|opmppppppm|baron_j
1102N1729M1|Pierre Toussaint Dujardin||cpmmppmp|fv_dujardin1729
1102N1695F1|Pétronille Françoise Kesteman||cpppmmmpm|be_kpf
1102D1851M1|Nicolas Cuginaud|Brantôme|cmmmmpp|cuginaud_n
1102D1821F0|Marie Anne Boncors|Rostrenen|ommmp|bon_ma21
1103N1832M1|Louis Pennehouat|Saint-Nicolas-du-Pélem|omppp|fv_pennehouat1832
1104N1803M1|Charles-Louis-Cornil van Renynghe|Poperinge|cpppmp|renynghe_cl
1104D1810F1|Jeanne Girod|Athesans|ompmpmm|girod_jf
1104D1878F0|Amélie Rabourdin|Orléans|opmpp|rb_em_sib3
1106M1889M1|Gabriel Auffret|Rostrenen|ommp|auffret_g
1106M1780M1|Simon Morelot|Beaune|cmmmpmp|morelot_s
1107M1860M1|Auguste Marie Boncors|Rostrenen|ommmp|boncors_aug
1107M1785M1|Simon Morelot|Beaune|cmmmpmp|morelot_s
1108D1921M1|Julien Bouchard||cmmmp|julien
1108D1832F1|Cécile Flot|Conflans-Sainte-Honorine|oppmpmm|flot_cg
1110N1799M1|Louis Grivot|Chécy|opmpmp|fv_grivot0
1111D1887F1|Mathurine Pinsivy|Lanrivain|ompmm|fv_pinsivy1819
1114D1837M1|Pierre Fery|Secenans|ompmpp|fv_fery0
1115D1836M1|Jean Philippe Catry|Bousbecque|cpmpmmp|fv_catry1755
1116N1930M0|Dominique van Hille|Tourcoing|cp|ger_sib2
1117N1877F0|Marie Joséphine Certain|Le Havre|oppp|certain_ms
1119N1777F1|Marie Catherine Charlet|Conflans-Sainte-Honorine|oppmppm|fv_charlet0_1
1119D1689F1|Jeanne Devoldre|Dottignies|cpmpmppppmm|fv_devoldre0
1121N1871F1|Eugénie Besnard|Dreux|opmm|benard_e
1121M1825M1|César Besnard|Goussainville|opmmpp|fv_besnard1803
1122N1721F1|Marie Jeanne Catoire||cpmmpppm|fv_catoire1721
1122D1815F1|Marie Fouqueau|Chécy|opmpmmm|fouqueau_m
1123N1835F0|Félicie Rabourdin|Orléans|opmpp|rb_em_sib0
1123D1804M1|Augustin Louis Boncors|Rostrenen|ommmppp|boncors_al
1124D1877F1|Catherine Desmettre|Roncq|cppmpm|desmettre_cj
1124D1915F0|Marie Rabourdin||opmp|rb_he_sib2
1125M1839M1|Jean-Baptiste Dodet|Paris|opppmp|dodet_j
1125M1751M1|Antoine Henry Flot|Conflans-Sainte-Honorine|oppmpmmp|fv_flot0
1125N1867F0|Françoise Boncors|Rostrenen|ommm|bon_sib1
1125D1834F1|Marie-Caroline Cadock|Menin|cppppmmm|cadock_mc
1126M1742M1|Michel Ribault|Conflans-Sainte-Honorine|oppmpppmp|fv_ribault1723
1127N1838F1|Marie Renée Perrot|Lanrivain|omppm|fv_perrot1838
1128D1818M1|Claude Dufour|Chécy|opmpmmp|dufour_cl
1130N1862M1|Henri Rabourdin|Orléans|opmp|rb_henri
1130N1729M1|Jean François Boncors|Pontivy|ommmpppp|boncors_jf
1130D1868F0|Angèle Certain|Le Havre|oppp|certain_angele
1201N1782F1|Louise Guédès|Saint-Ségal|ommppm|guedes_louise
1201N1774M1|Pierre-Martin Parent|Roubaix|cmmppmp|parent_pm
1201D1794M1|Nicolas Cuginaud|Brantôme|cmmmmpppp|cuginaud_n21
1201D1911M0|Joseph Besnard|Maintenon|opmmp|besn_je
1202N1799M1|Joseph Certain|Bléville|oppppp|fv_certain1799
1202N1766F1|Catherine Selosse|Croix|cppmmpm|selosse_cj
1202N1832M0|Arthulle Besnard|Allainville|opmmp|besn_art32
1202D1770M1|Nicolas Auffret|Saint-Ségal|ommppppp|auffret_nic
1204N1768M1|Jean Saladin|Rostrenen|ommmmpp|saladin_jn
1207N1833F1|Victoire Grivot|Chécy|opmpm|grivot_a
1210N1831M0|François Boncors|Rostrenen|ommmp|bon_fl31
1210D1812M1|Jacques Le Coedic|Saint-Mayeux|ompmmmp|lecoe_jac
1211N1869M1|Émile Leman|Tourcoing|cpmp|leman_e
1212N1799M1|Julien René Corentin Boncors|Rostrenen|ommmpp|boncors_jrc
1213N1738M1|Nicolas Rabourdin||opmppppp|rb_nic1738
1213D1860M1|Joseph Certain|Le Havre|oppppp|fv_certain1799
1214D1800M1|Jean Louis Hervé|Rostrenen|ommmmpmp|herve_jl
1215N1773F1|Jeanne Claude Jacquot|Athesans|ompmpm|fv_jacquot0
1216N1840M0|Ernest Rabourdin|Orléans|opmpp|rb_ern40
1218D1694F1|Cornélie de Clerck|Werken|cpppppppppm|clerck_c
1219D1895M0|Julien Jean Boncors|Rostrenen|ommmp|bon_jjd
1220D1858F1|Virginie van Woumen|Dixmude|cppppm|woumen_vl
1223N1903M1|Noël van Hille|Capinghem|cmp|noel
1223D1901F1|Justa van Renynghe|Dixmude|cpppm|renynghe_je
1223D1877F1|Jeanne Georges|Rostrenen|ommmpm|georges_jma
1224N1734M1|Arnould Joseph Trentesaux|Néchin|cpmmpppp|fv_trentesaux1734
1225N1763M1|Pierre Clément van Hille|Dixmude|cpppppp|pce
1225N1860F0|Marie Rabourdin||opmp|rb_he_sib2
1225N1826F0|Pauline Grivot|Chécy|opmpm|grivot_pa
1226N1831F0|Marguerite Perrot|Kerien|omppm|per_mg31
1226D1863M1|Pierre Joseph Piat|Roubaix|cppmpp|piat_pj
1229D1862F1|Marie Marguerite Hache|Dreux|opmmpm|fv_hache1793`.split("\n").map(l => { const [a, nom, lieu, cle, id] = l.split("|"); return { jour: a.slice(0, 4), quoi: a[4], an: +a.slice(5, 9), f: a[9] === "F", direct: a[10] === "1", nom, lieu, cle, id }; });
// un fait par ligne : côté (c, o, b pour les deux) | titre | texte | récit du site
const FAITS = `c|Le plus ancien ancêtre daté est né en 1324|Baudouin II de Gommer, bourgeois de Lille. On lui prête le titre de « roi de l'Épinette », la grande fête des joutes.|le-plus-ancien-un-bourgeois-de-lille-roi
c|Un même ancêtre revient 28 fois dans l'arbre|Guillebert Willant, né vers 1450. À force de mariages entre cousins, 847 ancêtres de Carole reviennent plusieurs fois.|deux-mille-ancetres-pour-quatre-mille-pl
b|33 ans séparent un père de son enfant|C'est la moyenne mesurée sur 484 cas dans l'arbre : environ trois générations par siècle.|une-generation-dure-trente-deux-ans
b|On naissait à 6 km du village de ses parents|C'est la distance habituelle avant 1800. Au XIXe siècle, près d'un enfant sur quatre naît à plus de 50 km.|un-monde-de-six-kilometres
b|Marie, plus de 40 % des filles au XVIIIe siècle|Chez les garçons de l'arbre, c'est Jean qui domine sans partage jusqu'à la Révolution.|marie-un-prenom-sur-trois
c|Antoinette Bouchard aurait vécu 103 ans|Née en 1723, morte en 1826. Son neveu de Beaune, surnommé « le Centenaire », a vécu de 1759 à 1860.|les-centenaires-de-beaune
c|Un fermier de la famille à Versailles en 1789|Pierre-François Lepoutre, de Linselles, est élu député du tiers état. Il part pour deux ans sans revenir chez lui.|le-depute-paysan-de-linselles
c|Elle tenait seule la ferme sous la Révolution|Angélique Delputte écrit sans cesse à son mari député : les récoltes, les prix, les nouvelles du village.|angelique-fermiere-et-epistoliere
c|Six régimes sans jamais déménager|À Dixmude, les van Hille dépendent de l'Espagne, de l'Autriche, de la France, des Pays-Bas, puis de la Belgique.|changer-de-souverain-sans-changer-de-mai
c|Né Espagnol, mort Français, près de Lille|Josse Lepoutre naît à Halluin en 1652. Il a quinze ans quand Louis XIV prend Lille.|ne-espagnol-mort-francais
c|La ville des van Hille a été rasée en 1914|Dixmude se retrouve sur la ligne de l'Yser. La famille y avait vécu pendant près de trois siècles.|dixmude-rasee-en-1914
c|Un mariage de doubles cousins en 1823|Charles Robert van Hille épouse Virginie van Woumen : ils sont cousins germains des deux côtés.|epouser-sa-cousine-pour-garder-la-terre
c|Quinze enfants pour le bourgmestre de Dixmude|Pierre Philippe van Hille en a quatre de sa première femme et onze de la seconde.|pierre-philippe-van-hille-l-homme-des-of
c|Une maison de la famille, debout depuis 1777|À Poperinge, au 55 de l'Ieperstraat. Pierre Jacques François Cadock l'a fait construire.|une-maison-de-1777-a-poperinge
c|Trente-huit ans maire de la même ville|Charles-Louis-Cornil van Renynghe est bourgmestre de Poperinge de 1833 à 1871, et député d'Ypres.|trente-huit-ans-bourgmestre-de-poperinge
c|Wibaux, une ville du Montana|Elle porte le nom d'un cousin : Pierre Wibaux quitte Roubaix et s'installe là-bas en 1883 pour élever du bétail.|pierre-wibaux-le-cousin-cow-boy
c|Une usine de Roubaix au nom d'un couple|Wibaux-Florin : le nom de l'épouse, qui apportait capital et réseau, s'ajoute à celui du mari.|wibaux-florin-un-nom-d-usine-ne-d-un-mar
c|Un ancêtre peignait la laine au XVIIe siècle|Pasquier Masurel, « marchand peigneur » à Tourcoing. Le peignage démêle les fibres avant de les filer.|tourcoing-peigneurs-et-marchands
o|Dix-huit enfants et deux mariages|Jean Rabourdin, laboureur né en 1708, à Fleury-Mérogis. Son fils Nicolas en a lui-même onze.|dix-huit-enfants-et-deux-mariages
o|La Révolution a supprimé son métier|Nicolas Rabourdin levait les droits dus au seigneur. En 1793, ils disparaissent sans indemnité.|receveur-de-seigneurie-un-metier-que-la-
o|Un meunier qui nourrissait Paris|Antoine Florentin Rabourdin tient le Moulin-Galand, à Villabé. L'Essonne fournit en farine le marché parisien.|le-moulin-de-villabe
o|Un maire d'Orléans dans la famille|Émile Rabourdin, marchand de tissus rue Royale, est élu en mars 1890. Il le reste jusqu'en 1896.|emile-rabourdin-maire-d-orleans
o|Il a inventé une liqueur, « La Druidique »|Henri Rabourdin, de Dreux, arrière-grand-père d'Olivier. Elle reçoit une médaille d'argent à Orléans.|la-druidique-une-liqueur-de-dreux
o|Deux amies ont épousé le frère de l'autre|Thérèse Rabourdin épouse Gabriel Certain en 1921. Marie Certain épouse Maurice Rabourdin en 1922.|deux-mariages-croises-rabourdin-et-certa
o|Cordonnier, maçon, puis poste maritime|Près du Havre, les métiers des Certain suivent la croissance du port, d'une génération à l'autre.|cordonnier-macon-puis-poste-maritime
o|Il a sauvé l'évêque de Gibraltar|Le 3 août 1876, au Havre, Joseph Désiré Certain se jette à l'eau tout habillé pour secourir des naufragés.|l-homme-qui-sauva-l-eveque-de-gibraltar
o|Entré à 15 ans chez un drapier, associé en 1913|Joseph Henri Certain et Gabriel Latombe ouvrent leur maison de tissus au 52, rue Étienne-Marcel, à Paris.|latombe-fils-certain-rue-etienne-marcel
o|Des bateliers à Conflans, sur la Seine|Pierre Louis Jollivet est charretier de bateau en 1805. Son fils travaille au pont de Pontoise, puis vend du vin.|conflans-capitale-de-la-batellerie
o|Cousins sans le savoir ?|Joseph Henri Certain et Geneviève Jollivet descendent tous deux d'un couple marié à Conflans en 1784.|cousins-sans-le-savoir-certain-et-jolliv
o|En 1854, on payait quelqu'un pour faire l'armée|Les parents de Marcelin Jollivet lui achètent un remplaçant. La loi supprime cette pratique en 1872.|acheter-un-remplacant
o|Elle a refait la tête de sainte Honorine|D'après la mémoire familiale, la sculptrice Marguerite Ceribelli répara une statue trouvée sans tête à Conflans.|la-tete-de-sainte-honorine
o|Doyen du conseil municipal de Versailles|Gabriel Certain, élu en 1947, est chargé du logement. Il préside l'office HLM jusqu'en 1959.|un-democrate-chretien-a-versailles
c|Un ancêtre a acheté le château de Beaune|Bernard Bouchard, en 1820. Les souterrains de la forteresse deviennent les caves de la maison.|du-drap-au-vin-les-bouchard
c|Du drap des Alpes au vin de Bourgogne|Michel Bouchard, marchand drapier du Briançonnais, s'établit à Beaune en 1731. Son fils achète des vignes.|les-marchands-du-brianconnais
c|Chirurgiens de père en fils à Beaune|Trois générations de Morelot. En 1811, la fille du dernier épouse un Bouchard : le vin s'allie à la médecine.|une-dynastie-de-chirurgiens-a-beaune
c|Négociant en vin, peintre et décoré en 1912|Julien Bouchard reçoit la Légion d'honneur. Sa femme est la petite-fille d'un miniaturiste de Bordeaux.|julien-bouchard-negociant-et-peintre
c|Une naissance à Smyrne, vers 1690|Marie-Madeleine Dagoty, fille d'un capitaine de Marseille : la seule de l'arbre en terre ottomane.|smyrne-vers-1690
c|Un pionnier de l'image en couleurs|Jacques-Fabien Gautier-Dagoty imprime au XVIIIe siècle des planches d'anatomie d'un réalisme saisissant.|l-anatomie-en-couleurs
c|Un Dagoty a peint Marie-Antoinette|Jean-Baptiste André, « le Chevalier Dagoty ». Sa gouache de la chambre de la reine est à Versailles.|une-dynastie-d-artistes
c|De la porcelaine pour l'impératrice Joséphine|Pierre-Louis Dagoty dirige sa manufacture. En 1817, il livre un service au président américain Monroe.|dagoty-porcelainier-de-l-imperatrice
c|Né à Florence, miniaturiste à Bordeaux|Pierre-Édouard Dagoty, premier prix de peinture à 18 ans, devient le plus recherché de la ville.|de-florence-a-bordeaux-le-miniaturiste
o|Du fer à cheval aux machines agricoles|Guillaume Marie Pennehouat est distingué en 1911 pour avoir diffusé les nouvelles méthodes de culture.|du-marechal-ferrant-au-constructeur-agri
b|Nos ancêtres parlaient au moins cinq langues|Flamand à Dixmude, picard près de Lille, breton à Lanrivain, français à Paris, italien à Florence.|cinq-langues-dans-un-arbre
b|Sept familles, un seul rendez-vous : Paris|Venues de Flandre, de Bourgogne, de Normandie ou de Bretagne, elles y arrivent toutes entre 1880 et 1930.|sept-lignees-vers-paris
c|Engagé à 18 ans, chef de bataillon à 22|Josse Benjamin Lepoutre part en 1791. Il sert vingt-trois ans sous la République et l'Empire.|deux-fils-du-depute-dans-les-armees-de-l
c|Un « lieutenant » qui n'était pas militaire|Autour de Lille, le lieutenant était l'adjoint du bailli, l'homme du seigneur. L'arbre en compte plusieurs.|lieutenants-et-sergents-des-titres-tromp
o|Mécanicien d'avions dès 1913|Paul Pennehouat, grand-père d'Olivier, est appelé au 1er groupe d'aviation quand tout commence.|mecanicien-d-aviation-en-1914-1918
o|Une nourrice de la famille à la cour|Marie Madeleine Bonnet, femme de Charles Rabourdin, avait nourri Madame Élisabeth, sœur de Louis XVI.|deux-freres-guillotines-sous-la-terreur
o|Un cousin pilote de guerre en 1915|Pierre Besnier est breveté en août 1915. Gabriel Certain le regardait comme un grand frère.|pierre-besnier-pilote-de-reconnaissance
o|Père et fils sous les drapeaux en 1918|Joseph Henri Certain est artilleur depuis 1914. Son fils Gabriel monte au front le 3 mai 1918.|la-grande-guerre-des-certain
c|Fils d'un filateur, il devient colonel|Joseph Bonami Lepoutre, arrière-grand-père de Carole, préfère Saint-Cyr à l'usine de Roubaix.|un-colonel-saint-cyrien
c|Une ancêtre serait morte à Canterbury|Catherine Desreumaux, née à Halluin vers 1590. C'est la seule que l'on connaisse en Angleterre.|une-aieule-morte-a-canterbury
b|Près d'un métier sur deux tient à la terre|Fermiers, laboureurs, vignerons, meuniers. Viennent ensuite les charges locales, le commerce et le textile.|que-faisaient-ils-cinq-siecles-de-metier
b|Le métier des femmes était rarement écrit|Les registres disaient « fille de » ou « épouse de ». Sur 379 métiers étudiés, 31 seulement sont les leurs.|fileuses-censieres-et-maitresse-de-poste
c|Fermier d'une abbaye au XVIe siècle|Matthieu de Roulers louait ses terres à l'abbaye de Marquette. L'arbre compte 86 fermiers de ce genre.|la-cense-ferme-close-des-campagnes-lillo
c|Un relais de poste de plus de trente chevaux|À Pont-à-Marcq, les Mauroy fournissent des montures aux courriers. Carole descend de Jeanne Mauroy.|les-maitres-de-poste-de-pont-a-marcq
c|Un ancêtre commun avec Charles de Gaulle ?|Michel Coisne, né en 1524, serait aussi l'ancêtre du général, d'après un arbre du Nord. À confirmer.|un-ancetre-commun-avec-charles-de-gaulle
c|Bourgeois de Lille, un titre qui s'achetait|Ou que l'on héritait de son père, souvent l'année du mariage. Une vingtaine d'ancêtres l'ont porté.|bourgeois-de-lille-par-naissance-ou-par-
b|Au moins douze meuniers dans la famille|À Linselles, à Croix, à Wattrelos, dans le Drouais et en Essonne.|les-moulins-de-la-famille
c|Le plus ancien Lepoutre était brasseur|Jean Lepoutre (1482-1565), « fermier, brasseur ». En Flandre, la bière était la boisson ordinaire.|brasseurs-cabaretiers-et-aubergistes
c|Quatre générations de couvreurs de paille|Les Dazin couvrent les toits de chaume de Gommegnies, avant de partir pour les fabriques de Roubaix.|des-toits-de-chaume-aux-fabriques-de-rou
o|Vingt-deux vignerons aux portes de Paris|À Conflans, Andrésy et Maurecourt, les ancêtres d'Olivier cultivent la vigne pendant deux siècles.|vignerons-de-conflans-et-d-andresy
o|Au service de la chapelle du roi ?|Éloy Hure, mort à Conflans en 1680, est dit « boulanger, sommelier ordinaire de la Chapelle du Roy ».|eloy-hure-au-service-de-la-chapelle-du-r
o|Le procureur fiscal ne parlait pas d'impôts|C'était le procureur du village. Nicolas Rabourdin, dans l'Essonne, a tenu ce rôle.|le-procureur-fiscal-ministere-public-du-
c|Un doyen qui écrivait ses rapports en vers|Louis-Romain Morelot a dirigé la faculté de droit de Dijon pendant vingt-cinq ans.|le-doyen-morelot-juriste-dijonnais
c|Du marchand boucher au procureur|À Brantôme, en Périgord, les Cuginaud s'élèvent peu à peu, avant de partir pour Bordeaux.|les-cuginaud-de-brantome-a-bordeaux
o|Un confiseur spécialiste du cotignac|Jules Rabourdin, fils du maire d'Orléans, s'installe rue Bannier vers 1890. Le cotignac est une gelée de coings.|le-cotignac-d-orleans
o|Un fermier à la tête de la Caisse d'épargne|Eugène Besnard quitte sa ferme d'Allainville pour Dreux, où il devient aussi conseiller municipal.|un-fermier-a-la-caisse-d-epargne-de-dreu
o|Il taxait les marchandises à l'entrée de la ville|Auguste Boncors est receveur de l'octroi à Rostrenen, en Bretagne. Sa femme est fille d'aubergiste.|receveur-de-l-octroi-a-rostrenen
o|Gendarme à cheval à 700 km de son village|Michel Fery, né en Haute-Saône en 1805, épouse une cafetière de Mûr-de-Bretagne.|un-gendarme-franc-comtois-en-bretagne
c|Il gouvernait l'eau de la plaine de l'Yser|Louis van Woumen dirige les wateringues. Sa sœur, née un jour après lui, est sans doute sa jumelle.|gouverner-l-eau-les-van-woumen-et-les-wa
c|Jean le Riche, fils de Jean le Riche|Dans le Nord, les surnoms se transmettent : le Vieux, l'Aîné, le Jeune, ou « le Bourlut » vers 1415.|le-riche-l-aine-le-bourlut-surnoms-et-so
b|Vingt et un hommes s'appellent Josse|C'est un saint du Nord, un prince breton devenu ermite. À Conflans, on trouve plutôt des Maclou.|josse-maclou-liphard-les-saints-du-pays-
c|Seigneurs et dames, mais pas nobles|Aux XVe et XVIe siècles, quelques ancêtres possèdent un petit fief. Le titre vient de la terre.|seigneurs-et-dames-de-petits-fiefs
c|Un connétable d'arbalétriers|Adrien Castel, né en 1610 dans une famille de Roubaix. Les villes de Flandre avaient leurs confréries de tireurs.|un-connetable-d-arbaletriers
o|Compagnon d'arches au pont de Pontoise|Louis Marcellin Jollivet accumule les métiers de la rivière : charretier de bateaux, puis éclusier.|compagnon-d-arches-au-pont-de-pontoise
c|Palo commandait un pétrolier de 414 mètres|Gérard van Hille et le « Pierre Guillaumat », sorti en 1977 des chantiers de Saint-Nazaire.|palo-commandant-du-plus-gros-petrolier-d
o|Un cousin de Jean-Jacques Rousseau ?|Olivier a des Rousseau parmi ses ancêtres, mais aucun document ne les relie au philosophe né à Genève.|jean-jacques-rousseau-est-il-un-cousin
c|Un cardinal parmi les cousins ?|Selon des arbres en ligne, un couple de Roubaix, vers 1580, serait l'ancêtre de Carole et du cardinal Liénart.|deux-cardinaux-et-un-patron-de-presse-pa`.split("\n").map(l => { const [cote, titre, texte, recit] = l.split("|"); return { cote, titre, texte, recit }; });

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
