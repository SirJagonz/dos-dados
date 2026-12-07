// La "sala": un documento compartido entre los dos móviles.
// Cada cambio es una operación pequeña que se aplica en local y se envía al otro par.
// Quien llega recibe una copia completa; un resumen periódico detecta y repara desajustes.
import { AUTO } from './auto/index.js';
import { sha256, guarda, lee, borra } from './util.js';

const vacio = () => ({ rev: 0, asientos: [null, null], nombres: {}, nav: { juego: null, modo: 'mesa' }, mesa: {}, auto: {} });
export const mesaVacia = () => ({ tr: {}, fi: {}, ti: [] }); // trazos, fichas, tiradas

export class Sala {
  constructor({ codigo, cid, nombre, crea = false }) {
    this.codigo = codigo || null; this.cid = cid; this.nombre = nombre || '';
    this.clave = 'dd:sala:' + (codigo || 'solo');
    this.doc = lee(this.clave) || vacio();
    this.red = null; this.pares = new Map(); this.oyentes = new Set();
    this.desajuste = 0; this.error = null; this.estado = codigo ? 'conectando' : 'solo';
    if ((crea || !codigo) && !this.doc.asientos.includes(cid) && this.doc.asientos[0] == null) this.aplicaLocal({ k: 'seat', s: 0, cid, nombre: this.nombre });
    else if (this.doc.nombres[cid] !== this.nombre && this.nombre) this.aplicaLocal({ k: 'name', cid, nombre: this.nombre });
  }

  get solo() { return !this.codigo; }
  get asiento() { const i = this.doc.asientos.indexOf(this.cid); return i < 0 ? null : i; }
  get hayRival() { return this.pares.size > 0; }
  nombreDe(seat) {
    const c = this.doc.asientos[seat];
    return (c && this.doc.nombres[c]) || (seat === 0 ? 'Azul' : 'Rojo');
  }
  mesa(g) { return this.doc.mesa[g] || mesaVacia(); }
  priv(g) {
    const k = 'dd:priv:' + (this.codigo || 'solo') + ':' + g;
    return { get: () => lee(k, {}), set: v => guarda(k, v), clear: () => borra(k) };
  }

  alCambiar(fn) { this.oyentes.add(fn); return () => this.oyentes.delete(fn); }
  avisa(que) { for (const fn of [...this.oyentes]) fn(que); }
  persiste() { clearTimeout(this._t); this._t = setTimeout(() => guarda(this.clave, this.doc), 300); }

  // ---- operaciones
  op(o) {
    if (!this.aplica(o, this.cid)) return false;
    this.doc.rev++; this.persiste(); this.avisa(o);
    if (this.red && this.pares.size) this.red.envia({ t: 'op', o });
    return true;
  }
  aplicaLocal(o) { if (this.aplica(o, this.cid)) { this.doc.rev++; this.persiste(); } }

  aplica(o, origen) {
    const d = this.doc;
    switch (o.k) {
      case 'seat':
        if (o.s !== 0 && o.s !== 1) return false;
        if (d.asientos[o.s] != null && d.asientos[o.s] !== o.cid) return false;
        if (d.asientos.includes(o.cid) && d.asientos[o.s] !== o.cid) return false;
        d.asientos[o.s] = o.cid; d.nombres[o.cid] = String(o.nombre || '').slice(0, 20); return true;
      case 'libera':
        if (o.s !== 0 && o.s !== 1) return false; d.asientos[o.s] = null; return true;
      case 'name': d.nombres[o.cid] = String(o.nombre || '').slice(0, 20); return true;
      case 'nav': d.nav = { juego: o.juego ?? null, modo: o.modo === 'auto' ? 'auto' : 'mesa' }; return true;
      case 'm': return this.aplicaMesa(o.g, o.o);
      case 'a0': if (!AUTO[o.g] || d.auto[o.g]) return false; d.auto[o.g] = AUTO[o.g].init(); return true;
      case 'ar': if (!AUTO[o.g]) return false; d.auto[o.g] = AUTO[o.g].init(); return true;
      case 'a': {
        const j = AUTO[o.g], st = d.auto[o.g];
        if (!j || !st) return false;
        if (!this.solo && origen && d.asientos[o.by] !== origen) return false;
        return !!j.apply(st, o.act, o.by);
      }
    }
    return false;
  }

  aplicaMesa(g, o) {
    const m = this.doc.mesa[g] || (this.doc.mesa[g] = mesaVacia());
    switch (o.t) {
      case 's+': if (!o.id || !Array.isArray(o.p) || o.p.length < 2 || o.p.length > 4000) return false; m.tr[o.id] = { by: o.by, w: o.w || 2, p: o.p }; return true;
      case 's-': if (!m.tr[o.id]) return false; delete m.tr[o.id]; return true;
      case 'k+': if (!o.id) return false; m.fi[o.id] = { by: o.by, x: o.x, y: o.y }; return true;
      case 'km': if (!m.fi[o.id]) return false; m.fi[o.id].x = o.x; m.fi[o.id].y = o.y; return true;
      case 'k-': if (!m.fi[o.id]) return false; delete m.fi[o.id]; return true;
      case 'd': if (!Array.isArray(o.v)) return false; m.ti.push({ by: o.by, v: o.v.slice(0, 2) }); if (m.ti.length > 30) m.ti.shift(); return true;
      case 'clr':
        if (o.de === 'todo') { m.tr = {}; m.fi = {}; } else {
          for (const [id, t] of Object.entries(m.tr)) if (t.by === o.de) delete m.tr[id];
          for (const [id, f] of Object.entries(m.fi)) if (f.by === o.de) delete m.fi[id];
        }
        return true;
    }
    return false;
  }

  // ---- sincronía
  firma() {
    const d = this.doc, mesa = {};
    for (const g of Object.keys(d.mesa).sort()) {
      const m = d.mesa[g];
      mesa[g] = [Object.keys(m.tr).sort().join(), Object.keys(m.fi).sort().map(k => k + ':' + m.fi[k].x + ':' + m.fi[k].y).join(), m.ti.length];
    }
    const auto = {}; for (const g of Object.keys(d.auto).sort()) auto[g] = d.auto[g];
    return sha256(JSON.stringify([d.asientos, d.nav, auto, mesa])).slice(0, 16);
  }
  saluda(par) { this.red.envia({ t: 'hi', cid: this.cid, nombre: this.nombre, rev: this.doc.rev, firma: this.firma() }, par); }
  enviaCopia(par, fuerza = false) { this.red.envia({ t: 'snap', doc: this.doc, cid: this.cid, fuerza }, par); }
  reclamaAsiento() {
    if (this.asiento != null) return;
    const libre = this.doc.asientos.indexOf(null);
    if (libre >= 0) this.op({ k: 'seat', s: libre, cid: this.cid, nombre: this.nombre });
  }

  conecta(red) {
    this.red = red; this.estado = 'esperando'; this.avisa({ k: 'red' });
    this._dg = setInterval(() => { if (this.pares.size) this.red.envia({ t: 'dg', f: this.firma(), rev: this.doc.rev }); }, 4000);
  }
  alEntrar(par) { this.pares.set(par, this.pares.get(par) || {}); this.estado = 'conectado'; this.saluda(par); this.avisa({ k: 'red' }); }
  alSalir(par) { this.pares.delete(par); this.estado = this.pares.size ? 'conectado' : 'esperando'; this.avisa({ k: 'red' }); }
  alMensaje(m, par) {
    if (!m || typeof m !== 'object') return;
    const info = this.pares.get(par) || {};
    if (m.t === 'hi') {
      this.pares.set(par, { cid: m.cid, nombre: m.nombre }); this.estado = 'conectado';
      const igual = m.rev === this.doc.rev && m.firma === this.firma();
      if (m.rev < this.doc.rev || (m.rev === this.doc.rev && !igual && this.cid < m.cid)) { this.reclamaAsiento(); this.enviaCopia(par, true); }
      else if (igual && this.asiento == null && (this.cid < m.cid || this.doc.asientos.some(Boolean))) this.reclamaAsiento();
      this.avisa({ k: 'red' });
    } else if (m.t === 'snap') {
      if (!m.doc || typeof m.doc.rev !== 'number') return;
      if (m.fuerza || m.doc.rev > this.doc.rev || (m.doc.rev === this.doc.rev && m.cid < this.cid)) {
        this.doc = m.doc; this.desajuste = 0; this.persiste(); this.reclamaAsiento(); this.avisa({ k: 'snap' });
      }
    } else if (m.t === 'op') {
      if (this.aplica(m.o, info.cid)) { this.doc.rev++; this.persiste(); this.avisa(m.o); if (m.o.k === 'seat') this.reclamaAsiento(); }
    } else if (m.t === 'dg') {
      if (m.f === this.firma()) { this.desajuste = 0; return; }
      if (++this.desajuste >= 2 && info.cid && (m.rev > this.doc.rev || (m.rev === this.doc.rev && info.cid < this.cid))) { this.desajuste = 0; this.red.envia({ t: 'need' }, par); }
    } else if (m.t === 'need') this.enviaCopia(par, true);
  }
  alError(e) { this.error = e; this.avisa({ k: 'error', e }); }
  cierra() { clearInterval(this._dg); clearTimeout(this._t); guarda(this.clave, this.doc); if (this.red) this.red.cierra(); this.oyentes.clear(); }
}
