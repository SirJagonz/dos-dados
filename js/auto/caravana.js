// 23 · Caravana — dieciocho etapas de desierto en doce días.
import { COL, dado, h, ico, pieza } from '../util.js';
import { aro, letra, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, pantalla, tira, tirar, voz } from './comun.js';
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
  resumen: j => (j.fase === 'fin' ? (j.gana ? `Llega · ${puntos(j)}` : 'Perdida') : `${j.etapa}/18 · día ${j.dia}`),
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
    const xy = e => { const f = Math.floor(e / 5), c = f % 2 ? 4 - (e % 5) : e % 5; return [42 + c * 65 + (f % 2 ? 8 : 0), 58 + f * 76 + Math.sin(e * 1.9) * 7]; }, svg = lienzo('23', 344, 336, 'Ruta de dieciocho etapas con oasis en la sexta y la duodécima');
    for (let e = 0; e <= 18; e++) { const [x, y] = xy(e); svg.append(letra(x, y + 5.5, e || '·', 16, { titulo: true, color: e < j.etapa ? '#a88f5f' : '#1e1a18' })); }
    { const [x, y] = xy(j.etapa), izq = Math.floor(j.etapa / 5) % 2 === 1; svg.append(tinta(aro(x, y, 15), 3, COL[ctx.asiento] || COL[0]), pieza('camello', x, y - 17, 56, { voltea: izq })); if (j.cam > 1) svg.append(pieza('camello', x + (izq ? 24 : -24), y - 11, 38, { voltea: izq })); }
    const datos = tira([['sol', `${j.dia}/12`, 'Día'], ['odre', `${j.agua}/${2 * j.cam}`, 'Agua', { alerta: j.agua <= 1 }], ['camello', j.cam, 'Camellos', { alerta: j.cam === 1 }], ['mercancia', `${j.merc}/${2 * j.cam}`, 'Mercancía']]), abajo = [], op = (t, sub, a, cl) => boton([h('span', {}, t), h('small', {}, sub)], () => ctx.envia(a()), 'col ' + cl);
    if (ctx.pie) abajo.push(ctx.pie);
    else if (j.fase === 'fin') abajo.push(habla(j.d, j.msg, '', 'fin'), ctx.otra());
    else if (j.fase === 'marcha') abajo.push(habla(j.d, j.msg, `Etapa ${j.etapa} de 18.`), fila(op('Marcha', '+1 etapa, −1 agua', () => ({ t: 'marcha', m: 'normal' }), 'primario'), op('Forzada', '+2 etapas, −2 agua', () => ({ t: 'marcha', m: 'forzada' }), ''), op('Buscar agua', 'con 4 o más, +3', () => ({ t: 'marcha', m: 'agua', r: dado() }), '')));
    else if (j.fase === 'suceso') abajo.push(voz(j.msg), tirar(2, () => ctx.envia({ t: 'suceso', d: [dado(), dado()] }), 'Suceso del camino'));
    else abajo.push(habla(j.d, j.msg), fila(boton([ico('mercancia', 28), j.dec === 3 ? 'Entregar 2' : '1 por 2 de agua'], () => ctx.envia({ t: 'decide', si: true }), 'primario'), boton(j.dec === 3 ? [ico('camello', 28), 'Perder 1'] : 'No cambiar', () => ctx.envia({ t: 'decide', si: false }))));
    pantalla(root, { datos, tablero: svg, abajo, alto: 104, cartel: j.fase === 'fin' ? (j.gana ? '¡El zoco!' : 'Caravana perdida') : null });
  }
};
export default paralelo(def);
