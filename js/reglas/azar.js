// Azar repetible: la semilla llega en la primera acción de la partida y el estado del generador (p.z) forma parte de
// la partida, así que los dos móviles barajan igual.
import { sha256 } from '../util.js';
export const siembra = s => parseInt(sha256(String(s)).slice(0, 8), 16) | 0;
export function al(p, n) { // entero 0..n-1
  p.z = (p.z + 0x6D2B79F5) | 0; let t = Math.imul(p.z ^ (p.z >>> 15), 1 | p.z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n);
}
export function baraja(p, l) { for (let i = l.length - 1; i > 0; i--) { const j = al(p, i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }
export const barajaCon = (rnd, l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const copia = o => JSON.parse(JSON.stringify(o));
export const ent = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
