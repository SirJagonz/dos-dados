// 44 · La Posada Yokai: criados en el camino, faroles donde se cruzan y un oni que cobra tributo. Reglas y rival automático.
import { baraja, barajaCon, ent } from './azar.js';
export const MER = ['arroz', 'té', 'seda'], CLAN = ['Agua', 'Monte', 'Embusteros', 'Trastos', 'Ánimas'], TOPE = 5, TOPEK = 3, RONDAS = 12;
// lugares del camino: 0-2 dan mercancía al terminar de colocar; los demás son acciones
export const LUG = [
  { n: 'Arrozal', tx: 'Coges 1 arroz.' }, { n: 'Jardín de té', tx: 'Coges 1 té.' }, { n: 'Telar', tx: 'Coges 1 seda.' },
  { n: 'Recibidor', tx: 'Haces pasar al yokai que espera en tu puerta, pagando lo que pide.' }, { n: 'Mercado', tx: 'Cambias las veces que quieras: 2 iguales por 1 distinta, 3 iguales por 1 koban o 1 koban por 2 iguales.' },
  { n: 'Puente de la niebla', tx: 'Mueves uno de tus faroles a otra carta del centro que no tenga farol.' }, { n: 'Taller de amuletos', tx: 'Una vez: 2 iguales dan 1 amuleto; 4 iguales, 3; 1 koban, 2; 2 koban, 4.' },
  { n: 'Carreta', tx: 'Te llevas la primera carta del mazo de mercancías.' }, { n: 'Santuario', tx: 'Destapas el primer yokai del mazo: puede pasar, esperar en tu puerta o irse.' }];
export const ACC = { recibe: 3, cambia: 4, niebla: 5, taller: 6, carreta: 7, santu: 8 };
const Y = (n, cl, w, tx, ...c) => ({ n, cl, w, tx, c });
// cada yokai sale en dos cartas: [arroz, té, seda, koban, puntos]
export const YOK = [
  Y('Kappa', 0, 'm0', 'Cada Arrozal te da 1 arroz más.', [0, 2, 1, 0, 2], [0, 2, 1, 1, 4]), Y('Amabie', 0, 'm1', 'Cada Jardín de té te da 1 té más.', [1, 0, 2, 0, 2], [2, 0, 1, 1, 4]),
  Y('Umibozu', 0, 'm2', 'Cada Telar te da 1 seda más.', [2, 1, 0, 0, 2], [1, 2, 0, 1, 4]), Y('Ningyo', 0, 'cesta', 'Al llegar trae 1 arroz, 1 té y 1 seda.', [0, 0, 3, 0, 1], [0, 2, 1, 1, 3]),
  Y('Tengu', 1, 'tengu', 'Tus criados pueden ir también al lugar donde está el oni.', [1, 1, 1, 0, 3], [2, 1, 2, 0, 5]), Y('Yamauba', 1, 'libra', 'No pagas tributo al oni.', [2, 0, 1, 0, 1], [1, 2, 0, 1, 4]),
  Y('Kodama', 1, 'd0', 'Los yokai te cuestan 1 arroz menos.', [1, 1, 1, 0, 1], [2, 2, 1, 0, 2]), Y('Daidarabotchi', 1, 'plantas', 'Al final, 2 puntos más por cada planta llena.', [2, 0, 1, 1, 2], [3, 1, 1, 0, 2]),
  Y('Kitsune', 2, 'zorro', 'Una vez por ronda cambias 1 mercancía por otra.', [1, 1, 1, 0, 2], [1, 2, 2, 0, 4]), Y('Tanuki', 2, 'hoja', 'Una vez por ronda cambias 2 mercancías iguales por 1 koban.', [1, 2, 0, 0, 1], [2, 1, 2, 0, 3]),
  Y('Nekomata', 2, 'gato', 'Una vez por ronda haces pasar al yokai de tu puerta sin ir al Recibidor.', [0, 1, 2, 0, 1], [1, 1, 1, 1, 3]), Y('Jorogumo', 2, 'roba', 'Al llegar le quita al rival 1 arroz, 1 té y 1 seda, y te los da.', [0, 2, 2, 0, 1], [1, 0, 2, 1, 2]),
  Y('Kasa-obake', 3, 'd1', 'Los yokai te cuestan 1 té menos.', [1, 1, 1, 0, 1], [1, 2, 2, 0, 2]), Y('Chochin', 3, 'taller', 'El Taller te da 1 amuleto más.', [1, 0, 2, 0, 1], [1, 2, 2, 0, 3]),
  Y('Bakezori', 3, 'sandalia', 'Una vez por ronda mueves un farol tuyo a una carta vecina sin farol.', [2, 0, 1, 0, 1], [3, 1, 1, 0, 3]), Y('Biwa', 3, 'clanes', 'Al final, 1 punto por cada clan distinto en tu posada.', [0, 2, 1, 0, 0], [0, 1, 2, 1, 2]),
  Y('Yuki-onna', 4, 'd2', 'Los yokai te cuestan 1 seda menos.', [1, 1, 1, 0, 1], [2, 1, 2, 0, 2]), Y('Zashiki', 4, 'suerte', 'Al empezar cada ronda coges 1 mercancía de la que menos tengas.', [1, 1, 1, 0, 0], [1, 3, 1, 0, 2]),
  Y('Rokurokubi', 4, 'cuello', 'Cada carta de mercancías te da 1 más, de la que menos tengas.', [2, 1, 1, 0, 1], [1, 1, 1, 1, 2]), Y('Hitodama', 4, 'animas', 'Al final, 1 punto por cada ánima de tu posada, contándola.', [0, 1, 2, 0, 0], [2, 1, 0, 1, 2])];
export const yo = id => YOK[id >> 1], coste = id => YOK[id >> 1].c[id & 1], vale = id => coste(id)[4];
// cartas de mercancías: [arroz, té, seda, koban, amuletos]
export const GEN = [[2, 0, 0, 0, 0], [2, 0, 0, 0, 0], [0, 2, 0, 0, 0], [0, 2, 0, 0, 0], [0, 0, 2, 0, 0], [0, 0, 2, 0, 0], [1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [1, 0, 1, 0, 0], [1, 0, 1, 0, 0], [0, 1, 1, 0, 0], [0, 1, 1, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 1, 0], [0, 0, 0, 1, 0], [0, 0, 0, 1, 0], [0, 0, 0, 1, 0], [1, 0, 0, 0, 1], [0, 1, 0, 0, 1], [0, 0, 1, 0, 1]];
// tributos: mercancías (o koban en el último) y, en su lugar, amuletos
export const TRIB = [{ m: 1, a: 1 }, { m: 2, a: 1 }, { m: 3, a: 2 }, { k: 1, a: 3 }];
export const TALLER = [{ i: 2, a: 1 }, { i: 4, a: 3 }, { k: 1, a: 2 }, { k: 2, a: 4 }];
export const ESQ = [0, 4, 8, 12], enfrente = i => (i < 4 ? 12 - i : i < 8 ? 20 - i : i < 12 ? 12 - i : 20 - i); // el camino, en el sentido del reloj desde la esquina de arriba a la izquierda
export const linea = i => (i < 4 ? ['c', i - 1] : i < 8 ? ['f', i - 5] : i < 12 ? ['c', 11 - i] : ['f', 15 - i]), vecinas = i => [i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter(q => q >= 0 && q < 9);
const suma = l => l[0] + l[1] + l[2];

export function inicia(z, emp) {
  const p = { z, fase: 'pone', emp, ini: emp, turno: emp, ronda: 0, oni: 0, cam: [], cen: [], my: [], dy: [], mg: [], dg: [], cri: [[], []], far: [[], []], j: [0, 1].map(s => ({ m: [2, 2, 2], k: 1, a: s === emp ? 3 : 4, pl: [[], [], []], pu: null })), debe: [0, 0], pend: null, usos: null, rev: null, trib: null, ev: null, rel: [[], []], gana: null };
  let l; do l = baraja(p, [0, 0, 1, 1, 2, 2, 3, 4, 5, 6, 7, 8]); while ([0, 1, 2].some(i => l[i] < 3 && l[i] === l[8 - i]) || [3, 4, 5].some(i => l[i] < 3 && l[i] === l[14 - i]));
  for (let i = 0, n = 0; i < 16; i++) p.cam.push(i % 4 ? l[n++] : -1);
  p.my = baraja(p, Array.from({ length: YOK.length * 2 }, (_, i) => i)); p.mg = baraja(p, GEN.map((_, i) => i)); const t = baraja(p, [1, 1, 1, 1, 0, 0, 0, 0, 0]); for (const y of t) p.cen.push(y ? { y: p.my.pop() } : { g: p.mg.pop() }); ronda(p); return p;
}
const sacaY = p => { if (!p.my.length) { p.my = baraja(p, p.dy); p.dy = []; } return p.my.pop(); }, sacaG = p => { if (!p.mg.length) { p.mg = baraja(p, p.dg); p.dg = []; } return p.mg.pop(); };
export const todos = j => [...j.pl[0], ...j.pl[1], ...j.pl[2]];
export const don = (j, w) => { let n = 0; for (const f of j.pl) for (const id of f) if (YOK[id >> 1].w === w) n++; return n; };
export const precio = (j, id) => { const c = coste(id); return [0, 1, 2].map(i => Math.max(0, c[i] - don(j, 'd' + i))).concat(c[3]); };
export const paga = (j, id) => { const c = precio(j, id); return c[0] <= j.m[0] && c[1] <= j.m[1] && c[2] <= j.m[2] && c[3] <= j.k; };
const menor = j => { let b = 0; for (const i of [1, 2]) if (j.m[i] < j.m[b]) b = i; return b; };
// ---- ronda: el oni avanza; en las esquinas cobra
function ronda(p) {
  p.oni = (p.oni + 1) % 16; p.cri = [[], []]; p.far = [[], []]; p.pend = p.usos = p.rev = null; p.trib = null;
  if (p.oni % 4 === 0) { const n = p.oni ? p.oni / 4 - 1 : 3; p.trib = n; p.fase = 'tributo'; p.debe = [1, 1]; for (const s of [0, 1]) p.debe[s] = forzoso(p, s, n) ? 0 : 1; if (!p.debe[0] && !p.debe[1]) cobrado(p); return; }
  empieza(p);
}
function empieza(p) { p.trib = null; p.ronda++; if (p.ronda > 1) p.ini = 1 - p.ini; p.fase = 'pone'; p.turno = p.ini; for (const j of p.j) for (let i = don(j, 'suerte'); i > 0; i--) { const b = menor(j); if (j.m[b] < TOPE) j.m[b]++; } }
function cobrado(p) { if (p.oni === 0) { acaba(p); return; } p.oni++; empieza(p); }
// lo que se paga sin elegir: exento, no llega, o solo hay una manera
function forzoso(p, s, n) {
  const j = p.j[s], t = TRIB[n], pon = q => { p.rel[s] = [{ t: 'tributo', ...q }]; return true; }; if (don(j, 'libra')) return pon({ libra: 1 });
  const conM = t.m ? suma(j.m) >= t.m : j.k >= t.k, conA = j.a >= t.a; if (conM && conA) return false;
  if (conA) { j.a -= t.a; return pon({ a: t.a }); } if (!conM) { const a = j.a, m = t.m ? suma(j.m) : 0; j.a = 0; if (t.m) j.m = [0, 0, 0]; return pon({ a, m }); }
  if (t.k) { j.k -= t.k; return pon({ k: t.k }); } if (suma(j.m) === t.m) { j.m = [0, 0, 0]; return pon({ m: t.m }); } return false;
}
// ---- colocar
export function puedePoner(p, s, i) { return i % 4 !== 0 && (i !== p.oni || don(p.j[s], 'tengu') > 0) && !p.cri[0].includes(i) && !p.cri[1].includes(i) && !p.cri[1 - s].includes(enfrente(i)); }
export const sitios = (p, s) => { const r = []; for (let i = 0; i < 16; i++) if (puedePoner(p, s, i)) r.push(i); return r; };
export function cruces(l) { const c = new Set(), f = new Set(); for (const i of l) { const [t, n] = linea(i); (t === 'c' ? c : f).add(n); } const r = []; for (const y of f) for (const x of c) r.push(y * 3 + x); return r.sort((a, b) => a - b); }
// ---- actuar
const apunta = (p, s, e) => { p.rel[s].push(e); p.ev = { s, ...e }; };
function coge(p, s, g) { const j = p.j[s], c = GEN[g], m = [c[0], c[1], c[2]]; for (let i = 0; i < 3; i++) j.m[i] += c[i]; j.k += c[3]; j.a += c[4]; for (let i = don(j, 'cuello'); i > 0; i--) { const b = menor(j); j.m[b]++; m[b]++; } p.dg.push(g); return { m, k: c[3], a: c[4] }; }
function abre(p) { // le toca actuar: recoge lo de los campos y la carreta
  const s = p.turno, j = p.j[s], m = [0, 0, 0]; p.fase = 'actua'; p.rel[s] = []; p.pend = []; let car = 0;
  for (const i of p.cri[s]) { const l = p.cam[i]; if (l < 3) m[l] += 1 + don(j, 'm' + l); else if (l === 7) car = 1; else p.pend.push(l); }
  for (let i = 0; i < 3; i++) j.m[i] += m[i]; if (suma(m)) apunta(p, s, { t: 'coge', m, k: 0, a: 0 }); if (car) apunta(p, s, { t: 'carreta', ...coge(p, s, sacaG(p)) });
  p.usos = { zorro: don(j, 'zorro'), hoja: don(j, 'hoja'), gato: don(j, 'gato'), sandalia: don(j, 'sandalia') }; sigue(p);
}
function invita(p, s, id, f) { const j = p.j[s], c = precio(j, id); for (let i = 0; i < 3; i++) j.m[i] -= c[i]; j.k -= c[3]; j.pl[f].push(id); const w = yo(id).w; if (w === 'cesta') for (let i = 0; i < 3; i++) j.m[i]++; else if (w === 'roba') { const o = p.j[1 - s]; for (let i = 0; i < 3; i++) if (o.m[i]) { o.m[i]--; j.m[i]++; } } }
function sigue(p) { const s = p.turno; if (p.rev == null && opciones(p).length <= 1) termina(p, s); }
function termina(p, s) { const j = p.j[s]; for (let i = 0; i < 3; i++) j.m[i] = Math.min(TOPE, j.m[i]); j.k = Math.min(TOPEK, j.k); p.pend = p.usos = null; p.far[s] = []; if (s === p.ini) { p.turno = 1 - s; abre(p); } else if (p.j.some(q => todos(q).length >= 12)) acaba(p); else ronda(p); }
export function puntos(p, s) {
  const j = p.j[s], l = todos(j); let yok = 0, plantas = 0, dones = 0, llenas = 0, an = 0; const cl = new Set(); for (const id of l) { yok += vale(id); cl.add(yo(id).cl); if (yo(id).cl === 4) an++; }
  for (const f of j.pl) if (f.length === 4) { llenas++; plantas += bono(f); } dones += don(j, 'plantas') * 2 * llenas + don(j, 'clanes') * cl.size + don(j, 'animas') * an; return { amuletos: j.a, yokai: yok, plantas, dones, total: j.a + yok + plantas + dones };
}
export const bono = f => { if (f.length < 4) return 0; const n = new Set(f.map(id => yo(id).cl)).size; return n === 1 ? 5 : n === 4 ? 3 : 0; };
function acaba(p) { const a = puntos(p, 0).total, b = puntos(p, 1).total, r = s => p.j[s].k * 3 + suma(p.j[s].m), d = a - b || r(0) - r(1); p.fase = 'fin'; p.gana = d > 0 ? 0 : d < 0 ? 1 : -1; }
export const activos = p => (p.gana != null ? [] : p.fase === 'tributo' ? [0, 1].filter(s => p.debe[s]) : [p.turno]);
const cambioOk = (j, d, a) => ent(d, 0, 3) && ent(a, 0, 3) && d !== a && (d === 3 ? j.k >= 1 : j.m[d] >= (a === 3 ? 3 : 2)), libre = (p, a) => ent(a, 0, 8) && !p.far[0].includes(a) && !p.far[1].includes(a);
function cambia(j, d, a) { if (d === 3) { j.k--; j.m[a] += 2; } else if (a === 3) { j.m[d] -= 3; j.k++; } else { j.m[d] -= 2; j.m[a]++; } }
const gasta = (p, l) => { const i = p.pend.indexOf(l); if (i < 0) return false; p.pend.splice(i, 1); return true; };
const cabe = (j, f) => ent(f, 0, 2) && j.pl[f].length < 4;
function destino(p, s, id, a, ev) { // un yokai que se ofrece: pasa, espera o se va
  const j = p.j[s]; if (a.h === 'pasa') { if (!cabe(j, a.f) || !paga(j, id)) return false; invita(p, s, id, a.f); } else if (a.h === 'puerta') { if (j.pu != null) return false; j.pu = id; } else if (a.h === 'deja') p.dy.push(id); else return false; apunta(p, s, { ...ev, h: a.h, y: id, f: a.f }); return true;
}
export function aplica(p, a, s) {
  if (p.gana != null || !a || typeof a !== 'object' || !activos(p).includes(s)) return false; const j = p.j[s];
  if (p.fase === 'tributo') {
    if (a.t !== 'tributo') return false; const t = TRIB[p.trib];
    if (a.a) { if (j.a < t.a) return false; j.a -= t.a; p.rel[s] = [{ t: 'tributo', a: t.a }]; } else if (t.k) { if (j.k < t.k) return false; j.k -= t.k; p.rel[s] = [{ t: 'tributo', k: t.k }]; }
    else { if (!Array.isArray(a.m) || a.m.length !== 3 || !a.m.every((n, i) => ent(n, 0, j.m[i])) || suma(a.m) !== t.m) return false; for (let i = 0; i < 3; i++) j.m[i] -= a.m[i]; p.rel[s] = [{ t: 'tributo', m: t.m }]; }
    p.debe[s] = 0; if (!p.debe[0] && !p.debe[1]) cobrado(p); return true;
  }
  if (p.fase === 'pone') { if (a.t !== 'pone' || !ent(a.i, 0, 15) || !puedePoner(p, s, a.i)) return false; p.cri[s].push(a.i); p.ev = { s, t: 'pone', i: a.i }; if (p.cri[0].length + p.cri[1].length < 6) p.turno = 1 - s; else { p.far = [cruces(p.cri[0]), cruces(p.cri[1])]; p.turno = p.ini; abre(p); } return true; }
  if (p.rev != null) { if (a.t !== 'rev') return false; const id = p.rev; if (!destino(p, s, id, a, { t: 'rev' })) return false; p.rev = null; sigue(p); return true; }
  switch (a.t) {
    case 'farol': { const i = p.far[s].indexOf(a.c); if (i < 0) return false; const c = p.cen[a.c]; if (c.g != null) { apunta(p, s, { t: 'carta', c: a.c, ...coge(p, s, c.g) }); p.cen[a.c] = { y: sacaY(p) }; } else { if (!destino(p, s, c.y, a, { t: 'farol', c: a.c })) return false; p.cen[a.c] = { g: sacaG(p) }; } p.far[s].splice(i, 1); break; }
    case 'recibe': case 'gato': { const id = j.pu; if (id == null || !cabe(j, a.f) || !paga(j, id) || (a.t === 'gato' ? !p.usos.gato : !p.pend.includes(3))) return false; if (a.t === 'gato') p.usos.gato--; else gasta(p, 3); j.pu = null; invita(p, s, id, a.f); apunta(p, s, { t: 'recibe', y: id, f: a.f }); break; }
    case 'cambia': if (!p.pend.includes(4) || !cambioOk(j, a.d, a.a)) return false; cambia(j, a.d, a.a); apunta(p, s, { t: 'cambia', d: a.d, a: a.a }); break;
    case 'zorro': if (!p.usos.zorro || !ent(a.d, 0, 2) || !ent(a.a, 0, 2) || a.d === a.a || !j.m[a.d]) return false; p.usos.zorro--; j.m[a.d]--; j.m[a.a]++; apunta(p, s, { t: 'zorro', d: a.d, a: a.a }); break;
    case 'hoja': if (!p.usos.hoja || !ent(a.d, 0, 2) || j.m[a.d] < 2) return false; p.usos.hoja--; j.m[a.d] -= 2; j.k++; apunta(p, s, { t: 'hoja', d: a.d }); break;
    case 'niebla': case 'sandalia': { const i = p.far[s].indexOf(a.d); if (i < 0 || !libre(p, a.a) || (a.t === 'sandalia' && !vecinas(a.d).includes(a.a)) || (a.t === 'niebla' ? !p.pend.includes(5) : !p.usos.sandalia)) return false; if (a.t === 'niebla') gasta(p, 5); else p.usos.sandalia--; p.far[s][i] = a.a; apunta(p, s, { t: a.t, d: a.d, a: a.a }); break; }
    case 'taller': { const o = TALLER[a.o]; if (!ent(a.o, 0, 3) || !o || !p.pend.includes(6) || (o.i ? !ent(a.d, 0, 2) || j.m[a.d] < o.i : j.k < o.k)) return false; gasta(p, 6); if (o.i) j.m[a.d] -= o.i; else j.k -= o.k; const n = o.a + don(j, 'taller'); j.a += n; apunta(p, s, { t: 'taller', n }); break; }
    case 'santu': if (!gasta(p, 8)) return false; p.rev = sacaY(p); p.ev = { s, t: 'santu' }; return true;
    case 'fin': termina(p, s); return true;
    default: return false;
  }
  sigue(p); return true;
}
const filas = j => [0, 1, 2].filter(f => j.pl[f].length < 4), distintas = j => { const r = []; let v = 0; for (const f of filas(j)) { if (!j.pl[f].length) { if (v) continue; v = 1; } r.push(f); } return r; }; // plantas vacías: basta con una
export function opciones(p) {
  const s = p.turno, j = p.j[s], r = [], ofrece = (id, b) => { if (paga(j, id)) for (const f of distintas(j)) r.push({ ...b, h: 'pasa', f }); if (j.pu == null) r.push({ ...b, h: 'puerta' }); r.push({ ...b, h: 'deja' }); };
  if (p.fase === 'pone') return sitios(p, s).map(i => ({ t: 'pone', i })); if (p.fase !== 'actua') return r; if (p.rev != null) { ofrece(p.rev, { t: 'rev' }); return r; }
  for (const c of p.far[s]) { const q = p.cen[c]; if (q.g != null) r.push({ t: 'farol', c }); else ofrece(q.y, { t: 'farol', c }); }
  if (j.pu != null && paga(j, j.pu)) { const t = p.pend.includes(3) ? 'recibe' : p.usos.gato ? 'gato' : null; if (t) for (const f of distintas(j)) r.push({ t, f }); }
  if (p.pend.includes(4)) for (let d = 0; d < 4; d++) for (let a = 0; a < 4; a++) if (cambioOk(j, d, a)) r.push({ t: 'cambia', d, a });
  if (p.usos.zorro) for (let d = 0; d < 3; d++) if (j.m[d]) for (let a = 0; a < 3; a++) if (a !== d) r.push({ t: 'zorro', d, a }); if (p.usos.hoja) for (let d = 0; d < 3; d++) if (j.m[d] >= 2) r.push({ t: 'hoja', d });
  for (const t of ['niebla', 'sandalia']) if (t === 'niebla' ? p.pend.includes(5) : p.usos.sandalia) for (const d of p.far[s]) for (const a of t === 'niebla' ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : vecinas(d)) if (libre(p, a)) r.push({ t, d, a });
  if (p.pend.includes(6)) TALLER.forEach((o, i) => { if (o.i) { for (let d = 0; d < 3; d++) if (j.m[d] >= o.i) r.push({ t: 'taller', o: i, d }); } else if (j.k >= o.k) r.push({ t: 'taller', o: i }); });
  if (p.pend.includes(8)) r.push({ t: 'santu' }); r.push({ t: 'fin' }); return r;
}
// ---- rival automático: valora la posada, imagina el resto de la ronda y elige lo que mejor acaba
export const K = { mer: .55, koban: 1.45, igual: [0, .5, 1.7, 3.2], dist: [0, .7, 1.4, 2.1], m: .3, d: .32, tengu: .1, zorro: .34, hoja: .3, gato: .34, taller: .22, sandalia: .28, suerte: .42, cuello: .36, plantas: .5, animas: .22, puerta: .3, niega: .35, rival: .85, primero: .4 };
const clona = p => ({ ...p, cen: p.cen.slice(), my: p.my.slice(), dy: p.dy.slice(), mg: p.mg.slice(), dg: p.dg.slice(), cri: [p.cri[0].slice(), p.cri[1].slice()], far: [p.far[0].slice(), p.far[1].slice()], j: p.j.map(j => ({ ...j, m: j.m.slice(), pl: [j.pl[0].slice(), j.pl[1].slice(), j.pl[2].slice()] })), debe: p.debe.slice(), pend: p.pend && p.pend.slice(), usos: p.usos && { ...p.usos }, rel: [[], []] });
const imagina = (p, rnd) => { const q = clona(p); q.my = barajaCon(rnd, q.my); q.mg = barajaCon(rnd, q.mg); q.z = (rnd() * 4294967296) | 0; return q; };
const vm = (n, k, f) => k * f * (Math.min(n, 3) + .55 * Math.max(0, Math.min(n, TOPE) - 3)), vmer = (j, k, R) => { const f = .3 + .7 * Math.min(1, R / 3); return vm(j.m[0], k.mer, f) + vm(j.m[1], k.mer, f) + vm(j.m[2], k.mer, f) + k.koban * f * Math.min(TOPEK, j.k); };
const enFila = (f, k, R) => { const n = f.length; if (!n) return 0; const q = new Set(f.map(id => yo(id).cl)).size; if (n === 4) return bono(f); const pr = Math.min(1, R * .8 / (4 - n)); return pr * Math.max(q === 1 ? k.igual[n] : 0, q === n ? k.dist[n] : 0); };
function dones(j, id, k, R, p) { const w = yo(id).w; switch (w) { case 'm0': case 'm1': case 'm2': return k.m * R; case 'd0': case 'd1': case 'd2': return k.d * R; case 'libra': return TRIB.reduce((a, t, i) => a + (p.ronda <= (i + 1) * 3 ? t.a * .9 : 0), 0); case 'plantas': return Math.min(3, todos(j).length / 4 + R * k.plantas * .5) * 1.3; case 'clanes': return Math.min(5, new Set(todos(j).map(i => yo(i).cl)).size + R * .25); case 'animas': return todos(j).filter(i => yo(i).cl === 4).length + k.animas * R; case 'cesta': case 'roba': return 0; default: return k[w] * R; } }
const llega = (id, k) => (yo(id).w === 'cesta' ? 3 * k.mer : yo(id).w === 'roba' ? 4 * k.mer : 0);
function gana(p, s, id, k, R) { const j = p.j[s]; let b = -1; for (const f of distintas(j)) { const v = enFila([...j.pl[f], id], k, R) - enFila(j.pl[f], k, R); if (v > b) b = v; } return vale(id) + dones(j, id, k, R, p) + b + llega(id, k); }
const cuesta = (j, id, k) => { const c = precio(j, id); return (c[0] + c[1] + c[2]) * k.mer * .9 + c[3] * k.koban; }, falta = (j, id, ex) => { const c = precio(j, id); let f = Math.max(0, c[3] - j.k) * 1.6; for (let i = 0; i < 3; i++) f += Math.max(0, c[i] - j.m[i] - (ex ? ex[i] : 0)); return f; };
const oferta = (p, s, id, k, R, ex) => { const j = p.j[s], f = falta(j, id, ex), n = gana(p, s, id, k, R) - cuesta(j, id, k); return Math.max(n * (f === 0 ? .95 : f <= 1 ? .42 : f <= 2 ? .15 : 0), j.pu == null ? Math.max(0, n * .28 * Math.min(1, R / 3)) : 0, 0); };
const vgen = (g, k) => { const c = GEN[g]; return (c[0] + c[1] + c[2]) * k.mer + c[3] * k.koban + c[4]; }, vtaller = (j, k) => { let b = 0; const e = don(j, 'taller'); TALLER.forEach(o => { if (o.i ? Math.max(...j.m) >= o.i : j.k >= o.k) b = Math.max(b, o.a + e - (o.i ? o.i * k.mer * .85 : o.k * k.koban * .75)); }); return b; };
function lado(p, s, k) {
  const j = p.j[s], R = p.gana != null ? 0 : RONDAS - p.ronda; if (p.gana != null) return puntos(p, s).total + (j.k * 3 + suma(j.m)) * .01; let v = j.a + vmer(j, k, R); for (const f of j.pl) { v += enFila(f, k, R); for (const id of f) v += vale(id) + dones(j, id, k, R, p); }
  if (j.pu != null) v += k.puerta + Math.max(0, gana(p, s, j.pu, k, R) - cuesta(j, j.pu, k)) * (falta(j, j.pu) ? .22 : .32) * Math.min(1, R / 3);
  if (p.fase === 'actua' && p.turno === s) { for (const c of p.far[s]) { const q = p.cen[c]; v += q.g != null ? vgen(q.g, k) * .9 : oferta(p, s, q.y, k, R) * .9; } if (p.pend.includes(3) && j.pu != null) v += oferta(p, s, j.pu, k, R) * .6; if (p.pend.includes(4)) v += .25; if (p.pend.includes(5) && p.far[s].length) v += .3; if (p.pend.includes(6)) v += vtaller(j, k) * .9; if (p.pend.includes(8)) v += 1; if (p.rev != null) v += oferta(p, s, p.rev, k, R) * .9; if (p.usos.gato && j.pu != null) v += oferta(p, s, j.pu, k, R) * .5; v += (p.usos.hoja ? .2 : 0) + (p.usos.zorro ? .15 : 0); }
  else if (p.fase === 'actua' && p.far[s].length) for (const c of p.far[s]) { const q = p.cen[c]; v += (q.g != null ? vgen(q.g, k) : oferta(p, s, q.y, k, R)) * .85; } return v;
}
const mide = (p, s, k) => (p.gana != null ? (p.gana === s ? 25 : p.gana < 0 ? 0 : -25) : 0) + lado(p, s, k) - lado(p, 1 - s, k) * (p.gana != null ? 1 : k.rival);
// cuánto vale mandar un criado a cada lugar
function sitiosValor(p, s, k) {
  const j = p.j[s], R = RONDAS - p.ronda, ex = [0, 0, 0]; for (const i of p.cri[s]) if (p.cam[i] < 3) ex[p.cam[i]] += 1 + don(j, 'm' + p.cam[i]); const cen = p.cen.map(q => (q.g != null ? vgen(q.g, k) + don(j, 'cuello') * k.mer : oferta(p, s, q.y, k, R, ex)));
  const base = l => (l < 3 ? k.mer * (1 + don(j, 'm' + l)) * (j.m[l] >= TOPE - 1 ? .5 : j.m[l] < 2 ? 1.25 : 1) : l === 3 ? (j.pu != null ? oferta(p, s, j.pu, k, R, ex) * .9 : .1) : l === 4 ? .35 + .08 * suma(j.m) : l === 5 ? .55 : l === 6 ? Math.max(.1, vtaller(j, k)) : l === 7 ? 1.25 : .9 + Math.min(.5, suma(j.m) * .08)), mias = p.cri[s], ya = cruces(mias);
  return i => { let v = base(p.cam[i]); const [t, n] = linea(i), nue = cruces([...mias, i]); for (const c of nue) if (!ya.includes(c)) v += cen[c]; if (mias.length < 2) { const l = t === 'c' ? [n, n + 3, n + 6] : [n * 3, n * 3 + 1, n * 3 + 2], q = l.filter(c => !nue.includes(c)).map(c => cen[c]).sort((a, b) => b - a); v += (mias.length ? .3 : .62) * (q[0] || 0) + .2 * (q[1] || 0); } return v; };
}
function coloca(p, k, rnd, ruido) { const s = p.turno, f = sitiosValor(p, s, k), g = k.niega ? sitiosValor(p, 1 - s, k) : null; let mj = null, mv = -1e9; for (const i of sitios(p, s)) { const v = f(i) + (g && p.cri[1 - s].length < 3 && puedePoner(p, 1 - s, i) ? k.niega * g(i) : 0) + (rnd() - .5) * ruido; if (v > mv) { mv = v; mj = i; } } return { t: 'pone', i: mj }; }
function obra(p, k, rnd, ruido) { const s = p.turno, q0 = mide(p, s, k); let mj = null, mv = -1e9; for (const a of opciones(p)) { const q = clona(p); aplica(q, a, s); const nulo = a.t === 'fin' ? 0 : a.t === 'santu' ? .05 : null, v = (nulo != null ? nulo : mide(q.turno === s && q.fase === 'actua' ? q : q, s, k) - q0 + (q.fase !== 'actua' || q.turno !== s ? ajuste(p, q, s, k) : 0)) + (a.t === 'fin' ? -.02 : rnd() * ruido); if (v > mv) { mv = v; mj = a; } } return mj; }
// si la jugada cierra el turno, el estado siguiente ya no se puede comparar: se mide solo lo propio
const ajuste = (p, q, s, k) => -(mide(q, s, k) - mide(p, s, k)) + (lado({ ...q, fase: 'pone', gana: null }, s, k) - lado({ ...p, fase: 'pone', gana: null }, s, k));
export function tributo(p, s) { const j = p.j[s], t = TRIB[p.trib], R = RONDAS - p.ronda; if (t.k) return j.k >= t.k ? { t: 'tributo' } : { t: 'tributo', a: 1 }; const m = [0, 0, 0], r = j.m.slice(); for (let n = 0; n < t.m; n++) { const b = r.indexOf(Math.max(...r)); r[b]--; m[b]++; } if (suma(j.m) < t.m || (j.a >= t.a && t.m * K.mer * (R > 3 ? 1.15 : .8) > t.a)) return { t: 'tributo', a: 1 }; return { t: 'tributo', m }; }
const simple = (q, k, rnd, ruido) => (q.fase === 'tributo' ? tributo(q, activos(q)[0]) : q.fase === 'pone' ? coloca(q, k, rnd, ruido) : obra(q, k, rnd, ruido));
function sigueHasta(q, k, rnd, ruido, r) { let n = 0; while (q.gana == null && q.ronda < r && n++ < 120) { const s = activos(q)[0]; if (!aplica(q, simple(q, k, rnd, ruido), s)) break; } return q; }
export const NORMAL = { n: 2, r: 2.2 }; // el nivel medio ensaya dos veces cada jugada y se equivoca un poco
export function bot(p, s, nivel, rnd = Math.random, k = K, ms = 550) {
  if (p.fase === 'tributo') return tributo(p, s); if (nivel < 1) return p.fase === 'pone' ? coloca(p, { ...k, niega: 0 }, rnd, .8) : obra(p, k, rnd, .25);
  const fin = Date.now() + ms, vueltas = nivel < 2 ? NORMAL.n : 400, ruidoN = nivel < 2 ? NORMAL.r : 0; let ops; if (p.fase === 'pone') { const f = sitiosValor(p, s, k), g = sitiosValor(p, 1 - s, k); ops = sitios(p, s).map(i => [f(i) + k.niega * g(i), { t: 'pone', i }]).sort((a, b) => b[0] - a[0]).slice(0, 8); } else ops = opciones(p).map(a => [0, a]); if (ops.length === 1) return ops[0][1];
  const o = ops.map(q => ({ pre: q[0], a: q[1], v: 0, n: 0 })); let vivos = o; const rr = p.ronda + 1;
  for (let i = 0; i < vueltas && Date.now() < fin; i++) { const w = imagina(p, rnd); for (const e of vivos) { const q = clona(w); if (!aplica(q, e.a, s)) { e.v -= 50; e.n++; continue; } sigueHasta(q, k, rnd, p.fase === 'pone' ? .8 : .25, rr); e.v += mide(q, s, k); e.n++; } if (i % 8 === 7 && vivos.length > 3) vivos = vivos.slice().sort((a, b) => b.v / b.n - a.v / a.n).slice(0, Math.max(3, Math.ceil(vivos.length * .7))); }
  for (const e of vivos) e.v = e.v / e.n + rnd() * ruidoN; return vivos.sort((a, b) => b.v - a.v)[0].a;
}
