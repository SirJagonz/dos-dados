// Siete Vidas: duelo de bandas de gatos, construcción de mazo. Reglas y rival automático.
import { baraja, copia, ent } from './azar.js';
export const BANDA = ['Puerto', 'Azotea', 'Cementerio', 'Convento'], VIDAS = 35;
// p pescado, g garras, v vida, r roba, d el rival descarta, x destierra; al: efecto de banda; ref: aguante del refugio; gu: guardián; o: elección; u: se destierra para...
export const CARTA = [
  { n: 'Raspa', b: null, c: 0, k: 0, p: 1 }, { n: 'Gatito', b: null, c: 0, k: 0, g: 1 }, { n: 'Gata de callejón', b: null, c: 2, k: 0, p: 2 },
  { n: 'Grumete', b: 0, c: 1, k: 3, p: 2, al: { g: 2 } }, { n: 'Pescadera', b: 0, c: 3, k: 2, p: 3, al: { r: 1 } }, { n: 'Contramaestre', b: 0, c: 4, k: 2, p: 2, g: 3, al: { p: 2 } }, { n: 'Contrabandista', b: 0, c: 5, k: 2, o: [{ p: 5 }, { g: 6 }], al: { r: 1 } }, { n: 'Barril', b: 0, c: 3, k: 2, ref: 4, p: 1, al: { p: 1 } }, { n: 'Capitana Sardina', b: 0, c: 7, k: 1, p: 3, g: 4, r: 1, al: { g: 4 } },
  { n: 'Vigía', b: 1, c: 1, k: 3, g: 2, al: { g: 2 } }, { n: 'Funambulista', b: 1, c: 2, k: 2, g: 2, d: 1, al: { g: 2 } }, { n: 'Trepadora', b: 1, c: 3, k: 2, g: 4, al: { d: 1 } }, { n: 'El Tuerto', b: 1, c: 5, k: 2, g: 6, al: { r: 1 } }, { n: 'Chimenea', b: 1, c: 4, k: 2, ref: 5, gu: 1, g: 2, al: { g: 1 } }, { n: 'Reina de los Tejados', b: 1, c: 7, k: 1, g: 6, d: 1, r: 1, al: { g: 3 } },
  { n: 'Enterrador', b: 2, c: 2, k: 3, p: 1, x: 1, al: { g: 2 } }, { n: 'Sombra', b: 2, c: 3, k: 2, g: 3, x: 1, al: { g: 2 } }, { n: 'Médium', b: 2, c: 4, k: 2, r: 1, x: 1, g: 1, al: { g: 3 } }, { n: 'Cuervero', b: 2, c: 5, k: 2, g: 5, x: 1, al: { r: 1 } }, { n: 'Panteón', b: 2, c: 5, k: 2, ref: 6, x: 1, g: 1, al: { g: 1 } }, { n: 'Barón Bigotes', b: 2, c: 7, k: 1, g: 5, r: 1, x: 1, al: { r: 1 } },
  { n: 'Novicia', b: 3, c: 1, k: 3, p: 1, v: 3, al: { v: 3 } }, { n: 'Campanera', b: 3, c: 3, k: 2, p: 2, v: 3, al: { g: 3 } }, { n: 'Cocinera', b: 3, c: 4, k: 2, o: [{ p: 4 }, { v: 7 }], al: { g: 3 } }, { n: 'Fray Panza', b: 3, c: 5, k: 2, g: 4, v: 4, al: { r: 1 } }, { n: 'Cesta de mimbre', b: 3, c: 4, k: 2, ref: 6, gu: 1, v: 2, al: { g: 1 } }, { n: 'Abadesa', b: 3, c: 7, k: 1, g: 5, v: 6, r: 1, al: { v: 5 } }];
export const GATA = 2, FILA = 5;
export function inicia(z, emp) {
  const p = { z, mer: [], fila: [], gatas: 8, exi: [], j: [0, 1].map(() => ({ mz: [0, 0, 0, 0, 0, 0, 0, 1, 1, 1], mano: [], des: [], mesa: [], ref: [], vi: VIDAS, tira: 0 })), turno: emp, emp, n: 0, pz: 0, ga: 0, fase: 'juega', pen: 0, ev: null, log: [], gana: null };
  CARTA.forEach((c, i) => { for (let k = 0; k < c.k; k++) p.mer.push(i); }); baraja(p, p.mer); for (let i = 0; i < FILA; i++) p.fila.push(p.mer.pop()); p.j.forEach(j => baraja(p, j.mz)); roba(p, emp, 3); roba(p, 1 - emp, 5); return p;
}
function roba(p, s, n) { const j = p.j[s]; for (let i = 0; i < n; i++) { if (!j.mz.length) { if (!j.des.length) return; j.mz = baraja(p, j.des); j.des = []; } j.mano.push(j.mz.pop()); } }
function efecto(p, s, e) { if (e.p) p.pz += e.p; if (e.g) p.ga += e.g; if (e.v) p.j[s].vi = Math.min(VIDAS + 15, p.j[s].vi + e.v); if (e.r) roba(p, s, e.r); if (e.d) p.j[1 - s].tira = Math.min(2, p.j[1 - s].tira + e.d); if (e.x) p.pen += e.x; }
function alianzas(p, s) { const j = p.j[s], en = [...j.mesa, ...j.ref]; for (const x of en) { const c = CARTA[x.c]; if (x.a || !c.al || en.filter(y => CARTA[y.c].b === c.b).length < 2) continue; x.a = 1; efecto(p, s, c.al); } }
export const hayDestierro = (p, s) => p.pen > 0 && (p.j[s].mano.length > 0 || p.j[s].des.length > 0);
const normaliza = (p, s) => { if (p.pen && !hayDestierro(p, s)) p.pen = 0; };
export const guardia = (p, s) => p.j[s].ref.some(r => CARTA[r.c].gu);
export function aplica(p, a, s) {
  if (p.gana != null || s !== p.turno) return false; const j = p.j[s], o = p.j[1 - s];
  if (p.fase === 'descarta') { if (a.t !== 'tira' || !ent(a.i, 0, j.mano.length - 1)) return false; j.des.push(j.mano.splice(a.i, 1)[0]); j.tira--; if (!j.tira || !j.mano.length) { j.tira = 0; p.fase = 'juega'; } return true; }
  if (p.pen) { if (a.t === 'salta') { p.pen = 0; return true; } if (a.t !== 'exilia' || (a.z !== 'mano' && a.z !== 'des') || !ent(a.i, 0, j[a.z].length - 1)) return false; const c = j[a.z].splice(a.i, 1)[0]; p.exi.push(c); p.pen--; p.ev = { s, t: 'exilia', c }; normaliza(p, s); return true; }
  if (a.t === 'carta') { if (!ent(a.i, 0, j.mano.length - 1)) return false; const id = j.mano[a.i], c = CARTA[id]; if (c.o && !ent(a.o, 0, 1)) return false; j.mano.splice(a.i, 1); (c.ref ? j.ref : j.mesa).push({ c: id }); efecto(p, s, c); if (c.o) efecto(p, s, c.o[a.o]); alianzas(p, s); normaliza(p, s); p.ev = { s, t: 'carta', c: id }; return true; }
  if (a.t === 'compra') { if (a.i === 'gata') { if (!p.gatas || p.pz < CARTA[GATA].c) return false; p.gatas--; p.pz -= CARTA[GATA].c; j.des.push(GATA); p.ev = { s, t: 'compra', c: GATA }; p.log.push(GATA); return true; } if (!ent(a.i, 0, FILA - 1) || p.fila[a.i] == null) return false; const id = p.fila[a.i]; if (CARTA[id].c > p.pz) return false; p.pz -= CARTA[id].c; j.des.push(id); p.fila[a.i] = p.mer.length ? p.mer.pop() : null; p.ev = { s, t: 'compra', c: id }; p.log.push(id); return true; }
  if (a.t === 'rompe') { if (!ent(a.i, 0, o.ref.length - 1)) return false; const r = CARTA[o.ref[a.i].c]; if (p.ga < r.ref || (guardia(p, 1 - s) && !r.gu)) return false; p.ga -= r.ref; const id = o.ref.splice(a.i, 1)[0].c; o.des.push(id); p.ev = { s, t: 'rompe', c: id }; return true; }
  if (a.t === 'fin') {
    const g = guardia(p, 1 - s) ? 0 : p.ga; o.vi -= g; p.ult = { s, g, para: p.ga - g, com: p.log }; p.log = []; j.mesa.forEach(x => j.des.push(x.c)); j.mesa = []; j.des.push(...j.mano); j.mano = []; roba(p, s, 5); p.pz = 0; p.ga = 0; p.pen = 0; p.n++; p.ev = { s, t: 'fin', g };
    if (o.vi <= 0) { o.vi = 0; p.gana = s; return true; } p.turno = 1 - s; j.ref.forEach(x => { x.a = 0; }); o.ref.forEach(x => { x.a = 0; }); if (o.tira && o.mano.length) { o.tira = Math.min(o.tira, o.mano.length); p.fase = 'descarta'; } else { o.tira = 0; p.fase = 'juega'; }
    o.ref.forEach(x => efecto(p, 1 - s, CARTA[x.c])); alianzas(p, 1 - s); normaliza(p, 1 - s); return true;
  }
  return false;
}
// ---- rival automático
export const K = { p: 1, g: 1.05, v: .9, r: 3.6, d: 1.7, x: 1.5, al: .16, co: .55, pt: .5, pv: 8, xt: .8, gt: .5, min: 1.2, gata: 6 };
const suma = (q, k) => (q.p || 0) * k.p + (q.g || 0) * k.g + (q.v || 0) * k.v + (q.r || 0) * k.r + (q.d || 0) * k.d + (q.x || 0) * k.x;
const poder = (id, j, k = K) => { const c = CARTA[id]; let v = suma(c, k) + (c.o ? Math.max(...c.o.map(q => suma(q, k))) + .8 : 0) + (c.ref ? c.ref * .35 + 1.6 + (c.gu ? 1 : 0) : 0); if (j && c.al) { const n = [...j.mz, ...j.mano, ...j.des, ...j.mesa.map(x => x.c), ...j.ref.map(x => x.c)].filter(x => CARTA[x].b === c.b).length; v += suma(c.al, k) * Math.min(.75, n * k.al); } return v; };
const basura = id => (id === 0 ? 3 : id === 1 ? 2.6 : id === GATA ? .5 : 0);
export function bot(p, s, nivel, rnd = Math.random, k = K) {
  const j = p.j[s], o = p.j[1 - s], ruido = [6, 3, .2][nivel];
  if (p.fase === 'descarta') { let m = 0; j.mano.forEach((c, i) => { if (poder(c, j) < poder(j.mano[m], j)) m = i; }); return { t: 'tira', i: nivel === 0 ? Math.floor(rnd() * j.mano.length) : m }; }
  if (p.pen) { let b = null, bv = 0; if (nivel === 0 && rnd() < .5) return { t: 'salta' }; for (const z of ['des', 'mano']) j[z].forEach((c, i) => { const v = basura(c) - (z === 'mano' ? .4 : 0); if (v > bv + .01) { bv = v; b = { t: 'exilia', z, i }; } }); return b && bv > 1 ? b : { t: 'salta' }; }
  if (j.mano.length) { // primero refugios y lo que roba; al final lo que destierra y lo que da a elegir
    let q = 0, kv = -9; j.mano.forEach((id, i) => { const c = CARTA[id], v = (c.r ? 5 : 0) + (c.al ? 1 : 0) + (c.ref ? 2 : 0) - (c.x ? 1 : 0) + (c.o ? -3 : 0); if (v > kv) { kv = v; q = i; } }); const c = CARTA[j.mano[q]], a = { t: 'carta', i: q };
    if (c.o) { const mata = !guardia(p, 1 - s) && p.ga + (c.o[1].g || 0) >= o.vi, da = p.fila.some(f => f != null && CARTA[f].c > p.pz && CARTA[f].c <= p.pz + (c.o[0].p || 0)); a.o = c.o[1].g ? (mata || !da || p.n >= 14 ? 1 : 0) : (j.vi < 14 || !da ? 1 : 0); if (nivel === 0) a.o = rnd() < .5 ? 0 : 1; } return a;
  }
  const letal = !guardia(p, 1 - s) && p.ga >= o.vi; if (!letal) { const g = o.ref.map((r, i) => [CARTA[r.c], i]).filter(([c]) => c.ref <= p.ga && (!guardia(p, 1 - s) || c.gu)).sort((a, b) => (b[0].gu || 0) - (a[0].gu || 0) || b[0].c - a[0].c); if (g.length && (nivel > 0 || rnd() < .6)) return { t: 'rompe', i: g[0][1] }; }
  const tarde = o.vi < 12 || j.vi < 10; let mj = null, mv = k.min; p.fila.forEach((id, i) => { if (id == null || CARTA[id].c > p.pz) return; const c = CARTA[id]; let v = poder(id, j, k) + c.c * k.co + rnd() * ruido; if (nivel > 0) { if (tarde) v += (c.g || 0) * k.gt - (c.p || 0) * .7; else if (p.n < k.pv) v += (c.p || 0) * k.pt + (c.x || 0) * k.xt; } if (v > mv) { mv = v; mj = i; } });
  if (mj != null) return { t: 'compra', i: mj }; if (p.gatas && p.pz >= 2 && p.n < k.gata) return { t: 'compra', i: 'gata' }; return { t: 'fin' };
}
