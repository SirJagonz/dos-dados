// Utilidades comunes: DOM, azar, hash síncrono, dados dibujados.

export const COL = ['#1d5bd8', '#d43a2f', '#6b6b6b']; // asiento 0, asiento 1, espectador
export const NOMBRE_COL = ['azul', 'rojo'];

export function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(Infinity)) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}

const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const k of kids.flat(Infinity)) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}

export function azar(n) { // entero uniforme 0..n-1
  const lim = Math.floor(0x100000000 / n) * n, b = new Uint32Array(1);
  do crypto.getRandomValues(b); while (b[0] >= lim);
  return b[0] % n;
}
export const dado = () => azar(6) + 1;
export function clave(n = 16) {
  const b = new Uint8Array(n); crypto.getRandomValues(b);
  return [...b].map(x => x.toString(16).padStart(2, '0')).join('');
}
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const codigoSala = () => Array.from({ length: 5 }, () => LETRAS[azar(LETRAS.length)]).join('');

// SHA-256 síncrono (para compromisos: "elijo en secreto, enseño después").
const K = [], H0 = [];
(() => {
  const primo = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  for (let n = 2; K.length < 64; n++) if (primo(n)) {
    if (H0.length < 8) H0.push(Math.floor((Math.sqrt(n) % 1) * 2 ** 32) >>> 0);
    K.push(Math.floor((Math.cbrt(n) % 1) * 2 ** 32) >>> 0);
  }
})();
export function sha256(str) {
  const m = new TextEncoder().encode(str), l = m.length;
  const n = ((l + 9 + 63) >> 6) << 6, b = new Uint8Array(n);
  b.set(m); b[l] = 0x80;
  const dv = new DataView(b.buffer);
  dv.setUint32(n - 8, Math.floor(l / 0x20000000)); dv.setUint32(n - 4, (l << 3) >>> 0);
  const H = H0.slice(), w = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let i = 0; i < n; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = dv.getUint32(i + t * 4);
    for (let t = 16; t < 64; t++) {
      const a = w[t - 15], c = w[t - 2];
      w[t] = (w[t - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[t - 7] + (r(c, 17) ^ r(c, 19) ^ (c >>> 10))) >>> 0;
    }
    let [a, bb, c, d, e, f, g, hh] = H;
    for (let t = 0; t < 64; t++) {
      const t1 = (hh + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) >>> 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = bb; bb = a; a = (t1 + t2) >>> 0;
    }
    [a, bb, c, d, e, f, g, hh].forEach((v, k) => { H[k] = (H[k] + v) >>> 0; });
  }
  return H.map(x => x.toString(16).padStart(8, '0')).join('');
}

// Cara de dado como SVG
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
export function caraDado(n, size = 40, color = '#111') {
  const g = s('svg', { viewBox: '-20 -20 40 40', width: size, height: size, class: 'dado', role: 'img', 'aria-label': 'Dado: ' + n });
  g.append(s('rect', { x: -18, y: -18, width: 36, height: 36, rx: 7, fill: '#fff', stroke: color, 'stroke-width': 2.4 }));
  for (const [x, y] of PIPS[n] || []) g.append(s('circle', { cx: x * 9.5, cy: y * 9.5, r: 3.6, fill: color }));
  return g;
}

let PREF = '';
export const prefijo = p => { PREF = p; }; // solo para pruebas con dos pestañas en el mismo navegador
export const guarda = (k, v) => { try { localStorage.setItem(PREF + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
export const lee = (k, d = null) => { try { const v = localStorage.getItem(PREF + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
export const borra = k => { try { localStorage.removeItem(PREF + k); } catch (e) { /* nada */ } };
