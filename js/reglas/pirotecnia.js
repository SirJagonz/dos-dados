// Pirotecnia: bolsa de pólvoras y tentar a la suerte, los dos a la vez. Reglas y rival automático.
import { baraja, copia, ent, siembra } from './azar.js';
export const MATERIAL = ['Pólvora', 'Carbón', 'Estroncio', 'Cobre', 'Sodio', 'Bario', 'Titanio', 'Magnesio'], NOCHES = 7, FIN = 34;
export const HACE = ['Si juntas más de 7, explota.', 'Solo sube.', 'Sube 1 más por cada carbón ya cargado, hasta 2.', 'Miras tantas fichas de la bolsa como su número y puedes cargar una.', 'Si la ficha anterior es pólvora, esa pólvora vuelve a la bolsa.', 'Si es una de las dos últimas fichas del cohete, da 1 mecha.', 'Con 1, 2 o 3 en el cohete: 1, 3 o 6 puntos.', 'Si llevas más magnesio que el rival: 3 puntos y 1 mecha. Si empatáis: 1 punto.'];
export const TIENDA = [[1, 1, 3], [2, 1, 5], [2, 2, 8], [2, 4, 13], [3, 1, 4], [3, 2, 8], [3, 4, 13], [4, 1, 6], [4, 2, 9], [4, 4, 14], [5, 1, 4], [5, 2, 8], [5, 4, 14], [6, 1, 9], [7, 1, 10]];
export const CARTEL = [['Noche en calma', 'Sin cambios.'], ['Viento a favor', 'Los dos cohetes empiezan 2 casillas más arriba.'], ['Público exigente', 'Quien llegue más alto sin explotar gana 3 puntos.'], ['Humedad', 'La pólvora aguanta hasta 8.'], ['Ola de calor', 'La pólvora solo aguanta hasta 6, y no explotar da 3 puntos.'], ['Día de mercado', 'Tienes 4 monedas más para comprar.'], ['Luna nueva', 'El titanio y el magnesio puntúan doble.'], ['Fiesta mayor', 'Quien explote se lleva puntos y monedas.'], ['Carbonera abierta', 'Cada uno recibe un carbón gratis al acabar.'], ['Lluvia de estrellas', 'Cada mecha ganada esta noche vale doble.']];
export const oro = i => (i <= 5 ? i : Math.min(20, 5 + Math.ceil((i - 5) / 2))), gloria = i => Math.floor(i * .43), mecha = i => i > 3 && i % 5 === 0;
export const col = f => Math.floor(f / 10), num = f => f % 10, tope = p => (p.car[p.noche] === 3 ? 8 : p.car[p.noche] === 4 ? 6 : 7);
export function inicia(z) {
  const p = { z, noche: 0, car: null, j: [0, 1].map(s => ({ z: siembra(z + 'j' + s), bol: [1, 1, 1, 1, 2, 2, 3, 11, 51], tubo: [], pos: 0, ini: 0, pol: 0, cubo: 1, mec: 1, pts: 0, est: 'carga', ve: null, oro: 0, ext: null, com: [] })), res: null, gana: null }; p.car = [0, ...baraja(p, [1, 2, 3, 4, 5, 6, 7, 8, 9])].slice(0, NOCHES); prepara(p); return p;
}
const ayuda = (p, s) => Math.min(4, Math.max(0, Math.floor((p.j[1 - s].pts - p.j[s].pts) / 6)));
function prepara(p) { p.j.forEach((j, s) => { j.bol.push(...j.tubo.map(t => t[0])); j.tubo = []; j.bol.sort((a, b) => a - b); baraja(j, j.bol); j.ay = ayuda(p, s); j.pos = j.ini + j.ay + (p.car[p.noche] === 1 ? 2 : 0); j.base = j.pos; j.pol = 0; j.est = 'carga'; j.ve = null; j.oro = 0; j.com = []; j.pre = null; }); }
function pon(p, j, f) { const c = col(f), n = num(f); let q = n; if (c === 2) q += Math.min(2, j.tubo.filter(t => col(t[0]) === 1).length); if (c === 4 && j.tubo.length && col(j.tubo[j.tubo.length - 1][0]) === 0) { const v = j.tubo.pop(); j.pol -= num(v[0]); j.bol.push(v[0]); baraja(j, j.bol); } j.pos = Math.min(FIN, j.pos + q); j.tubo.push([f, j.pos]); if (c === 0) { j.pol += n; if (j.pol > tope(p)) j.est = 'pum'; } if (c === 3 && j.bol.length && j.est === 'carga') { j.ve = []; for (let i = 0; i < n && j.bol.length; i++) j.ve.push(j.bol.pop()); } if (j.pos >= FIN && j.est === 'carga') { j.est = 'para'; if (j.ve) { j.bol.push(...j.ve); j.ve = null; } } }
const listos = p => p.j.every(j => j.est === 'para' || j.est === 'pum');
function resuelve(p) {
  const ca = p.car[p.noche], do2 = ca === 6 ? 2 : 1, res = [{}, {}], mg = p.j.map(j => j.tubo.filter(t => col(t[0]) === 7).length), sube = p.j.map(j => (j.est === 'pum' ? -1 : j.pos));
  p.j.forEach((j, s) => { const r = res[s]; r.pum = j.est === 'pum'; r.pos = j.pos; r.m = 0; r.x = []; const ti = j.tubo.filter(t => col(t[0]) === 6).length; if (ti) r.x.push(['Titanio', [0, 1, 3, 6][Math.min(3, ti)] * do2]); if (mg[s] && mg[s] >= mg[1 - s]) { if (mg[s] > mg[1 - s]) { r.x.push(['Magnesio', 3 * do2]); r.m++; } else r.x.push(['Magnesio', do2]); } r.m += j.tubo.slice(-2).filter(t => col(t[0]) === 5).length; if (mecha(j.pos)) r.m++; if (ca === 9) r.m *= 2; if (ca === 2 && sube[s] > sube[1 - s] && sube[s] >= 0) r.x.push(['Público', 3]); if (ca === 4 && !r.pum) r.x.push(['Calor', 3]); if (ca === 8) j.bol.push(11); r.pts = gloria(j.pos); r.oro = oro(j.pos) + (ca === 5 ? 4 : 0); r.x.forEach(x => { j.pts += x[1]; }); j.mec += r.m; if (r.pum && ca !== 7) j.est = 'premio'; else { j.pts += r.pts; j.oro = r.oro; j.est = 'compra'; } if (ca === 7 && r.pum) r.dos = 1; }); p.res = res;
}
function cierraCompra(p) { if (!p.j.every(j => j.est === 'listo')) return; if (p.noche + 1 >= NOCHES) { p.j.forEach(j => { j.fin = Math.floor(j.oro / 5) + Math.floor(j.mec / 2); j.pts += j.fin; }); const d = p.j[0].pts - p.j[1].pts || p.j[0].mec - p.j[1].mec; p.gana = d > 0 ? 0 : d < 0 ? 1 : -1; return; } p.noche++; prepara(p); }
export const comprable = (p, s, i) => { const j = p.j[s], [c, , co] = TIENDA[i]; return j.est === 'compra' && j.oro >= co && j.com.length < 2 && !j.com.some(f => col(f) === c) && (c !== 4 || p.noche >= 1) && (c !== 6 || p.noche >= 2) && p.noche + 1 < NOCHES; };
export function aplica(p, a, s) {
  if (p.gana != null) return false; const j = p.j[s];
  if (j.est === 'carga') {
    if (j.ve) { if (a.t !== 'elige' || (a.i != null && !ent(a.i, 0, j.ve.length - 1))) return false; const v = j.ve; j.ve = null; const f = a.i == null ? null : v.splice(a.i, 1)[0]; j.bol.push(...v); baraja(j, j.bol); if (f != null) pon(p, j, f); }
    else if (a.t === 'saca') { if (!j.bol.length) return false; pon(p, j, j.bol.pop()); } else if (a.t === 'cubo') { const u = j.tubo[j.tubo.length - 1]; if (!j.cubo || !u || col(u[0]) !== 0) return false; j.cubo = 0; j.tubo.pop(); j.pol -= num(u[0]); j.pos = j.tubo.length ? j.tubo[j.tubo.length - 1][1] : j.base; j.bol.push(u[0]); baraja(j, j.bol); } else if (a.t === 'para') { if (!j.tubo.length) return false; j.est = 'para'; } else return false;
    if (!j.bol.length && j.est === 'carga' && !j.ve) j.est = 'para'; if (listos(p)) resuelve(p); return true;
  }
  if (j.est === 'premio') { if (a.t !== 'premio') return false; const r = p.res[s]; if (a.q === 'oro') { j.oro = r.oro; r.eli = 'oro'; } else if (a.q === 'pts') { j.pts += r.pts; r.eli = 'pts'; } else return false; j.est = 'compra'; return true; }
  if (j.est === 'compra') {
    if (a.t === 'compra') { if (!ent(a.i, 0, TIENDA.length - 1) || !comprable(p, s, a.i)) return false; const [c, n, co] = TIENDA[a.i]; j.oro -= co; j.com.push(c * 10 + n); j.bol.push(c * 10 + n); return true; }
    if (a.t === 'mejora') { if (j.mec < 2) return false; if (a.q === 'ini') j.ini++; else if (a.q === 'cubo' && !j.cubo) j.cubo = 1; else return false; j.mec -= 2; return true; }
    if (a.t === 'listo') { j.est = 'listo'; cierraCompra(p); return true; }
  }
  return false;
}
export const activos = p => (p.gana != null ? [] : [0, 1].filter(s => ['carga', 'premio', 'compra'].includes(p.j[s].est))), turno = p => { const a = activos(p); return a.length ? a[0] : null; };
export const riesgo = (p, s) => { const j = p.j[s]; if (!j.bol.length) return 0; const q = tope(p) - j.pol; return j.bol.filter(f => col(f) === 0 && num(f) > q).length / j.bol.length; };
// ---- rival automático: carga otra ficha si, de media, el cohete vale más con ella
export const K = { oro: [.62, .6, .56, .5, .42, .3, .2], opt: 1.09, gusto: [0, 0, 1.5, .5, 1, 1, 2.5, 4], seg: .8 };
function espera(p, s, k) {
  const j = p.j[s], ca = p.car[p.noche], wo = k.oro[p.noche], vale = (i, pum) => { const a = gloria(i) + (mecha(i) ? .8 : 0), b = oro(i) * wo; return pum && ca !== 7 ? Math.max(a, b) : a + b + (ca === 4 && !pum ? 3 : 0) + (ca === 2 && !pum ? 1.2 : 0); };
  let t = 0; const u = j.tubo[j.tubo.length - 1], ce = Math.min(2, j.tubo.filter(x => col(x[0]) === 1).length); for (const f of j.bol) { const c = col(f), n = num(f), pum = c === 0 && j.pol + n > tope(p); let q = j.pos + n + (c === 2 ? ce : 0); t += vale(Math.min(FIN, q), pum) + (c === 4 && u && col(u[0]) === 0 ? num(u[0]) * .5 : 0) + (c === 5 ? .6 : 0) + (c === 6 ? 1.6 : 0) + (c === 7 ? 1.2 : 0); }
  return [t / j.bol.length, vale(j.pos, false)];
}
export function bot(p, s, nivel, rnd = Math.random, k = K) {
  const j = p.j[s];
  if (j.est === 'carga') {
    if (j.ve) { let b = null, bv = 0; j.ve.forEach((f, i) => { const v = col(f) === 0 ? -9 : num(f) + (col(f) > 1 ? 1 : 0); if (v > bv) { bv = v; b = i; } }); return { t: 'elige', i: nivel === 0 && rnd() < .3 ? null : b }; }
    if (!j.tubo.length) return { t: 'saca' }; const r = riesgo(p, s), u = j.tubo[j.tubo.length - 1]; let sigue; if (nivel === 0) sigue = r <= (rnd() < .5 ? .08 : .4); else { const [a, b] = espera(p, s, k); sigue = r === 0 || a * (nivel === 1 ? .9 + rnd() * .25 : k.opt) > b; }
    if (!sigue && j.cubo && nivel > 0 && col(u[0]) === 0 && num(u[0]) >= (nivel === 2 ? 2 : 1)) return { t: 'cubo' }; return { t: sigue ? 'saca' : 'para' };
  }
  if (j.est === 'premio') { const r = p.res[s]; return { t: 'premio', q: (nivel === 0 ? rnd() < .5 : r.pts > r.oro * k.oro[p.noche]) ? 'pts' : 'oro' }; }
  if (j.mec >= 2 && p.noche < 6) { if (!j.cubo && nivel > 0) return { t: 'mejora', q: 'cubo' }; if (nivel > 0 || rnd() < .5) { if (p.noche < 5) return { t: 'mejora', q: 'ini' }; } }
  const mio = [...j.bol, ...j.tubo.map(t => t[0])], valor = ([c, , co]) => co + k.gusto[c] - (c >= 6 && mio.filter(f => col(f) === c).length >= 3 ? 9 : 0); let mj = null, mv = 0;
  TIENDA.forEach((t, i) => { if (!comprable(p, s, i)) return; let v; if (nivel === 0) v = rnd() * 10; else { v = valor(t) + rnd() * (nivel === 1 ? 5 : .5); if (!j.com.length) v += k.seg * Math.max(0, ...TIENDA.filter(x => x[0] !== t[0] && x[2] <= j.oro - t[2] && (x[0] !== 4 || p.noche >= 1) && (x[0] !== 6 || p.noche >= 2)).map(valor)); } if (v > mv) { mv = v; mj = i; } });
  return mj != null ? { t: 'compra', i: mj } : { t: 'listo' };
}
