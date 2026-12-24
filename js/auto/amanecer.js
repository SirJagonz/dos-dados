// 16 · Amanecer — doce horas, seis barricadas y un bosque que no deja de moverse.
import { COL, caraDado, dado, h, ico, pieza, s } from '../util.js';
import { letra } from '../mano.js';
import { boton, fila, habla, lienzo, pantalla, tira, tirar, voz } from './comun.js';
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
  resumen: j => (j.fase === 'fin' ? (j.gana ? `Amanece · ${puntos(j)}` : 'Caídos') : `hora ${j.hora} · ${j.sup} en pie`),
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
    const svg = lienzo('16', 344, 344, 'Cabaña en el centro y seis sectores de bosque'), ui = ctx.ui, usar = j.fase === 'usa' && !ctx.lectura;
    if (!usar) { ui.b = false; ui.i = 0; } if (ui.i == null || ui.i >= j.dd.length) ui.i = 0;
    const P = (r, a) => [172 + r * Math.cos(a * Math.PI / 180), 172 + r * Math.sin(a * Math.PI / 180)], q = p => p.map(v => v.toFixed(1)).join(' ');
    for (let k = 1; k <= 6; k++) {
      const am = (k - 1) * 60 - 90, a0 = am - 30, a1 = am + 30, d = `M${q(P(50, a0))}A50 50 0 0 1 ${q(P(50, a1))}L${q(P(163, a1))}A163 163 0 0 0 ${q(P(163, a0))}z`, zs = j.z.filter(z => z.s === k).sort((x, y) => x.h - y.h);
      if (zs.some(z => z.h === j.hora + 1)) svg.append(s('path', { d, fill: '#cb3f31', 'fill-opacity': .22 }));
      if (j.da && j.fase === 'defiende' && j.da.includes(k)) svg.append(s('path', { d, fill: '#f2c84b', 'fill-opacity': .22 }));
      const [bx, by] = P(66, am); svg.append(pieza('barricada', bx, by, 36, { rot: am + 90, ...(j.barr[k - 1] ? {} : { opacity: .17 }) }));
      const porH = {}; for (const z of zs) (porH[z.h] = porH[z.h] || []).push(z);
      for (const [hh, l] of Object.entries(porH)) l.forEach((z, i) => { const [x, y] = P(74 + Math.max(1, hh - j.hora) * 25, am + (i - (l.length - 1) / 2) * 20); svg.append(pieza('zombi', x, y, 34), s('circle', { cx: x + 12, cy: y - 11, r: 7.5, fill: +hh === j.hora + 1 ? '#cb3f31' : '#fffdf6', stroke: '#1e1a18', 'stroke-width': 1.3 }), letra(x + 12, y - 7, hh, 11, { color: +hh === j.hora + 1 ? '#fffdf6' : '#1e1a18' })); });
      const [nx, ny] = P(153, am - 19); svg.append(s('circle', { cx: nx, cy: ny, r: 11, fill: '#fffdf6', stroke: '#1e1a18', 'stroke-width': 1.7 }), letra(nx, ny + 6, k, 17, { titulo: true }));
      const suyo = usar && j.dd[ui.i] === k;
      if (usar && (ui.b ? !suyo : suyo)) svg.append(s('g', { class: 'late' }, s('path', { d, fill: COL[0], 'fill-opacity': .14, stroke: COL[0], 'stroke-width': 3.4, 'stroke-linejoin': 'round' })), s('path', { d, fill: 'transparent', class: 'toca', onclick: () => { const i = ui.i; ui.b = false; ui.i = 0; ctx.envia({ t: 'usa', i, s: k }); } }));
    }
    const datos = tira([['luna', `${j.hora}/12`, 'Hora'], ['persona', j.sup, 'En pie', { alerta: j.sup <= 1 }], ['barricada', j.barr.filter(Boolean).length, 'Enteras'], ['bengala', j.beng, 'Bengalas'], ['zombi', j.z.length, 'Zombis']]), abajo = [];
    if (ctx.pie) abajo.push(ctx.pie);
    else if (j.fase === 'fin') abajo.push(voz(j.msg, '', 'fin'), ctx.otra());
    else if (j.fase === 'aparecen') { const n = j.hora >= 7 ? 3 : 2; abajo.push(voz(j.msg), tirar(n, () => ctx.envia({ t: 'aparecen', d: Array.from({ length: n }, dado) }), `Aparecen: tirar ${n} dados`)); }
    else if (j.fase === 'defiende') abajo.push(habla(j.da, j.msg), tirar(2, () => ctx.envia({ t: 'defiende', d: [dado(), dado()] }), 'Defender: tirar 2 dados'));
    else {
      const v = j.dd[ui.i];
      abajo.push(h('div', { class: 'habla' }, h('span', { class: 'dados' }, j.dd.map((x, i) => h('button', { class: 'dadosel' + (ui.i === i ? ' sel' : ''), type: 'button', 'aria-label': `Usar el ${x}`, onclick: () => { ui.i = i; ui.b = false; ctx.redibuja(); } }, caraDado(x, 42)))), voz(j.msg, ui.b ? 'Bengala: toca el sector al que lo mandas.' : `Defiende el sector ${v}: tócalo.`)),
        fila(boton(`Defender el ${v}`, () => { const i = ui.i; ui.i = 0; ctx.envia({ t: 'usa', i, s: v }); }, 'primario'), j.beng > 0 ? boton([ico('bengala', 28), ui.b ? 'Guardarla' : 'Otro sector'], () => { ui.b = !ui.b; ctx.redibuja(); }, ui.b ? 'elegido' : '') : null));
    }
    pantalla(root, { datos, tablero: svg, abajo, alto: 104, cartel: j.fase === 'fin' ? (j.gana ? '¡Amanece!' : 'Nadie en pie') : null });
  }
};
export default paralelo(def);
