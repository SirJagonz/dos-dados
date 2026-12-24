// Trazos temblorosos para lo que se dibuja en el momento (rutas, vallas, resaltados, números). Cada figura
// tiembla siempre igual: la semilla sale de sus propias coordenadas.
import { s } from './util.js';

function semilla(...a) { let q = 2166136261; for (const c of a.join()) { q ^= c.charCodeAt(0); q = Math.imul(q, 16777619); } return () => { q = Math.imul(q ^ (q >>> 15), 2246822507); q = Math.imul(q ^ (q >>> 13), 3266489909); return ((q ^= q >>> 16) >>> 0) / 4294967296; }; }
const f = v => v.toFixed(1), TINTA = '#1e1a18';

export function linea(x1, y1, x2, y2, j = 1) {
  const r = semilla(x1, y1, x2, y2), L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, a = Math.min(2.4, L * .03 + .4) * j, q = () => (r() - .5) * 2 * a, k1 = q(), k2 = q();
  return `M${f(x1)} ${f(y1)}C${f(x1 + (x2 - x1) * .33 + nx * k1)} ${f(y1 + (y2 - y1) * .33 + ny * k1)} ${f(x1 + (x2 - x1) * .67 + nx * k2)} ${f(y1 + (y2 - y1) * .67 + ny * k2)} ${f(x2)} ${f(y2)}`;
}
export function marco(x, y, w, h, j = 1) { return linea(x - .6, y, x + w + .8, y, j) + linea(x + w, y - .7, x + w, y + h + .6, j) + linea(x + w + .7, y + h, x - .7, y + h, j) + linea(x, y + h + .6, x, y - .6, j); }
export function aro(x, y, r, pasa = 24) {
  const q = semilla(x, y, r), n = 9, a0 = q() * 6.28, p = []; for (let i = 0; i <= n + 1; i++) { const a = a0 + i * (6.283 + pasa / 57.3) / (n + 1), rr = r + (q() - .5) * Math.min(1.8, r * .12); p.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
  return curva(p);
}
export function curva(p, cierra = false) {
  const n = p.length, g = k => (cierra ? p[(k + n) % n] : p[Math.max(0, Math.min(n - 1, k))]); let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < (cierra ? n : n - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; }
  return d + (cierra ? 'z' : '');
}
export function borron(x, y, w, h, j = 1.8) { // mancha de acuarela rectangular, de borde irregular
  const r = semilla(x, y, w, h), q = () => (r() - .5) * 2 * j, p = [], n = 3;
  for (let i = 0; i < n; i++) p.push([x + w * i / n + q(), y + q()]); for (let i = 0; i < n; i++) p.push([x + w + q(), y + h * i / n + q()]);
  for (let i = 0; i < n; i++) p.push([x + w - w * i / n + q(), y + h + q()]); for (let i = 0; i < n; i++) p.push([x + q(), y + h - h * i / n + q()]);
  return curva(p, true);
}

// ---- elementos svg ya hechos
export const tinta = (d, grosor = 1.6, color = TINTA, extra = {}) => s('path', { d, fill: 'none', stroke: color, 'stroke-width': grosor, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'pointer-events': 'none', ...extra });
export const mancha = (x, y, w, h, color, alfa = .45, extra = {}) => s('path', { d: borron(x, y, w, h), fill: color, 'fill-opacity': alfa, 'pointer-events': 'none', ...extra });
export const letra = (x, y, texto, size = 14, { color = TINTA, titulo = false, halo = null, ancla = 'middle', ...extra } = {}) => s('text', { x, y, 'text-anchor': ancla, 'font-size': size, fill: color, class: titulo ? 'tit' : 'let', 'pointer-events': 'none',
  ...(halo ? { stroke: halo, 'stroke-width': Math.max(2.4, size * .2), 'stroke-linejoin': 'round', 'paint-order': 'stroke' } : {}), ...extra }, String(texto));
// zona pulsable: transparente, encima de todo
export const pulsa = (x, y, w, h, alPulsar, clase = '') => s('rect', { x, y, width: w, height: h, fill: 'transparent', class: 'toca ' + clase, onclick: alPulsar });
export const pulsaAro = (x, y, r, alPulsar, clase = '') => s('circle', { cx: x, cy: y, r, fill: 'transparent', class: 'toca ' + clase, onclick: alPulsar });
// resaltado de «aquí puedes»: aro o recuadro que late
export const lateAro = (x, y, r, color, grosor = 2.6) => s('g', { class: 'late' }, s('circle', { cx: x, cy: y, r, fill: color, 'fill-opacity': .16, 'pointer-events': 'none' }), tinta(aro(x, y, r), grosor, color));
export const lateCaja = (x, y, w, h, color, grosor = 2.6) => s('g', { class: 'late' }, mancha(x, y, w, h, color, .18), tinta(marco(x, y, w, h), grosor, color));
