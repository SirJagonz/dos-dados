"""Pluma: dibujo a tinta y aguada hecho con código.
Tres capas: papel (tapa lo de detrás), aguada (color, se deforma y granula) y tinta (trazos de grosor variable)."""
import math, re, random, os
from contextlib import contextmanager
import numpy as np, cv2, cairocffi as cairo
from PIL import Image

TINTA = (30, 26, 24)
C = dict(papel='#fffdf6', crema='#f4ead2', ocre='#e2b04a', ambar='#eda33a', oro='#f2c84b', naranja='#e2803a', teja='#cc6243', rojo='#c8402f', vino='#8d3240', rosa='#e8a79c',
         carne='#f1cba6', piel='#d99e6e', pardo='#a8794c', cuero='#7c5636', arena='#ecd5a0', oliva='#a3a552', hoja='#84a860', verde='#5d9068', bosque='#3f6f56', menta='#a9d0b0',
         agua='#8ec3cf', mar='#4f93ab', azul='#3f6fae', noche='#2f4466', cielo='#c4dfe4', lila='#b7a3cb', malva='#85699c', gris='#b9b5aa', piedra='#d3ccba', plomo='#7f8286', humo='#e3ded2', carbon='#4a4745', hueso='#f5ecd6',
         J0='#3b6fc9', J1='#d2473a')
def rgb(c):
    if isinstance(c, str):
        c = C.get(c, c); c = c.lstrip('#'); c = ''.join(q * 2 for q in c) if len(c) == 3 else c; return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
    return c
def mezcla(a, b, t):
    a, b = rgb(a), rgb(b); return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

TOK = re.compile(r'([MmLlHhVvCcSsQqTtAaZz])|([-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?)')
def _arco(x1, y1, rx, ry, phi, fa, fs, x2, y2):
    if rx == 0 or ry == 0: return [(x2, y2)]
    phi = math.radians(phi); c, s = math.cos(phi), math.sin(phi); dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    xp, yp = c * dx + s * dy, -s * dx + c * dy; rx, ry = abs(rx), abs(ry); lam = xp * xp / rx / rx + yp * yp / ry / ry
    if lam > 1: k = math.sqrt(lam); rx *= k; ry *= k
    num = max(0, rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp); den = rx * rx * yp * yp + ry * ry * xp * xp
    k = 0 if den == 0 else math.sqrt(num / den) * (-1 if fa == fs else 1); cxp, cyp = k * rx * yp / ry, -k * ry * xp / rx
    cx, cy = c * cxp - s * cyp + (x1 + x2) / 2, s * cxp + c * cyp + (y1 + y2) / 2
    a1 = math.atan2((yp - cyp) / ry, (xp - cxp) / rx); a2 = math.atan2((-yp - cyp) / ry, (-xp - cxp) / rx); da = a2 - a1
    if not fs and da > 0: da -= 2 * math.pi
    if fs and da < 0: da += 2 * math.pi
    n = max(4, int(abs(da) / .12))
    return [(cx + rx * math.cos(a1 + da * i / n) * c - ry * math.sin(a1 + da * i / n) * s, cy + rx * math.cos(a1 + da * i / n) * s + ry * math.sin(a1 + da * i / n) * c) for i in range(1, n + 1)]
def aplana(d):
    """Camino SVG -> [(puntos, cerrado, nudos)] en coordenadas propias."""
    toks = TOK.findall(d); out = []; i = 0; x = y = sx = sy = 0; cmd = None; pts = []; nud = []; pc = pq = None
    def cierra(c):
        nonlocal pts, nud
        if len(pts) > 1: out.append((np.array(pts, float), c, nud))
        pts, nud = [], []
    def num():
        nonlocal i
        v = float(toks[i][1]); i += 1; return v
    while i < len(toks):
        if toks[i][0]: cmd = toks[i][0]; i += 1
        rel = cmd.islower(); u = cmd.upper()
        if u == 'Z':
            if pts and (abs(pts[-1][0] - sx) + abs(pts[-1][1] - sy)) > 1e-6: pts.append((sx, sy)); nud.append(len(pts) - 1)
            cierra(True); x, y = sx, sy; pc = pq = None; continue
        if u == 'M':
            nx, ny = num(), num()
            if rel: nx += x; ny += y
            cierra(False); x, y = sx, sy = nx, ny; pts = [(x, y)]; nud = [0]; cmd = 'l' if rel else 'L'; pc = pq = None; continue
        if not pts: pts = [(x, y)]; nud = [0]; sx, sy = x, y
        if u in 'LHVT' or u in 'CSQ' or u == 'A': pass
        if u == 'L': nx, ny = num(), num(); nx += x * rel; ny += y * rel; pts.append((nx, ny)); pc = pq = None
        elif u == 'H': nx = num() + x * rel; ny = y; pts.append((nx, ny)); pc = pq = None
        elif u == 'V': ny = num() + y * rel; nx = x; pts.append((nx, ny)); pc = pq = None
        elif u in 'CS':
            if u == 'C': a, b = num() + x * rel, num() + y * rel
            else: a, b = (2 * x - pc[0], 2 * y - pc[1]) if pc else (x, y)
            c, e = num() + x * rel, num() + y * rel; nx, ny = num() + x * rel, num() + y * rel; n = 14
            for k in range(1, n + 1):
                t = k / n; q = 1 - t; pts.append((q ** 3 * x + 3 * q * q * t * a + 3 * q * t * t * c + t ** 3 * nx, q ** 3 * y + 3 * q * q * t * b + 3 * q * t * t * e + t ** 3 * ny))
            pc = (c, e); pq = None
        elif u in 'QT':
            if u == 'Q': a, b = num() + x * rel, num() + y * rel
            else: a, b = (2 * x - pq[0], 2 * y - pq[1]) if pq else (x, y)
            nx, ny = num() + x * rel, num() + y * rel; n = 10
            for k in range(1, n + 1): t = k / n; q = 1 - t; pts.append((q * q * x + 2 * q * t * a + t * t * nx, q * q * y + 2 * q * t * b + t * t * ny))
            pq = (a, b); pc = None
        elif u == 'A':
            rx, ry, ph, fa, fs = num(), num(), num(), num(), num(); nx, ny = num() + x * rel, num() + y * rel; pts += _arco(x, y, rx, ry, ph, fa, fs, nx, ny); pc = pq = None
        x, y = nx, ny; nud.append(len(pts) - 1)
    cierra(False); return out

# ---- formas de ayuda (devuelven caminos)
def F(v): return f'{v:.2f}'
def circ(x, y, r, ry=None): ry = ry or r; return f'M{F(x - r)} {F(y)}A{F(r)} {F(ry)} 0 0 1 {F(x + r)} {F(y)}A{F(r)} {F(ry)} 0 0 1 {F(x - r)} {F(y)}z'
def caja(x, y, w, h, r=0):
    if not r: return f'M{F(x)} {F(y)}h{F(w)}v{F(h)}h{F(-w)}z'
    return f'M{F(x + r)} {F(y)}h{F(w - 2 * r)}q{F(r)} 0 {F(r)} {F(r)}v{F(h - 2 * r)}q0 {F(r)} {F(-r)} {F(r)}h{F(2 * r - w)}q{F(-r)} 0 {F(-r)} {F(-r)}v{F(2 * r - h)}q0 {F(-r)} {F(r)} {F(-r)}z'
def poli(p, cierra=True): return 'M' + 'L'.join(f'{F(a)} {F(b)}' for a, b in p) + ('z' if cierra else '')
def suave(p, cierra=True):
    """Curva que pasa por los puntos (Catmull-Rom)."""
    n = len(p); d = f'M{F(p[0][0])} {F(p[0][1])}'
    for i in range(n if cierra else n - 1):
        g = lambda k: p[k % n] if cierra else p[min(max(k, 0), n - 1)]
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2)
        d += f'C{F(b[0] + (c[0] - a[0]) / 6)} {F(b[1] + (c[1] - a[1]) / 6)} {F(c[0] - (e[0] - b[0]) / 6)} {F(c[1] - (e[1] - b[1]) / 6)} {F(c[0])} {F(c[1])}'
    return d + ('z' if cierra else '')
def nube(x, y, rx, ry, n=9, sem=0, hondo=.55):
    """Contorno de bultos: copas de árbol, humo, nubes."""
    r = random.Random(f'{x}{y}{rx}{sem}'); a0 = r.random() * 6.28; an = sorted(a0 + (i + r.uniform(-.22, .22)) * 2 * math.pi / n for i in range(n)); p = [(x + rx * math.cos(a), y + ry * math.sin(a)) for a in an]; d = f'M{F(p[0][0])} {F(p[0][1])}'
    for i in range(n):
        q = p[(i + 1) % n]; c = math.hypot(q[0] - p[i][0], q[1] - p[i][1]); d += f'A{F(c * hondo)} {F(c * hondo)} 0 0 1 {F(q[0])} {F(q[1])}'
    return d + 'z'
def estrella(x, y, r1, r2, n=5, a0=-90): return poli([(x + (r1 if i % 2 == 0 else r2) * math.cos(math.radians(a0 + i * 180 / n)), y + (r1 if i % 2 == 0 else r2) * math.sin(math.radians(a0 + i * 180 / n))) for i in range(2 * n)])

class Dibujo:
    def __init__(s, w, h, esc=2.0, sem=1, pluma=2.3, tiembla=1.0):
        s.w, s.h, s.esc = w, h, esc; s.W, s.H = int(round(w * esc)), int(round(h * esc)); s.pl = pluma; s.tb = tiembla
        s.rng = random.Random(sem); s.np = np.random.default_rng(abs(hash(str(sem))) % 2 ** 31 if not isinstance(sem, int) else sem)
        s.sup = [cairo.ImageSurface(cairo.FORMAT_ARGB32, s.W, s.H) for _ in range(3)]; s.cx = [cairo.Context(q) for q in s.sup]
        s.M = np.array([[esc, 0, 0], [0, esc, 0], [0, 0, 1.0]]); s.k = 1.0
    # -- transformaciones
    @contextmanager
    def en(s, x=0, y=0, k=1, rot=0, fx=1, ky=None):
        a = math.radians(rot); ky = ky or k; m0, k0 = s.M, s.k
        s.M = m0 @ np.array([[1, 0, x], [0, 1, y], [0, 0, 1.0]]) @ np.array([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1.0]]) @ np.array([[k * fx, 0, 0], [0, ky, 0], [0, 0, 1.0]])
        s.k = k0 * abs(k)
        try: yield s
        finally: s.M, s.k = m0, k0
    @contextmanager
    def clip(s, d):
        for c in s.cx: c.save(); s._cam(c, d); c.clip()
        try: yield s
        finally:
            for c in s.cx: c.restore()
    def _t(s, p): return p @ s.M[:2, :2].T + s.M[:2, 2]
    def _cam(s, c, d):
        c.new_path()
        for p, cer, _ in aplana(d):
            q = s._t(p); c.move_to(*q[0])
            for a in q[1:]: c.line_to(*a)
            c.close_path()
    # -- trazos
    def _ondas(s, L, onda):
        o = [s.rng.uniform(.6, 1.7) * onda for _ in range(3)]; f = [s.rng.uniform(0, 6.283) for _ in range(3)]
        return lambda q: sum(np.cos(6.2832 * q / a + b) for a, b in zip(o, f)) / 1.9
    def _trazo(s, P, ancho, color, cerrado=False, alfa=1.0, punta=True, capa=2, tb=1.0):
        P = np.asarray(P, float); dd = np.hypot(*np.diff(P, axis=0).T); keep = np.r_[True, dd > 1e-6]; P = P[keep]
        if len(P) < 2: return
        dd = np.hypot(*np.diff(P, axis=0).T); S = np.r_[0, np.cumsum(dd)]; L = S[-1]
        if L < .5: return
        if cerrado: # empieza en cualquier sitio y se pasa un poco del final
            o = s.rng.uniform(0, L); extra = min(14, L * .08); n = max(12, int((L + extra) / 2.6)); q = np.linspace(o, o + L + extra, n); qq = q % L
        else: n = max(4, int(L / 2.6)); q = qq = np.linspace(0, L, n)
        X = np.c_[np.interp(qq, S, P[:, 0]), np.interp(qq, S, P[:, 1])]
        if len(X) > 6 and not tb == 0: # suaviza un pelo los vértices
            X[1:-1] = .25 * X[:-2] + .5 * X[1:-1] + .25 * X[2:]
        T = np.gradient(X, axis=0); T /= np.maximum(np.hypot(*T.T), 1e-6)[:, None]; N = np.c_[-T[:, 1], T[:, 0]]
        A = s.tb * tb * min(1.25, .35 + L / 140); u = q - q[0]; LL = u[-1]
        X = X + N * (A * s._ondas(LL, 95)(u) * .95 + A * .33 * s._ondas(LL, 21)(u))[:, None]
        w = ancho * (1 + .24 * s._ondas(LL, 80)(u) + .08 * s._ondas(LL, 17)(u)); w = np.clip(w, ancho * .45, ancho * 1.7)
        if punta: g = 7 + ancho * 2.2; w = w * np.clip(.34 + u / g, 0, 1) * np.clip(.24 + (LL - u) / g, 0, 1)
        a, b = X + N * w[:, None] / 2, X - N * w[:, None] / 2; c = s.cx[capa]; c.new_path(); c.move_to(*a[0])
        for p in a[1:]: c.line_to(*p)
        for p in b[::-1]: c.line_to(*p)
        c.close_path(); r = rgb(color); c.set_source_rgba(r[0] / 255, r[1] / 255, r[2] / 255, alfa); c.fill()
    def _g(s, t): return s.pl * t * max(.42, s.k ** .55)
    def l(s, d, t=1.0, color=TINTA, alfa=1.0, doble=False, tb=1.0):
        """Solo línea de tinta. Se parte en las esquinas, como quien levanta la pluma."""
        w = s._g(t)
        for p, cer, nud in aplana(d):
            P = s._t(p); cortes = []
            for k in nud:
                if 0 < k < len(P) - 1: a, b = P[k] - P[k - 1], P[k + 1] - P[k]
                elif cer and k in (0, len(P) - 1) and len(P) > 2: a, b = P[-1] - P[-2], P[1] - P[0]
                else: continue
                na, nb = np.hypot(*a), np.hypot(*b)
                if na and nb and np.dot(a, b) / na / nb < .82: cortes.append(k)
            cortes = sorted(set(cortes))
            if cer and not cortes: s._trazo(P, w, color, True, alfa, tb=tb); (s._trazo(P, w * .55, color, True, alfa * .85, tb=tb * 1.6) if doble else None); continue
            ids = sorted(set([0] + cortes + [len(P) - 1]))
            if cer and 0 not in cortes and len(P) - 1 not in cortes: P = np.r_[P[ids[1]:-1], P[:ids[1] + 1]]; ids = [0] + [k - ids[1] for k in ids[2:-1]] + [len(P) - 1]
            for a, b in zip(ids[:-1], ids[1:]):
                Q = P[a:b + 1].copy(); o = min(2.2, w * .7) * s.rng.uniform(-.2, 1) if (cortes and len(Q) > 1) else 0
                if o: e = Q[-1] - Q[-2]; Q[-1] = Q[-1] + e / max(np.hypot(*e), 1e-6) * o; e = Q[0] - Q[1]; Q[0] = Q[0] + e / max(np.hypot(*e), 1e-6) * o * .6
                s._trazo(Q, w, color, False, alfa, tb=tb)
                if doble: s._trazo(Q, w * .5, color, False, alfa * .85, tb=tb * 1.7)
        return s
    # -- rellenos
    def _rell(s, capa, d, color, alfa=1.0):
        c = s.cx[capa]; s._cam(c, d); r = rgb(color); c.set_source_rgba(r[0] / 255, r[1] / 255, r[2] / 255, alfa); c.fill()
    def f(s, d, color=None, t=1.0, alfa=1.0, tapa=True, doble=False, linea=TINTA, papel='papel'):
        """Forma: tapa lo de detrás, aguada y contorno."""
        if tapa:
            s._rell(0, d, papel); c = s.cx[2]; s._cam(c, d); c.set_operator(cairo.OPERATOR_DEST_OUT); c.set_source_rgba(0, 0, 0, 1); c.fill(); c.set_operator(cairo.OPERATOR_OVER)
            c = s.cx[1]; s._cam(c, d); c.set_operator(cairo.OPERATOR_DEST_OUT); c.set_source_rgba(0, 0, 0, 1); c.fill(); c.set_operator(cairo.OPERATOR_OVER)
        if color: s._rell(1, d, color, alfa)
        if t: s.l(d, t, linea, doble=doble)
        return s
    def a(s, d, color, alfa=.5): s._rell(1, d, color, alfa); return s   # solo aguada
    def n(s, d, t=.8, color=TINTA): s._rell(2, d, color); (s.l(d, t, color) if t else None); return s   # mancha de tinta
    def r(s, d, ang=45, sep=5, t=.45, roto=.12, cruz=False, color=TINTA, largo=None, alfa=1.0):
        """Trama de líneas dentro de una forma. sep en unidades propias."""
        ps = [s._t(p) for p, _, _ in aplana(d)]; al = np.concatenate(ps); x0, y0 = al.min(0); x1, y1 = al.max(0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; R = math.hypot(x1 - x0, y1 - y0) / 2 + 4; sp = max(2.4, sep * s.k ** .8 * s.esc)
        c = s.cx[2]; c.save(); s._cam(c, d); c.clip()
        for aa in ([ang, ang + 70] if cruz else [ang]):
            a = math.radians(aa); u, v = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)]); y = -R
            while y < R:
                j = y + s.rng.uniform(-.22, .22) * sp; p = np.array([cx, cy]) + v * j; b = -R + s.rng.uniform(0, sp)
                while b < R:
                    e = b + (s.rng.uniform(.6, 1.4) * largo * s.k * s.esc if largo else (2 * R if s.rng.random() > roto * 3 else s.rng.uniform(.3, 1.4) * R)); tilt = s.rng.uniform(-.02, .02) * (e - b)
                    s._trazo([p + u * b, p + u * (b + e) / 2 + v * tilt * .5, p + u * e + v * tilt], s._g(t), color, alfa=alfa); b = e + s.rng.uniform(.5, 1.6) * sp * (1.2 if largo else 1)
                y += sp
        c.restore(); return s
    def p(s, d, n=40, t=.7, color=TINTA):
        """Punteado."""
        ps = [s._t(q).astype(np.float32) for q, _, _ in aplana(d)]; al = np.concatenate(ps); x0, y0 = al.min(0); x1, y1 = al.max(0); c = s.cx[2]; m = 0; it = 0; r = rgb(color)
        while m < n and it < n * 30:
            it += 1; x, y = s.rng.uniform(x0, x1), s.rng.uniform(y0, y1)
            if sum(cv2.pointPolygonTest(q.reshape(-1, 1, 2), (float(x), float(y)), False) > 0 for q in ps) % 2 == 0: continue
            q = s._g(t) * s.rng.uniform(.4, .85); c.new_path(); c.save(); c.translate(x, y); c.rotate(s.rng.random() * 3); c.scale(q, q * s.rng.uniform(.6, 1)); c.arc(0, 0, 1, 0, 6.3); c.restore(); c.set_source_rgba(r[0] / 255, r[1] / 255, r[2] / 255, 1); c.fill(); m += 1
        return s
    def mata(s, x, y, h=8, n=4, t=.7, color=TINTA):
        for i in range(n): a = (i - (n - 1) / 2) * .38 + s.rng.uniform(-.1, .1); hh = h * s.rng.uniform(.7, 1.1); s.l(f'M{F(x + (i - (n - 1) / 2) * h * .14)} {F(y)}q{F(math.sin(a) * hh * .25)} {F(-hh * .6)} {F(math.sin(a) * hh)} {F(-hh * math.cos(a))}', t, color)
        return s
    # -- acabado
    def _ruido(s, esc):
        g = s.np.random((max(3, int(s.H / esc) + 3), max(3, int(s.W / esc) + 3))).astype(np.float32); return cv2.resize(g, (s.W, s.H), interpolation=cv2.INTER_CUBIC) - .5
    def imagen(s, desvio=1.3):
        A = [np.ndarray((s.H, s.W, 4), np.uint8, q.get_data().__buffer__(0) if hasattr(q.get_data(), '__buffer__') else bytes(q.get_data())).copy() if False else np.frombuffer(q.get_data(), np.uint8).reshape(s.H, q.get_stride(), )[:, :s.W * 4].reshape(s.H, s.W, 4).copy() for q in s.sup]
        U, W, I = A; e = s.esc / 2
        yy, xx = np.mgrid[0:s.H, 0:s.W].astype(np.float32); dx = s._ruido(34 * e) * 5.5 * e + s._ruido(8 * e) * 2.2 * e; dy = s._ruido(34 * e) * 5.5 * e + s._ruido(8 * e) * 2.2 * e
        W = cv2.remap(W, xx + dx - desvio * e, yy + dy - desvio * .7 * e, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        g = cv2.GaussianBlur(W, (0, 0), 1.2 * e); gx = cv2.Sobel(g, cv2.CV_32F, 1, 0); gy = cv2.Sobel(g, cv2.CV_32F, 0, 1); b = np.sqrt((gx * gx + gy * gy).sum(2)); b = np.clip(cv2.GaussianBlur(b, (0, 0), 1.6 * e) / 160, 0, 1)
        m = 1 - .17 * b + s._ruido(150 * e) * .22 + s._ruido(26 * e) * .11 + s._ruido(3.2 * e) * .10 + s._ruido(1.4) * .06
        W[..., :3] = np.minimum(W[..., :3] * np.clip(m, .6, 1.16)[..., None], W[..., 3:4])
        Af = W[..., 3:4] / 255; R = W + U.astype(np.float32) * (1 - Af)
        I = I.astype(np.float32) * np.clip(1.05 - np.maximum(0, s._ruido(1.5) + s._ruido(5) * .7 - .36) * 1.5, .4, 1)[..., None]
        R = I + R * (1 - I[..., 3:4] / 255); al = np.maximum(R[..., 3:4], 1e-3); rg = np.clip(R[..., :3] / al * 255, 0, 255)
        return Image.fromarray(np.concatenate([rg[..., ::-1], R[..., 3:4]], 2).clip(0, 255).astype(np.uint8), 'RGBA')
    def guarda(s, ruta, q=84, ancho=None):
        im = s.imagen(); im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS) if ancho else im
        os.makedirs(os.path.dirname(ruta) or '.', exist_ok=True); im.save(ruta, 'WEBP', quality=q, alpha_quality=90, method=5) if ruta.endswith('.webp') else im.save(ruta); return im
