// 17 · Parque 9 — rescate en solitario basado en Flash Point.
import { h, s, dado, caraDado } from '../util.js';
import { aviso, boton } from './comun.js';
import { paralelo } from './marcos.js';

const PUERTAS = ['1,3', '4,6', '6,4', '3,1'], VICT = ['2,2', '2,5', '3,4', '4,2', '5,5', '5,3'], FOCOS = ['1,6', '3,3', '6,1'];
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6, k = (r, c) => r + ',' + c;
const vec = (r, c) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 1 && a <= 6 && b >= 1 && b <= 6);
const junto = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
function arde(j, notas) { // consecuencias de las casillas en llamas
  for (const v of [...j.vic]) if (j.g[v] === 2) { j.vic.splice(j.vic.indexOf(v), 1); j.perd++; notas.push('Una persona queda atrapada por el fuego.'); }
  if (j.g[k(...j.pos)] === 2) {
    j.vidas--; notas.push('El fuego te alcanza: pierdes una vida.');
    if (j.carga) { j.carga = false; j.perd++; notas.push('Pierdes a quien llevabas.'); }
    const cola = [j.pos], visto = new Set([k(...j.pos)]); let dest = null;
    while (cola.length && !dest) { const p = cola.shift(); for (const q of vec(...p)) { if (visto.has(k(...q))) continue; visto.add(k(...q)); if (j.g[k(...q)] !== 2) { dest = q; break; } cola.push(q); } }
    if (dest) j.pos = dest;
  }
  if (j.perd >= 2 || j.vidas <= 0) { j.fase = 'fin'; j.gana = false; notas.push(j.vidas <= 0 ? 'Te quedas sin vidas.' : 'Han caído dos personas.'); }
}
function sube(j, r, c, notas) {
  const kk = k(r, c);
  if (j.g[kk] === 2) { notas.push(`Explosión en fila ${r}, columna ${c}.`); for (const [a, b] of vec(r, c)) if (j.g[k(a, b)] < 2) j.g[k(a, b)]++; }
  else { j.g[kk]++; notas.push(`Fila ${r}, columna ${c}: ${j.g[kk] === 2 ? 'fuego' : 'humo'}.`); }
}
function propaga(j) { let ch = true; while (ch) { ch = false; for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) if (j.g[k(r, c)] === 1 && vec(r, c).some(q => j.g[k(...q)] === 2)) { j.g[k(r, c)] = 2; ch = true; } } }
function trasFuego(j, notas) {
  arde(j, notas); j.nf++; j.d = null;
  if (j.fase !== 'fin') {
    if (j.nf >= 2) { propaga(j); arde(j, notas); if (j.fase !== 'fin') { j.fase = 'actua'; j.pa = 4; j.nf = 0; notas.push('Tu turno: 4 puntos.'); } } else j.fase = 'fuego';
  }
  j.msg = notas.join(' ');
}

const def = {
  n: 17,
  init: () => { const g = {}; for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) g[k(r, c)] = FOCOS.includes(k(r, c)) ? 2 : 0; return { g, pos: [1, 3], carga: false, vic: [...VICT], resc: 0, perd: 0, vidas: 2, pa: 4, nf: 0, d: null, fase: 'actua', msg: 'Entras por la puerta norte. 4 puntos de acción.', gana: null }; },
  resumen: j => (j.fase === 'fin' ? (j.gana ? 'Cinco a salvo' : 'Derrota') : `${j.resc}/5 a salvo · ${j.perd} perdidos`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    if (j.fase === 'actua') {
      if (a.t === 'mueve') {
        const coste = j.carga ? 2 : 1;
        if (!d6(a.r) || !d6(a.c) || !junto(j.pos, [a.r, a.c]) || j.g[k(a.r, a.c)] === 2 || j.pa < coste) return false;
        j.pos = [a.r, a.c]; j.pa -= coste; j.msg = '';
        const kk = k(a.r, a.c), i = j.vic.indexOf(kk);
        if (!j.carga && i >= 0) { j.vic.splice(i, 1); j.carga = true; j.msg = 'Cargas con una persona.'; }
        if (j.carga && PUERTAS.includes(kk)) { j.carga = false; j.resc++; j.msg = `¡Rescatada! Van ${j.resc}.`; if (j.resc >= 5) { j.fase = 'fin'; j.gana = true; j.msg = 'La quinta persona sale a la calle. Trabajo hecho.'; return true; } }
        if (j.pa === 0) j.fase = 'fuego';
        return true;
      }
      if (a.t === 'apaga') {
        if (!d6(a.r) || !d6(a.c) || !(junto(j.pos, [a.r, a.c]) || (j.pos[0] === a.r && j.pos[1] === a.c)) || j.g[k(a.r, a.c)] < 1 || j.pa < 1) return false;
        j.g[k(a.r, a.c)]--; j.pa--; j.msg = ''; if (j.pa === 0) j.fase = 'fuego'; return true;
      }
      if (a.t === 'fin') { j.fase = 'fuego'; j.pa = 0; return true; }
      return false;
    }
    if (a.t === 'fuego') {
      if (j.fase !== 'fuego' || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false;
      if (a.d[0] === a.d[1]) { const notas = []; sube(j, a.d[0], a.d[1], notas); trasFuego(j, notas); } else { j.d = a.d; j.fase = 'elige'; j.msg = ''; }
      return true;
    }
    if (a.t === 'elige') { if (j.fase !== 'elige' || (a.f !== 0 && a.f !== 1)) return false; const notas = []; j.fase = 'fuego'; sube(j, j.d[a.f], j.d[1 - a.f], notas); trasFuego(j, notas); return true; }
    return false;
  },
  render(root, j, ctx) {
    const Q = 50, O = 22, ui = ctx.ui, act = j.fase === 'actua' && !ctx.lectura;
    if (!act) ui.modo = 'mueve'; ui.modo = ui.modo || 'mueve';
    const svg = s('svg', { viewBox: `0 0 ${6 * Q + 2 * O} ${6 * Q + 2 * O}`, class: 'tablero cuadrado', role: 'img', 'aria-label': 'Planta de seis por seis con cuatro puertas' });
    for (let i = 1; i <= 6; i++) svg.append(s('text', { x: O + (i - .5) * Q, y: 14, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#777' }, String(i)), s('text', { x: 9, y: O + (i - .5) * Q + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#777' }, String(i)));
    for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) {
      const x = O + (c - 1) * Q, y = O + (r - 1) * Q, g = j.g[k(r, c)], cerca = junto(j.pos, [r, c]), aqui = j.pos[0] === r && j.pos[1] === c;
      const puedeMover = act && ui.modo === 'mueve' && cerca && g !== 2 && j.pa >= (j.carga ? 2 : 1), puedeApagar = act && ui.modo === 'apaga' && (cerca || aqui) && g > 0;
      const elige = j.fase === 'elige' && !ctx.lectura && ((r === j.d[0] && c === j.d[1]) || (r === j.d[1] && c === j.d[0]));
      svg.append(s('rect', { x, y, width: Q, height: Q, fill: g === 2 ? '#111' : g === 1 ? '#cfcfcf' : '#fff', stroke: '#111', 'stroke-width': 1 }));
      if (PUERTAS.includes(k(r, c))) svg.append(s('rect', { x: x + 3, y: y + 3, width: Q - 6, height: Q - 6, fill: 'none', stroke: g === 2 ? '#fff' : '#111', 'stroke-width': 2, 'stroke-dasharray': '5 3' }), s('text', { x: x + Q / 2, y: y + Q - 7, 'text-anchor': 'middle', 'font-size': 8.5, 'font-weight': 700, fill: g === 2 ? '#fff' : '#111' }, 'PUERTA'));
      if (g === 2) svg.append(s('path', { d: `M${x + Q / 2} ${y + 40}c-10 0-13-9-8-17 2 3 4 4 5 2 1-6-1-10 3-17 2 8 11 12 11 22 0 6-5 10-11 10z`, fill: '#fff' }));
      if (j.vic.includes(k(r, c))) svg.append(s('circle', { cx: x + Q / 2, cy: y + 15, r: 6, fill: '#fff', stroke: '#111', 'stroke-width': 2 }), s('path', { d: `M${x + Q / 2 - 9} ${y + 38}c0-11 4-15 9-15s9 4 9 15z`, fill: '#fff', stroke: '#111', 'stroke-width': 2 }));
      if (aqui) svg.append(s('circle', { cx: x + Q / 2, cy: y + Q / 2, r: 14, fill: '#1d5bd8', stroke: '#fff', 'stroke-width': 3 }), j.carga ? s('circle', { cx: x + Q / 2 + 11, cy: y + Q / 2 - 11, r: 6, fill: '#fff', stroke: '#111', 'stroke-width': 2 }) : null);
      if (puedeMover || puedeApagar || elige) svg.append(s('rect', { x: x + 2, y: y + 2, width: Q - 4, height: Q - 4, fill: 'none', stroke: elige ? '#d43a2f' : '#1d5bd8', 'stroke-width': 3, 'stroke-dasharray': '6 4' }),
        s('rect', { x, y, width: Q, height: Q, fill: 'transparent', class: 'toca', onclick: () => ctx.envia(elige ? { t: 'elige', f: r === j.d[0] && c === j.d[1] ? 0 : 1 } : { t: ui.modo, r, c }) }));
    }
    const partes = [h('div', { class: 'panel' }, h('div', { class: 'dato' }, h('small', {}, 'Rescatados'), h('b', {}, `${j.resc}/5`)), h('div', { class: 'dato' }, h('small', {}, 'Perdidos'), h('b', {}, `${j.perd}/2`)), h('div', { class: 'dato' }, h('small', {}, 'Vidas'), h('b', {}, String(j.vidas))), h('div', { class: 'dato' }, h('small', {}, 'Puntos'), h('b', {}, String(j.pa))), h('div', { class: 'dato' }, h('small', {}, 'Cargas'), h('b', {}, j.carga ? 'sí' : 'no'))),
      svg, h('p', { class: 'nota' }, 'Gris: humo. Negro con llama: fuego. Círculo azul: tú. Mover cuesta 1 punto (2 si cargas); apagar, 1 por grado.')];
    if (j.d) partes.push(h('div', { class: 'tirada' }, caraDado(j.d[0], 36), caraDado(j.d[1], 36), h('b', {}, 'El fuego avanza: toca cuál de las dos casillas')));
    if (j.msg) partes.push(aviso(j.msg, j.fase === 'fin' ? 'fin' : ''));
    if (j.fase === 'fin') partes.push(ctx.otra());
    else if (!ctx.lectura) {
      if (j.fase === 'actua') partes.push(h('div', { class: 'fila' }, ...[['mueve', 'Mover'], ['apaga', 'Apagar']].map(([m, t]) => h('button', { class: 'btn' + (ui.modo === m ? ' primario' : ''), type: 'button', onclick: () => { ui.modo = m; ctx.redibuja(); } }, t)), boton('Terminar turno', () => ctx.envia({ t: 'fin' }))));
      else if (j.fase === 'fuego') partes.push(boton(`El fuego avanza (${j.nf + 1} de 2): tirar`, () => ctx.envia({ t: 'fuego', d: [dado(), dado()] }), 'primario'));
    }
    root.replaceChildren(...partes.filter(Boolean));
  }
};
export default paralelo(def);
