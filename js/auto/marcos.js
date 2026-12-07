// Dos marcos para adaptar juegos de una hoja:
//  - paralelo(def): cada jugador lleva su propia partida (solitarios); el marcador compara.
//  - compartido(def): una tirada común por ronda y cada uno la usa en su hoja (los «tira y escribe»).
import { h, COL, dado } from '../util.js';
import { aviso, boton } from './comun.js';
export { dado };

function cabecera(api, textos) {
  return h('div', { class: 'marcador' }, [0, 1].map(i => h('div', { class: 'marc' + (api.asiento === i ? ' yo' : ''), style: { borderColor: COL[i] } },
    h('span', { class: 'punto', style: { background: COL[i] } }), h('b', {}, api.nombre(i) + (api.asiento === i ? ' (tú)' : '')), h('span', { class: 'val' }, textos[i]))));
}
function selector(api, yo, ver) {
  if (api.solo) return null;
  return h('div', { class: 'tabs mini' }, [yo, 1 - yo].map(i => h('button', { class: 'tab', type: 'button', 'aria-selected': ver === i ? 'true' : 'false',
    onclick: () => { api.ui.ver = i; api.redibuja(); } }, i === api.asiento ? 'Mi hoja' : 'Hoja de ' + api.nombre(i))));
}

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
      const ctx = { ui: api.ui, redibuja: api.redibuja, priv: api.priv, lectura: !mio,
        envia: act => { if (mio) api.envia(act, yo); }, otra: () => boton('Nueva partida', () => api.envia({ t: 'otra' }, yo), 'primario') };
      def.render(zona, st.j[ver], ctx);
      root.replaceChildren(...[api.solo ? null : cabecera(api, [0, 1].map(i => def.resumen(st.j[i]))), selector(api, yo, ver),
        !mio && !api.solo ? aviso(api.asiento == null ? 'Estás mirando.' : `Esta es la partida de ${api.nombre(ver)}: solo mirar.`) : null, zona].filter(Boolean));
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
    if (st.ronda >= def.rondas || (def.acaba && dentro(st).some(i => def.acaba(st.j[i])))) st.fin = true; else st.ronda++;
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
      const yo = api.asiento ?? 0, ver = api.ui.ver ?? yo, den = dentro(st);
      if (api.asiento != null && !st.dentro[yo] && st.ronda === 1 && !st.d && !st.fin && api.ui.entra !== true) { api.ui.entra = true; setTimeout(() => { api.envia({ t: 'entra' }, yo); api.ui.entra = false; }, 0); }
      const mio = ver === yo && api.asiento != null && st.dentro[yo];
      const zona = h('div', { class: 'zona' });
      const ctx = { ui: api.ui, redibuja: api.redibuja, lectura: !mio || st.fin || !st.d || st.hecho[yo], d: st.d, ronda: st.ronda, st, asiento: ver, yo: api.asiento, propia: ver === yo && api.asiento != null && st.dentro[yo], hecho: st.hecho[ver], dos: den.length > 1,
        envia: act => { if (api.asiento != null) api.envia(act, yo); }, nombre: api.nombre };
      def.render(zona, st.j[ver], ctx);
      const partes = [den.length > 1 || !api.solo ? cabecera(api, [0, 1].map(i => (st.dentro[i] ? def.total(st.j[i]) + ' puntos' : '—'))) : null];
      partes.push(h('div', { class: 'roles' }, h('span', {}, st.fin ? 'Partida terminada' : `Ronda ${st.ronda} de ${def.rondas}`), den.length < 2 && !api.solo ? h('span', {}, 'Solo juega quien estaba al empezar') : null));
      if (st.fin) {
        const t = den.map(i => def.total(st.j[i]));
        partes.push(aviso(den.length > 1 ? (t[0] === t[1] ? `Empate a ${t[0]}.` : `${api.nombre(t[0] > t[1] ? den[0] : den[1])} gana ${Math.max(...t)} a ${Math.min(...t)}.`) : `Final: ${t[0]} puntos.` + (def.rango ? ' ' + def.rango(t[0]) : ''), 'fin'),
          boton('Otra partida', () => api.envia({ t: 'otra' }, yo), 'primario'));
      } else if (api.asiento != null && !st.dentro[yo]) partes.push(aviso('La partida ya había empezado: mira, o espera a la siguiente.'));
      else if (!st.d) {
        const q = quienTira(st);
        partes.push(q === yo && api.asiento != null ? boton(`Tirar ${(def.dados || 2) === 1 ? 'el dado' : 'los dados'} (vale para los dos)`, () => api.envia({ t: 'tira', d: Array.from({ length: def.dados || 2 }, dado) }, yo), 'primario')
          : aviso(q == null ? 'Esperando jugadores…' : `Tira ${api.nombre(q)}.`));
      } else if (st.hecho[yo] && den.length > 1) partes.push(aviso('Hecho. Esperando a tu rival…'));
      partes.push(selector(api, yo, ver), zona);
      root.replaceChildren(...partes.filter(Boolean));
    }
  };
}
