// 04 · Pólvora y Sal — duelo de capitanes en una carta de casillas hexagonales.
import { h, s, COL, dado, caraDado } from '../util.js';
import { marcador, aviso, boton, otra } from './comun.js';

const FILAS = 11, DIR = { 1: [1, -1], 2: [2, 0], 3: [1, 1], 4: [-1, 1], 5: [-2, 0], 6: [-1, -1] }, NDIR = { 1: 'noreste', 2: 'este', 3: 'sureste', 4: 'suroeste', 5: 'oeste', 6: 'noroeste' };
const k = c => c[0] + ',' + c[1], esp = c => [24 - c[0], 10 - c[1]], sim = l => [...new Set([...l, ...l.map(esp)].map(k))];
export const valida = ([x, r]) => r >= 0 && r < FILAS && (r % 2 ? x % 2 === 0 && x >= 0 && x <= 24 : x % 2 === 1 && x >= 1 && x <= 23);
export const PUERTO = [[0, 5], [24, 5]], ISLA = sim([[7, 2], [9, 2], [8, 3], [18, 1], [20, 1], [19, 2], [6, 5], [3, 6], [2, 7], [13, 6], [10, 7]]);
const TESOROS = sim([[12, 5], [5, 2], [14, 1], [20, 3], [15, 4]]), REMOLINO = [[12, 1], [12, 9]];
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const paso = (c, d) => [c[0] + DIR[d][0], c[1] + DIR[d][1]];
const junto = (a, b) => Object.keys(DIR).some(d => k(paso(a, d)) === k(b));
function recta(st, seat, d, n) { const out = []; let c = st.pos[seat]; for (let i = 0; i < n; i++) { c = paso(c, d); if (!valida(c) || ISLA.includes(k(c)) || k(c) === k(st.pos[1 - seat])) break; out.push(c); } return out; }
export function destinos(st, seat) { // casillas alcanzables este turno -> Map clave -> 'vela' | 'remo'
  const m = new Map();
  for (const d of [1, 2, 3, 4, 5, 6]) for (const c of recta(st, seat, d, 1)) m.set(k(c), 'remo');
  if (st.d) {
    const [a, b] = st.d;
    if (a === b) { for (const d of [1, 2, 3, 4, 5, 6]) for (const c of recta(st, seat, d, a)) m.set(k(c), 'vela'); }
    else for (const [rumbo, nudos] of [[a, b], [b, a]]) for (const c of recta(st, seat, rumbo, nudos)) m.set(k(c), 'vela');
  }
  return m;
}
const nueva = () => ({ pos: [[0, 5], [24, 5]], casco: [3, 3], bod: [0, 0], bot: [0, 0], tes: [...TESOROS], turno: 0, primero: true, d: null, fase: 'tira', salto: false, gana: null, msg: 'El capitán de Poniente (azul) zarpa primero y solo puede remar.' });
function finTurno(st) {
  if (st.gana != null) return;
  if (!st.tes.length && !st.bod[0] && !st.bod[1]) { st.fase = 'fin'; st.gana = st.bot[0] === st.bot[1] ? -1 : st.bot[0] > st.bot[1] ? 0 : 1; return; }
  st.turno = 1 - st.turno; st.d = null; st.fase = 'tira'; st.salto = false;
}
function llega(st, seat) {
  const c = k(st.pos[seat]); let t = '';
  const i = st.tes.indexOf(c);
  if (i >= 0 && st.bod[seat] < 2) { st.tes.splice(i, 1); st.bod[seat]++; t += ' Tesoro a la bodega.'; }
  if (c === k(PUERTO[seat]) && st.bod[seat]) { st.bot[seat] += st.bod[seat]; st.bod[seat] = 0; t += ` Descarga en puerto: ${st.bot[seat]} de botín.`; if (st.bot[seat] >= 3) { st.fase = 'fin'; st.gana = seat; } }
  return t;
}

export default {
  n: 4,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva()); return true; }
    if (st.fase === 'fin' || seat !== st.turno) return false;
    if (a.t === 'tira') { if (st.fase !== 'tira' || st.primero || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; st.d = a.d; st.fase = 'mueve'; st.msg = ''; return true; }
    if (a.t === 'mueve') {
      if (!(st.fase === 'mueve' || (st.fase === 'tira' && st.primero)) || !Array.isArray(a.c)) return false;
      const m = destinos(st, seat); if (!m.has(k(a.c))) return false;
      st.pos[seat] = [a.c[0], a.c[1]]; st.primero = false;
      st.msg = (m.get(k(a.c)) === 'vela' ? 'A vela.' : 'A remo.') + llega(st, seat);
      if (st.fase !== 'fin') st.fase = 'post';
      if (st.fase === 'post' && !REMOLINO.some(r => k(r) === k(st.pos[seat])) && !junto(st.pos[seat], st.pos[1 - seat])) finTurno(st);
      return true;
    }
    if (a.t === 'pasa') { if (st.fase === 'post' || (st.fase === 'mueve' && !destinos(st, seat).size)) { finTurno(st); return true; } return false; }
    if (a.t === 'salta') {
      if (st.fase !== 'post' || st.salto) return false;
      const i = REMOLINO.findIndex(r => k(r) === k(st.pos[seat])); if (i < 0 || k(REMOLINO[1 - i]) === k(st.pos[1 - seat])) return false;
      st.pos[seat] = [...REMOLINO[1 - i]]; st.salto = true; st.msg = 'El remolino lo escupe en el otro extremo.';
      if (!junto(st.pos[seat], st.pos[1 - seat])) finTurno(st);
      return true;
    }
    if (a.t === 'aborda') {
      if (st.fase !== 'post' || !junto(st.pos[seat], st.pos[1 - seat]) || !d6(a.a) || !d6(a.b)) return false;
      const yo = a.a + 1, el = a.b, o = 1 - seat; let t = `Abordaje: ${a.a}+1 contra ${a.b}. `;
      const g = yo > el ? seat : el > yo ? o : null;
      if (g == null) t += 'Nadie cede.';
      else { const p = 1 - g; if (st.bod[p] > 0 && st.bod[g] < 2) { st.bod[p]--; st.bod[g]++; t += 'Roba un tesoro de la bodega rival.'; } else { st.casco[p]--; t += 'Rompe 1 de Casco.'; if (st.casco[p] <= 0) { st.fase = 'fin'; st.gana = g; t += ' ¡Al fondo del mar!'; } } }
      st.msg = t; finTurno(st); return true;
    }
    return false;
  },
  render(root, st, api) {
    const W = 26, HH = 30, px = ([x, r]) => [x * W / 2 + W / 2 + 2, r * HH * .75 + HH / 2 + 2];
    const svg = s('svg', { viewBox: `0 0 ${13 * W + 4} ${FILAS * HH * .75 + HH * .25 + 4}`, class: 'tablero', role: 'img', 'aria-label': 'Carta náutica de casillas hexagonales' });
    const t = st.turno, puedo = st.fase !== 'fin' && api.puedo(t), dest = puedo && (st.fase === 'mueve' || (st.fase === 'tira' && st.primero)) ? destinos(st, t) : new Map();
    const hex = (cx, cy) => { let d = ''; for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 90); d += (i ? 'L' : 'M') + (cx + HH / 2 * Math.cos(a)).toFixed(1) + ' ' + (cy + HH / 2 * Math.sin(a)).toFixed(1); } return d + 'z'; };
    for (let r = 0; r < FILAS; r++) for (let x = 0; x <= 24; x++) {
      const c = [x, r]; if (!valida(c)) continue;
      const [cx, cy] = px(c), kk = k(c), isla = ISLA.includes(kk), pu = PUERTO.findIndex(p => k(p) === kk), d = dest.get(kk);
      svg.append(s('path', { d: hex(cx, cy), fill: isla ? '#111' : pu >= 0 ? COL[pu] : d ? '#e6f0ff' : '#fff', 'fill-opacity': pu >= 0 ? .25 : 1, stroke: '#111', 'stroke-width': .8 }));
      if (pu >= 0) svg.append(s('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: COL[pu] }, 'P'));
      if (st.tes.includes(kk)) svg.append(s('path', { d: `M${cx - 5} ${cy - 5}l10 10M${cx + 5} ${cy - 5}l-10 10`, stroke: '#111', 'stroke-width': 2.4 }));
      if (REMOLINO.some(q => k(q) === kk)) svg.append(s('circle', { cx, cy, r: 8, fill: 'none', stroke: '#111', 'stroke-width': 1.4, 'stroke-dasharray': '3 2' }), s('circle', { cx, cy, r: 3.5, fill: 'none', stroke: '#111', 'stroke-width': 1.4 }));
      if (d) svg.append(s('circle', { cx, cy, r: 4.5, fill: d === 'vela' ? COL[t] : 'none', stroke: COL[t], 'stroke-width': 1.8 }), s('path', { d: hex(cx, cy), fill: 'transparent', class: 'toca', onclick: () => api.envia({ t: 'mueve', c }, t) }));
    }
    [0, 1].forEach(i => { const [cx, cy] = px(st.pos[i]); svg.append(s('path', { d: `M${cx - 9} ${cy + 3}h18l-4 6h-10zM${cx} ${cy + 2}v-12l8 9z`, fill: COL[i], stroke: '#fff', 'stroke-width': 1.2 })); });
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : '');
    const partes = [marcador(api, [0, 1].map(i => `Botín ${st.bot[i]}/3`)),
      h('div', { class: 'roles' }, [0, 1].map(i => h('span', { style: { color: COL[i] } }, `Casco ${st.casco[i]}/3 · Bodega ${st.bod[i]}/2`))), svg,
      h('p', { class: 'nota' }, 'Rumbos del dado: 1 noreste · 2 este · 3 sureste · 4 suroeste · 5 oeste · 6 noroeste. Punto lleno: a vela; hueco: a remo.')];
    if (st.d) partes.push(h('div', { class: 'tirada' }, caraDado(st.d[0], 38), caraDado(st.d[1], 38), h('small', {}, st.d[0] === st.d[1] ? 'Dobles: viento a favor, tú eliges el rumbo.' : `${NDIR[st.d[0]]} hasta ${st.d[1]} nudos, o ${NDIR[st.d[1]]} hasta ${st.d[0]}.`)));
    if (st.msg) partes.push(aviso(st.msg));
    if (st.fase === 'fin') partes.push(aviso(st.gana < 0 ? 'Empate de botín.' : `${n(st.gana)} gana el duelo.`, 'fin'), otra(api));
    else if (!puedo) partes.push(aviso(`Turno de ${n(t)}.`));
    else if (st.fase === 'tira' && st.primero) partes.push(aviso('Primer turno: solo puedes remar. Toca una casilla contigua.'));
    else if (st.fase === 'tira') partes.push(boton('Tirar 2 dados', () => api.envia({ t: 'tira', d: [dado(), dado()] }, t), 'primario'));
    else if (st.fase === 'mueve') partes.push(dest.size ? aviso('Toca la casilla a la que quieres ir.') : boton('Sin movimiento: pasar', () => api.envia({ t: 'pasa' }, t)));
    else {
      const enRem = !st.salto && REMOLINO.some(r => k(r) === k(st.pos[t])), cerca = junto(st.pos[t], st.pos[1 - t]);
      partes.push(h('div', { class: 'fila' }, enRem ? boton('Saltar al otro remolino', () => api.envia({ t: 'salta' }, t)) : null,
        cerca ? boton('¡Al abordaje!', () => api.envia({ t: 'aborda', a: dado(), b: dado() }, t), 'primario') : null, boton('Terminar turno', () => api.envia({ t: 'pasa' }, t))));
    }
    root.replaceChildren(...partes);
  }
};
