// La Corte del Bosque: bazas a dos con promesa. Reglas y rival automático.
import { baraja, barajaCon, copia, ent } from './azar.js';
export const CORTE = ['Luna', 'Miel', 'Musgo'], ANIMAL = { 1: 'Ratón', 2: 'Erizo', 3: 'Urraca', 4: 'Rana', 5: 'Tejón', 6: 'Ardilla', 7: 'Liebre', 8: 'Zorro', 9: 'Lobo', 10: 'Oso' };
export const PODER = { 1: 'Si pierde la baza, su dueño gana 1 baya.', 3: 'Puedes cambiar el triunfo por una carta de tu mano.', 5: 'Robas una carta y entierras otra.', 7: 'Quien la juega sale en la baza siguiente.', 9: 'Si es el único Lobo de la baza, cuenta como triunfo.', 10: 'Si sales con él, el rival responde con su carta más alta de esa corte.' };
export const palo = c => Math.floor(c / 10), val = c => (c % 10) + 1; export const BAZAS = 10, RONDAS = 4;

function reparte(p, sale) {
  const m = baraja(p, Array.from({ length: 30 }, (_, i) => i)); p.mano = [m.splice(0, 10), m.splice(0, 10)].map(l => l.sort((a, b) => a - b)); p.tri = m.pop(); p.resto = m;
  Object.assign(p, { prom: [null, null], baz: [0, 0], bay: [0, 0], mesa: [], sale, turno: sale, fase: 'promete', ult: null, hu: [[], []], fuera: [] });
}
export function inicia(z, emp) { const p = { z, ronda: 1, emp, pts: [0, 0], exac: [0, 0], actas: [], gana: null }; reparte(p, emp); return p; }
export function legales(p, s) {
  const m = p.mano[s]; if (!p.mesa.length) return m; const l = p.mesa[0].c, ig = m.filter(c => palo(c) === palo(l)); if (!ig.length) return m;
  return val(l) === 10 ? [Math.max(...ig)] : ig;
}
export const prohibida = (p, s) => (p.prom[1 - s] != null ? BAZAS - p.prom[1 - s] : null);
export function ganaBaza(mesa, tri) { // índice 0|1 dentro de la mesa
  const [a, b] = mesa.map(x => x.c), t = palo(tri), lobos = [a, b].filter(c => val(c) === 9).length, tr = c => palo(c) === t || (lobos === 1 && val(c) === 9), ta = tr(a), tb = tr(b);
  if (ta && tb) return val(b) > val(a) ? 1 : 0; if (ta) return 0; if (tb) return 1; return palo(b) === palo(a) && val(b) > val(a) ? 1 : 0;
}
export const puntosDe = (prom, baz, bay) => { const d = Math.abs(prom - baz); return (d === 0 ? 5 + prom : d === 1 ? 2 : -d) + bay; };
function cierraBaza(p) {
  const g = ganaBaza(p.mesa, p.tri), gs = p.mesa[g].s, ps = 1 - gs, cg = p.mesa[g].c, cp = p.mesa[1 - g].c; p.baz[gs]++; if (val(cp) === 1) p.bay[ps]++;
  const li = p.mesa.filter(x => val(x.c) === 7); let sale = gs; if (li.length === 1) sale = li[0].s;
  p.ult = { m: p.mesa, g: gs, raton: val(cp) === 1 ? ps : null, liebre: li.length === 1 ? li[0].s : null }; p.fuera.push(cg, cp); p.mesa = []; p.sale = sale; p.turno = sale;
  if (p.mano[0].length) { p.fase = 'juega'; return; }
  const pt = [0, 1].map(s => puntosDe(p.prom[s], p.baz[s], p.bay[s])); pt.forEach((x, s) => { p.pts[s] += x; if (p.prom[s] === p.baz[s]) p.exac[s]++; }); p.actas.push({ prom: p.prom, baz: p.baz, bay: p.bay, pt }); p.fase = 'acta'; p.ok = [false, false]; p.turno = 0;
}
const sigue = p => { if (p.mesa.length === 2) cierraBaza(p); else { p.fase = 'juega'; p.turno = 1 - p.sale; } };
export function aplica(p, a, s) {
  if (p.gana != null) return false;
  if (p.fase === 'acta') { // los dos dan el visto bueno
    if (a.t !== 'vale' || p.ok[s]) return false; p.ok[s] = true; p.turno = p.ok[0] ? 1 : 0; if (!p.ok[0] || !p.ok[1]) return true;
    if (p.ronda >= RONDAS) { p.fase = 'fin'; const d = p.pts[0] - p.pts[1] || p.exac[0] - p.exac[1]; p.gana = d > 0 ? 0 : d < 0 ? 1 : -1; } else { p.ronda++; reparte(p, (p.emp + p.ronda - 1) % 2); } return true;
  }
  if (s !== p.turno) return false;
  if (p.fase === 'promete') { if (a.t !== 'promete' || !ent(a.n, 0, BAZAS) || a.n === prohibida(p, s)) return false; p.prom[s] = a.n; if (p.prom[1 - s] == null) p.turno = 1 - s; else { p.fase = 'juega'; p.turno = p.sale; } return true; }
  if (p.fase === 'juega') {
    if (a.t !== 'juega' || !legales(p, s).includes(a.c)) return false; const m = p.mano[s];
    if (p.mesa.length && palo(a.c) !== palo(p.mesa[0].c)) { const q = palo(p.mesa[0].c); if (!p.hu[s].includes(q)) p.hu[s].push(q); }
    m.splice(m.indexOf(a.c), 1); p.mesa.push({ s, c: a.c });
    if (val(a.c) === 3 && m.length) { p.fase = 'urraca'; return true; } if (val(a.c) === 5 && p.resto.length) { m.push(p.resto.pop()); m.sort((x, y) => x - y); p.fase = 'tejon'; p.hu[s] = []; return true; }
    sigue(p); return true;
  }
  if (p.fase === 'urraca') { if (a.t !== 'cambia') return false; if (a.c != null) { const m = p.mano[s], i = m.indexOf(a.c); if (i < 0) return false; m[i] = p.tri; p.tri = a.c; m.sort((x, y) => x - y); p.hu[s] = []; } sigue(p); return true; }
  if (p.fase === 'tejon') { const m = p.mano[s], i = m.indexOf(a.c); if (a.t !== 'entierra' || i < 0) return false; m.splice(i, 1); p.resto.unshift(a.c); sigue(p); return true; }
  return false;
}
export const turno = p => (p.gana != null ? null : p.fase === 'acta' ? (p.ok[0] ? 1 : 0) : p.turno);
export const activos = p => (p.gana != null ? [] : p.fase === 'acta' ? [0, 1].filter(s => !p.ok[s]) : [p.turno]);

// ---- rival automático: imagina manos posibles y juega el resto muchas veces
function imagina(p, s, rnd) { // mundo compatible con lo que ve s
  const q = copia(p), o = 1 - s, vis = new Set([...p.mano[s], p.tri, ...p.fuera, ...p.mesa.map(x => x.c)]), lib = barajaCon(rnd, Array.from({ length: 30 }, (_, i) => i).filter(c => !vis.has(c))), n = p.mano[o].length, m = [];
  for (const c of lib.slice()) if (m.length < n && !p.hu[o].includes(palo(c))) { m.push(c); lib.splice(lib.indexOf(c), 1); } while (m.length < n) m.push(lib.pop()); q.mano[o] = m.sort((a, b) => a - b); q.resto = lib; return q;
}
function politica(p, s, rnd) { // jugada rápida: intenta cumplir la promesa
  if (p.fase === 'urraca') return { t: 'cambia', c: null };
  const m = p.mano[s], falta = (p.prom[s] ?? 5) - p.baz[s], quiere = falta > 0, quedan = m.length + (p.fase === 'tejon' ? 0 : 0), ansia = falta >= quedan;
  const peso = c => val(c) + (palo(c) === palo(p.tri) ? 10 : 0) + (val(c) === 9 ? 6 : 0);
  if (p.fase === 'tejon') { const l = m.slice().sort((a, b) => peso(a) - peso(b)); return { t: 'entierra', c: quiere ? l[0] : l[l.length - 1] }; }
  const l = legales(p, s).slice().sort((a, b) => peso(a) - peso(b)); if (rnd() < .08) return { t: 'juega', c: l[Math.floor(rnd() * l.length)] };
  if (p.mesa.length) { const g = l.filter(c => ganaBaza([p.mesa[0], { s, c }], p.tri) === 1), k = l.filter(c => !g.includes(c)); if (quiere) return { t: 'juega', c: g.length ? g[0] : k[0] }; return { t: 'juega', c: k.length ? k[k.length - 1] : g[g.length - 1] }; }
  return { t: 'juega', c: quiere ? (ansia || rnd() < .75 ? l[l.length - 1] : l[Math.floor(l.length / 2)]) : l[0] };
}
function acaba(q, rnd) { let n = 0; while (q.fase !== 'acta' && n++ < 80) if (!aplica(q, politica(q, q.turno, rnd), q.turno)) break; const a = q.actas[q.actas.length - 1]; return a ? a.pt : [0, 0]; }
// final de ronda con las cartas a la vista (dentro de un mundo imaginado): cada uno busca lo suyo
const saldo = (pt, s) => pt[s] - .5 * pt[1 - s], opciones = p => { const s = p.turno, m = p.mano[s]; return p.fase === 'juega' ? legales(p, s).map(c => ({ t: 'juega', c })) : p.fase === 'urraca' ? [null, ...m].map(c => ({ t: 'cambia', c })) : m.map(c => ({ t: 'entierra', c })); };
const clon = p => ({ ...p, mano: [p.mano[0].slice(), p.mano[1].slice()], resto: p.resto.slice(), baz: p.baz.slice(), bay: p.bay.slice(), mesa: p.mesa.slice(), fuera: p.fuera.slice(), hu: [p.hu[0].slice(), p.hu[1].slice()], pts: p.pts.slice(), exac: p.exac.slice(), actas: [] });
function remata(p, cupo) { if (p.fase === 'acta') return p.actas[p.actas.length - 1].pt; if (--cupo.n < 0) return null; const s = p.turno; let mj = null; for (const a of opciones(p)) { const q = clon(p); aplica(q, a, s); const r = remata(q, cupo); if (!r) return null; if (!mj || saldo(r, s) > saldo(mj, s)) mj = r; } return mj; }
export function bot(p, s, nivel, rnd = Math.random) {
  if (p.fase === 'acta') return { t: 'vale' };
  let ops; if (p.fase === 'promete') ops = Array.from({ length: BAZAS + 1 }, (_, n) => n).filter(n => n !== prohibida(p, s)).map(n => ({ t: 'promete', n }));
  else if (p.fase === 'juega') ops = legales(p, s).map(c => ({ t: 'juega', c })); else if (p.fase === 'urraca') ops = [null, ...p.mano[s]].map(c => ({ t: 'cambia', c })); else ops = p.mano[s].map(c => ({ t: 'entierra', c }));
  if (ops.length === 1) return ops[0]; const M = [1, 40, 260][nivel], tot = ops.map(() => (nivel ? 0 : rnd() * 3));
  for (let i = 0; i < M; i++) { const w = imagina(p, s, rnd); ops.forEach((a, k) => { const q = copia(w); if (!aplica(q, a, s)) { tot[k] -= 99; return; } if (p.fase === 'promete' && q.prom[1 - s] == null) aplica(q, { t: 'promete', n: Math.max(0, Math.min(10, BAZAS - a.n + (rnd() < .5 ? 1 : -1))) }, 1 - s); const pt = acaba(q, rnd); tot[k] += pt[s] - .5 * pt[1 - s]; }); }
  if (nivel === 2 && p.fase !== 'promete' && p.mano[s].length <= 4) { const fino = ops.map(() => 0); let n = 0; for (let i = 0; i < 24; i++) { const w = imagina(p, s, rnd), l = ops.map(a => { const q = clon(w); return aplica(q, a, s) ? remata(q, { n: 1500 }) : null; }); if (l.some(r => !r)) continue; n++; l.forEach((r, k) => { fino[k] += saldo(r, s); }); } if (n > 5) fino.forEach((x, k) => { tot[k] = x; }); }
  let m = 0; tot.forEach((x, k) => { if (x > tot[m]) m = k; }); return ops[m];
}
