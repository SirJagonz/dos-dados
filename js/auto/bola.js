// 12 · Bola Extra — pinball de tres bolas basado en Super-Skill Pinball.
import { h, dado, caraDado } from '../util.js';
import { aviso, boton } from './comun.js';
import { paralelo } from './marcos.js';

const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const LETRA = ['A', 'B', 'C'];
// Destinos posibles para un número v desde la zona actual -> lista de { z, k, nombre }
export function destinos(j, v) {
  const out = [], bump = Math.floor((v - 1) / 2), ramp = v <= 3 ? 0 : 1;
  const aBumper = () => { if (j.bump[bump].filter(x => x === v).length < 4 && !(j.zona === 'bumper' && (j.bi === bump || j.reb))) out.push({ z: 'bumper', k: bump, nombre: `Bumper ${bump * 2 + 1}–${bump * 2 + 2}` }); };
  const aDianas = () => { for (let k = 0; k < 3; k++) if (!j.dian[k][v - 1]) out.push({ z: 'diana', k, nombre: `Diana ${LETRA[k]}` }); };
  const aFlipper = () => { if (!j.flip[j.bola - 1][v - 1]) out.push({ z: 'flipper', k: j.bola - 1, nombre: 'Flipper' }); };
  if (j.zona === 'arriba' || j.zona === 'rampa') { aBumper(); aDianas(); aFlipper(); }
  else if (j.zona === 'bumper') { aBumper(); aDianas(); aFlipper(); }
  else if (j.zona === 'diana') aFlipper();
  else if (j.zona === 'flipper') { if (!j.ramp[ramp][v - 1 - ramp * 3]) out.push({ z: 'rampa', k: ramp, nombre: `Rampa ${LETRA[ramp]}` }); aBumper(); aDianas(); }
  return out;
}
export function puntos(j) {
  const rc = j.ramp.flat().filter(Boolean).length, rf = j.ramp.filter(r => r.every(Boolean)).length, bc = j.bump.reduce((a, b) => a + b.length, 0), bf = j.bump.filter(b => b.length === 8).length;
  const dc = j.dian.flat().filter(Boolean).length, df = j.dian.filter(r => r.every(Boolean)).length;
  return rc * 5 + rf * 10 + bc * 2 + bf * 5 + dc * 3 + df * 10;
}
const rango = p => (p >= 185 ? '¡Récord del bar!' : p >= 165 ? 'Mago del pinball' : p >= 140 ? 'Habitual' : 'Novato');
function pierde(j) {
  j.bola++; j.zona = 'arriba'; j.bi = null; j.reb = false; j.emp = true; j.d = null;
  if (j.bola > 3) { j.bola = 3; j.fase = 'fin'; j.msg = `Tercera bola por el desagüe. ${puntos(j)} puntos: ${rango(puntos(j))}.`; } else j.msg = `Bola perdida. Sale la ${j.bola}.ª.`;
}

const def = {
  n: 12,
  init: () => ({ bola: 1, zona: 'arriba', bi: null, reb: false, emp: true, ramp: [[false, false, false], [false, false, false]], bump: [[], [], []], dian: [0, 1, 2].map(() => Array(6).fill(false)), flip: [0, 1, 2].map(() => Array(6).fill(false)), d: null, fase: 'juega', msg: 'Primera bola.' }),
  resumen: j => `${puntos(j)} puntos · bola ${j.bola}/3` + (j.fase === 'fin' ? ' · fin' : ''),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    if (a.t === 'tira') { if (j.d || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; j.d = a.d; j.msg = ''; return true; }
    if (!j.d) return false;
    if (a.t === 'pierde') { if (j.d.some(v => destinos(j, v).length)) return false; pierde(j); return true; }
    if (a.t === 'usa') {
      if ((a.i !== 0 && a.i !== 1) || ![0, 1, -1].includes(a.aj)) return false;
      const v = j.d[a.i] + a.aj; if (!d6(v) || (a.aj !== 0 && !j.emp)) return false;
      const dst = destinos(j, v).find(x => x.z === a.z && x.k === a.k); if (!dst) return false;
      if (a.aj !== 0) j.emp = false;
      if (dst.z === 'bumper') { j.reb = j.zona === 'bumper'; j.bump[dst.k].push(v); j.bi = dst.k; }
      else { j.reb = false; j.bi = null; if (dst.z === 'diana') j.dian[dst.k][v - 1] = true; else if (dst.z === 'flipper') j.flip[dst.k][v - 1] = true; else j.ramp[dst.k][v - 1 - dst.k * 3] = true; }
      j.zona = dst.z; j.d = null; j.msg = `${v}: ${dst.nombre}.`; return true;
    }
    return false;
  },
  render(root, j, ctx) {
    const ui = ctx.ui, cas = (on, txt) => h('span', { class: 'pb' + (on ? ' on' : '') }, String(txt));
    const zona = (nombre, activa, ...kids) => h('div', { class: 'pzona' + (activa ? ' activa' : '') }, h('small', {}, nombre), ...kids);
    const partes = [h('div', { class: 'panel' }, h('div', { class: 'dato' }, h('small', {}, 'Bola'), h('b', {}, `${j.bola}/3`)), h('div', { class: 'dato', style: { gridColumn: 'span 2' } }, h('small', {}, 'Puntos'), h('b', {}, String(puntos(j)))), h('div', { class: 'dato', style: { gridColumn: 'span 2' } }, h('small', {}, 'Empujón'), h('b', {}, j.emp ? 'sí' : 'gastado'))),
      zona('Rampas · 5 por casilla, +10 completa', j.zona === 'rampa', h('div', { class: 'pfila' }, h('b', {}, 'A'), ...[1, 2, 3].map(v => cas(j.ramp[0][v - 1], v)), h('b', {}, 'B'), ...[4, 5, 6].map(v => cas(j.ramp[1][v - 4], v)))),
      zona('Bumpers · 2 por casilla, +5 completo', j.zona === 'bumper', ...[0, 1, 2].map(b => h('div', { class: 'pfila' + (j.zona === 'bumper' && j.bi === b ? ' aqui' : '') }, ...[0, 1, 2, 3].flatMap(i => [b * 2 + 1, b * 2 + 2].map(v => cas(j.bump[b].filter(x => x === v).length > i, v)))))),
      zona('Dianas · 3 por casilla, +10 fila completa', j.zona === 'diana', ...[0, 1, 2].map(k => h('div', { class: 'pfila' }, h('b', {}, LETRA[k]), ...[1, 2, 3, 4, 5, 6].map(v => cas(j.dian[k][v - 1], v))))),
      zona('Flippers · una fila por bola', j.zona === 'flipper', ...[0, 1, 2].map(k => h('div', { class: 'pfila' + (k === j.bola - 1 ? ' aqui' : '') }, h('b', {}, `${k + 1}.ª`), ...[1, 2, 3, 4, 5, 6].map(v => cas(j.flip[k][v - 1], v)))))];
    if (j.msg) partes.push(aviso(j.msg, j.fase === 'fin' ? 'fin' : ''));
    if (j.fase === 'fin') partes.push(ctx.otra());
    else if (!ctx.lectura) {
      const donde = { arriba: 'La bola entra por arriba.', rampa: 'La bola sale de la rampa: baja a bumpers, dianas o flippers.', bumper: j.reb ? 'En un bumper, ya ha rebotado: baja a dianas o flippers.' : 'En un bumper: puede rebotar a otro o bajar.', diana: 'En las dianas: solo puede bajar al flipper.', flipper: 'En el flipper: sube a rampas, bumpers o dianas.' }[j.zona];
      if (!j.d) partes.push(aviso(donde), boton('Tirar 2 dados', () => ctx.envia({ t: 'tira', d: [dado(), dado()] }), 'primario'));
      else {
        if (!j.emp) ui.aj = 0; ui.aj = ui.aj || 0;
        const ops = [0, 1].flatMap(i => { const v = j.d[i] + ui.aj; return d6(v) && !(i === 1 && j.d[0] === j.d[1]) ? destinos(j, v).map(x => ({ ...x, i, v })) : []; });
        partes.push(h('div', { class: 'tirada' }, caraDado(j.d[0], 40), caraDado(j.d[1], 40), h('small', {}, donde)));
        if (j.emp) partes.push(h('div', { class: 'fila' }, ...[-1, 0, 1].map(a => h('button', { class: 'btn mini' + (ui.aj === a ? ' primario' : ''), type: 'button', onclick: () => { ui.aj = a; ctx.redibuja(); } }, a === 0 ? 'Sin empujón' : `Empujón ${a > 0 ? '+1' : '−1'}`))));
        if (ops.length) partes.push(h('div', { class: 'fila' }, ops.map(o => boton(`${o.v} → ${o.nombre}`, () => { const act = { t: 'usa', i: o.i, aj: ui.aj, z: o.z, k: o.k }; ui.aj = 0; ctx.envia(act); }, 'primario'))));
        else partes.push(aviso(ui.aj ? 'Ni con ese empujón hay casilla.' : 'Ningún dado te da casilla.'));
        if (!j.d.some(v => destinos(j, v).length)) partes.push(boton('La bola se va por el desagüe', () => { ui.aj = 0; ctx.envia({ t: 'pierde' }); }));
      }
    }
    root.replaceChildren(...partes);
  }
};
export default paralelo(def);
