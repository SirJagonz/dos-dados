// Dos marcos para adaptar juegos de una hoja:
//  - paralelo(def): cada jugador lleva su propia partida (solitarios); el marcador compara.
//  - compartido(def): una tirada común por ronda y cada uno la usa en su hoja (los «tira y escribe»).
// En los dos, tocar el nombre de un jugador en el marcador enseña su hoja.
import { h, dado } from '../util.js';
import { aviso, voz, boton, tirar, marcador } from './comun.js';
export { dado };

const pts = n => `${n} ${n === 1 ? 'punto' : 'puntos'}`;
const alVer = api => i => { api.ui.ver = i; api.redibuja(); };
const volver = (api, yo) => (api.asiento == null ? null : boton('Volver a mi hoja', () => alVer(api)(yo), 'primario'));

export function paralelo(def) {
  return {
    n: def.n,
    init: () => ({ j: [def.init(), def.init()] }),
    apply(st, a, seat) {
      if (seat !== 0 && seat !== 1) return false;
      if (a.t === 'otra') { st.j[seat] = def.init(); return true; }
      return !!def.apply(st.j[seat], a);
    },
    render(root, st, api) {
      const yo = api.asiento ?? 0, ver = api.ui.ver ?? yo, zona = h('div', { class: 'zona' });
      const mio = ver === yo && api.asiento != null;
      const ctx = { ui: api.ui, redibuja: api.redibuja, priv: api.priv, lectura: !mio, asiento: ver,
        pie: mio ? null : [voz('', api.asiento == null ? 'Estás mirando.' : `Partida de ${api.nombre(ver)}: solo mirar.`), volver(api, yo)],
        envia: act => { if (mio) api.envia(act, yo); }, otra: () => boton('Nueva partida', () => api.envia({ t: 'otra' }, yo), 'primario') };
      def.render(zona, st.j[ver], ctx);
      root.replaceChildren(...[api.solo ? null : marcador(api, [0, 1].map(i => def.resumen(st.j[i])), { ver, alVer: alVer(api) }), zona].filter(Boolean));
    }
  };
}

// def: { n, rondas, dados (1|2), init() -> hoja, apply(st, seat, act) -> false | true | 'fin', total(hoja) -> número, render(root, hoja, ctx), alTirar?(st) }
export function compartido(def) {
  const nueva = () => ({ ronda: 1, d: null, dentro: [false, false], hecho: [false, false], j: [def.init(), def.init()], fin: false });
  const dentro = st => [0, 1].filter(i => st.dentro[i]);
  const quienTira = st => { const d = dentro(st); return d.length ? d[(st.ronda - 1) % d.length] : null; };
  function avanza(st) {
    st.d = null; st.hecho = [false, false];
    if (st.ronda >= def.rondas || (def.fin && def.fin(st))) st.fin = true; else st.ronda++;
  }
  return {
    n: def.n, quienTira,
    init: nueva,
    apply(st, a, seat) {
      if (seat !== 0 && seat !== 1) return false;
      if (a.t === 'otra') { if (!st.fin) return false; Object.assign(st, nueva()); return true; }
      if (st.fin) return false;
      if (a.t === 'entra') { if (st.dentro[seat] || st.ronda > 1 || st.d) return false; st.dentro[seat] = true; return true; }
      if (!st.dentro[seat]) return false;
      if (a.t === 'tira') {
        if (st.d || seat !== quienTira(st) || !Array.isArray(a.d) || a.d.length !== (def.dados || 2) || a.d.some(x => !Number.isInteger(x) || x < 1 || x > 6)) return false;
        st.d = a.d; st.hecho = [false, false]; if (def.alTirar) def.alTirar(st);
        if (dentro(st).every(i => st.hecho[i])) avanza(st);
        return true;
      }
      if (!st.d) return false;
      const r = def.apply(st, seat, a);
      if (!r) return false;
      if (r === 'fin') st.hecho[seat] = true;
      if (dentro(st).every(i => st.hecho[i])) avanza(st);
      return true;
    },
    render(root, st, api) {
      const yo = api.asiento ?? 0, ver = api.ui.ver ?? yo, den = dentro(st), dos = den.length > 1, nd = def.dados || 2;
      if (api.asiento != null && !st.dentro[yo] && st.ronda === 1 && !st.d && !st.fin && api.ui.entra !== true) { api.ui.entra = true; setTimeout(() => { api.envia({ t: 'entra' }, yo); api.ui.entra = false; }, 0); }
      const propia = ver === yo && api.asiento != null && st.dentro[yo];
      let pie = null, cartel = null;
      const tiraYo = () => tirar(nd, () => api.envia({ t: 'tira', d: Array.from({ length: nd }, dado) }, yo), (nd === 1 ? 'Tirar el dado' : 'Tirar los dados') + (dos ? ' (vale para los dos)' : ''));
      if (st.fin) {
        const t = den.map(i => def.total(st.j[i]));
        cartel = dos ? (t[0] === t[1] ? `Empate a ${t[0]}` : `Gana ${api.nombre(t[0] > t[1] ? den[0] : den[1])}`) : pts(t[0]);
        pie = [voz(dos ? (t[0] === t[1] ? '' : `${Math.max(...t)} a ${Math.min(...t)}.`) : 'Partida terminada.', def.rango && !dos ? def.rango(t[0]) : 'Fin de la partida.', 'fin'), boton('Otra partida', () => api.envia({ t: 'otra' }, yo), 'primario')];
      } else if (api.asiento != null && !st.dentro[yo]) pie = [aviso('La partida ya había empezado: mira, o espera a la siguiente.')];
      else if (ver !== yo) pie = [voz('', `Hoja de ${api.nombre(ver)}.`), !st.d && quienTira(st) === yo && api.asiento != null ? tiraYo() : volver(api, yo)];
      else if (!st.d) { const q = quienTira(st); pie = [voz(st.ronda === 1 ? def.saluda || '' : '', `Ronda ${st.ronda} de ${def.rondas}.` + (q != null && q !== yo ? ` Tira ${api.nombre(q)}.` : '')), q === yo && api.asiento != null ? tiraYo() : null]; }
      else if (st.hecho[yo] && dos) pie = [voz('Hecho.', 'Esperando a tu rival…'), boton('Ver su hoja', () => alVer(api)(1 - yo))];
      const zona = h('div', { class: 'zona' });
      const ctx = { ui: api.ui, redibuja: api.redibuja, lectura: !propia || st.fin || !st.d || st.hecho[yo], pie, cartel, d: st.d, ronda: st.ronda, st, asiento: ver, yo: api.asiento, propia, hecho: st.hecho[ver], dos,
        envia: act => { if (api.asiento != null) api.envia(act, yo); }, nombre: api.nombre };
      def.render(zona, st.j[ver], ctx);
      root.replaceChildren(...[!api.solo || dos ? marcador(api, [0, 1].map(i => (st.dentro[i] ? pts(def.total(st.j[i])) : '—')), { centro: `${st.ronda}/${def.rondas}`, ver, alVer: alVer(api) })
        : h('div', { class: 'marcador' }, h('span', { class: 'centro solo' }, `Ronda ${st.ronda} de ${def.rondas}`), h('span', { class: 'centro solo' }, pts(def.total(st.j[ver])))), zona].filter(Boolean));
    }
  };
}
