// Enjambre: insectos sin tablero. Reglas y rival automático (búsqueda con poda).
export const BICHO = { R: 'Reina', E: 'Escarabajo', G: 'Grillo', A: 'Araña', H: 'Hormiga', P: 'Polilla' }, MANO = { R: 1, E: 2, G: 2, A: 2, H: 2, P: 1 }, TOPE = 100;
export const MUEVE = { R: 'Un paso, deslizándose.', E: 'Un paso, y puede subirse encima de otros.', G: 'Salta en línea recta por encima de una fila de piezas.', A: 'Tres pasos justos por el borde.', H: 'Los pasos que quiera por el borde.', P: 'Cambia su sitio con una pieza vecina que no sea Reina.' };
export const DIR = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; const DK = DIR.map(([q, r]) => q * 64 + r), C0 = 32 * 64 + 32;
export const qr = k => [Math.floor(k / 64) - 32, (k % 64) - 32];
export function inicia(z, emp) { return { tab: {}, mano: [{ ...MANO }, { ...MANO }], n: 0, tn: [0, 0], turno: emp, ev: null, gana: null }; }
const otra = s => 1 - s, alt = (T, k) => (T[k] ? T[k].length : 0), cima = (T, k) => T[k][T[k].length - 1];
function fijas(T) { // puntos de articulación: quitarlos partiría la colmena
  const ks = Object.keys(T).map(Number), fi = new Set(); if (ks.length < 3) return fi; const num = new Map(), low = new Map(); let t = 0;
  const v = (k, pa) => { num.set(k, ++t); low.set(k, t); let h = 0; for (const d of DK) { const n = k + d; if (!T[n]) continue; if (!num.has(n)) { h++; v(n, k); low.set(k, Math.min(low.get(k), low.get(n))); if (pa !== null && low.get(n) >= num.get(k)) fi.add(k); } else if (n !== pa) low.set(k, Math.min(low.get(k), num.get(n))); } if (pa === null && h > 1) fi.add(k); }; v(ks[0], null); return fi;
}
function desliza(T, k, sin) { const r = []; for (let i = 0; i < 6; i++) { const n = k + DK[i]; if (T[n] && n !== sin) continue; const a = k + DK[(i + 5) % 6], b = k + DK[(i + 1) % 6], oa = T[a] && a !== sin, ob = T[b] && b !== sin; if (!!oa !== !!ob) r.push(n); } return r; }
export function destinos(T, k, fi = fijas(T)) {
  const st = T[k], [, b] = cima(T, k), h = st.length, r = [];
  if (b === 'P') { if (h === 1) for (const d of DK) { const n = k + d; if (T[n] && T[n].length === 1 && T[n][0][1] !== 'R' && !(T[n][0][1] === 'P' && T[n][0][0] === st[0][0])) r.push(n); } return r; }
  if (h === 1 && fi.has(k)) return r;
  if (b === 'E') { for (let i = 0; i < 6; i++) { const n = k + DK[i], hn = alt(T, n), a = alt(T, k + DK[(i + 5) % 6]), c = alt(T, k + DK[(i + 1) % 6]), niv = Math.max(h - 1, hn); if (Math.min(a, c) > niv) continue; if (h === 1 && !hn) { if (!!a === !!c) continue; } else if (!hn && h > 1 && !DK.some(d => T[n + d] && n + d !== k) && h - 1 < 1) continue; r.push(n); } return r; }
  if (b === 'R') return desliza(T, k, k);
  if (b === 'G') { for (const d of DK) { let n = k + d; if (!T[n]) continue; while (T[n]) n += d; r.push(n); } return r; }
  if (b === 'H') { const v = new Set([k]), c = [k]; for (let i = 0; i < c.length; i++) for (const n of desliza(T, c[i], k)) if (!v.has(n)) { v.add(n); c.push(n); } v.delete(k); return [...v]; }
  if (b === 'A') { const f = new Set(), paso = (x, cam) => { if (cam.length === 4) { f.add(x); return; } for (const n of desliza(T, x, k)) if (!cam.includes(n)) paso(n, [...cam, n]); }; paso(k, [k]); f.delete(k); return [...f]; }
  return r;
}
export function entradas(p, s) { // dónde puede entrar una pieza de la mano
  const T = p.tab, ks = Object.keys(T).map(Number); if (!ks.length) return [C0]; const v = new Set(); for (const k of ks) for (const d of DK) if (!T[k + d]) v.add(k + d); if (ks.length === 1) return [...v];
  return [...v].filter(k => { let mia = false; for (const d of DK) { const o = T[k + d]; if (o) { if (o[o.length - 1][0] !== s) return false; mia = true; } } return mia; });
}
export const debeReina = (p, s) => p.mano[s].R && p.tn[s] >= 3;
export function jugadas(p, s) {
  const r = [], T = p.tab, m = p.mano[s], e = entradas(p, s), dr = debeReina(p, s); for (const b of dr ? ['R'] : Object.keys(m).filter(x => m[x])) for (const a of e) r.push({ t: 'entra', b, a });
  if (!m.R) { const fi = fijas(T); for (const k of Object.keys(T).map(Number)) if (cima(T, k)[0] === s) for (const a of destinos(T, k, fi)) r.push({ t: 'mueve', d: k, a }); } return r;
}
export const busca = (T, s) => { for (const k in T) if (T[k].some(x => x[0] === s && x[1] === 'R')) return +k; return null; };
export const cerco = (T, s) => { const k = busca(T, s); return k == null ? 0 : DK.reduce((n, d) => n + (T[k + d] ? 1 : 0), 0); };
function hace(p, a, s) { // sin comprobar; devuelve cómo deshacer
  const T = p.tab; if (a.t === 'pasa') return () => {};
  if (a.t === 'entra') { p.mano[s][a.b]--; T[a.a] = [[s, a.b]]; return () => { p.mano[s][a.b]++; delete T[a.a]; }; }
  const x = cima(T, a.d); if (x[1] === 'P') { const y = T[a.a]; T[a.a] = T[a.d]; T[a.d] = y; return () => { const w = T[a.a]; T[a.a] = T[a.d]; T[a.d] = w; }; }
  T[a.d].pop(); if (!T[a.d].length) delete T[a.d]; (T[a.a] ||= []).push(x); return () => { T[a.a].pop(); if (!T[a.a].length) delete T[a.a]; (T[a.d] ||= []).push(x); };
}
export function aplica(p, a, s) {
  if (p.gana != null || s !== p.turno) return false; const l = jugadas(p, s);
  if (a.t === 'pasa') { if (l.length) return false; } else if (!l.some(x => x.t === a.t && x.a === a.a && x.b === a.b && x.d === a.d)) return false;
  hace(p, a, s); p.tn[s]++; p.n++; p.ev = { s, ...a }; const c = [cerco(p.tab, 0), cerco(p.tab, 1)]; if (c[0] === 6 && c[1] === 6) p.gana = -1; else if (c[0] === 6) p.gana = 1; else if (c[1] === 6) p.gana = 0; else if (p.n >= TOPE) { p.gana = c[0] < c[1] ? 0 : c[1] < c[0] ? 1 : -1; p.por = 'tope'; }
  p.turno = otra(s); return true;
}
// ---- rival automático
const VAL = { R: 3, E: 5, G: 3, A: 2.5, H: 6, P: 3 }, CER = [0, 4, 9, 17, 30, 55, 1000];
function valora(p, s) {
  const T = p.tab, fi = fijas(T); let v = 0; for (const x of [0, 1]) { const g = x === s ? 1 : -1; v -= g * CER[cerco(T, x)]; const q = busca(T, x); if (q != null && fi.has(q)) v -= g * 2; for (const b in p.mano[x]) v += g * p.mano[x][b] * VAL[b] * .45; }
  const r0 = busca(T, 0), r1 = busca(T, 1);
  for (const k0 in T) { const k = +k0, o = T[k], [x, b] = o[o.length - 1], g = x === s ? 1 : -1, suelta = o.length > 1 || !fi.has(k); if (suelta || b === 'P') v += g * VAL[b]; if (o.length > 1) { v += g * 3; const ab = o[o.length - 2]; if (ab[0] !== x) v += g * 3; if (o.some(y => y[1] === 'R' && y[0] !== x)) v += g * 9; } const rq = x ? r0 : r1; if (rq != null) { const [a, c] = qr(k), [d, e] = qr(rq), dist = (Math.abs(a - d) + Math.abs(c - e) + Math.abs(a + c - d - e)) / 2; v += g * Math.max(0, 3 - dist) * .5; } }
  return v;
}
export function bot(p, s, nivel, rnd = Math.random, ms = [60, 250, 900][nivel]) {
  let l = jugadas(p, s); if (!l.length) return { t: 'pasa' }; if (Object.keys(p.tab).length < 2) { const f = l.filter(a => 'GAE'.includes(a.b)); return f[Math.floor(rnd() * f.length)]; }
  const q = JSON.parse(JSON.stringify(p)), fin = Date.now() + ms, prof = [1, 2, 6][nivel], ruido = [9, 1.5, .3][nivel]; let corta = false;
  const evalua = x => { const a = cerco(q.tab, x), b = cerco(q.tab, 1 - x); if (a === 6 || b === 6) return a === b ? 0 : a === 6 ? -5000 : 5000; return null; };
  const orden = (js, x) => { const rr = busca(q.tab, 1 - x), mr = busca(q.tab, x), junto = (k, r) => r != null && DK.some(d => r + d === k); return js.map(a => [(junto(a.a, rr) ? 6 : 0) - (a.d != null && junto(a.d, rr) ? 4 : 0) + (a.d != null && junto(a.d, mr) ? 4 : 0) - (junto(a.a, mr) ? 3 : 0) + (a.t === 'mueve' ? 1 : 0), a]).sort((m, n) => n[0] - m[0]).map(m => m[1]); };
  const baja = (x, d, al, be) => {
    const t = evalua(x); if (t != null) return t + (t > 0 ? d : -d); if (d <= 0) return valora(q, x); if (Date.now() > fin) { corta = true; return valora(q, x); }
    let js = orden(jugadas(q, x), x); if (!js.length) js = [{ t: 'pasa' }]; if (d < 2 && js.length > 40) js = js.slice(0, 40); let mj = -1e9; for (const a of js) { const u = hace(q, a, x); q.tn[x]++; const v = -baja(1 - x, d - 1, -be, -al); q.tn[x]--; u(); if (v > mj) mj = v; if (v > al) al = v; if (al >= be || corta) break; } return mj;
  };
  let raiz = orden(l, s).map(a => [0, a]), mejor = raiz[0][1];
  for (let d = 1; d <= prof; d++) { let al = -1e9; const nu = []; for (const [, a] of raiz) { const u = hace(q, a, s); q.tn[s]++; const v = -baja(1 - s, d - 1, -1e9, -al + ruido + .01) + rnd() * ruido; q.tn[s]--; u(); if (corta) break; nu.push([v, a]); if (v > al) al = v; } if (nu.length) { nu.sort((a, b) => b[0] - a[0]); if (!corta || d === 1 || nu.length > 3) mejor = nu[0][1]; } if (corta) break; raiz = nu; if (nu[0][0] > 4000) break; }
  return mejor;
}
