// Piezas de interfaz que comparten los juegos. Todas las pantallas siguen el mismo reparto para caber
// sin desplazarse: marcador, tira de datos, tablero (ocupa lo que sobre) y zona de mandos.
import { h, s, COL, ico, lamina, caraDado } from '../util.js';
export { ico };

export function marcador(api, valores, { centro = null, ver = null, alVer = null } = {}) {
  const lado = i => h(alVer ? 'button' : 'div', { class: 'marc' + (api.asiento === i ? ' yo' : '') + (ver === i ? ' visto' : ''), type: alVer ? 'button' : null, 'aria-pressed': alVer ? (ver === i ? 'true' : 'false') : null, 'aria-label': alVer ? 'Ver la hoja de ' + api.nombre(i) : null, style: { '--c': COL[i] }, onclick: alVer ? () => alVer(i) : null },
    h('b', {}, api.asiento === i && !api.solo ? 'Tú' : api.nombre(i)), valores ? h('span', { class: 'val' }, valores[i]) : null);
  return h('div', { class: 'marcador' }, lado(0), centro ? h('span', { class: 'centro' }, centro) : null, lado(1));
}
// lista de [icono, valor, etiqueta, {color, apagado}]
export const tira = datos => h('div', { class: 'tira' + (datos.length > 5 ? ' seis' : datos.length > 4 ? ' cinco' : '') }, datos.filter(Boolean).map(x => (x.nodeType ? x : celda(...x))));
const celda = (ic, v, et, o = {}) => h('div', { class: 'dato' + (o.apagado ? ' apagado' : '') + (o.alerta ? ' alerta' : ''), style: o.color ? { color: o.color } : null, title: et },
  Array.isArray(ic) ? ic.map(x => ico(x, 24)) : ico(ic, 28, et), h('span', {}, h('b', {}, v), h('small', {}, et)));
export const voz = (texto, pide = '', clase = '') => { const n = String(texto || '').length + String(pide || '').length; return h('p', { class: 'voz ' + clase + (n > 165 ? ' muylarga' : n > 105 ? ' larga' : ''), role: 'status' }, texto ? h('span', {}, texto + ' ') : null, pide ? h('b', {}, pide) : null); };
export const aviso = (texto, clase = '') => voz('', texto, clase);
// dados a la izquierda, texto a la derecha
export const habla = (d, texto, pide = '', clase = '') => h('div', { class: 'habla' }, d && d.length ? h('span', { class: 'dados' }, d.map(x => caraDado(x, d.length > 2 ? 32 : 40))) : null, voz(texto, pide, clase));
export const boton = (texto, alPulsar, clase = '') => h('button', { class: 'btn ' + clase, type: 'button', onclick: alPulsar }, texto);
export const fila = (...b) => { const l = b.flat(Infinity).filter(Boolean); return l.length ? h('div', { class: 'fila' + (l.length > 4 ? ' muchos' : '') }, l) : null; };
export const otra = (api, texto = 'Otra partida') => boton(texto, () => api.envia({ t: 'otra' }, api.asiento ?? 0), 'primario');
export const tirar = (n, alPulsar, texto) => boton([ico('dados', 30), texto || (n === 1 ? 'Tirar el dado' : `Tirar ${n} dados`)], alPulsar, 'primario');
export function necesitaRival(api) {
  return api.solo ? aviso('Aquí se decide en secreto y a la vez: hacen falta dos móviles. Crea una sala y pasa el código.', 'alerta') : null;
}
// svg con su fondo dibujado. Algunos fondos siguen «ex» unidades por arriba y por abajo: en un móvil alto se ve
// más dibujo y en uno bajo se recorta, sin mover el tablero.
const EX = { '05': 70, '13': 120, '18': 52, '19': 92, '22': 130, '25': 100, '29': 115, '33': 80, '34': 80, '35': 90, '36': 80, '37': 80, '38': 80, '39': 80, '40': 80, '33a': 80, '34a': 80, '35a': 80, '39a': 80, '40a': 80, '41': 80, '41a': 80, '42': 80, '42a': 80, '43': 80, '43a': 80, '44': 80, '44a': 80 };
// alto (en unidades de 344 de ancho) que le va a quedar al tablero en esta pantalla; tumbado, el de siempre
export function cabida(root, alto, datos = false, base = 372) {
  const w = root.clientWidth - 16, hh = root.clientHeight; if (w < 50 || hh < 50 || matchMedia('(orientation: landscape) and (max-height: 540px)').matches) return base;
  return Math.max(base, (hh - 6 - 36 - alto - (datos ? 52 : 10)) * 344 / w);
}
// enseña más alto del mismo dibujo, repartido por arriba y por abajo
export const estira = (svg, base, H) => { svg.setAttribute('viewBox', `0 ${(base - H) / 2} 344 ${H}`); return svg; };
export function lienzo(fondo, w, hh, etiqueta, clase = '') {
  const e = s('svg', { viewBox: `0 0 ${w} ${hh}`, class: 'tablero ' + clase, role: 'img', 'aria-label': etiqueta, preserveAspectRatio: 'xMidYMid meet' });
  const ex = fondo ? EX[fondo] ?? (fondo.startsWith('30-') ? 66 : 0) : 0; if (fondo) e.append(lamina('t/' + fondo, 0, -ex, w, hh + 2 * ex)); return e;
}
// reparto: el tablero se queda con el alto que dejen los demás; «alto» reserva sitio a los mandos para que no salte
export function pantalla(root, { cab, datos, tablero, abajo = [], alto = 104, cartel = null }) {
  root.replaceChildren(...[cab, datos, h('div', { class: 'lienzo' }, tablero, cartel ? h('div', { class: 'cartel' }, h('span', {}, cartel)) : null), h('div', { class: 'abajo', style: { minHeight: alto + 'px' } }, abajo.flat(Infinity).filter(Boolean))].filter(Boolean));
}
// dos flechas: «intercambiar»
export const cambio = () => s('svg', { viewBox: '0 0 30 24', width: 24, height: 19, 'aria-hidden': 'true' }, s('path', { d: 'M3 8Q14 5 25 8m-6-5l6 5-6 5M27 17Q16 20 5 17m6-5l-6 5 6 5', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
// pantalla de «¿a qué jugáis?» con la portada
export function eleccion(root, n, titulo, opciones) {
  const p = s('svg', { viewBox: '0 0 320 220', class: 'tablero', role: 'img', 'aria-label': 'Portada' }, lamina('p/' + String(n).padStart(2, '0'), 0, 0, 320, 220));
  pantalla(root, { tablero: p, alto: 160, abajo: [voz('', titulo), ...opciones.map(([t, f], i) => boton(t, f, i ? '' : 'primario'))] });
}
