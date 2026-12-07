// Mesa compartida: la hoja en pantalla con zoom, tinta, fichas y dados sincronizados.
import { h, s, COL, dado, caraDado, clave } from './util.js';

const W = 794, H = 1123;
const ICONO = {
  mover: 'M12 2l3 3h-2v6h6V9l3 3-3 3v-2h-6v6h2l-3 3-3-3h2v-6H5v2l-3-3 3-3v2h6V5H9z',
  lapiz: 'M3 21l1-5L16 4l4 4L8 20zM14 6l4 4',
  ficha: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
  borra: 'M4 16l9-9 6 6-7 7H8zM9 11l6 6M3 20h18',
  privada: 'M3 12c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7zM4 4l16 16',
  deshacer: 'M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3',
  ajustar: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  limpiar: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13'
};
const icono = k => s('svg', { viewBox: '0 0 24 24', width: 22, height: 22, 'aria-hidden': 'true' },
  s('path', { d: ICONO[k], fill: k === 'ficha' ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));

const hojas = new Map();
async function cargaHoja(n) {
  if (!hojas.has(n)) hojas.set(n, fetch(`hojas/${String(n).padStart(2, '0')}.html`).then(r => { if (!r.ok) throw new Error('No se pudo cargar la hoja'); return r.text(); }));
  return hojas.get(n);
}
function cargaFuentes(href) {
  if (!href || [...document.styleSheets].some(x => x.href === href) || document.querySelector(`link[data-hoja="${CSS.escape(href)}"]`)) return;
  document.head.append(h('link', { rel: 'stylesheet', href, 'data-hoja': href }));
}

export function montaMesa(root, { sala, juego }) {
  const g = juego.n, priv = sala.priv('mesa' + g);
  let v = { x: 0, y: 0, k: 1 }, herramienta = 'mover', privada = false, vivo = true;
  let mios = (priv.get().tr) || {};           // tinta privada: solo en este dispositivo
  const pila = [];                             // mis últimos trazos, para deshacer
  const asiento = () => sala.asiento ?? 2;

  const hoja = h('div', { class: 'hoja' }, h('p', { class: 'cargando' }, 'Cargando la hoja…'));
  const tinta = s('svg', { class: 'tinta', viewBox: `0 0 ${W} ${H}` });
  const escena = h('div', { class: 'escena', style: { width: W + 'px', height: H + 'px' } }, hoja, tinta);
  const vp = h('div', { class: 'vp' }, escena);
  const tirada = h('div', { class: 'ultimatirada', 'aria-live': 'polite' });
  const barra = h('div', { class: 'herramientas', role: 'toolbar', 'aria-label': 'Herramientas de la mesa' });
  root.replaceChildren(h('div', { class: 'mesa' }, vp, tirada, barra));

  cargaFuentes(juego.fuentes);
  cargaHoja(g).then(html => { if (vivo) { hoja.innerHTML = html; } }).catch(e => { hoja.replaceChildren(h('p', { class: 'cargando' }, e.message)); });

  // ---- vista
  const aplica = () => { escena.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.k})`; };
  function ajusta() {
    const r = vp.getBoundingClientRect(); if (!r.width) return;
    const k = Math.min(r.width / W, 1.4);
    v = { k, x: (r.width - W * k) / 2, y: 6 }; aplica();
  }
  const aHoja = (cx, cy) => { const r = vp.getBoundingClientRect(); return [(cx - r.left - v.x) / v.k, (cy - r.top - v.y) / v.k]; };
  function zoomEn(cx, cy, k2) {
    const r = vp.getBoundingClientRect(), px = cx - r.left, py = cy - r.top;
    k2 = Math.max(0.25, Math.min(6, k2));
    v = { k: k2, x: px - (px - v.x) * (k2 / v.k), y: py - (py - v.y) * (k2 / v.k) }; aplica();
  }

  // ---- dibujo de tinta, fichas y tiradas
  const dPath = p => { let d = 'M' + p[0] + ' ' + p[1]; for (let i = 2; i < p.length; i += 2) d += 'L' + p[i] + ' ' + p[i + 1]; if (p.length === 2) d += 'l0.1 0'; return d; };
  function pinta() {
    const m = sala.mesa(g), kids = [];
    for (const [id, t] of Object.entries(m.tr)) kids.push(s('path', { d: dPath(t.p), 'data-id': id, fill: 'none', stroke: COL[t.by] || COL[2], 'stroke-width': t.w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    for (const [id, t] of Object.entries(mios)) kids.push(s('path', { d: dPath(t.p), 'data-id': id, fill: 'none', stroke: COL[asiento()], 'stroke-width': t.w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '1 5' }));
    for (const [id, f] of Object.entries(m.fi)) kids.push(s('circle', { cx: f.x, cy: f.y, r: 13, 'data-id': id, fill: COL[f.by] || COL[2], stroke: '#fff', 'stroke-width': 3, opacity: .92 }));
    tinta.replaceChildren(...kids);
    const ti = m.ti;
    if (ti.length) {
      const u = ti[ti.length - 1];
      tirada.replaceChildren(h('span', { class: 'quien', style: { background: COL[u.by] || COL[2] } }), ...u.v.map(x => caraDado(x, 36)),
        u.v.length === 2 ? h('b', {}, '= ' + (u.v[0] + u.v[1])) : null,
        h('small', {}, ti.slice(-5, -1).reverse().map(t => t.v.join('+')).join('  ·  ')));
      tirada.hidden = false;
    } else tirada.hidden = true;
  }
  const guardaMios = () => priv.set({ tr: mios });

  // ---- herramientas
  const bt = (k, texto, alPulsar, extra = {}) => h('button', { class: 'hb', type: 'button', 'data-h': k, 'aria-label': texto, title: texto, onclick: alPulsar, ...extra }, icono(k), h('span', {}, texto));
  function pintaBarra() {
    barra.replaceChildren(
      h('div', { class: 'grupo' },
        ...[['mover', 'Mover'], ['lapiz', 'Lápiz'], ['ficha', 'Ficha'], ['borra', 'Borrar']].map(([k, t]) => bt(k, t, () => { herramienta = k; pintaBarra(); }, { 'aria-pressed': herramienta === k ? 'true' : 'false' }))),
      h('div', { class: 'grupo' },
        bt('privada', privada ? 'Privada' : 'Compartida', () => { privada = !privada; pintaBarra(); }, { 'aria-pressed': privada ? 'true' : 'false', title: 'Tinta privada: solo la ves tú' }),
        bt('deshacer', 'Deshacer', deshace),
        bt('ajustar', 'Ajustar', ajusta),
        bt('limpiar', 'Limpiar', limpia)),
      h('div', { class: 'grupo dados' },
        h('button', { class: 'hb dadob', type: 'button', onclick: () => tira(1) }, caraDado(5, 22), h('span', {}, '1 dado')),
        h('button', { class: 'hb dadob', type: 'button', onclick: () => tira(2) }, caraDado(5, 22), caraDado(3, 22), h('span', {}, '2 dados'))));
  }
  const tira = n => sala.op({ k: 'm', g, o: { t: 'd', by: asiento(), v: Array.from({ length: n }, dado) } });
  function deshace() {
    const u = pila.pop(); if (!u) return;
    if (u.priv) { delete mios[u.id]; guardaMios(); pinta(); } else sala.op({ k: 'm', g, o: { t: u.ficha ? 'k-' : 's-', id: u.id } });
  }
  function limpia() {
    const dlg = h('dialog', { class: 'dlg' },
      h('h3', {}, 'Limpiar la mesa'),
      h('p', {}, 'La hoja queda como recién impresa. No se puede deshacer.'),
      h('div', { class: 'fila' },
        h('button', { class: 'btn', type: 'button', onclick: () => { mios = {}; guardaMios(); sala.op({ k: 'm', g, o: { t: 'clr', de: asiento() } }); pinta(); dlg.close(); } }, 'Solo lo mío'),
        h('button', { class: 'btn primario', type: 'button', onclick: () => { mios = {}; guardaMios(); sala.op({ k: 'm', g, o: { t: 'clr', de: 'todo' } }); pinta(); dlg.close(); } }, 'Todo'),
        h('button', { class: 'btn', type: 'button', onclick: () => dlg.close() }, 'Cancelar')));
    dlg.addEventListener('close', () => dlg.remove()); document.body.append(dlg); dlg.showModal();
  }

  // ---- gestos
  const dedos = new Map(); let gesto = null, trazo = null, arrastre = null, pan = null;
  const cerca = (p, x, y, r) => { for (let i = 0; i < p.length; i += 2) if ((p[i] - x) ** 2 + (p[i + 1] - y) ** 2 <= r * r) return true; return false; };
  const fichaEn = (x, y) => { const r = Math.max(16, 22 / v.k); for (const [id, f] of Object.entries(sala.mesa(g).fi)) if ((f.x - x) ** 2 + (f.y - y) ** 2 <= r * r) return id; return null; };
  function borraEn(x, y) {
    const r = Math.max(6, 14 / v.k); let cambio = false;
    for (const [id, t] of Object.entries(sala.mesa(g).tr)) if (cerca(t.p, x, y, r)) sala.op({ k: 'm', g, o: { t: 's-', id } });
    for (const [id, t] of Object.entries(mios)) if (cerca(t.p, x, y, r)) { delete mios[id]; cambio = true; }
    const f = fichaEn(x, y); if (f) sala.op({ k: 'm', g, o: { t: 'k-', id: f } });
    if (cambio) { guardaMios(); pinta(); }
  }
  function cancela() { if (trazo) { trazo.el.remove(); trazo = null; } arrastre = null; pan = null; }

  vp.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    vp.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 2) {
      cancela(); const [a, b] = [...dedos.values()];
      gesto = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: v.k, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      return;
    }
    if (dedos.size > 2) return;
    const [x, y] = aHoja(e.clientX, e.clientY);
    if (herramienta === 'mover') pan = { cx: e.clientX, cy: e.clientY, x: v.x, y: v.y };
    else if (herramienta === 'lapiz') {
      const p = [Math.round(x * 2) / 2, Math.round(y * 2) / 2];
      const el = s('path', { d: dPath(p), fill: 'none', stroke: COL[asiento()], 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': privada ? '1 5' : null });
      tinta.append(el); trazo = { p, el };
    } else if (herramienta === 'ficha') {
      const id = fichaEn(x, y);
      arrastre = id ? { id, movido: false } : { nuevo: true, x, y, cx: e.clientX, cy: e.clientY };
    } else if (herramienta === 'borra') borraEn(x, y);
  });
  vp.addEventListener('pointermove', e => {
    if (!dedos.has(e.pointerId)) return;
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (gesto && dedos.size === 2) {
      const [a, b] = [...dedos.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      v.x += mx - gesto.mx; v.y += my - gesto.my; gesto.mx = mx; gesto.my = my;
      zoomEn(mx, my, gesto.k * d / gesto.d); return;
    }
    const [x, y] = aHoja(e.clientX, e.clientY);
    if (pan) { v.x = pan.x + e.clientX - pan.cx; v.y = pan.y + e.clientY - pan.cy; aplica(); }
    else if (trazo) {
      const p = trazo.p, n = p.length;
      if ((p[n - 2] - x) ** 2 + (p[n - 1] - y) ** 2 >= 2.2 && n < 3000) { p.push(Math.round(x * 2) / 2, Math.round(y * 2) / 2); trazo.el.setAttribute('d', dPath(p)); }
    } else if (arrastre && arrastre.id) {
      arrastre.movido = true; arrastre.x = Math.round(x); arrastre.y = Math.round(y);
      const el = tinta.querySelector(`circle[data-id="${arrastre.id}"]`); if (el) { el.setAttribute('cx', arrastre.x); el.setAttribute('cy', arrastre.y); }
    } else if (herramienta === 'borra' && dedos.size === 1) borraEn(x, y);
  });
  const suelta = e => {
    if (!dedos.has(e.pointerId)) return;
    dedos.delete(e.pointerId);
    if (gesto) { if (dedos.size < 2) gesto = null; return; }
    if (trazo) {
      const t = trazo; trazo = null; t.el.remove();
      const id = clave(5), o = { id, by: asiento(), w: 2.2, p: t.p };
      if (privada) { mios[id] = { w: o.w, p: o.p }; guardaMios(); pila.push({ id, priv: true }); pinta(); }
      else { pila.push({ id }); sala.op({ k: 'm', g, o: { t: 's+', ...o } }); }
    }
    if (arrastre) {
      const a = arrastre; arrastre = null;
      if (a.id && a.movido) sala.op({ k: 'm', g, o: { t: 'km', id: a.id, x: a.x, y: a.y } });
      else if (a.nuevo && Math.hypot(e.clientX - a.cx, e.clientY - a.cy) < 10) { const id = clave(5); pila.push({ id, ficha: true }); sala.op({ k: 'm', g, o: { t: 'k+', id, by: asiento(), x: Math.round(a.x), y: Math.round(a.y) } }); }
    }
    pan = null;
  };
  vp.addEventListener('pointerup', suelta); vp.addEventListener('pointercancel', suelta);
  vp.addEventListener('wheel', e => { e.preventDefault(); zoomEn(e.clientX, e.clientY, v.k * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });

  const quita = sala.alCambiar(o => { if (!o || o.k === 'snap' || o.k === 'seat' || (o.k === 'm' && o.g === g)) pinta(); });
  const ro = new ResizeObserver(() => { if (!vp._hecho && vp.getBoundingClientRect().width) { vp._hecho = true; ajusta(); } });
  ro.observe(vp);
  pintaBarra(); pinta(); requestAnimationFrame(ajusta);
  return { destruye() { vivo = false; quita(); ro.disconnect(); } };
}
