// 18 · Neón — cada tirada paga a los dos; basado en Space Base.
import { COL, dado, h, ico, s } from '../util.js';
import { aro, lateCaja, letra, mancha, marco, pulsa, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, marcador, otra, pantalla, tirar, voz } from './comun.js';

const PRECIO = [3, 5, 8], d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const nodos = (d, op) => (op === 'suma' ? [d[0] + d[1]] : [d[0], d[1]]);
const cobroActivo = (st, p, ns) => ns.reduce((a, n) => a + 1 + st.mej[p][n], 0), cobroRival = (st, p, ns) => ns.reduce((a, n) => a + st.mej[p][n], 0);
const nueva = () => ({ mej: [Array(13).fill(0), Array(13).fill(0)], cred: [4, 5], fama: [0, 0], turno: 0, d: null, fase: 'tira', gana: null, msg: 'La Red A (azul) empieza con 4 créditos; la Red B, con 5.' });
function finTurno(st) {
  if (st.turno === 1 && Math.max(...st.fama) >= 15) { st.fase = 'fin'; st.gana = st.fama[0] > st.fama[1] ? 0 : 1; return; }
  st.turno = 1 - st.turno; st.d = null; st.fase = 'tira';
}

export default {
  n: 18,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva()); return true; }
    if (st.fase === 'fin') return false;
    const t = st.turno, o = 1 - t;
    if (a.t === 'tira') { if (st.fase !== 'tira' || seat !== t || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; st.d = a.d; st.fase = 'elige'; st.msg = ''; return true; }
    if (a.t === 'elige') {
      if (a.op !== 'suma' && a.op !== 'sueltos') return false;
      if (st.fase === 'elige' && seat === t) {
        const c = cobroActivo(st, t, nodos(st.d, a.op)); st.cred[t] += c; st.msg = `Activa ${nodos(st.d, a.op).join(' y ')} y cobra ${c}.`;
        const mejor = Math.max(cobroRival(st, o, nodos(st.d, 'suma')), cobroRival(st, o, nodos(st.d, 'sueltos')));
        st.fase = mejor > 0 ? 'rival' : 'compra'; return true;
      }
      if (st.fase === 'rival' && seat === o) { const c = cobroRival(st, o, nodos(st.d, a.op)); st.cred[o] += c; st.msg += ` El rival cobra ${c} con ${nodos(st.d, a.op).join(' y ')}.`; st.fase = 'compra'; return true; }
      return false;
    }
    if (st.fase !== 'compra' || seat !== t) return false;
    if (a.t === 'pasa') { finTurno(st); return true; }
    if (a.t === 'compra') {
      const n = a.n; if (!Number.isInteger(n) || n < 1 || n > 12) return false;
      const niv = st.mej[t][n]; if (niv >= 3 || st.cred[t] < PRECIO[niv]) return false;
      st.cred[t] -= PRECIO[niv]; st.mej[t][n]++; st.fama[t] += niv + 1; st.msg = `Mejora el nodo ${n}: +${niv + 1} de Fama.`; finTurno(st); return true;
    }
    return false;
  },
  render(root, st, api) {
    const t = st.turno, o = 1 - t, n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : ''), compra = st.fase === 'compra' && api.puedo(t), svg = lienzo('18', 344, 306, 'Las dos redes, con doce torres cada una'), abajo = [];
    for (const p of [0, 1]) for (let q = 1; q <= 12; q++) {
      const x = 8 + (q - 1) * 27.4, y = 6 + p * 152, niv = st.mej[p][q], puede = compra && p === t && niv < 3 && st.cred[t] >= PRECIO[niv], activo = st.d && st.fase !== 'tira' && (st.d[0] + st.d[1] === q || st.d.includes(q));
      for (let v = 0; v < 3; v++) { const nv = 2 - v, X = x + 3.4, Y = y + 29 + v * 29; if (niv > nv) svg.append(mancha(X - 2, Y - 2, 22.6, 28, '#ffe9a0', .5), mancha(X + 1, Y + 1, 16.6, 22, p ? '#ff7a6a' : '#7fb0ff', 1, {}), tinta(marco(X, Y, 18.6, 24), 1.3)); else svg.append(letra(x + 12.7, Y + 17, PRECIO[nv], 13, { color: '#b9b4dc' })); }
      if (activo) svg.append(s('circle', { cx: x + 12.7, cy: y + 130, r: 10.4, fill: '#f2c84b' }), tinta(aro(x + 12.7, y + 130, 11), 2.2)); svg.append(letra(x + 12.7, y + 135.5, q, 15.5, { titulo: true, color: activo ? '#1e1a18' : COL[p] }));
      if (puede) svg.append(lateCaja(x, y + 22, 25.4, 121, '#f2c84b', 2.6), pulsa(x - 1, y + 10, 27.4, 136, () => api.envia({ t: 'compra', n: q }, t)));
    }
    const cab = marcador(api, [0, 1].map(i => [ico('credito', 22, 'Créditos'), st.cred[i], ico('fama', 22, 'Fama'), `${st.fama[i]}/15`]));
    const opciones = (p, activo) => fila(['suma', 'sueltos'].map(op => { const ns = nodos(st.d, op), c = activo ? cobroActivo(st, p, ns) : cobroRival(st, p, ns); return boton([h('span', {}, op === 'suma' ? `La suma: ${ns[0]}` : `Sueltos: ${ns.join(' y ')}`), h('small', {}, `cobras ${c}`)], () => api.envia({ t: 'elige', op }, p), 'primario col'); }));
    if (st.fase === 'fin') abajo.push(voz(st.msg, `${n(st.gana)} domina la ciudad con ${st.fama[st.gana]} de Fama.`, 'fin'), otra(api));
    else if (st.fase === 'tira') abajo.push(voz(st.msg, api.puedo(t) ? 'Te toca.' : `Turno de ${n(t)}.`), api.puedo(t) ? tirar(2, () => api.envia({ t: 'tira', d: [dado(), dado()] }, t)) : null);
    else if (st.fase === 'elige') abajo.push(habla(st.d, '', api.puedo(t) ? 'Activa un nodo con la suma, o dos con los dados sueltos.' : `${n(t)} elige suma o sueltos.`), api.puedo(t) ? opciones(t, true) : null);
    else if (st.fase === 'rival') abajo.push(habla(st.d, st.msg, api.puedo(o) ? `${api.solo ? n(o) + ': la' : 'La'} tirada también te paga en tus ventanas encendidas.` : `${n(o)} cobra con la misma tirada.`), api.puedo(o) ? opciones(o, false) : null);
    else abajo.push(habla(st.d, st.msg, compra ? 'Toca una torre tuya para encender una ventana, o pasa.' : `${n(t)} decide si compra.`), compra ? boton('No comprar', () => api.envia({ t: 'pasa' }, t)) : null);
    pantalla(root, { cab, tablero: svg, abajo, alto: 98, cartel: st.fase === 'fin' ? `Gana ${api.nombre(st.gana)}` : null });
  }
};
