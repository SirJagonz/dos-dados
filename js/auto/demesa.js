// Marco de los juegos de mesa (33-40): pantalla de inicio, rival automático, dos en un mismo móvil o en sala.
// def: { n, motor: { inicia, aplica, bot, turno?, activos? }, oculto, abierto?(p), pausa?(p), pinta(root, x) }
import { azar, clave, h, lamina, s } from '../util.js';
import { siembra } from '../reglas/azar.js';
import { letra } from '../mano.js';
import { boton, cabida, fila, ico, marcador, pantalla, voz } from './comun.js';

const NIVEL = ['Fácil', 'Normal', 'Difícil']; let reloj = null;

export function deMesa(def) {
  const { motor } = def, activos = p => (p.gana != null ? [] : motor.activos ? motor.activos(p) : [motor.turno ? motor.turno(p) : p.turno]);
  function maquina(st, api, root) {
    const p = st.p, m = st.maq; if (!api.solo || !m || !p || !activos(p).includes(m.s) || (reloj && reloj.p === p)) return;
    clearTimeout(reloj && reloj.id);
    reloj = { p, id: setTimeout(() => { reloj = null; if (!root.isConnected || st.p !== p || !activos(p).includes(m.s)) return; const a = motor.bot(p, m.s, m.niv); if (a) api.envia(a, m.s); }, def.pausa ? def.pausa(p) : 750) };
  }
  return {
    n: def.n, motor, activos,
    init: () => ({ p: null, maq: null, emp: 0, k: 0 }),
    apply(st, a, seat) {
      if (seat !== 0 && seat !== 1 || !a) return false;
      if (a.t === 'empieza') {
        if ((st.p && st.p.gana == null) || typeof a.z !== 'string' || (a.emp !== 0 && a.emp !== 1)) return false;
        const m = a.maq; st.maq = m && (m.s === 0 || m.s === 1) && [0, 1, 2].includes(m.niv) ? { s: m.s, niv: m.niv } : null; st.emp = a.emp; st.k++; st.p = motor.inicia(siembra(a.z), a.emp); return true;
      }
      if (a.t === 'fuera') { if (!st.p || st.p.gana == null) return false; st.p = null; return true; }
      return !!st.p && !!motor.aplica(st.p, a, seat);
    },
    render(root, st, api) {
      root.classList.add('demesa');
      const ui = api.ui, empieza = (maq, emp = azar(2)) => { for (const k of Object.keys(ui)) delete ui[k]; api.envia({ t: 'empieza', z: clave(8), emp, maq }, api.solo ? 0 : api.asiento); };
      if (!st.p) { inicio(root, def.n, api, empieza); return; }
      const p = st.p, act = activos(p), maq = api.solo ? st.maq : null, dos = api.solo && !maq, yo = maq ? 1 - maq.s : dos ? (act.length ? (act.includes(ui.fijo) ? ui.fijo : act[0]) : ui.quien ?? 0) : api.asiento, v = yo ?? 0;
      const nombre = i => (maq ? (i === maq.s ? 'Máquina' : 'Tú') : api.nombre(i));
      if (dos && def.oculto && p.gana == null && ui.quien !== yo && !(def.abierto && def.abierto(p))) { telon(root, def.n, nombre(yo), () => { ui.quien = yo; for (const k of ['sel', 'modo']) delete ui[k]; api.redibuja(); }); return; }
      if (dos) ui.quien = yo;
      const x = { p, st, yo, v, o: 1 - v, dos, maq, ui, nombre, turno: act[0] ?? null, activos: act, mia: yo != null && act.includes(yo), redibuja: api.redibuja, ve: yo != null, caben: (alto, datos, base) => cabida(root, alto, datos, base),
        di: (i, tu, el) => (i === yo && !dos ? tu : el.replace('{n}', maq && i === maq.s ? 'La máquina' : nombre(i))),
        envia: (a, by) => { for (const k of ['sel', 'modo', 'prov']) delete ui[k]; api.envia(a, by ?? yo); },
        cab: (valores, o) => marcador({ asiento: maq ? yo : api.asiento, solo: dos, nombre }, valores, o),
        espera: () => voz('', yo == null ? 'Estás mirando la partida.' : maq ? 'La máquina está pensando…' : `Le toca a ${nombre(act[0])}…`),
        cartel: p.gana == null ? null : p.gana < 0 ? '¡Empate!' : maq || !dos ? (p.gana === yo ? '¡Has ganado!' : `Gana ${maq ? 'la máquina' : nombre(p.gana)}`) : `¡Gana ${nombre(p.gana)}!`,
        final: texto => [voz('', texto, 'fin'), yo == null ? null : !api.solo && yo !== 0 ? voz('', `${nombre(0)} puede empezar otra partida.`) : fila(boton('Otra partida', () => empieza(maq ? { ...maq } : null, 1 - st.emp), 'primario'), boton(api.solo ? 'Cambiar de rival' : 'Salir', () => api.envia({ t: 'fuera' }, api.solo ? 0 : yo)))] };
      def.pinta(root, x); maquina(st, api, root);
    }
  };
}
const estampa = n => { const e = s('svg', { viewBox: '0 0 320 220', class: 'tablero', role: 'img', 'aria-label': 'Portada' }); e.append(lamina('p/' + n, 0, 0, 320, 220)); return e; };
function inicio(root, n, api, empieza) {
  const ab = api.asiento == null ? [voz('', 'Los dos asientos están ocupados: puedes mirar.')]
    : api.solo ? [h('div', { class: 'habla' }, ico('maquina', 44), voz('Juega contra la máquina, los dos en este móvil o, en una sala, con otro móvil.', '¿Contra quién juegas?')), fila(NIVEL.map((t, i) => boton([h('span', {}, t), h('small', {}, 'máquina')], () => empieza({ s: 1, niv: i }), 'col' + (i === 1 ? ' primario' : '')))), boton([ico('pasa', 30), 'Dos en este móvil'], () => empieza(null))]
      : !api.hayRival ? [voz('', 'Esperando a la otra persona: pásale el código de la sala.')] : api.asiento === 0 ? [voz('', `${api.nombre(1)} ya está aquí.`), boton('Empezar la partida', () => empieza(null), 'primario')] : [voz('', `${api.nombre(0)} empieza la partida.`)];
  pantalla(root, { tablero: estampa(n), alto: 170, abajo: ab });
}
function telon(root, n, quien, sigue) { pantalla(root, { tablero: estampa(n), alto: 170, abajo: [h('div', { class: 'habla' }, ico('pasa', 44), voz('Las cartas son secretas.', `Pásale el móvil a ${quien}.`)), boton(`Soy ${quien}: enséñame mis cartas`, sigue, 'primario')] }); }

// nombre en grande y después lo que hace
export const leyenda = (nombre, texto) => { const n = nombre.length + texto.length; return h('p', { class: 'voz' + (n > 165 ? ' muylarga' : n > 105 ? ' larga' : ''), role: 'status' }, h('b', {}, nombre + '. '), h('span', {}, texto)); };

// ---- naipes
export function naipe(svg, k, x, y, w, { prop = 100 / 72, num = null, gris = false, rot = 0 } = {}) {
  const hh = w * prop, g = s('g', { opacity: gris ? .45 : null, transform: rot ? `rotate(${rot} ${x + w / 2} ${y + hh / 2})` : null, 'pointer-events': 'none' }, lamina('c/' + k, x, y, w, hh)); if (num != null) g.append(letra(x + w * .165, y + w * .29, num, w * .29, { titulo: true, halo: '#fffdf6' })); svg.append(g); return hh;
}
export const signo = n => (n > 0 ? '+' + n : String(n).replace('-', '−'));
