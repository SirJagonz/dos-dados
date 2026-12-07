// 23 · Caravana — dieciocho etapas de desierto en doce días.
import { h, s, dado, caraDado } from '../util.js';
import { aviso, boton } from './comun.js';
import { paralelo } from './marcos.js';

const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const SUCESO = { 2: 'Tormenta de arena: pierdes 1 camello.', 3: 'Bandidos: entrega 2 mercancías o pierde 1 camello.', 4: 'Pozo envenenado: −2 de Agua.', 5: 'Calor abrasador: −1 de Agua.', 6: 'Te desorientas: retrocedes 1 etapa.', 7: 'Calma. No pasa nada.', 8: 'Nómadas: puedes cambiar 1 mercancía por 2 de Agua.', 9: 'Charca: +1 de Agua.', 10: 'Buen rumbo: avanzas 1 etapa.', 11: 'Mercader: +1 mercancía.', 12: 'Guía tuareg: +1 de Agua y avanzas 1 etapa.' };
const puntos = j => 2 * j.merc + j.cam + (12 - j.dia);
const rango = p => (p >= 19 ? 'Leyenda del desierto' : p >= 15 ? 'Señor de la ruta' : p >= 10 ? 'Mercader' : 'Buhonero');
const tope = j => { j.agua = Math.min(j.agua, 2 * j.cam); j.merc = Math.min(j.merc, 2 * j.cam); };
function pierdeCamello(j, n = 1) { j.cam = Math.max(0, j.cam - n); tope(j); if (j.cam === 0) { j.fase = 'fin'; j.gana = false; j.msg += ' Sin camellos, se acabó.'; } }
function gasta(j, n) { const debe = Math.max(0, n - j.agua); j.agua = Math.max(0, j.agua - n); if (debe) { j.msg += ` Sed: te faltan ${debe} de Agua y pierdes ${debe > 1 ? debe + ' camellos' : '1 camello'}.`; pierdeCamello(j, debe); } }
function llega(j) { if (j.fase !== 'fin' && j.etapa >= 18) { j.etapa = 18; j.fase = 'fin'; j.gana = true; j.msg += ` ¡El zoco! ${puntos(j)} puntos: ${rango(puntos(j))}.`; return true; } return false; }
function finDia(j) {
  if (j.fase === 'fin') return;
  if ([6, 12].some(o => j.ini < o && j.etapa >= o)) { j.agua = 2 * j.cam; j.msg += ' Oasis: llenas el Agua.'; }
  if (j.dia >= 12) { j.fase = 'fin'; j.gana = false; j.msg += ' Se acabaron los doce días: el zoco ha cerrado.'; return; }
  j.dia++; j.ini = j.etapa; j.fase = 'marcha';
}

const def = {
  n: 23,
  init: () => ({ etapa: 0, ini: 0, dia: 1, agua: 6, cam: 4, merc: 6, fase: 'marcha', d: null, msg: 'Día 1. Dieciocho etapas por delante.', gana: null }),
  resumen: j => (j.fase === 'fin' ? (j.gana ? `Llega · ${puntos(j)}` : 'Perdida') : `Etapa ${j.etapa}/18 · día ${j.dia}`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    if (a.t === 'marcha') {
      if (j.fase !== 'marcha' || !['normal', 'forzada', 'agua'].includes(a.m) || (a.m === 'agua' && !d6(a.r))) return false;
      j.d = null;
      if (a.m === 'agua') { if (a.r >= 4) { j.agua = Math.min(2 * j.cam, j.agua + 3); j.msg = `Buscas agua (${a.r}): encuentras 3.`; } else j.msg = `Buscas agua (${a.r}): nada.`; }
      else { const n = a.m === 'normal' ? 1 : 2; j.etapa += n; j.msg = `Marcha ${a.m}: avanzas ${n}.`; gasta(j, n); if (j.fase === 'fin') return true; if (llega(j)) return true; }
      j.fase = 'suceso'; return true;
    }
    if (a.t === 'suceso') {
      if (j.fase !== 'suceso' || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false;
      const sc = a.d[0] + a.d[1]; j.d = a.d; j.msg = SUCESO[sc];
      if (sc === 2) pierdeCamello(j);
      else if (sc === 3) { if (j.merc >= 2) { j.fase = 'decide'; j.dec = 3; return true; } j.msg += ' No tienes dos mercancías: pierdes el camello.'; pierdeCamello(j); }
      else if (sc === 4) gasta(j, 2); else if (sc === 5) gasta(j, 1);
      else if (sc === 6) j.etapa = Math.max(0, j.etapa - 1);
      else if (sc === 8) { if (j.merc >= 1 && j.agua < 2 * j.cam) { j.fase = 'decide'; j.dec = 8; return true; } }
      else if (sc === 9) j.agua = Math.min(2 * j.cam, j.agua + 1);
      else if (sc === 10) j.etapa++;
      else if (sc === 11) j.merc = Math.min(2 * j.cam, j.merc + 1);
      else if (sc === 12) { j.agua = Math.min(2 * j.cam, j.agua + 1); j.etapa++; }
      if (!llega(j)) finDia(j); return true;
    }
    if (a.t === 'decide') {
      if (j.fase !== 'decide') return false; j.fase = 'suceso';
      if (j.dec === 3) { if (a.si) { j.merc -= 2; j.msg = 'Entregas 2 mercancías a los bandidos.'; } else { j.msg = 'Te resistes: pierdes 1 camello.'; pierdeCamello(j); } }
      else if (a.si) { j.merc--; j.agua = Math.min(2 * j.cam, j.agua + 2); j.msg = 'Cambias 1 mercancía por 2 de Agua.'; } else j.msg = 'Dejas pasar a los nómadas.';
      j.dec = null; finDia(j); return true;
    }
    return false;
  },
  render(root, j, ctx) {
    const svg = s('svg', { viewBox: '0 0 342 96', class: 'tablero', role: 'img', 'aria-label': 'Ruta de dieciocho etapas con oasis en la sexta y la duodécima' });
    for (let e = 0; e <= 18; e++) { const f = e <= 9 ? 0 : 1, c = f ? 18 - e : e, x = 4 + c * 33.5, y = 6 + f * 46, oasis = e === 6 || e === 12;
      svg.append(s('rect', { x, y, width: 31, height: 38, fill: e === j.etapa ? '#111' : oasis ? '#dff0e0' : '#fff', stroke: '#111', 'stroke-width': oasis ? 2.4 : 1 }),
        s('text', { x: x + 15.5, y: y + 22, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: e === j.etapa ? '#fff' : '#111' }, e === 0 ? 'S' : e === 18 ? 'Z' : String(e)),
        oasis ? s('text', { x: x + 15.5, y: y + 34, 'text-anchor': 'middle', 'font-size': 7.5, 'font-weight': 700, fill: e === j.etapa ? '#fff' : '#111' }, 'OASIS') : null); }
    const partes = [h('div', { class: 'panel' }, h('div', { class: 'dato' }, h('small', {}, 'Día'), h('b', {}, `${j.dia}/12`)), h('div', { class: 'dato' }, h('small', {}, 'Agua'), h('b', {}, `${j.agua}/${2 * j.cam}`)), h('div', { class: 'dato' }, h('small', {}, 'Camellos'), h('b', {}, String(j.cam))), h('div', { class: 'dato' }, h('small', {}, 'Mercancías'), h('b', {}, `${j.merc}/${2 * j.cam}`)), h('div', { class: 'dato' }, h('small', {}, 'Etapa'), h('b', {}, `${j.etapa}/18`))),
      svg, h('p', { class: 'nota' }, 'S: salida · Z: el zoco. Tope de Agua y de mercancías: 2 por camello.')];
    if (j.d) partes.push(h('div', { class: 'tirada' }, caraDado(j.d[0], 34), caraDado(j.d[1], 34), h('b', {}, '= ' + (j.d[0] + j.d[1]))));
    if (j.msg) partes.push(aviso(j.msg, j.fase === 'fin' ? 'fin' : ''));
    if (j.fase === 'fin') partes.push(ctx.otra());
    else if (!ctx.lectura) {
      if (j.fase === 'marcha') partes.push(h('div', { class: 'fila' }, boton('Marcha normal: +1 etapa, −1 Agua', () => ctx.envia({ t: 'marcha', m: 'normal' }), 'primario'), boton('Forzada: +2 etapas, −2 Agua', () => ctx.envia({ t: 'marcha', m: 'forzada' })), boton('Buscar agua (4+ → +3)', () => ctx.envia({ t: 'marcha', m: 'agua', r: dado() }))));
      else if (j.fase === 'suceso') partes.push(boton('Suceso del camino: tirar 2 dados', () => ctx.envia({ t: 'suceso', d: [dado(), dado()] }), 'primario'));
      else partes.push(h('div', { class: 'fila' }, boton(j.dec === 3 ? 'Entregar 2 mercancías' : 'Cambiar 1 mercancía por 2 de Agua', () => ctx.envia({ t: 'decide', si: true }), 'primario'), boton(j.dec === 3 ? 'Perder 1 camello' : 'No cambiar', () => ctx.envia({ t: 'decide', si: false }))));
    }
    partes.push(h('p', { class: 'nota' }, 'Sucesos: ' + Object.entries(SUCESO).map(([k2, v]) => `${k2} ${v}`).join(' ')));
    root.replaceChildren(...partes);
  }
};
export default paralelo(def);
