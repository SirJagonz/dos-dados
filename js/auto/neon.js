// 18 · Neón — cada tirada paga a los dos; basado en Space Base.
import { h, COL, dado, caraDado } from '../util.js';
import { marcador, aviso, boton, otra } from './comun.js';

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
    const t = st.turno, o = 1 - t, n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : '');
    const compra = st.fase === 'compra' && api.puedo(t);
    const red = p => h('div', { class: 'red', style: { borderColor: COL[p] } }, h('small', { style: { color: COL[p] } }, `Red de ${api.nombre(p)} · ${st.cred[p]} créditos · Fama ${st.fama[p]}/15`),
      h('div', { class: 'torres' }, Array.from({ length: 12 }, (_, i) => i + 1).map(k => {
        const niv = st.mej[p][k], puede = compra && p === t && niv < 3 && st.cred[t] >= PRECIO[niv], activo = st.d && st.fase !== 'tira' && (st.d[0] + st.d[1] === k || st.d.includes(k));
        return h(puede ? 'button' : 'div', { class: 'torre' + (puede ? ' toca' : '') + (activo ? ' activa' : ''), type: puede ? 'button' : null, onclick: puede ? () => api.envia({ t: 'compra', n: k }, t) : null },
          ...[2, 1, 0].map(v => h('span', { class: 'vent' + (niv > v ? ' on' : ''), style: niv > v ? { background: COL[p] } : null }, niv > v ? '' : String(PRECIO[v]))), h('b', {}, String(k)));
      })));
    const partes = [marcador(api, [0, 1].map(i => `Fama ${st.fama[i]}/15`)), red(0), red(1)];
    if (st.d) partes.push(h('div', { class: 'tirada' }, caraDado(st.d[0], 38), caraDado(st.d[1], 38), h('b', {}, `suma ${st.d[0] + st.d[1]}`)));
    if (st.msg) partes.push(aviso(st.msg));
    const opciones = (p, activo) => h('div', { class: 'fila' }, ...['suma', 'sueltos'].map(op => { const ns = nodos(st.d, op), c = activo ? cobroActivo(st, p, ns) : cobroRival(st, p, ns); return boton(`${op === 'suma' ? 'La suma' : 'Sueltos'}: nodo ${ns.join(' y ')} · cobras ${c}`, () => api.envia({ t: 'elige', op }, p), 'primario'); }));
    if (st.fase === 'fin') partes.push(aviso(`${n(st.gana)} domina la ciudad con ${st.fama[st.gana]} de Fama.`, 'fin'), otra(api));
    else if (st.fase === 'tira') partes.push(api.puedo(t) ? boton('Tirar 2 dados', () => api.envia({ t: 'tira', d: [dado(), dado()] }, t), 'primario') : aviso(`Turno de ${n(t)}.`));
    else if (st.fase === 'elige') partes.push(api.puedo(t) ? opciones(t, true) : aviso(`${n(t)} elige suma o sueltos.`));
    else if (st.fase === 'rival') partes.push(api.puedo(o) ? [aviso('La misma tirada también te paga a ti, solo en tus nodos mejorados.'), opciones(o, false)] : aviso(`${n(o)} cobra con la misma tirada.`));
    else partes.push(compra ? [aviso('Compra una mejora tocando una torre de tu red (precio de la ventana libre más baja), o pasa.'), boton('No comprar', () => api.envia({ t: 'pasa' }, t))] : aviso(`${n(t)} decide si compra.`));
    root.replaceChildren(...partes.flat());
  }
};
