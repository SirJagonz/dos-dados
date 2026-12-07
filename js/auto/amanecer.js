// 16 · Amanecer — doce horas, seis barricadas y un bosque que no deja de moverse.
import { h, s, dado, caraDado } from '../util.js';
import { aviso, boton } from './comun.js';
import { paralelo } from './marcos.js';

const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const puntos = j => j.sup + j.barr.filter(Boolean).length;
const rango = p => (p >= 7 ? 'Ni un rasguño' : p >= 4 ? 'Noche dura' : 'Por los pelos');
function llegan(j) { // paso 1 de la hora actual
  const ya = j.z.filter(z => z.h === j.hora); j.z = j.z.filter(z => z.h !== j.hora); let t = '';
  for (const z of ya) { if (j.barr[z.s - 1]) { j.barr[z.s - 1] = false; t += ` Un zombi rompe la barricada ${z.s}.`; } else { j.sup--; t += ` Un zombi entra por el sector ${z.s}: un superviviente menos.`; } }
  if (j.sup <= 0) { j.sup = 0; j.fase = 'fin'; j.gana = false; t += ' No queda nadie en pie.'; }
  return t;
}
function finHora(j, txt) {
  if (j.hora >= 12) { j.fase = 'fin'; j.gana = true; j.msg = txt + ` Amanece. ${puntos(j)} puntos: ${rango(puntos(j))}.`; return; }
  j.hora++; j.dd = []; j.fase = 'aparecen'; const t = llegan(j); j.msg = txt + ` Hora ${j.hora}.` + t;
}
function defiende(j, sector) { // un dado de defensa sobre un sector
  const en = j.z.filter(z => z.s === sector).sort((a, b) => a.h - b.h);
  if (en.length) { j.z.splice(j.z.indexOf(en[0]), 1); return `Cae un zombi en el sector ${sector}.`; }
  if (!j.barr[sector - 1]) { j.barr[sector - 1] = true; return `Reparas la barricada ${sector}.`; }
  return `Nada que hacer en el sector ${sector}.`;
}

const def = {
  n: 16,
  init: () => ({ hora: 1, sup: 4, barr: [true, true, true, true, true, true], z: [], beng: 3, fase: 'aparecen', dd: [], da: null, msg: 'Hora 1. El bosque se mueve.', gana: null }),
  resumen: j => (j.fase === 'fin' ? (j.gana ? `Amanece · ${puntos(j)}` : 'Caídos') : `Hora ${j.hora}/12 · ${j.sup} en pie`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    if (a.t === 'aparecen') {
      const n = j.hora >= 7 ? 3 : 2;
      if (j.fase !== 'aparecen' || !Array.isArray(a.d) || a.d.length !== n || !a.d.every(d6)) return false;
      j.da = a.d;
      if (a.d[0] === a.d[1]) j.z.push({ s: a.d[0], h: j.hora + 2 }, { s: a.d[0], h: j.hora + 2 }); else j.z.push({ s: a.d[0], h: j.hora + 3 }, { s: a.d[1], h: j.hora + 3 });
      if (n === 3) j.z.push({ s: a.d[2], h: j.hora + 3 });
      j.msg = a.d[0] === a.d[1] ? `¡Horda en el sector ${a.d[0]}! Dos zombis que llegan a la hora ${j.hora + 2}.` : 'Aparecen zombis: llegarán dentro de tres horas.'; j.fase = 'defiende'; return true;
    }
    if (a.t === 'defiende') {
      if (j.fase !== 'defiende' || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false;
      if (a.d[0] === a.d[1]) {
        const sct = a.d[0], n = j.z.filter(z => z.s === sct).length; j.z = j.z.filter(z => z.s !== sct);
        let t = n ? `Dobles: limpias el sector ${sct} entero (${n}).` : 'Dobles: ' + defiende(j, sct);
        finHora(j, t); return true;
      }
      j.dd = a.d; j.fase = 'usa'; j.msg = ''; return true;
    }
    if (a.t === 'usa') {
      if (j.fase !== 'usa' || !Number.isInteger(a.i) || a.i < 0 || a.i >= j.dd.length || !d6(a.s)) return false;
      if (a.s !== j.dd[a.i]) { if (j.beng < 1) return false; j.beng--; }
      j.dd.splice(a.i, 1); const t = defiende(j, a.s);
      if (j.dd.length) j.msg = t; else finHora(j, t);
      return true;
    }
    return false;
  },
  render(root, j, ctx) {
    const svg = s('svg', { viewBox: '-160 -160 320 320', class: 'tablero cuadrado', role: 'img', 'aria-label': 'Cabaña en el centro y seis sectores con su barricada' });
    const ui = ctx.ui, usar = j.fase === 'usa' && !ctx.lectura; if (!usar) ui.b = null;
    for (let k = 1; k <= 6; k++) {
      const a0 = (k - 1) * 60 - 90 - 30, a1 = a0 + 60, am = (a0 + a1) / 2 * Math.PI / 180, p = (r, a) => `${(r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
      const zs = j.z.filter(z => z.s === k).sort((x, y) => x.h - y.h), pronto = zs.some(z => z.h === j.hora + 1);
      const d = `M${p(48, a0)}A48 48 0 0 1 ${p(48, a1)}L${p(155, a1)}A155 155 0 0 0 ${p(155, a0)}z`;
      svg.append(s('path', { d, fill: pronto ? '#ffe9e6' : '#fff', stroke: '#111', 'stroke-width': 1.5 }),
        s('path', { d: `M${p(56, a0 + 6)}A56 56 0 0 1 ${p(56, a1 - 6)}`, fill: 'none', stroke: '#111', 'stroke-width': j.barr[k - 1] ? 7 : 2, 'stroke-dasharray': j.barr[k - 1] ? null : '3 5' }),
        s('text', { x: 138 * Math.cos(am), y: 138 * Math.sin(am) + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }, String(k)),
        s('text', { x: 96 * Math.cos(am), y: 96 * Math.sin(am) + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#b00' }, zs.map(z => z.h).join(' ')));
      if (usar && ui.b != null) svg.append(s('path', { d, fill: 'transparent', class: 'toca', onclick: () => { const i = ui.b; ui.b = null; ctx.envia({ t: 'usa', i, s: k }); } }));
    }
    svg.append(s('circle', { cx: 0, cy: 0, r: 40, fill: '#111' }), s('text', { x: 0, y: -2, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#fff' }, 'CABAÑA'), s('text', { x: 0, y: 16, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#fff' }, `${j.sup} en pie`));
    const partes = [h('div', { class: 'panel' }, h('div', { class: 'dato' }, h('small', {}, 'Hora'), h('b', {}, `${j.hora}/12`)), h('div', { class: 'dato' }, h('small', {}, 'En pie'), h('b', {}, String(j.sup))), h('div', { class: 'dato' }, h('small', {}, 'Barricadas'), h('b', {}, String(j.barr.filter(Boolean).length))), h('div', { class: 'dato' }, h('small', {}, 'Bengalas'), h('b', {}, String(j.beng))), h('div', { class: 'dato' }, h('small', {}, 'En el bosque'), h('b', {}, String(j.z.length)))),
      svg, h('p', { class: 'nota' }, 'Los números rojos son la hora a la que llega cada zombi. Arco grueso: barricada entera. Sector rosado: llega alguien la próxima hora.')];
    if (j.da && j.fase !== 'aparecen') partes.push(h('div', { class: 'tirada' }, h('small', {}, 'Aparecieron en:'), ...j.da.map(x => caraDado(x, 26))));
    if (j.msg) partes.push(aviso(j.msg, j.fase === 'fin' ? 'fin' : ''));
    if (j.fase === 'fin') partes.push(ctx.otra());
    else if (!ctx.lectura) {
      if (j.fase === 'aparecen') partes.push(boton(`Aparecen: tirar ${j.hora >= 7 ? 3 : 2} dados`, () => ctx.envia({ t: 'aparecen', d: Array.from({ length: j.hora >= 7 ? 3 : 2 }, dado) }), 'primario'));
      else if (j.fase === 'defiende') partes.push(boton('Defender: tirar 2 dados', () => ctx.envia({ t: 'defiende', d: [dado(), dado()] }), 'primario'));
      else {
        partes.push(h('div', { class: 'fila' }, j.dd.map((x, i) => boton(`Usar el ${x} en su sector`, () => ctx.envia({ t: 'usa', i, s: x }), 'primario'))));
        if (j.beng > 0) partes.push(h('div', { class: 'fila' }, j.dd.map((x, i) => h('button', { class: 'btn mini' + (ui.b === i ? ' primario' : ''), type: 'button', onclick: () => { ui.b = ui.b === i ? null : i; ctx.redibuja(); } }, `Bengala con el ${x}`))), ui.b != null ? aviso('Toca en el dibujo el sector al que mandas ese dado.') : null);
      }
    }
    root.replaceChildren(...partes.filter(Boolean));
  }
};
export default paralelo(def);
