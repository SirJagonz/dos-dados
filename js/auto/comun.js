// Piezas de interfaz que comparten los juegos con reglas automáticas.
import { h, s, COL } from '../util.js';

export function marcador(api, valores, etiqueta = '') {
  return h('div', { class: 'marcador' }, [0, 1].map(i =>
    h('div', { class: 'marc' + (api.asiento === i ? ' yo' : ''), style: { borderColor: COL[i] } },
      h('span', { class: 'punto', style: { background: COL[i] } }),
      h('b', {}, api.nombre(i) + (api.asiento === i ? ' (tú)' : '')),
      valores ? h('span', { class: 'val' }, String(valores[i]) + (etiqueta ? ' ' + etiqueta : '')) : null)));
}
export const aviso = (texto, clase = '') => h('div', { class: 'aviso ' + clase, role: 'status' }, texto);
export const boton = (texto, alPulsar, clase = '') => h('button', { class: 'btn ' + clase, type: 'button', onclick: alPulsar }, texto);
export const otra = (api, texto = 'Otra partida') => boton(texto, () => api.envia({ t: 'otra' }, api.asiento ?? 0), 'primario');
export function necesitaRival(api) {
  return api.solo ? aviso('Este juego se decide en secreto y a la vez: necesita a otra persona conectada. Crea una sala y pásale el código.', 'alerta') : null;
}
export function ficha(x, y, seat, r = 11, extra = {}) {
  return s('circle', { cx: x, cy: y, r, fill: COL[seat], stroke: '#fff', 'stroke-width': 2.5, ...extra });
}

export function mano(tipo, size = 54) {
  const st = { fill: '#fff', stroke: '#111', 'stroke-width': 1.7, 'stroke-linejoin': 'round' };
  const ln = { fill: 'none', stroke: '#111', 'stroke-width': 1.5, 'stroke-linecap': 'round' };
  const g = s('svg', { viewBox: '-23 -26 46 48', width: size, height: size, role: 'img', 'aria-label': tipo });
  if (tipo === 'piedra') {
    g.append(s('path', { d: 'M-13 -4c0-7 5-9 7-9 2-3 6-3 7 0 2-2 6-2 7 1 3-1 6 1 6 5v12c0 8-5 12-13 12s-14-5-14-12z', ...st }),
      s('path', { d: 'M-6 -13v9M1 -13v9M8 -12v8', ...ln }), s('path', { d: 'M-13 3c6-4 14-3 18 1 2 2 1 6-3 6h-8', ...ln }));
  } else if (tipo === 'papel') {
    for (const [x, hh] of [[-12, 17], [-5.8, 22], [0.4, 20], [6.6, 14]]) g.append(s('rect', { x, y: -hh, width: 5.6, height: hh + 6, rx: 2.8, ...st }));
    g.append(s('rect', { x: -29, y: 4, width: 17, height: 6, rx: 3, transform: 'rotate(40 -12 8)', ...st }), s('path', { d: 'M-12 0h24.2v8c0 8-5 12-12 12s-12-5-12-12z', ...st }));
  } else {
    g.append(s('rect', { x: -10, y: -23, width: 5.8, height: 27, rx: 2.9, transform: 'rotate(-15 -7 2)', ...st }),
      s('rect', { x: -1.5, y: -23, width: 5.8, height: 27, rx: 2.9, transform: 'rotate(14 1.5 2)', ...st }),
      s('path', { d: 'M-12 0h24v8c0 8-5 12-12 12s-12-5-12-12z', ...st }), s('path', { d: 'M5 0v6M9.5 1v5', ...ln }), s('path', { d: 'M-12 7c5-3 11-2 14 1 2 2 1 5-2 5h-6', ...ln }));
  }
  return g;
}
