// 43 · La Guerra del Desván: juguetes que salen de un baúl y luchan por diez alfombras. Reglas y rival automático.
import { baraja, barajaCon, ent } from './azar.js';
// n fichas; r regla de la casa (siempre); t maniobra especial
export const JUG = [
  { n: 'Soldadito', f: 6, tx: 'Puedes tener dos en el suelo. Cuando uno sale o maniobra, el otro también puede maniobrar.', r: 'dos' }, { n: 'Cascanueces', f: 4, tx: 'Quien lo ataca desde al lado pierde también una ficha.', r: 'espina' }, { n: 'Caballo balancín', f: 4, tx: 'Carga: da un paso y ataca.', t: 'carga' }, { n: 'Tirachinas', f: 4, tx: 'Tiro: ataca a dos casillas justas. No ataca de cerca.', t: 'tiro', no: 1 }, { n: 'Cañón de corcho', f: 4, tx: 'Cañonazo: ataca a dos casillas en línea recta, sin nada en medio.', t: 'canon' },
  { n: 'Osito', f: 4, tx: 'Solo lo ataca un juguete con dos fichas o más.', r: 'duro' }, { n: 'Peonza', f: 4, tx: 'Embestida: gira una o dos casillas en línea recta y golpea a la siguiente. No ataca de otra forma.', t: 'embiste', no: 1 }, { n: 'Avioneta', f: 5, tx: 'Vuelo: se mueve dos casillas pasando por encima de todo.', t: 'vuela' }, { n: 'Mono de platillos', f: 5, tx: 'Redoble: otro juguete tuyo a una o dos casillas da un paso, y después puede darlo el mono.', t: 'redoble' }, { n: 'Tamborilero', f: 5, tx: 'Toque de ataque: otro juguete tuyo a una o dos casillas ataca a uno de al lado.', t: 'toque' },
  { n: 'Robot de cuerda', f: 5, tx: 'Tras su maniobra puede gastar una ficha de su pila para hacer otra.', r: 'robot' }, { n: 'Matrioska', f: 5, tx: 'Cuando pierde una ficha, vuelve a tu caja en vez de salir del juego.', r: 'vuelve' }, { n: 'Caja sorpresa', f: 5, tx: 'Sale al suelo junto a cualquier juguete tuyo.', r: 'salta' }, { n: 'Tren de hojalata', f: 5, tx: 'Después de atacar puede dar un paso.', r: 'tren' }, { n: 'Bailarina', f: 4, tx: 'Cuando ataca o toma una alfombra, sacas otra ficha del baúl.', r: 'baila' }];
export const LLAVE = 15, META = 6, TOPE = 26, DIR = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const HEX = []; for (let r = -3; r <= 3; r++) for (let q = -3; q <= 3; q++) if (Math.abs(q + r) <= 3) HEX.push([q, r]);
const IX = new Map(HEX.map(([q, r], i) => [q + ',' + r, i])), en = (q, r) => IX.get(q + ',' + r) ?? -1;
export const VEC = HEX.map(([q, r]) => DIR.map(([a, b]) => en(q + a, r + b))), dist = (a, b) => { const [q, r] = HEX[a], [t, u] = HEX[b]; return (Math.abs(q - t) + Math.abs(r - u) + Math.abs(q + r - t - u)) / 2; };
export const D2 = HEX.map((_, a) => HEX.map((_, b) => b).filter(b => dist(a, b) === 2)), VE = VEC.map(l => l.filter(i => i >= 0));
export const ALF = [[-2, 2], [0, 2], [0, -2], [2, -2], [-3, 1], [3, -1], [-1, 0], [1, 0], [-1, -2], [1, 2]].map(([q, r]) => en(q, r));
const TURNOS = [0, 1, 1, 0, 0, 1, 1, 0];

export function inicia(z, emp) {
  const p = { z, fase: 'elige', emp, turno: emp, ofe: [], uni: [[], []], tab: {}, ctl: {}, j: [0, 1].map(() => ({ bol: [], mano: [], des: [], res: {}, sec: [] })), ini: emp, pide: null, ronda: 0, sig: null, fuera: [], ev: null, gana: null }; p.ofe = baraja(p, JUG.map((_, i) => i)).slice(0, 8).sort((a, b) => a - b);
  ALF.forEach((k, i) => { p.ctl[k] = i < 2 ? 0 : i < 4 ? 1 : null; }); return p;
}
function saca(p, s) { const j = p.j[s]; if (!j.bol.length) { if (!j.des.length) return false; j.bol = baraja(p, j.des.map(d => d[0])); j.des = []; } j.mano.push(j.bol.pop()); return true; }
function ronda(p) { p.ronda++; if (p.pide != null) p.ini = p.pide; p.pide = null; p.turno = p.ini; for (const s of [0, 1]) { for (let i = 0; i < 3; i++) saca(p, s); p.j[s].mano.sort((a, b) => a - b); } }
export const mios = (p, s, id) => Object.keys(p.tab).map(Number).filter(k => p.tab[k].s === s && (id == null || p.tab[k].id === id));
export const alfombras = (p, s) => ALF.filter(k => p.ctl[k] === s).length;
export function salidas(p, s, id) { if (id === LLAVE || mios(p, s, id).length >= (JUG[id].r === 'dos' ? 2 : 1)) return []; const r = new Set(ALF.filter(k => p.ctl[k] === s && !p.tab[k])); if (JUG[id].r === 'salta') for (const k of mios(p, s)) for (const v of VE[k]) if (!p.tab[v]) r.add(v); return [...r]; }
const puede = (p, k, a) => { const x = p.tab[k], y = p.tab[a]; return !!y && y.s !== x.s && (JUG[y.id].r !== 'duro' || x.n >= 2); };
const recta = (a, b) => { const [q, r] = HEX[a], [t, u] = HEX[b], dq = t - q, dr = u - r; return dq === 0 || dr === 0 || dq === -dr; }, medio = (a, b) => en((HEX[a][0] + HEX[b][0]) / 2, (HEX[a][1] + HEX[b][1]) / 2);
// maniobras de la pieza que está en k
export function maniobras(p, k) {
  const x = p.tab[k], u = JUG[x.id], r = []; for (const a of VE[k]) if (!p.tab[a]) r.push({ m: 'mueve', a }); if (!u.no) for (const a of VE[k]) if (puede(p, k, a)) r.push({ m: 'ataca', a }); if (k in p.ctl && p.ctl[k] !== x.s) r.push({ m: 'toma' });
  if (u.t === 'carga') { for (const v of VE[k]) if (!p.tab[v]) for (const a of VE[v]) if (a !== k && puede(p, k, a)) r.push({ m: 'carga', v, a }); }
  else if (u.t === 'tiro') { for (const a of D2[k]) if (puede(p, k, a)) r.push({ m: 'tiro', a }); }
  else if (u.t === 'canon') { for (const a of D2[k]) if (puede(p, k, a) && recta(k, a) && !p.tab[medio(k, a)]) r.push({ m: 'tiro', a }); }
  else if (u.t === 'embiste') for (let d = 0; d < 6; d++) { let v = k; for (let n = 0; n < 2; n++) { v = VEC[v][d]; if (v < 0 || p.tab[v]) break; const a = VEC[v][d]; if (a >= 0 && puede(p, k, a)) r.push({ m: 'carga', v, a }); } }
  else if (u.t === 'vuela') { for (const a of D2[k]) if (!p.tab[a]) r.push({ m: 'mueve', a, f: 1 }); }
  else if (u.t === 'redoble' || u.t === 'toque') for (const v of mios(p, x.s)) if (v !== k && dist(k, v) <= 2) for (const a of VE[v]) if (u.t === 'redoble' ? !p.tab[a] : puede(p, v, a)) r.push({ m: u.t, v, a }); return r;
}
function golpe(p, k, a, ev) { // k pierde o no según a quién pegue
  const quita = c => { const y = p.tab[c]; y.n--; if (JUG[y.id].r === 'vuelve') p.j[y.s].res[y.id]++; else p.fuera.push(y.id); if (!y.n) delete p.tab[c]; }, espina = JUG[p.tab[a].id].r === 'espina' && dist(k, a) === 1; ev.a = a; ev.x = p.tab[a].id; quita(a); if (espina) { ev.esp = 1; quita(k); }
}
function hace(p, k, m, ev) { // devuelve dónde queda la pieza que maniobra, o null si ya no está
  const x = p.tab[k]; let f = k; const ve = (d, a) => { p.tab[a] = p.tab[d]; delete p.tab[d]; }; ev.m = m.m; ev.k = k; ev.id = x.id;
  if (m.m === 'mueve') { ve(k, m.a); f = m.a; ev.a = m.a; } else if (m.m === 'ataca' || m.m === 'tiro') golpe(p, k, m.a, ev); else if (m.m === 'toma') { p.ctl[k] = x.s; ev.a = k; } else if (m.m === 'carga') { ve(k, m.v); f = m.v; golpe(p, m.v, m.a, ev); } else if (m.m === 'redoble') { ve(m.v, m.a); ev.a = m.a; } else if (m.m === 'toque') golpe(p, m.v, m.a, ev);
  if (JUG[x.id].r === 'baila' && (m.m === 'ataca' || m.m === 'toma')) { if (saca(p, x.s)) ev.baila = 1; } if (alfombras(p, x.s) >= META) p.gana = x.s; return p.tab[f] && p.tab[f].s === x.s && p.tab[f].id === x.id ? f : null;
}
function pasa(p) { p.sig = null; if (p.gana != null) return; const o = 1 - p.turno; if (p.j[o].mano.length) p.turno = o; else if (!p.j[p.turno].mano.length) { if (p.ronda >= TOPE) { const f = s => alfombras(p, s) * 100 + mios(p, s).reduce((a, k) => a + p.tab[k].n, 0), d = f(0) - f(1); p.gana = d > 0 ? 0 : d < 0 ? 1 : -1; p.por = 'tope'; return; } ronda(p); } }
const igual = (a, b) => a.m === b.m && a.a === b.a && a.v === b.v && !a.f === !b.f;
export function aplica(p, a, s) {
  if (p.gana != null || s !== p.turno || !a) return false; const j = p.j[s];
  if (p.fase === 'elige') { const i = p.ofe.indexOf(a.u); if (a.t !== 'elige' || i < 0) return false; p.ofe.splice(i, 1); p.uni[s].push(a.u); j.res[a.u] = JUG[a.u].f - 2; j.bol.push(a.u, a.u); const n = p.uni[0].length + p.uni[1].length; if (n < 8) p.turno = TURNOS[n] ? 1 - p.emp : p.emp; else { p.fase = 'juega'; p.j.forEach(q => { q.bol.push(LLAVE); baraja(p, q.bol); }); p.ini = p.emp; ronda(p); } p.ev = { s, t: 'elige', u: a.u }; return true; }
  if (p.sig) { const k = p.sig.k; if (a.t === 'basta') { pasa(p); return true; } if (a.t !== 'otra' || !a.m || typeof a.m !== 'object') return false; const m = maniobras(p, k).find(q => igual(q, a.m)); if (!m || (p.sig.r === 'paso' && m.m !== 'mueve')) return false; const ev = { s, t: 'man' }; if (p.sig.r === 'robot') { p.tab[k].n--; p.fuera.push(p.tab[k].id); } const r = p.sig.r, f = hace(p, k, m, ev); p.ev = ev; if (r === 'robot' && f != null && p.tab[f].n >= 2 && p.gana == null) p.sig = { k: f, r }; else pasa(p); return true; }
  const i = j.mano.indexOf(a.c); if (i < 0) return false; const usa = arriba => { j.mano.splice(i, 1); j.des.push([a.c, arriba ? 1 : 0]); };
  if (a.t === 'recluta') { if (!(j.res[a.u] > 0) || !p.uni[s].includes(a.u)) return false; usa(0); j.res[a.u]--; j.des.push([a.u, 1]); p.ev = { s, t: a.t, u: a.u }; pasa(p); return true; }
  if (a.t === 'inicia') { if (p.pide != null || p.ini === s) return false; usa(0); p.pide = s; p.ev = { s, t: a.t }; pasa(p); return true; }
  if (a.t === 'pasa') { usa(0); p.ev = { s, t: a.t }; pasa(p); return true; }
  if (a.c === LLAVE) return false;
  if (a.t === 'sale') { if (!salidas(p, s, a.c).includes(a.a)) return false; j.mano.splice(i, 1); p.tab[a.a] = { s, id: a.c, n: 1 }; p.ev = { s, t: a.t, id: a.c, a: a.a }; const h = JUG[a.c].r === 'dos' ? mios(p, s, a.c).find(q => q !== a.a) : null; if (h != null && maniobras(p, h).length) p.sig = { k: h, r: 'dos' }; else pasa(p); return true; }
  if (a.t === 'refuerza') { const x = p.tab[a.a]; if (!ent(a.a, 0, 36) || !x || x.s !== s || x.id !== a.c) return false; j.mano.splice(i, 1); x.n++; p.ev = { s, t: a.t, id: a.c, a: a.a }; pasa(p); return true; }
  if (a.t === 'man') { const x = p.tab[a.k]; if (!ent(a.k, 0, 36) || !x || x.s !== s || x.id !== a.c || !a.m || typeof a.m !== 'object') return false; const m = maniobras(p, a.k).find(q => igual(q, a.m)); if (!m) return false; usa(1); const ev = { s, t: 'man' }, r = JUG[x.id].r, f = hace(p, a.k, m, ev); p.ev = ev; const otro = r === 'dos' ? mios(p, s, x.id).find(q => q !== f) : null; if (p.gana != null) pasa(p); else if (f != null && ((r === 'robot' && p.tab[f].n >= 2) || (((r === 'tren' && m.m === 'ataca') || m.m === 'redoble') && VE[f].some(v => !p.tab[v])))) p.sig = { k: f, r: r === 'robot' ? r : 'paso' }; else if (otro != null && maniobras(p, otro).length) p.sig = { k: otro, r }; else pasa(p); return true; }
  return false;
}
export function opciones(p) {
  const s = p.turno, j = p.j[s], r = []; if (p.fase === 'elige') return p.ofe.map(u => ({ t: 'elige', u })); if (p.sig) { r.push({ t: 'basta' }); for (const m of maniobras(p, p.sig.k)) if (p.sig.r !== 'paso' || m.m === 'mueve') r.push({ t: 'otra', m }); return r; }
  for (const c of new Set(j.mano)) { if (c !== LLAVE) { for (const a of salidas(p, s, c)) r.push({ t: 'sale', c, a }); for (const k of mios(p, s, c)) { r.push({ t: 'refuerza', c, a: k }); for (const m of maniobras(p, k)) r.push({ t: 'man', c, k, m }); } } } const vil = j.mano.includes(LLAVE) ? LLAVE : null; for (const c of vil != null ? [vil] : new Set(j.mano)) { for (const u of p.uni[s]) if (j.res[u] > 0) r.push({ t: 'recluta', c, u }); if (p.pide == null && p.ini !== s) r.push({ t: 'inicia', c }); r.push({ t: 'pasa', c }); } return r;
}
// ---- rival automático: mira su jugada y la mejor respuesta con fichas supuestas
export const K = { alf: 16.4, cinco: 6.7, ficha: 4.8, caja: .95, baul: 1.7, cerca: 1.8, pisa: 10, miedo: 1.3, ini: 1.1 };
const clona = p => { const tab = {}; for (const k in p.tab) tab[k] = { ...p.tab[k] }; return { ...p, tab, ctl: { ...p.ctl }, j: p.j.map(j => ({ ...j, bol: j.bol.slice(), mano: j.mano.slice(), des: j.des.slice(), res: { ...j.res } })), fuera: p.fuera.slice() }; };
function mide(p, s, k) {
  if (p.gana != null) return p.gana < 0 ? 0 : p.gana === s ? 5000 : -5000; let v = 0; const ks = Object.keys(p.tab).map(Number);
  for (const x of [0, 1]) { const g = x === s ? 1 : -1, n = alfombras(p, x), j = p.j[x]; v += g * (n * k.alf + (n >= 5 ? k.cinco : 0)); for (const u of p.uni[x]) v += g * j.res[u] * k.caja; v += g * (j.bol.length + j.mano.length + j.des.length) * k.baul; if ((p.pide ?? p.ini) === x) v += g * k.ini; }
  for (const c of ks) { const x = p.tab[c], g = x.s === s ? 1 : -1, otras = ALF.filter(a => p.ctl[a] !== x.s); v += g * k.ficha * (1 + Math.min(3, x.n) * .55 + (x.n - 1) * .1); if (otras.length) { let d = 9; for (const a of otras) { const q = dist(c, a) + (p.tab[a] && a !== c ? .8 : 0); if (q < d) d = q; } v += g * (d === 0 ? k.pisa : Math.max(0, 4 - d) * k.cerca); } let am = 0; for (const e of ks) if (p.tab[e].s !== x.s) { const q = dist(c, e), t = JUG[p.tab[e].id].t; if ((q === 1 && !JUG[p.tab[e].id].no) || (q === 2 && (t === 'tiro' || t === 'canon' || t === 'carga' || t === 'embiste'))) { if (JUG[x.id].r === 'duro' && p.tab[e].n < 2) continue; am++; } } if (am) v -= g * k.miedo * (x.n === 1 ? 1 : .55) * Math.min(2, am); } return v;
}
function imagina(p, s, rnd) { const q = clona(p), o = q.j[1 - s], n = o.mano.length, l = barajaCon(rnd, [...o.mano, ...o.bol, ...o.des.filter(d => !d[1]).map(d => d[0])]), oc = o.des.filter(d => !d[1]).length; o.mano = l.splice(0, n); const tap = l.splice(0, oc); o.des = [...o.des.filter(d => d[1]), ...tap.map(c => [c, 0])]; o.bol = l; q.j[s].bol = barajaCon(rnd, q.j[s].bol); return q; }
const ligera = (w, k, rnd, ruido) => { const s = w.turno; let mj = null, mv = -1e9; for (const a of opciones(w)) { const q = clona(w); aplica(q, a, s); const v = mide(q, s, k) + rnd() * ruido; if (v > mv) { mv = v; mj = a; } } return mj; };
export function bot(p, s, nivel, rnd = Math.random, k = K, ms = 600) {
  if (p.fase === 'elige') { const v = [5, 7, 8, 6, 6, 5, 5, 7, 6, 6, 5, 5, 6, 5, 7]; return { t: 'elige', u: p.ofe.slice().sort((a, b) => v[b] + rnd() * 4 - v[a] - rnd() * 4)[0] }; }
  const ruido = [16, 3, .3][nivel], base = imagina(p, s, rnd), ops = opciones(base).map(a => { const q = clona(base); aplica(q, a, s); return [mide(q, s, k) + rnd() * ruido, a, 0, 0]; }).sort((a, b) => b[0] - a[0]); if (nivel === 0 || ops.length === 1 || ops[0][0] > 4000) return ops[0][1];
  const respuesta = (w, a, v) => { const q = clona(w); if (!aplica(q, a, s)) return v; let x = mide(q, s, k); if (q.gana == null && q.turno !== s && !q.sig) { let pe = 1e9; for (const b of opciones(q)) { if (b.t === 'recluta' || b.t === 'pasa') continue; const z = clona(q); aplica(z, b, 1 - s); const y = mide(z, s, k); if (y < pe) pe = y; } if (pe < 1e9) x = .35 * x + .65 * pe; } return x; };
  if (nivel === 1) { let mj = ops[0][1], mv = -1e9; for (const [v, a] of ops.slice(0, 8)) { const t = respuesta(base, a, v) + rnd() * ruido; if (t > mv) { mv = t; mj = a; } } return mj; }
  const mu = [base, imagina(p, s, rnd), imagina(p, s, rnd)], top = ops.slice(0, 18).map(o => [mu.reduce((t, w) => t + respuesta(w, o[1], o[0]), 0) / 3, o[1], 0, 0]).sort((a, b) => b[0] - a[0]).slice(0, 6), fin = Date.now() + ms;
  for (let i = 0; i < 60 && Date.now() < fin; i++) { const w = imagina(p, s, rnd); for (const o of top) { const q = clona(w); o[3]++; if (!aplica(q, o[1], s)) { o[2] -= 60; continue; } let n = 0; while (q.gana == null && n++ < 13) if (!aplica(q, ligera(q, k, rnd, 4), q.turno)) break; o[2] += Math.max(-160, Math.min(160, mide(q, s, k))); } } return top.sort((a, b) => b[2] / b[3] + b[0] * .15 - a[2] / a[3] - a[0] * .15)[0][1];
}
