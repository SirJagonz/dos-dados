"""Fondos de tablero. Unidades = las del viewBox que usa cada juego en js/auto. T[clave] = (ancho, alto, función)."""
from pluma import *
import motivos1 as A, motivos2 as B
from motivos1 import pino, arbol, casa, palmera
import motivos3 as C3, motivos4 as D4, motivos5 as E5
S = {**A.M, **B.M, **C3.M, **D4.M, **E5.M}; T = {}
def t(k, w, h, ex=0):
    def d(f): T[k] = (w, h, f, ex); return f
    return d
def pon(D, n, x, y, w, rot=0, fx=1):
    """Coloca un motivo de ancho w centrado en x, y."""
    with D.en(x, y, w / 100, rot, fx):
        with D.en(-50, -50): S[n](D)
def estrellas(D, d, n, sem=1, color='#f7ecc8'):
    r = random.Random(sem); W, H = D.w, D.h
    for i in range(n):
        x, y = r.uniform(4, W - 4), r.uniform(4, H - 4)
        if i % 7 == 0: D.n(estrella(x, y, r.uniform(2.6, 4), 1, 4), 0, color)
        else: D.n(circ(x, y, r.uniform(.5, 1.1)), 0, color)
def bloque(D, x, y, w, h, color=None, t=1, r=0): D.f(caja(x, y, w, h, r), color, t)
def irregular(x, y, w, h, j=5, n=6, sem=0):
    r = random.Random(f'{x}{y}{sem}'); q = lambda a: a + r.uniform(-j, j); p = [(x + w * i / n, q(y)) for i in range(n)] + [(q(x + w), y + h * i / n) for i in range(n)] + [(x + w - w * i / n, q(y + h)) for i in range(n)] + [(q(x), y + h - h * i / n) for i in range(n)]; return suave(p)
def losa(D, x, y, w, h, c='piedra', tt=.9):
    D.f(irregular(x, y, w, h, 1.6, 3), c, tt); D.r(f'M{x + w * .7} {y}h{w * .3}v{h}h{-w * .15}z', 60, 5, .4)

# ================= 01 cripta
SALA = {0: (1, 0, 'entrada'), 1: (0, 1, 'cofre'), 2: (1, 1, 'rata'), 3: (2, 1, 'trampa'), 4: (3, 1, 'esqueleto'), 5: (0, 2, 'esqueleto'), 6: (1, 2, 'fuente'), 7: (2, 2, 'cofre'), 8: (3, 2, 'cofre'), 9: (0, 3, 'trampa'), 10: (1, 3, 'necrofago'), 11: (2, 3, 'mercader'), 12: (3, 3, 'necrofago'), 13: (1, 4, 'cofre'), 14: (2, 4, 'caballero'), 15: (1.5, 5, 'rey')}
PASOS = [(0, 2), (1, 2), (2, 3), (3, 4), (1, 5), (3, 7), (4, 8), (5, 6), (6, 7), (5, 9), (6, 10), (8, 12), (9, 10), (10, 11), (11, 12), (7, 11), (10, 13), (11, 14), (14, 15)]
def pc(k): c, f, _ = SALA[k]; return 45 + c * 84.7, 31 + f * 60
@t('01', 344, 364)
def _(D):
    D.f(irregular(3, 4, 338, 356, 4, 8), '#8d857a', 1.2, tapa=False); D.r(irregular(3, 4, 338, 356, 4, 8), 35, 7, .42, roto=.3, largo=26); D.r(irregular(3, 4, 338, 356, 4, 8), 115, 11, .34, largo=16, roto=.3)
    for a, b in PASOS:
        (x1, y1), (x2, y2) = pc(a), pc(b)
        if a == 14: D.f(f'M{x1 - 26} {y1 + 20}h20L{x2 + 24} {y2 - 20}h-20z', '#57504a', .8); continue
        if y1 == y2: D.f(caja(x1 + 34, y1 - 7, x2 - x1 - 68, 15), 'crema', .9); D.l(f'M{(x1 + x2) / 2 - 3} {y1 - 6}v13M{(x1 + x2) / 2 + 4} {y1 - 6}v13', .4)
        else: D.f(caja(x1 - 9, y1 + 22, 18, y2 - y1 - 44), 'crema', .9); D.l(f'M{x1 - 8} {(y1 + y2) / 2 - 3}h16M{x1 - 8} {(y1 + y2) / 2 + 3}h16', .4)
    for k, (c, f, mo) in SALA.items():
        x, y = pc(k); w, h = (150, 54) if k == 15 else (75, 51)
        D.f(irregular(x - w / 2, y - h / 2, w, h, 1.5, 4, k), {'cofre': '#efdcae', 'fuente': '#d6e6e2', 'mercader': '#e2d6e6', 'rey': '#e4c3b8', 'trampa': '#e6d2c0'}.get(mo, 'crema'), 1.35, doble=True)
        D.l(f'M{x - w / 2 + 4} {y + h / 2 - 14}h{w - 8}', .4)
        if k == 15:
            pon(D, 'rey', x, y - 5, 42); pon(D, 'columna', x - 58, y - 4, 28); pon(D, 'columna', x + 58, y - 4, 28); pon(D, 'calavera', x - 33, y + 2, 15); pon(D, 'calavera', x + 34, y + 3, 13)
        else: pon(D, mo, x + (0 if mo != 'rata' else 1), y - 7, 36 if mo not in ('entrada', 'cofre', 'rata') else 34);
        if k == 12: pon(D, 'llave', x + 26, y - 10, 19)
    pon(D, 'calavera', 24, 332, 22); pon(D, 'antorcha', 322, 322, 30); pon(D, 'antorcha', 38, 30, 26)
    pon(D, 'calavera', 306, 338, 15); pon(D, 'calavera', 56, 343, 13)

for _b, _w in (('rata', 150), ('esqueleto', 176), ('necrofago', 176), ('caballero', 176), ('rey', 190)):
    def _f(D, b=_b, w=_w):
        D.f(irregular(3, 4, 338, 292, 3, 8), '#6d6660', 1.2, tapa=False); D.r(irregular(3, 4, 338, 292, 3, 8), 30, 9, .4, roto=.3, largo=34); D.f('M44 298V120Q172 -56 300 120V298z', 'piedra', 1.6); D.f('M70 298V128Q172 -14 274 128V298z', '#4b4340', 1.2); D.a(circ(172, 170, 96), '#b8703a', .6)
        D.f('M70 298V262Q172 244 274 262V298z', '#8d8074', 1); D.r('M226 60Q300 70 300 120V298H274V128z', 60, 6, .5); D.l('M44 160h26M44 210h26M44 256h26M274 160h26M274 210h26M274 256h26M116 40l12 20M228 40l-12 20M172 22v22', .8); D.a(circ(172, 272, 80, 12), '#2a2422', .5)
        pon(D, 'antorcha', 24, 120, 60); pon(D, 'antorcha', 320, 120, 60); pon(D, b, 172, {'rata': 206, 'rey': 176}.get(b, 184), w); pon(D, 'calavera', 52, 272, 26); pon(D, 'calavera', 296, 276, 22)
    T['01-' + _b] = (344, 300, _f, 0)

# ================= 02 reinos
@t('02', 344, 344)
def _(D):
    D.f(irregular(2, 2, 340, 340, 2.5, 9), '#ecdcb0', 1.2, tapa=False); D.f(caja(12, 12, 320, 320), '#f6ecd0', 1.5, doble=True)
    for i in range(1, 8): D.l(f'M{12 + i * 40} 12v320M12 {12 + i * 40}h320', .42, '#8d7a55')
    for x, y, mo in ((2, 1, 'montana'), (5, 2, 'montana2'), (1, 5, 'montana2'), (6, 5, 'montana')): D.a(caja(12 + x * 40, 12 + y * 40, 40, 40), 'piedra', .7); pon(D, mo, 32 + x * 40, 32 + y * 40, 38)
    for x in range(12, 332, 16): D.l(f'M{x + 3} 4l5 5 5-5M{x + 3} 340l5-5 5 5', .55, '#8d5a2a')
    for y in range(12, 332, 16): D.l(f'M4 {y + 3}l5 5-5 5M340 {y + 3}l-5 5 5 5', .55, '#8d5a2a')

# ================= 03 deriva
MOD = {6: (0, 0, 'motor'), 5: (0, 1, 'taller'), 3: (1, 0, 'reactor'), 4: (1, 1, 'oxigeno'), 2: (2, 0, 'campo_fuerza'), 1: (2, 1, 'rumbo')}
@t('03', 344, 344)
def _(D):
    D.f(irregular(2, 2, 340, 340, 2, 9), '#27344d', 1, tapa=False); D.a(nube(280, 40, 70, 34, 8), 'malva', .55); D.a(nube(50, 300, 60, 30, 8), 'mar', .5); estrellas(D, None, 90, 3)
    pon(D, 'tierra', 314, 312, 44); D.f(circ(26, 24, 11), 'ocre', .8, linea='#111'); D.l('M10 28Q26 34 43 20', .9, '#f4ead2')
    D.f('M24 84L2 70V136L24 126zM24 218L2 208V274L24 260z', 'naranja', 1); D.f('M24 94L8 86V120L24 116zM24 228L8 222V258L24 250z', 'oro', .7)
    D.f('M60 40L40 8H112L150 40zM60 304L40 336H112L150 304z', 'teja', 1.1); D.r('M90 8H112L150 40H100zM90 336H112L150 304H100z', 60, 6, .5)
    D.f('M28 38H244Q318 66 336 171Q318 278 244 306H28Q16 171 28 38z', 'gris', 1.5, doble=True); D.r('M32 293H244Q300 274 324 206Q316 276 244 306H28z', 20, 6, .5)
    for mo, (c, f, nn) in MOD.items():
        x, y = 34 + c * 94, 47 + f * 125; w = 88 if c < 2 else 90
        d = caja(x, y, w, 119) if c < 2 else (f'M{x} {y}h{58}Q{x + 82} {y + 38} {x + 90} {y + 119}H{x}z' if f == 0 else f'M{x} {y}h{90}Q{x + 82} {y + 82} {x + 58} {y + 119}H{x}z')
        D.f(d, ('#e9d7c4', '#d9e4d6', '#d6e2ea')[c] if f == 0 else ('#eadfbe', '#dcebd2', '#e6dbe8')[c], 1.1); pon(D, nn, x + 42, y + 42, 60)
    for x in (30, 124, 218): D.l(f'M{x} 163v8', 2)
    [D.n(circ(x, y, 1.3), 0) for x in range(44, 250, 22) for y in (42.5, 301.5)]; D.f('M302 136Q322 148 326 171Q322 194 302 206Q308 171 302 136z', 'cielo', .9)

# ================= 04 pólvora
W4, H4 = 26, 30
sim = lambda l: {*l, *[(24 - x, 10 - r) for x, r in l]}
ISLA = sim([(7, 2), (9, 2), (8, 3), (18, 1), (20, 1), (19, 2), (6, 5), (3, 6), (2, 7), (13, 6), (10, 7)])
def px(x, r): return r * H4 * .75 + H4 / 2 + 3, 344 - (x * W4 / 2 + W4 / 2 + 3)
def hexa(cx, cy, R=15): return poli([(cx + R * math.cos(math.radians(60 * i)), cy + R * math.sin(math.radians(60 * i))) for i in range(6)])
@t('04', 262, 344)
def _(D):
    D.f(irregular(1, 1, 260, 342, 1.5, 9), '#8fc3cc', 1.1, tapa=False); D.a(nube(70, 250, 50, 60, 9), 'mar', .45); D.a(nube(200, 90, 50, 60, 9), 'mar', .45); D.a(nube(130, 170, 40, 50, 9), 'mar', .3)
    for r in range(11):
        for x in range(25):
            if (r % 2 and x % 2 == 0) or (r % 2 == 0 and x % 2 == 1): D.l(hexa(*px(x, r)), .42, '#2c6478', .75)
    for x, r in ISLA: D.f(nube(*px(x, r), 16, 17, 8, x), 'arena', .9)
    for x, r in ISLA: D._rell(1, circ(*px(x, r), 12), 'arena'); c = px(x, r); D.f(nube(c[0], c[1] + 2, 9, 7, 6), 'hoja', .7)
    for i, (x, r) in enumerate(sorted(ISLA)):
        c = px(x, r)
        if i % 2 == 0: palmera(D, c[0] - 1, c[1] + 9, 25, .8, 3 if i % 4 else -3)
        elif i % 5 == 1: D.f(f'M{c[0] - 9} {c[1] + 8}l7-15 5 6 4-5 6 14z', 'gris', .8)
    for x, r in ((12, 1), (12, 9)): pon(D, 'remolino', *px(x, r), 27)
    for i, (x, r) in enumerate(((0, 5), (24, 5))): c = px(x, r); D.f(hexa(*c, 15.5), 'J%d' % i, 1.1); D.f(hexa(*c, 11.5), 'crema', .5); pon(D, 'ancla', c[0], c[1], 20)
    for x, y in ((40, 20), (226, 330), (100, 60), (60, 330), (150, 110), (170, 260), (18, 200), (240, 170)): D.l(f'M{x - 7} {y}q3.5-4 7 0t7 0', .6, '#f4ead2')
    D.n('M24 96q7-9 13-1l5-4-1 9-6-2q-6 4-11-2z', 0, '#2c6478'); D.n('M206 250q7-9 13-1l5-4-1 9-6-2q-6 4-11-2z', 0, '#2c6478')

# ================= 05 villa
REJA = [[11, 4, 9], [6, 8, 10], [7, 12, 5]]
def cuarto(D, k, x, y):
    """Interiores de 100x84."""
    W, H = 104, 86; suelo = y + H - 14; P = {11: '#dccfe0', 4: '#dcd0bc', 9: '#cfdcd2', 6: '#e6d3b4', 8: '#d6d2c8', 10: '#e5cfc6', 7: '#e0c4b4', 12: '#c4c4c0', 5: '#e8dfb8'}[k]
    D.f(caja(x, y, W, H), P, 1.1); D.l(f'M{x} {suelo}h{W}', .7); D.r(caja(x, suelo, W, 14), 8, 5, .35)
    if k == 11: D.f(f'M{x + 52} {suelo}v-22h42v22z', 'malva', .8); D.f(f'M{x + 48} {suelo}v-34h6v34zM{x + 92} {suelo}v-26h5v26z', 'cuero', .8); D.f(f'M{x + 55} {suelo - 20}h14v-7h-14z', None, .7); D.l(f'M{x + 60} {suelo - 12}h30', .5)
    if k == 4: D.l(f'M{x + 40} {y + 2}L{x + 62} {suelo}M{x + 96} {y + 2}L{x + 80} {suelo}', 1, '#6b4a2c'); D.l(f'M{x + W - 2} {y + 2}q-6 16-24 20M{x + W - 2} {y + 20}q-12 0-18-18M{x + W} {y + 2}l-16 15', .5); D.f(f'M{x + 56} {suelo}v-16h26v16z', 'pardo', .8); D.l(f'M{x + 56} {suelo - 9}h26', .5)
    if k == 9: D.f(f'M{x + 46} {suelo - 18}h48v5h-48zM{x + 50} {suelo - 13}h5v13h-5zM{x + 85} {suelo - 13}h5v13h-5z', 'cuero', .8); pon(D, 'vela', x + 58, suelo - 26, 18); D.f(f'M{x + 72} {suelo - 18}l3-9h12l-3 9z', None, .7); D.f(caja(x + 74, y + 12, 18, 16), 'oro', .7); D.f(caja(x + 77, y + 15, 12, 10), 'mar', .5)
    if k == 6:
        for j in range(3): D.f(caja(x + 48, y + 10 + j * 21, 48, 20), 'cuero', .7); q = x + 51; r = random.Random(j);
        for j in range(3):
            q = x + 51; r = random.Random(j + 9)
            while q < x + 90: w = r.uniform(4, 7); hh = r.uniform(11, 16); D.f(caja(q, y + 29 + j * 21 - hh, w, hh), r.choice(['teja', 'mar', 'oliva', 'crema', 'vino', 'ocre']), .55); q += w
    if k == 8:
        for j in range(6): D.f(caja(x + 48 + j * 8, suelo - 8 - j * 9, 56 - j * 8, 9), 'pardo', .7)
        D.l(f'M{x + 46} {suelo - 22}L{x + 98} {suelo - 74}', 1.3); [D.l(f'M{x + 50 + j * 9} {suelo - 8 - j * 9}v-16', .6) for j in range(6)]
    if k == 10: [(D.f(caja(x + 46 + a, y + 10 + b, w, h), 'oro', .8), D.f(caja(x + 49 + a, y + 13 + b, w - 6, h - 6), c, .5)) for a, b, w, h, c in ((0, 2, 20, 26, 'verde'), (25, 0, 26, 20, 'vino'), (26, 24, 20, 18, 'azul'))]; D.f(f'M{x + 52} {suelo}v-14h10v14z', 'piedra', .7); D.f(circ(x + 57, suelo - 20, 6, 7), 'crema', .7)
    if k == 7: D.f(f'M{x + 50} {suelo}v-36h44v36z', 'piedra', .8); D.n(f'M{x + 58} {suelo}v-20q14-12 28 0v20z'); pon(D, 'llama', x + 72, suelo - 10, 20); D.f(f'M{x + 46} {suelo - 40}h52v6h-52z', 'cuero', .7); D.f(circ(x + 72, y + 18, 9, 10), 'oro', .7)
    if k == 12: D.f(f'M{x + 48} {suelo}l5-22h36l6 22z', 'cuero', .8); D.f(f'M{x + 52} {suelo - 20}l-6-8h36l8 8z', 'pardo', .8); D.n(f'M{x + 56} {suelo - 20}h30l-3 4h-25z'); D.l(f'M{x + 70} {suelo - 16}v10M{x + 65} {suelo - 11}h10', .8); pon(D, 'cuervo', x + 84, y + 26, 22)
    if k == 5: D.f(f'M{x + 48} {suelo}v-24h48v24z', 'plomo', .8); D.f(caja(x + 54, suelo - 16, 18, 12), 'naranja', .6); D.f(f'M{x + 56} {suelo - 24}q0-12 12-12t12 12z', 'carbon', .8); D.l(f'M{x + 62} {suelo - 40}q-5-7 1-13M{x + 72} {suelo - 40}q5-7-1-13', .6); D.l(f'M{x + 82} {y + 8}h14M{x + 85} {y + 8}v10M{x + 92} {y + 8}v14', .8)
@t('05', 344, 344, 70)
def _(D):
    D.f(irregular(1, -69, 342, 482, 1.5, 9), '#40506b', 1, tapa=False); D.f(circ(290, -8, 30), 'oro', .9); [D.n(estrella(x, y, 3, .9, 4), 0, '#f7ecc8') for x, y in ((30, -40), (90, -20), (150, -52), (200, -30), (240, -56), (120, -4), (330, 30), (16, 10))]; D.a(nube(80, -34, 60, 11, 8), '#6b7994', .7)
    D.f('M2 330Q90 322 172 330T342 328V411H2z', '#4c5a4a', 1.1); D.f('M150 336H194L214 411H128z', '#b9a98c', .9); [D.l(f'M{x} {y}q8-4 16 0', .6) for x, y in ((150, 352), (170, 364), (146, 380), (176, 394))]
    for x in (28, 66, 104, 236, 274, 312): D.f(f'M{x - 11} 372V350q11-14 22 0v22z', 'gris', .9); D.l(f'M{x} 350v10M{x - 4} 354h8', .7); D.mata(x + 14, 374, 7)
    for x in list(range(8, 128, 13)) + list(range(218, 342, 13)): D.l(f'M{x} 402V382l0-6', 1.5); D.n(f'M{x - 3} 379l3-7 3 7z', 0)
    D.l('M4 388H126M216 388H340M4 397H126M216 397H340', 1.3); D.a(nube(280, 8, 44, 7, 8), '#8996ad', .8)
    D.a(nube(50, 36, 38, 10, 7), '#6b7994', .8);
    for x, y, k in ((40, 24, 1), (66, 44, .7), (250, 20, .8)): D.n(f'M{x} {y}q{-4 * k} {-7 * k} {-12 * k} {-5 * k}q{4 * k} {2 * k} {4 * k} {7 * k}q{5 * k} {-2 * k} {8 * k} {2 * k}q{3 * k} {-4 * k} {8 * k} {-2 * k}q0 {-5 * k} {4 * k} {-7 * k}q{-8 * k} {-2 * k} {-12 * k} {5 * k}z')
    D.f('M250 60V14h22v52z', 'teja', 1); D.l('M250 26h22M250 40h22', .5); D.f(nube(268, 4, 12, 6, 6), None, .7)
    D.f('M4 68L60 18H284L340 68z', '#6f4b52', 1.4); [D.l(f'M{14 + i * 9} {60 - i * 9}H{330 - i * 9}', .5) for i in range(5)]; D.r('M230 18H284L340 68H270z', 65, 6, .5)
    D.f('M146 66V34L172 12L198 34V66z', '#8a6470', 1.1); D.f('M160 64V44Q172 32 184 44V64z', 'oro', .9); D.l('M172 38v26M160 52h24', .7)
    D.f(caja(10, 66, 324, 270), '#7b6a5c', 1.4)
    for f in range(3):
        for c in range(3): cuarto(D, REJA[f][c], 14 + c * 106, 70 + f * 88)
    pon(D, 'cuervo', 100, 12, 24); D.l('M6 336q-4-30 4-56', 1.4, '#223');

# ================= 06 ceniza
C6 = 33.6
def xy6(k): i = k - 1; f = i // 10; c = 9 - i % 10 if f % 2 else i % 10; return 4 + c * C6, 36 + f * 50
CURVAS = {9: 3, 16: 2, 23: 4, 30: 3, 37: 2, 45: 3, 53: 2}; BIDON = [4, 13, 20, 27, 39, 49]; MINA = [11, 25, 34, 47, 57]; TALLER = 32; ATAJO = {18: 21, 41: 44}
@t('06', 344, 340)
def _(D):
    D.f(irregular(1, 1, 342, 338, 1.5, 9), '#dfb98a', 1, tapa=False); D.a('M2 2H342V22Q250 34 170 24T2 28z', '#c9b7ae', .9)
    D.n('M4 32V20h9V10h8v22h6V16h12v16h4V6l4-3v29h8V18h10v14h6V24h10v8M250 32V20h12v12h4V8h9v24h6V18h7v14h5V12l12 5v15h6V22h14v10z', 0, '#8a7a70'); D.f(circ(170, 16, 11), 'naranja', .7); pon(D, 'refugio', 318, 18, 30); pon(D, 'cactus', 128, 20, 20); pon(D, 'cactus', 226, 22, 17)
    for f in range(6): D.f(irregular(3, 36 + f * 50, 338, 46, .8, 8, f), '#8b8681', 1.1); D.l(f'M12 {59 + f * 50}h318', .001)
    for f in range(5): x = 341 - C6 if f % 2 == 0 else 4; D._rell(0, caja(x, 81 + f * 50, C6 - 1, 6), 'papel'); D._rell(1, caja(x, 81 + f * 50, C6 - 1, 6), '#8b8681'); D.l(f'M{x} {80 + f * 50}v7M{x + C6 - 1} {80 + f * 50}v7', 1)
    for k in range(1, 61):
        x, y = xy6(k); cx, cy = x + C6 / 2, y + 27
        if (k - 1) % 10: D.l(f'M{x if ((k - 1) // 10) % 2 == 0 else x + C6} {y + 2}v42', .4, '#4c4845')
        if k in CURVAS: D.f(f'M{cx} {cy - 13}L{cx + 14} {cy + 11}H{cx - 14}z', 'oro', 1)
        elif k in BIDON: pon(D, 'bidon', cx, cy, 27)
        elif k in MINA: pon(D, 'mina', cx, cy, 28)
        elif k == TALLER: pon(D, 'taller', cx, cy, 28)
        elif k in ATAJO: D.f(f'M{cx - 12} {cy - 5}h11v-7l14 12-14 12v-7h-11z' if ((k - 1) // 10) % 2 == 0 else f'M{cx + 12} {cy - 5}h-11v-7l-14 12 14 12v-7h11z', 'verde', .9)
        elif k == 60: D.f(f'M{cx - 12} {cy + 12}V{cy - 14}h24v26z', None, .8); [D.n(caja(cx - 12 + 6 * (i % 4), cy - 14 + 6.5 * (i // 4), 6, 6.5), 0) for i in range(16) if (i + i // 4) % 2]
        else: D.l(f'M{cx - 7} {cy}h14', .8, '#efe6d2', .8)
        if k % 7 == 3 and k not in CURVAS: D.l(f'M{x + 6} {y + 39}l5-4 4 3 5-5', .4, '#3a3633')

# ================= 07 golpe
def cerr(n): a = math.radians((n - 1) * 40 - 90); return 172 + 108 * math.cos(a), 172 + 108 * math.sin(a)
@t('07', 344, 344)
def _(D):
    D.f(irregular(1, 1, 342, 342, 1.5, 9), '#6b5a56', 1, tapa=False); D.r(irregular(1, 1, 342, 342, 1.5, 9), 0, 14, .4); [D.l(f'M{x + (12 if r % 2 else 0)} {r * 14 + 6}v14', .4) for r in range(24) for x in range(8, 340, 30)]
    D.f(caja(14, 8, 316, 328, 14), 'plomo', 1.5, doble=True); D.f(caja(23, 17, 298, 310, 10), 'gris', .8); D.r('M270 17H321V327H226z', 65, 7, .42); [D.f(circ(x, y, 4), 'plomo', .7) for x in (33, 311) for y in (28, 316)]
    D.f(caja(10, 64, 16, 38, 3), 'carbon', .9); D.f(caja(10, 236, 16, 38, 3), 'carbon', .9); D.f(circ(172, 172, 142), '#c9c7bf', 1.5, doble=True); D.l(circ(172, 172, 134), .7); D.r('M172 30A142 142 0 0 1 172 314A122 142 0 0 0 172 30z', 55, 7, .45)
    D.f(circ(172, 172, 58), 'plomo', 1.1); D.f(circ(172, 172, 50), '#a9a89f', .7)
    for a in range(0, 360, 60): x, y = 172 + 48 * math.cos(math.radians(a)), 172 + 48 * math.sin(math.radians(a)); D.l(f'M172 172L{x} {y}', 3.6); D.l(f'M172 172L{x} {y}', 2.2, '#dcd8cc'); D.f(circ(x, y, 8), 'oro', .9)
    D.f(circ(172, 172, 20), 'oro', 1.1); D.f(circ(172, 172, 10), 'ocre', .8)
    for n in range(1, 10): x, y = cerr(n); D.f(circ(x, y, 26), 'carbon', 1.1); D.f(circ(x, y, 21.5), 'crema', .9); [D.l(f'M{x + 22.5 * math.cos(math.radians(a))} {y + 22.5 * math.sin(math.radians(a))}L{x + 25 * math.cos(math.radians(a))} {y + 25 * math.sin(math.radians(a))}', .6, '#e8e2d2') for a in range(0, 360, 30)]

# ================= 08 aquelarre
@t('08', 344, 344)
def _(D):
    Q = 55; D.f(irregular(1, 1, 342, 342, 1.5, 9), '#5b4a5e', 1, tapa=False); D.r(irregular(1, 1, 342, 342, 1.5, 9), 90, 12, .35, roto=.3)
    D.f(caja(5, 5, 5 * Q + 6, 5 * Q + 6), 'cuero', 1.4)
    for i in range(25):
        x, y = 8 + (i % 5) * Q, 8 + (i // 5) * Q; dg = i % 6 == 0 or (i % 4 == 0 and 0 < i < 24); D.f(caja(x + 2, y + 2, Q - 4, Q - 4), '#d9c3dc' if dg else '#e7d4ae', .8); D.f(caja(x, y + Q - 7, Q, 7), 'pardo', .8); D.r(caja(x + Q - 14, y + 3, 11, Q - 11), 62, 5, .35)
        if dg: D.n(estrella(x + 9, y + 9, 5, 2.2), 0, '#85699c')
    D.l('M285 8l-22 1M285 8l-16 14M285 8v24M268 9q4 8 8 8t9 8', .5, '#f4ead2')
    for i in range(5):
        for x, y in ((290, 20 + i * Q), (20 + i * Q, 292)): D.f(f'M{x} {y}h34l6 11-6 11h-34l-6-11z' if x == 290 else f'M{x - 4} {y}h38v22l-19 7-19-7z', 'crema', .8)
    pon(D, 'caldero', 316, 318, 48)

# ================= 09 raíles
Q9, O9 = 50, 22
@t('09', 344, 344)
def _(D):
    D.f(irregular(1, 1, 342, 342, 1.5, 9), '#d79c63', 1, tapa=False); D.f(caja(O9, O9, 300, 300), '#ecd09a', 1.4, doble=True)
    for i in range(1, 6): D.l(f'M{O9 + i * Q9} {O9}v300M{O9} {O9 + i * Q9}h300', .4, '#a5713c', .8)
    r = random.Random(2)
    for f in range(1, 7):
        for c in range(1, 7):
            x, y = O9 + (c - .5) * Q9, O9 + (f - .5) * Q9; k = f'{f},{c}'
            if k in ('1,4', '2,1', '3,5', '5,2', '6,6'): D.a(circ(x, y + 6, 22, 16), '#c98a55', .7); pon(D, 'montana2' if r.random() < .5 else 'montana', x, y, 46)
            elif k == '4,3': pon(D, 'bocamina', x, y - 1, 47)
            else:
                a, b = x + r.choice((-15, 15)), y + r.choice((-14, 16)); q = r.random()
                if q < .3: D.mata(a, b, 7, 3, .6, (120, 100, 50))
                elif q < .5: D.f(circ(a, b, 3, 2.2), 'pardo', .5)
                elif q < .66: pon(D, 'cactus', a, b, 13)
    for nx, ny in ((O9 + 1.5 * Q9, 10), (334, O9 + 2.5 * Q9), (O9 + 4.5 * Q9, 334), (10, O9 + 3.5 * Q9)): D.f(circ(nx, ny, 10.5), 'rojo', 1)
    pon(D, 'cactus', 332, 28, 20); pon(D, 'cactus', 12, 322, 20)

# ================= 10 cercado
Q10, O10 = 47, 7.5
HERB = ['1,2', '1,6', '2,4', '3,1', '3,6', '4,3', '4,5', '5,7', '6,2', '6,5', '7,4']; CARN = ['2,2', '5,5']; ARBOL = [('v', 1, 3), ('h', 3, 4), ('v', 5, 1), ('h', 6, 3), ('v', 2, 5), ('h', 4, 6)]
@t('10', 344, 344)
def _(D):
    D.f(irregular(1, 1, 342, 342, 1.5, 9), '#b7c98c', 1, tapa=False); r = random.Random(5); D.a(nube(70, 280, 54, 34, 9), 'hoja', .5); D.a(nube(280, 70, 54, 40, 9), 'hoja', .5); D.a(nube(190, 180, 60, 36, 9), '#d9d08e', .7)
    for i in range(1, 7):
        for j in range(7):
            a = O10 + i * Q10; b = O10 + j * Q10; [D.l(f'M{a} {b + 5 + q * 10}v5M{b + 5 + q * 10} {a}h5', .55, '#55662f', .8) for q in range(4)]
    [D.mata(r.uniform(14, 330), r.uniform(20, 332), 5, 3, .5, (85, 105, 50)) for _ in range(60)]
    for i in range(29):
        p = O10 + i * (329 / 28); [D.f(f'M{a - 2.6} {b + 5}v-9l2.6-3.4 2.6 3.4v9z', 'cuero', .55) for a, b in ((p, O10), (p, 344 - O10), (O10, p), (344 - O10, p))]
    for i, z in enumerate(HERB): f, c = map(int, z.split(',')); pon(D, f'dino{i % 3}', O10 + (c - .5) * Q10, O10 + (f - .5) * Q10, 37, fx=1 if i % 2 else -1)
    for i, z in enumerate(CARN): f, c = map(int, z.split(',')); D.a(circ(O10 + (c - .5) * Q10, O10 + (f - .5) * Q10 + 14, 17, 6), 'teja', .5); pon(D, 'trex', O10 + (c - .5) * Q10, O10 + (f - .5) * Q10, 41, fx=1 if i else -1)
    for k, f, c in ARBOL: x, y = (O10 + c * Q10, O10 + (f - .5) * Q10) if k == 'v' else (O10 + (c - .5) * Q10, O10 + f * Q10); pon(D, 'arbolito', x, y - 4, 26)

# ================= 11 thot
@t('11', 344, 330)
def _(D):
    D.f(irregular(3, 6, 338, 318, 4, 12), '#e9cf95', 1.2, tapa=False); [D.l(f'M8 {y}Q170 {y + 5} 336 {y - 2}', .28, '#b48a48', .7) for y in range(16, 324, 11)]
    D.f('M6 6q-8 159 0 318h12q-7-159 0-318zM326 6q8 159 0 318h12q7-159 0-318z', 'ocre', 1)
    pon(D, 'thot', 62, 92, 108); pon(D, 'piramide', 62, 250, 80); D.mata(34, 300, 8); D.mata(92, 300, 8)
    for i in range(4): D.f(caja(118 + i * 50, 22, 45, 50, 5), '#f6e6bd', .9)
    for i in range(6): x, y = 134 + (i % 3) * 63, 126 + (i // 3) * 74; D.f(irregular(x, y, 57, 64, 1.4, 3), '#d9c7a4', 1.3, doble=True); D.r(f'M{x + 42} {y}h15v64h-22z', 62, 5, .4)
    D.l('M106 234h20', 2.6); D.l('M130 274h192', 1.6); D.l('M130 279h192', .7)
    for i, (x, g) in enumerate(((150, 0), (168, 1), (186, 2), (204, 3), (222, 0), (240, 1), (258, 2), (276, 3), (294, 0))): pass

# ================= 12 bola
BUMP = [(66, 146), (172, 118), (278, 146)]
def hoyo(D, x, y, r=11): D.f(circ(x, y, r), None, .9)
@t('12', 344, 372)
def _(D):
    D.f('M6 366V96Q8 6 172 4Q336 6 338 96V366z', '#5a3f5e', 1.6, tapa=False, doble=True); D.f('M14 360V98Q18 14 172 12Q326 14 330 98V360z', '#f0dcae', .9); D.a('M14 200Q120 160 172 200T330 200V360H14z', '#e8b9a4', .55); D.a(nube(172, 60, 90, 28, 9), '#a9cfd0', .6)
    [D.n(estrella(x, y, 5, 2), 0, '#cc6243') for x, y in ((120, 196), (224, 196), (30, 206), (314, 206), (172, 184))]; [D.l(f'M{x} {y}l5-9 1 7 5-8', .6, '#85699c') for x, y in ((106, 84), (230, 84), (20, 112), (308, 106))]
    for x0, a in ((36, 0), (212, 1)): D.f(f'M{x0} {66}Q{x0 + 48} {22} {x0 + 96} {66}L{x0 + 88} {80}Q{x0 + 48} {48} {x0 + 8} {80}z' if 0 else caja(x0, 44, 96, 32, 14), 'verde', 1); [hoyo(D, x0 + 18 + i * 30, 60) for i in range(3)]; D.l(f'M{x0 + 6} 84q42 12 84 0', .8, '#5d9068')
    for i, (x, y) in enumerate(BUMP):
        D.f(estrella(x, y, 50, 44, 14), ('rojo', 'azul', 'naranja')[i], 1.2); D.f(circ(x, y, 41), 'crema', .6); D.f(circ(x, y, 17), ('rosa', 'cielo', 'oro')[i], .9)
        for q in range(8): a = math.radians(q * 45 - 67.5); hoyo(D, x + 30 * math.cos(a), y + 30 * math.sin(a), 9.6)
    for f in range(3):
        y = 218 + f * 28; D.f(caja(34, y - 13, 276, 26, 8), ('#d9c14e', '#e2a35a', '#cc6243')[f], .9)
        for v in range(6): hoyo(D, 72 + v * 42, y)
    D.f('M14 300L70 326V338L14 360zM330 300L274 326V338L330 360z', '#85699c', 1); D.f(caja(66, 296, 212, 28, 9), 'mar', .9); [hoyo(D, 88 + v * 33.6, 310) for v in range(6)]
    with D.en(98, 318, .52, 2): B.M['flipper'](D)
    with D.en(246, 318, .52, -2, fx=-1): B.M['flipper'](D)
    D.n('M152 366Q172 350 192 366z')

# ================= 13 farol
@t('13', 344, 190, 120)
def _(D):
    D.f(irregular(1, -119, 342, 428, 1.5, 9), '#8a5d3f', 1, tapa=False); [D.l(f'M{x} -92v222', .5) for x in range(26, 340, 34)]; D.r(caja(2, -92, 340, 222), 90, 9, .3, roto=.3, largo=30)
    D.f(caja(-2, -119, 348, 28), 'cuero', 1.3); D.l('M4 -106Q170 -100 340 -108', .5); [D.f(caja(x, -91, 16, 14), 'cuero', .9) for x in (40, 290)]
    D.l('M172 -92v22', 1.4); D.f('M112 -66Q172 -46 232 -66L228 -54Q172 -34 116 -54z', 'plomo', 1); [(D.f(caja(x - 4, y - 18, 8, 18), 'crema', .7), D.f(f'M{x} {y - 30}q6 8 0 12q-6-4 0-12z', 'naranja', .6), D.a(circ(x, y - 22, 13), 'oro', .35)) for x, y in ((122, -62), (155, -54), (190, -54), (222, -62))]
    D.f(caja(16, -34, 66, 6), 'cuero', .8); D.f('M24 -34v-20h5v-8h6v8h5v20z', 'verde', .8); D.f('M48 -34v-14h4v-8h7v8h4v14z', 'vino', .8); D.f(circ(74, -41, 7), 'ocre', .7); D.f(caja(262, -46, 62, 40), 'crema', .9); D.l('M270 -36h46M270 -28h40M270 -20h44M270 -12h26', .6)
   
    D.f(caja(16, 22, 66, 6), 'cuero', .8); pon(D, 'jarra', 32, 10, 24); D.f(circ(56, 13, 8, 9), 'verde', .8); D.f('M53 2h6v6h-6z', 'verde', .7); D.f(circ(72, 14, 6, 8), 'teja', .7)
    D.f(caja(262, 14, 62, 54), 'noche', 1.1); D.f(circ(306, 30, 8), 'oro', .6); D.l('M293 14v54M262 41h62', 1); pon(D, 'barco', 278, 52, 26) if 0 else None
    pon(D, 'capitan', 172, 66, 116); D.f('M-4 136Q172 118 348 136V312H-4z', 'pardo', 1.4); [D.l(f'M{a} 130L{b} 310', .5) for a, b in ((60, 0), (130, 104), (214, 242), (290, 345))]; D.r('M180 128Q260 128 346 138V310H260z', 10, 8, .4)
    pon(D, 'jarra', 44, 124, 52); pon(D, 'vela', 304, 118, 48); D.a(circ(304, 104, 40), 'oro', .28); D.f(circ(262, 150, 6), 'oro', .7); D.f(circ(272, 154, 6), 'oro', .7); D.f(circ(90, 158, 6), 'oro', .7); [D.f(circ(x, y, 7), 'oro', .8) for x, y in ((60, 214), (72, 220), (290, 236))]; pon(D, 'dados', 262, 268, 46) if 0 else None; pon(D, 'jarra', 58, 264, 58); D.f('M212 246l28-8 12 40-28 8z', None, .9); D.f('M236 240l28 4-6 42-28-4z', None, .9); pon(D, 'corazon', 247, 264, 16)

# ================= 14 circo
LARGO = {2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 7, 9: 6, 10: 5, 11: 4, 12: 3}; Q14 = 34; H14 = 29
@t('14', 344, 330)
def _(D):
    D.f(irregular(1, 1, 342, 328, 1.5, 9), '#d7ab74', 1, tapa=False)
    # gradas en los huecos de las esquinas
    for (y0, dy) in ((6, 1), (324, -1)):
        for f in range(4):
            for i in range(6 - f): x = 14 + i * 15 + f * 4; y = y0 + dy * (8 + f * 15); D.f(circ(x + 6, y, 5), ('carne', 'piel', 'pardo')[(i + f) % 3], .55); D.f(f'M{x} {y + 13}q0-8 6-8t6 8z', ('rojo', 'azul', 'crema', 'verde', 'oro')[(i * 2 + f) % 5], .55)
    for i, c in enumerate(range(2, 13)):
        L = LARGO[c]; y = 5 + i * H14; x0 = 30 + (8 - L) * Q14; D.f(irregular(x0 - 24, y, L * Q14 + 24 + 34, H14 - 2, .6, 6, c), '#efd6a0', 1); D.f(caja(x0 - 25, y + 1, 23, H14 - 4, 3), 'teja', .9)
        for p in range(1, L): D.l(f'M{x0 + p * Q14} {y + 3}v{H14 - 8}', .35, '#9a6f3c', .8)
        D.l(f'M{x0 + 4} {y + H14 - 7}q12-3 22 0', .35, '#9a6f3c')
    for r in range(22):
        for c in range(4):
            if (r + c) % 2 == 0: D.n(caja(304 + c * 8.5, 5 + r * 14.4, 8.5, 14.4), 0)
    D.l('M303 4V322M338 4V322', 1.2)

# ================= 15 sima
def xy15(p):
    if p == 0: return 172, 34
    i = p - 1; f = i // 5; c = 4 - i % 5 if f % 2 else i % 5; return 40 + c * 66, 96 + f * 64
@t('15', 344, 330)
def _(D):
    D.f(irregular(1, 1, 342, 328, 1.5, 9), '#6d625a', 1, tapa=False); D.a('M2 2H342V38Q250 46 172 42T2 40z', '#bcd8dc', 1); D.r('M2 44Q170 40 342 44V328H2z', 40, 8, .42, roto=.3, largo=30); D.r('M2 200H342V328H2z', 125, 12, .32, largo=20, roto=.3)
    D.f('M2 44Q60 36 120 44L132 60H214L226 44Q290 36 342 44', None, 1.2, tapa=False); D.a('M2 40Q60 34 120 42L112 48H2zM226 42Q290 34 342 42V48H232z', 'hoja', .9)
    D.f('M138 46H206L214 66Q330 60 334 96Q338 122 306 126Q336 132 334 164Q332 188 306 190Q334 196 334 226Q334 252 306 254Q336 262 330 296Q320 324 172 322Q20 324 12 296Q6 262 36 256Q8 250 8 226Q8 196 36 190Q8 186 8 160Q8 132 38 126Q8 122 8 96Q12 60 130 66z', '#e6d5b2', 1.5, doble=True)
    D.a('M14 296Q172 286 330 296Q320 322 172 320Q20 322 14 296z', '#9ac3c4', .6)
    for x in (24, 70, 104, 142, 206, 240, 274, 318): D.f(f'M{x - 5} {64 if 60 < x < 290 else 72}l5 {12 + x % 5} 5-{12 + x % 5}z', '#8d857a', .6) if 0 else None
    d = 'M' + 'L'.join(f'{a} {b + 6}' for a, b in map(xy15, range(21))); D.l(d, 2.2, '#8a5f36'); D.l(d, .7, '#e9d0a0')
    for p in range(1, 21): x, y = xy15(p); D.f(f'M{x - 27} {y + 16}Q{x} {y + 11} {x + 27} {y + 16}Q{x + 20} {y + 30} {x + 2} {y + 28}Q{x - 20} {y + 30} {x - 27} {y + 16}z', '#a4978a', .9); D.r(f'M{x} {y + 14}Q{x + 20} {y + 14} {x + 27} {y + 16}Q{x + 20} {y + 30} {x + 2} {y + 28}z', 50, 5, .4)
    pon(D, 'tienda', 92, 24, 40); pon(D, 'pinos', 296, 22, 40); pon(D, 'pinos', 34, 24, 32); D.f('M150 46V22M194 46V22', None, 0); D.l('M150 48V20H194V48M172 20V34', 1.6, '#6b4a2c'); pon(D, 'sol', 244, 18, 24)

# ================= 16 amanecer
@t('16', 344, 344)
def _(D):
    D.f(irregular(1, 1, 342, 342, 1.5, 9), '#50615f', 1, tapa=False); D.f(circ(172, 172, 164), '#a9b691', 1.2); D.a(circ(172, 172, 118), '#c9cfa0', .8); D.a(circ(172, 172, 74), '#e2d6a4', .9); r = random.Random(8)
    for k in range(6): a = math.radians(k * 60 - 120); D.l(f'M{172 + 58 * math.cos(a)} {172 + 58 * math.sin(a)}L{172 + 162 * math.cos(a)} {172 + 162 * math.sin(a)}', .9, '#4b5a3a');
    arb = []
    for k in range(6):
        for rr in (92, 112, 132, 150): a = math.radians(k * 60 - 120 + r.uniform(-4, 4)); arb.append((172 + rr * math.cos(a), 172 + rr * math.sin(a), 20 + rr * .07))
    for x, y in ((14, 24), (32, 44), (330, 26), (312, 48), (16, 320), (34, 336), (328, 322), (308, 338), (52, 20), (292, 18), (8, 60), (336, 66), (10, 288), (334, 290)): arb.append((x, y + 10, 34))
    for x, y, h in sorted(arb, key=lambda q: q[1]): pino(D, x, y + h * .4, h, r.choice(('bosque', 'verde', '#48695a')), .75)
    [D.mata(172 + rr * math.cos(q), 172 + rr * math.sin(q), 5, 3, .5, (70, 85, 45)) for rr, q in ((r.uniform(76, 156), r.uniform(0, 6.28)) for _ in range(46))]
    D.f(circ(172, 172, 46), '#d9c48c', .9); pon(D, 'cabana', 172, 168, 66)

# ================= 17 parque
Q17, O17 = 50, 22
@t('17', 344, 344)
def _(D):
    x0 = O17; W = 6 * Q17; D.f(irregular(1, 1, 342, 342, 1.5, 9), '#a9a79c', 1, tapa=False); D.r(irregular(1, 1, 342, 342, 1.5, 9), 45, 13, .3, roto=.3); D.f(caja(x0 - 7, x0 - 7, W + 14, W + 14), '#8f4c3b', 1.5, doble=True); D.f(caja(x0, x0, W, W), '#f1e6cb', 1.1)
    for f in range(6):
        for c in range(6):
            x, y = x0 + c * Q17, x0 + f * Q17; D.a(caja(x + 1, y + 1, Q17 - 2, Q17 - 2), ('#e8cfa6', '#f3ead4', '#d5e2dd')[(0 if f < 2 and c < 3 else 1 if (f + c) % 2 else 2) if f < 4 else (0 if c > 2 else 1)], .8)
    for i in range(1, 6): D.l(f'M{x0 + i * Q17} {x0}v{W}M{x0} {x0 + i * Q17}h{W}', .38, '#7c6a50', .8)
    g = lambda f, c: (x0 + (c - .5) * Q17, x0 + (f - .5) * Q17)
    x, y = g(1, 1); D.f(caja(x - 20, y - 18, 30, 40, 3), 'cielo', .6); D.f(caja(x - 17, y - 16, 24, 10, 3), None, .5)
    x, y = g(2, 6); D.f(caja(x - 12, y - 20, 34, 38, 5), 'verde', .6); D.l(f'M{x + 12} {y - 18}v34M{x - 10} {y}h22', .5)
    x, y = g(5, 1); D.f(caja(x - 22, y - 22, 16, 44), 'plomo', .6); D.l(circ(x - 14, y - 12, 5) + circ(x - 14, y + 8, 5), .5)
    x, y = g(4, 4); D.f(circ(x, y, 17), 'pardo', .6); D.l(circ(x, y, 12), .4)
    x, y = g(6, 6); D.f(caja(x - 14, y - 8, 34, 26, 3), 'malva', .6); D.f(caja(x - 14, y - 14, 34, 8, 3), 'malva', .6)
    x, y = g(3, 2); D.f(nube(x, y, 12, 12, 7), 'hoja', .6)
    x, y = g(1, 5); D.f(caja(x - 22, y - 22, 42, 12), 'cuero', .6); [D.l(f'M{x - 18 + i * 7} {y - 21}v10', .5) for i in range(6)]
    for (f, c, d) in ((1, 3, 'n'), (4, 6, 'e'), (6, 4, 's'), (3, 1, 'o')):
        x, y = g(f, c); X, Y = {'n': (x, x0 - 4), 'e': (x0 + W + 4, y), 's': (x, x0 + W + 4), 'o': (x0 - 4, y)}[d]; h = d in 'ns'; D.f(caja(X - (17 if h else 7), Y - (7 if h else 17), 34 if h else 14, 14 if h else 34, 2), 'verde', 1); D.f(circ(X + (9 if h else 0), Y + (0 if h else 9), 2.2), 'oro', .6)
        D.f({'n': f'M{x - 7} {x0 + 14}h14l-7-9z', 's': f'M{x - 7} {x0 + W - 14}h14l-7 9z', 'e': f'M{x0 + W - 14} {y - 7}v14l9-7z', 'o': f'M{x0 + 14} {y - 7}v14l-9-7z'}[d], 'hoja', .7)

# ================= 18 neón
def torre18(p, k): return 8 + (k - 1) * 27.4, 6 + p * 152
@t('18', 344, 306, 52)
def _(D):
    D.f(irregular(1, -51, 342, 408, 1.5, 9), '#2b2f4e', 1, tapa=False); D.f(circ(286, -22, 18), 'naranja', .9); [D.n(estrella(x, y, 3, .9, 4), 0, '#f7ecc8') for x, y in ((30, -30), (90, -14), (130, -40), (210, -28), (250, -8))]; [(D.f(f'M{x} {y}q4-10 14-10h12q10 0 12 10z', c, .9), D.l(f'M{x - 16} {y - 3}h-10M{x - 14} {y + 2}h-14', .7, '#e8e2d2')) for x, y, c in ((60, -16, 'mar'), (176, -4, 'rosa'))]
    D.f('M2 304H342V357H2z', '#3a3850', 1); D.l('M10 330h26M60 330h26M110 330h26M160 330h26M210 330h26M260 330h26M310 330h24', 1.2, '#f2c84b'); [(D.f(f'M{x} {y}v-8l8-9h20l8 9h8v8z', c, .9), D.f(circ(x + 11, y, 4.5), 'carbon', .8), D.f(circ(x + 34, y, 4.5), 'carbon', .8)) for x, y, c in ((40, 324, 'menta'), (150, 350, 'oro'), (250, 324, 'malva'))]; D.a(caja(2, 70, 340, 80), '#7a4a86', .75); D.a(caja(2, 224, 340, 80), '#8a4560', .75); estrellas(D, None, 46, 6); r = random.Random(3)
    for p in (0, 1):
        Y = 6 + p * 152 + 144
        for i in range(16): x = r.uniform(0, 330); h = r.uniform(60, 126); D.n(caja(x, Y - h, r.uniform(12, 26), h), 0, '#1d1f35')
        for k in range(1, 13):
            x, y = torre18(p, k); tp = (k * 5 + p * 3) % 4; al = 10 + (k * 7 + p * 5) % 13; c = ('#8f8aa8', '#a59ab0', '#7f8ba3', '#a48f98')[(k + p) % 4]
            if tp == 0: D.f(f'M{x + 3} {y + 24}L{x + 13} {y + 24 - al}L{x + 23} {y + 24}z', 'malva', .8)
            elif tp == 1: D.l(f'M{x + 13} {y + 24}V{y + 22 - al}', 1.1, '#e8e2d2'); D.f(circ(x + 13, y + 20 - al, 2.6), 'rojo', .5)
            elif tp == 2: D.f(f'M{x + 4} {y + 24}q9-{al} 18 0z', 'mar', .8)
            else: D.f(caja(x + 7, y + 24 - al * .7, 12, al * .7), 'plomo', .7)
            D.f(caja(x, y + 24, 25.4, 120), c, 1); D.r(caja(x + 18, y + 24, 7.4, 120), 70, 4, .35)
            for v in range(3): D.f(caja(x + 3.4, y + 29 + v * 29, 18.6, 24, 1.5), '#3a3d5c', .8)
            D.f(circ(x + 12.7, y + 130, 10.4), 'crema', .8)

# ================= 19 templo
@t('19', 344, 236, 92)
def _(D):
    D.f(irregular(1, -91, 342, 418, 1.5, 9), '#8fae7a', 1, tapa=False); D.a(caja(2, -90, 340, 150), '#cfe0cf', .9); D.a(caja(2, -90, 340, 60), '#f3dfae', .7); pon(D, 'sol', 60, -44, 60); D.a(nube(250, -52, 50, 11, 8), '#fffdf6', 1); D.a(nube(150, -30, 40, 9, 8), '#fffdf6', .9)
    [D.l(f'M{x} {y}q6-7 10 0q5-7 11 0', 1) for x, y in ((120, -62), (150, -72), (300, -24))]; D.f(nube(6, 20, 44, 40, 9), 'verde', 1); D.f(nube(340, 16, 40, 44, 9), 'verde', 1); [arbol(D, x, y, h, c, .8, i) for i, (x, y, h, c) in enumerate(((20, 92, 80, 'verde'), (52, 80, 60, 'hoja'), (324, 92, 84, 'verde'), (290, 78, 58, 'hoja')))]
    pon(D, 'templo', 172, 66, 128); D.f('M2 132Q90 118 172 126T342 130V327H2z', '#c8a878', 1.1); D.l('M20 140q16-4 30 0M280 142q20-5 40 0', .5); palmera(D, 78, 132, 62, .9, 10); palmera(D, 268, 132, 66, .9, -10)
    pon(D, 'tienda', 32, 126, 44); pon(D, 'tienda', 312, 126, 44)
    for i in range(6): D.f(irregular(6 + i * 56, 160, 52, 68, 1.4, 3, i), '#efe2c0', 1.1); D.r(f'M{6 + i * 56 + 40} 160h12v68h-18z', 62, 5, .35)
    [(D.l(f'M{x} {y}q{d} -26 {d * 2.4} -34', 1, '#3f6f56'), [D.f(f'M{x + d * q * .8:.1f} {y - 12 * q}q{8 if o else -8} -8 {16 if o else -16} -3q-7 7 {-16 if o else 16} 3z', 'verde', .6) for q in (.8, 1.6, 2.3) for o in (0, 1)]) for x, y, d in ((30, 300, 6), (84, 316, -6), (262, 304, 6), (320, 312, -7))]
    D.f(nube(4, 326, 60, 22, 9), 'hoja', 1); D.f(nube(344, 326, 64, 24, 9), 'hoja', 1); D.f(nube(172, 334, 80, 18, 10), 'verde', 1); pon(D, 'cofre', 172, 272, 64); [D.f(circ(x, y, 6), 'oro', .8) for x, y in ((214, 296), (228, 300), (124, 296))]; pon(D, 'calavera', 226, 280, 26); D.mata(150, 304, 9); D.mata(196, 306, 9)

# ================= 20 landnám (vertical: x = 13-r, y = 17-c)
Q20 = 21
@t('20', 260, 344)
def _(D):
    AG = {(1, 8), (2, 8), (3, 8), (3, 9), (6, 8)}; AG |= {(13 - r, 17 - c) for r, c in AG}; RU = {(2, 3), (4, 6), (5, 12), (2, 13), (6, 10)}; RU |= {(13 - r, 17 - c) for r, c in RU}; p = lambda r, c: (4 + (12 - r) * Q20, 4 + (16 - c) * Q20)
    D.f(caja(4, 4, 252, 336), '#c5d09a', 1.4, tapa=False, doble=True); r = random.Random(4); D.a(nube(70, 90, 50, 40, 9), '#a9bd7c', .7); D.a(nube(190, 250, 54, 44, 9), '#a9bd7c', .7); D.a(nube(180, 60, 50, 30, 9), '#dcd6a0', .8); D.a(nube(70, 290, 50, 30, 9), '#dcd6a0', .8)
    for i in range(1, 12): D.l(f'M{4 + i * Q20} 4v336', .3, '#5f6f3d', .8)
    for i in range(1, 16): D.l(f'M4 {4 + i * Q20}h252', .3, '#5f6f3d', .8)
    for a in AG: x, y = p(*a); D._rell(0, caja(x, y, Q20, Q20), 'papel'); D._rell(1, caja(x, y, Q20, Q20), 'mar');
    for a in AG:
        x, y = p(*a); D.l(f'M{x + 3} {y + 8}q3.5-4 7 0t7 0M{x + 4} {y + 15}q3.5-4 7 0t6 0', .6, '#f4ead2')
        for (dr, dc), l in (((-1, 0), f'M{x + Q20} {y}v{Q20}'), ((1, 0), f'M{x} {y}v{Q20}'), ((0, -1), f'M{x} {y + Q20}h{Q20}'), ((0, 1), f'M{x} {y}h{Q20}')):
            if (a[0] + dr, a[1] + dc) not in AG and 1 <= a[0] + dr <= 12 and 1 <= a[1] + dc <= 16: D.l(l, 1)
    for a in RU: x, y = p(*a); pon(D, 'runa', x + Q20 / 2, y + Q20 / 2 - 1, 20)
    for _ in range(26):
        a = (r.randint(1, 12), r.randint(1, 16)); x, y = p(*a)
        if a in AG or a in RU or a in ((12, 1), (1, 16)): continue
        q = r.random()
        if q < .35: pino(D, x + 10, y + 18, 15, 'verde', .5)
        elif q < .8: D.mata(x + 10, y + 16, 6, 3, .5, (85, 105, 50))
        else: D.f(circ(x + 10, y + 13, 5, 3.4), 'gris', .6)
    pon(D, 'drakkar0', p(12, 1)[0] + Q20 / 2, p(12, 1)[1] + Q20 / 2, 23); pon(D, 'drakkar1', p(1, 16)[0] + Q20 / 2, p(1, 16)[1] + Q20 / 2, 23)

# ================= 21 sonar
Q21, O21 = 40, 20
def _marco21(D, c1, c2, li):
    D.f(caja(2, 2, 262, 262, 10), 'plomo', 1.4, tapa=False, doble=True); D.f(caja(O21, O21, 240, 240), c1, 1.1); D.a(nube(90, 190, 60, 40, 8), c2, .5); D.a(nube(190, 90, 60, 50, 8), c2, .5)
    for i in range(1, 6): D.l(f'M{O21 + i * Q21} {O21}v240M{O21} {O21 + i * Q21}h240', .5, li, .8)
@t('21a', 266, 266)
def _(D): _marco21(D, '#3f7560', '#5d9478', '#cfe8c8'); D.l(circ(140, 140, 112) + circ(140, 140, 74) + circ(140, 140, 36), .6, '#cfe8c8', .7); D.a('M140 140L212 52Q252 88 252 140z', '#a9d48e', .45); D.l('M140 140L212 52', 1.2, '#e8ffd8')
@t('21b', 266, 266)
def _(D): _marco21(D, '#7fb7c6', '#4f93ab', '#24566a'); [D.l(f'M{x} {y}q4-5 8 0t8 0', .6, '#f4ead2') for x, y in ((34, 48), (120, 70), (200, 40), (60, 140), (170, 150), (220, 210), (90, 230), (150, 222))]

# ================= 22 hoyo
HOYOS = [['......................', '..##.....oo.......~~..', '....cccccc....ccc...#.', 'T..cccccccc..ccccc..H.', '....cccc....o..ccc....', '..o.......##......o...', '..........~~..........'], ['T...ccc....##.........', '...ccccc...##..oo.....', '....ccc.....~~~.......', '..o.........~~~..ccc..', '......##.......ccccc..', '.....###..oo...ccc..H.', '...................#..'], ['........~~......o.....', '.cc.....~~..ccc....##.', 'Tccc.......ccccc...H..', '.cc...##....ccc.......', '......##.o........o...', '...o......~~..cc......', '..........~~..........']]
Q22 = 15.4
def _hoyo(i):
    def f(D):
        g = HOYOS[i]; D.f(irregular(1, 1, 342, 111, 1, 9), '#cfc9bd', 1.2, tapa=False); D.a(nube(80 + i * 70, 40, 60, 20, 8), '#b8b1a4', .6); D.a(nube(260 - i * 60, 84, 60, 18, 8), '#b8b1a4', .6); O = 2.6; p = lambda x, y: (O + x * Q22, O + y * Q22)
        for y, fila in enumerate(g):
            for x, c in enumerate(fila):
                if c == 'c': a, b = p(x, y); D._rell(1, caja(a, b, Q22 + .5, Q22 + .5), '#a5c08a')
        for x in range(1, 22): D.l(f'M{O + x * Q22} {O}v{7 * Q22}', .22, '#8a8274', .7)
        for y in range(1, 7): D.l(f'M{O} {O + y * Q22}h{22 * Q22}', .22, '#8a8274', .7)
        for y, fila in enumerate(g):
            for x, c in enumerate(fila):
                a, b = p(x, y); cx, cy = a + Q22 / 2, b + Q22 / 2
                if c == 'o': D.f(circ(cx, cy, 6.6, 5.6), '#a49b8b', .8); D.n(f'M{cx - 5} {cy - 1}Q{cx} {cy - 6} {cx + 5} {cy - 1}Q{cx} {cy + 1} {cx - 5} {cy - 1}z', 0)
                elif c == '#': D.f(f'M{a + 1} {b + 14}L{a + 4} {b + 3}L{a + 9} {b}L{a + 14} {b + 6}L{a + 15} {b + 14}z', 'plomo', .8); D.r(f'M{a + 9} {b}L{a + 14} {b + 6}L{a + 15} {b + 14}h-7z', 60, 4, .4)
                elif c == '~': D.n(f'M{a + 2} {b}L{a + 9} {b + 5}L{a + 5} {b + 9}L{a + 13} {b + 15.4}L{a + 8} {b + 15.4}L{a + 1} {b + 9}L{a + 5} {b + 5}z', .4)
                elif c == 'T': D.f(caja(a + 2, b + 2, 11.4, 11.4), 'oro', .7)
                elif c == 'H': pon(D, 'bandera', cx + 2, cy - 7, 26)
        r = random.Random(i); [D.n(circ(r.uniform(4, 340), r.uniform(4, 108), r.uniform(.4, .9)), 0, '#8a8274') for _ in range(70)]
    return f
for _i in range(3): T[f'22{"abc"[_i]}'] = (344, 113, _hoyo(_i), 0)

@t('22', 344, 168, 130)
def _(D):
    D.f(irregular(1, -129, 342, 426, 1.5, 9), '#27344d', 1, tapa=False); r = random.Random(7); [D.n(circ(r.uniform(4, 340), r.uniform(-124, -20), r.uniform(.5, 1.2)), 0, '#f7ecc8') for _ in range(60)]; pon(D, 'tierra', 276, -78, 70); D.f('M2 0Q70 -34 150 -22T300 -30T342 -20V297H2z', '#d6d0c4', 1.3); D.r('M190 -24Q260 -36 342 -20V297H220Q300 140 190 -24z', 20, 13, .32)
    pon(D, 'astronauta', 74, -58, 96); D.l('M104 -26Q140 -84 166 -90', .9, '#f4ead2'); pon(D, 'pelota', 174, -92, 14); [(D.f(circ(x, y, a, a * .38), '#a49b8b', .9), D.n(f'M{x - a * .7} {y - 1}Q{x} {y - a * .4} {x + a * .7} {y - 1}Q{x} {y + a * .12} {x - a * .7} {y - 1}z', 0)) for x, y, a in ((212, -8, 16), (60, 206, 26), (306, 214, 20), (160, 276, 18))]
    D.f('M216 240l10-22h34l10 22z', 'gris', 1); D.f('M224 218v-18h36v18z', 'oro', 1); D.f(circ(242, 190, 13, 11), 'crema', 1); D.l('M218 240l-9 18M268 240l9 18M242 240v14M204 258h10M272 258h10M236 254h12', 1.4); D.f(circ(242, 190, 5), 'noche', .7); D.l('M104 262v-40', 1.4); D.f('M104 222h26l-6 7 6 7h-26z', 'rojo', .9)

# ================= 23 caravana
def p23(e): f = e // 5; c = e % 5; c = 4 - c if f % 2 else c; return 42 + c * 65 + (8 if f % 2 else 0) - (0), 58 + f * 76 + math.sin(e * 1.9) * 7
@t('23', 344, 336)
def _(D):
    D.f(irregular(1, 1, 342, 334, 1.5, 9), '#eccb8b', 1, tapa=False); D.a('M2 2H342V34Q280 14 200 30T60 26T2 32z', '#cfe3e2', 1)
    for y, a in ((34, 16), (104, 12), (178, 14), (254, 12)): D.l(f'M2 {y + 6}Q60 {y - a} 130 {y + 4}T260 {y}T342 {y + 6}', .7, '#b07b3a'); D.r(f'M130 {y + 4}Q190 {y + 20} 260 {y}Q230 {y + 26} 150 {y + 22}z', 12, 7, .35, color='#b07b3a')
    d = suave([p23(e) for e in range(19)], False); D.l(d, 4, '#c79350', .8); D.l(d, .8, '#7a5128')
    pon(D, 'sol', 312, 22, 34); pon(D, 'piramide', 230, 20, 36); pon(D, 'piramide', 196, 24, 24)
    for e in range(19):
        x, y = p23(e)
        if e in (6, 12): pon(D, 'oasis', x, y - 14, 50)
        if e == 18: pon(D, 'zoco', x - 44, y - 12, 62)
        if e == 0: pon(D, 'tienda', x - 6, y - 26, 32)
        D.f(circ(x, y, 12.5), 'oro' if e in (6, 12) else 'crema', 1)
    for x, y in ((20, 146), (326, 206), (112, 316), (196, 240), (112, 100), (262, 322)): D.f(f'M{x} {y}q4-10 8 0z', 'pardo', .5) if x % 2 else pon(D, 'cactus', x, y, 16)

# ================= 24 gira
BASE = {'TL': (25, 44), 'TR': (87, 39), 'BL': (23, 131), 'BR': (89, 135), 'C': (56, 87)}; W24, H24 = 112, 168
def p24(k, e): x, y = BASE[e]; return 4 + (k % 3) * W24 + x, 4 + (k // 3) * H24 + y
AR24 = []
for _k in range(6):
    AR24 += [((_k, 'C'), (_k, e)) for e in ('TL', 'TR', 'BL', 'BR')] + [((_k, a), (_k, b)) for a, b in (('TL', 'TR'), ('TR', 'BR'), ('BR', 'BL'), ('BL', 'TL'))]
    if _k % 3 < 2: AR24 += [((_k, 'TR'), (_k + 1, 'TL')), ((_k, 'BR'), (_k + 1, 'BL'))]
    if _k < 3: AR24 += [((_k, 'BL'), (_k + 3, 'TL')), ((_k, 'BR'), (_k + 3, 'TR'))]
@t('24', 344, 344)
def _(D):
    D.f(irregular(1, 1, 342, 342, 1.5, 9), '#efe0b8', 1, tapa=False); col = ('#c3d2a0', '#a9cdd0', '#dcc7b0', '#e8cf8a', '#cdbcd8', '#a8d0c4')
    for k in range(6): x, y = 4 + (k % 3) * W24, 4 + (k // 3) * H24; D.f(irregular(x + 3, y + 3, W24 - 6, H24 - 6, 3, 5, k), col[k], .9, tapa=False)
    for (a, b) in AR24: (x1, y1), (x2, y2) = p24(*a), p24(*b); D.l(f'M{x1} {y1}Q{(x1 + x2) / 2 + 2} {(y1 + y2) / 2 - 3} {x2} {y2}', 1.7, '#8f7a55'); D.l(f'M{x1} {y1}Q{(x1 + x2) / 2 + 2} {(y1 + y2) / 2 - 3} {x2} {y2}', .5, '#f4ead2')
    X = lambda k, a, b: (4 + (k % 3) * W24 + a, 4 + (k // 3) * H24 + b)
    arbol(D, *X(0, 34, 80), 22, 'hoja', .7); arbol(D, *X(0, 78, 78), 20, 'verde', .7); D.l('M{} {}q5-5 10 0t10 0'.format(*X(1, 28, 76)), .8, '#2b6177'); D.l('M{} {}q5-5 10 0t10 0'.format(*X(1, 68, 92)), .8, '#2b6177'); pon(D, 'montana', *X(2, 34, 72), 24); pon(D, 'montana2', *X(2, 80, 88), 22)
    pon(D, 'campo2', *X(3, 34, 74), 16); arbol(D, *X(3, 80, 86), 18, 'ocre', .7); pon(D, 'montana', *X(4, 34, 72), 24); pon(D, 'luna', *X(4, 82, 70), 16); pon(D, 'barco', *X(5, 84, 74), 22); D.l('M{} {}q5-5 10 0t10 0'.format(*X(5, 26, 82)), .8, '#2b6177')
    for k in range(6):
        for e in BASE: D.f(circ(*p24(k, e), 15), None, 1.1)
    for k, x in ((0, 56), (2, 56), (4, 56)): pon(D, 'carpa', *X(k, x, 146), 30)
    pon(D, 'elefante', *X(1, 56, 146), 28); pon(D, 'locomotora', *X(3, 56, 146), 30); pon(D, 'estrellita', *X(5, 56, 146), 20)

# ================= 25 puente
@t('25', 344, 226, 100)
def _(D):
    D.f(irregular(1, -99, 342, 424, 1.5, 9), '#dfe6da', 1, tapa=False); D.a(caja(2, -98, 340, 160), '#f0d3b8', .9); D.a(caja(2, -98, 340, 60), '#e9b79a', .7); D.a(nube(250, -50, 56, 11, 8), '#fffdf6', .9); D.a(nube(96, -24, 50, 9, 8), '#fffdf6', .8); [D.l(f'M{x} {y}q8-9 14 0q7-9 15 0', 1.1) for x, y in ((130, -64), (160, -76), (186, -58))]; pon(D, 'fuji', 206, 60, 120); D.a(nube(70, 40, 40, 9, 7), '#fffdf6', .9); D.a(nube(290, 70, 40, 9, 7), '#fffdf6', .9)
    D.f('M2 160Q60 128 100 160L60 325H2zM342 160Q290 128 246 160L284 325H342z', '#8fa870', 1); D.a('M94 168H250L286 325H58z', '#8ec3cf', 1); D.l('M96 188q8-6 16 0t16 0t16 0M170 200q8-6 16 0t16 0t16 0M120 212q8-6 16 0t16 0', .7, '#2b6177')
    D.f('M150 204q10-8 20 0l7-5-2 11-6-3q-10 5-19-3z', 'naranja', .7); D.f('M204 184q8-7 16 0l6-4-1 9-6-2q-8 4-15-3z', 'rojo', .6)
    D.l('M18 160Q24 90 14 40M16 84Q34 70 40 48M15 60Q6 48 4 34', 2.4, '#4a2f22'); [D.f(nube(x, y, rx, ry, 8, x), 'rosa', .7) for x, y, rx, ry in ((14, 30, 20, 14), (42, 42, 18, 13), (4, 52, 12, 10))]; [D.f(circ(x, y, 1.6), 'rosa', .3) for x, y in ((60, 70), (74, 96), (50, 110), (90, 60), (110, 84), (34, 122))]
    D.f('M4 156Q172 138 340 156V172Q172 154 4 172z', 'teja', 1.3); D.r('M4 166Q172 148 340 166V172Q172 154 4 172z', 20, 5, .4)
    for i in range(16): x = 7 + i * 22; y = 156 - 9 * (1 - ((x - 172) / 168) ** 2); D.l(f'M{x} {y + 1}v15', .6)
    for i in range(0, 16, 3): x = 7 + i * 22; y = 156 - 9 * (1 - ((x - 172) / 168) ** 2); D.f(caja(x - 3.5, y + 16, 7, 46), 'cuero', .8)
    for x in (7, 337): D.f(caja(x - 5, 116, 10, 54), 'rojo', 1); D.f(circ(x, 112, 6), 'oro', .8)
    pon(D, 'incienso', 306, 26, 40) if 0 else None
    [D.l(f'M{x} {y}q8-6 16 0t16 0t16 0', .8, '#2b6177') for x, y in ((90, 244), (190, 258), (110, 282), (200, 300))]; [D.f(f'M{x} {y}q{12 * k}-{10 * k} {24 * k} 0l{8 * k}-{6 * k}-2 {13 * k}-{7 * k}-{3 * k}q-{12 * k} {6 * k}-{23 * k}-{4 * k}z', c, .8) for x, y, k, c in ((120, 262, 1.1, 'rojo'), (206, 280, 1, 'naranja'), (150, 306, 1.1, 'crema'))]; [(D.f(circ(x, y, 15, 7), 'hoja', .8), D.f(f'M{x - 7} {y - 3}q7-14 14 0z', 'rosa', .8)) for x, y in ((92, 306), (252, 268))]; [D.mata(x, y, 13, 4, .9, (70, 100, 60)) for x, y in ((30, 250), (54, 286), (310, 246), (300, 296), (24, 312))]

# ================= 26 ur (vertical: 3 columnas x 8 filas)
Q26 = 41
def p26(r, c): return 87 + r * Q26, 8 + c * Q26
@t('26', 297, 344)
def _(D):
    D.f(irregular(1, 1, 295, 342, 1.5, 9), '#d9bd87', 1, tapa=False); D.r(irregular(1, 1, 295, 342, 1.5, 9), 12, 15, .3, roto=.3, largo=40, color='#a47c44')
    D.f('M80 1H217V176H217V176H217V343H80V1z', None, 0, tapa=False); D.f(f'M81 2H216V{8 + 4 * Q26}H176V{8 + 6 * Q26}H216V342H81V{8 + 6 * Q26}H121V{8 + 4 * Q26}H81z', 'cuero', 1.6)
    for r in range(3):
        for c in range(8):
            if r != 1 and c in (4, 5): continue
            x, y = p26(r, c); ros = (r != 1 and c in (0, 6)) or (r == 1 and c == 3); D.f(caja(x + 1, y + 1, Q26 - 2, Q26 - 2), '#f3e3bd' if ros else ('#7fa9b8', '#e9d6ac', '#d08f63', '#e9d6ac')[(r * 2 + c) % 4], .9)
            cx, cy = x + Q26 / 2, y + Q26 / 2
            if ros: pon(D, 'roseta', cx, cy, 37)
            elif (r * 2 + c) % 4 == 0: [D.f(circ(cx + a, cy + b, 4), 'crema', .6) for a in (-9, 9) for b in (-9, 9)]; D.f(circ(cx, cy, 4), 'crema', .6)
            elif (r * 2 + c) % 4 == 2: D.l(poli([(cx, cy - 15), (cx + 15, cy), (cx, cy + 15), (cx - 15, cy)]), .8); D.l(poli([(cx, cy - 8), (cx + 8, cy), (cx, cy + 8), (cx - 8, cy)]), .6)
            else: [D.l(poli([(cx + a, cy + b - 6), (cx + a + 6, cy + b), (cx + a, cy + b + 6), (cx + a - 6, cy + b)]), .55, '#7c5636') for a in (-9, 9) for b in (-9, 9)]
    pon(D, 'leon', 40, 306, 56); pon(D, 'leon', 257, 306, 56, fx=-1)
    for x in (40, 257): D.f(caja(x - 32, 8, 64, 120, 8), '#ecd9ad', 1); D.f(caja(x - 32, 144, 64, 120, 8), '#ecd9ad', 1)

# ================= 27 dédalo
O27 = 12
def _greca(D, W=344):
    D.f(irregular(1, 1, W - 2, W - 2, 1, 9), '#c96f4a', 1.1, tapa=False); D.f(caja(O27, O27, 320, 320), '#f3e6c6', 1.4)
    for i in range(20): [D.l(f'M{x} {y}h9v5h-5v-2', .5, '#2a211c') for x, y in ((14 + i * 16, 3.5), (14 + i * 16, 335))]
@t('27a', 344, 344)
def _(D):
    _greca(D); Q = 64
    for y in range(5):
        for x in range(5): D.f(caja(O27 + x * Q + 2, O27 + y * Q + 2, Q - 4, Q - 4, 3), '#e9d3a2' if (x + y) % 2 else '#f6ecd2', .8)
    pon(D, 'minotauro', O27 + 4.5 * Q, O27 + 4.5 * Q, 56)
import re as _re
import os as _os
_J = open(_os.path.join(_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))), 'js/auto/dedalo.js')).read(); ABI = set(_re.findall(r"'(\d{4})'", _J))
def _nums(n): return eval(_re.search(n + r' = (\[\[.*?\]\])', _J).group(1))
FLE, COLO = _nums('FLECHAS'), _nums('COLOR')
@t('27b', 344, 344)
def _(D):
    _greca(D); Q = 40; ab = lambda a, b, c, d: f'{a}{b}{c}{d}' in ABI
    [D.a(caja(O27 + x * Q, O27 + y * Q, Q, Q), '#e6cf9c' if (x + y) % 2 else '#f3e6c6', .8) for x in range(8) for y in range(8)]; pon(D, 'minotauro', O27 + 4.5 * Q, O27 + 3.5 * Q, 34)
    seg = []
    for y in range(8):
        for x in range(8):
            if x < 7 and not ab(x, y, x + 1, y): seg.append(f'M{O27 + (x + 1) * Q} {O27 + y * Q}v{Q}')
            if y < 7 and not ab(x, y, x, y + 1): seg.append(f'M{O27 + x * Q} {O27 + (y + 1) * Q}h{Q}')
    for s_ in seg + [f'M{O27 + 3 * Q} {O27 + 320}H{O27}V{O27}H{O27 + 320}V{O27 + 320}H{O27 + 4 * Q}']: D.l(s_, 3.4, '#5a3a28', tb=.7)
    for s_ in seg: D.l(s_, 1.1, '#d9a77a', tb=.7)
@t('27c', 344, 344)
def _(D):
    _greca(D); Q = 320 / 6
    for y in range(6):
        for x in range(6):
            D.f(caja(O27 + x * Q + 2, O27 + y * Q + 2, Q - 4, Q - 4, 3), '#efe0ba' if (x + y) % 2 else '#f8f0da', .7)
            if (x, y) == (5, 5): pon(D, 'minotauro', O27 + 5.5 * Q, O27 + 5.5 * Q, 46); continue
            with D.en(O27 + (x + .5) * Q, O27 + (y + .5) * Q, 1.15, FLE[y][x] * 45): D.f('M0 -17L12 -3H5V16H-5V-3H-12z', 'rojo' if COLO[y][x] else 'mar', 1)

# ================= 28 ochomil
FIL = [(520, 80, 626, 7), (440, 576, 130, 6), (360, 172, 534, 6), (280, 482, 224, 5), (200, 286, 420, 4), (130, 384, 322, 2)]; P28 = []
for y, a, b, n in FIL: P28 += [((a + (b - a) * i / (n - 1)) * .4873, 14 + y * .574) for i in range(n)]
P28.append((353 * .4873, 14 + 72 * .574))
@t('28', 344, 332)
def _(D):
    D.f(irregular(1, 1, 342, 330, 1.5, 9), '#cfe2e6', 1, tapa=False); D.a('M2 2H342V70Q200 100 2 60z', '#a9cbd8', .8); D.a(nube(60, 60, 46, 12, 8), '#fffdf6', 1); D.a(nube(290, 96, 44, 12, 8), '#fffdf6', 1); pon(D, 'sol', 40, 32, 40)
    D.f('M2 330V200L50 150L90 190L120 160V330zM342 330V190L300 140L262 184L230 160V330z', '#a9b8c4', .7); D.r('M300 140L342 190V330H310z', 65, 8, .35)
    m_ = 'M4 330L34 276L45 284L70 220L82 232L104 172L114 182L138 112L146 120L172 26L206 116L216 110L242 184L248 176L272 238L282 230L308 292L317 285L340 330z'
    D.f(m_, '#e3e0da', 1.6, doble=True); D.r('M172 26L206 116L216 110L242 184L248 176L272 238L282 230L308 292L317 285L340 330H232L206 200z', 62, 7, .5); D.a('M172 26L206 116L216 110L242 184L248 176L272 238L282 230L308 292L317 285L340 330H232L206 200z', '#8fa3b5', .6)
    D.f('M172 26L196 90L184 84L176 98L166 82L156 96L150 88z', None, .8); D.a('M4 330L34 276L45 284L56 256Q172 280 288 246L308 292L317 285L340 330z', '#9db08c', .6)
    D.l('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in P28), 1.3, '#8d3240')
    for i, (x, y) in enumerate(P28):
        if i == 30: D.f(circ(x, y, 9), 'oro', 1)
        elif i in (0, 6, 12, 18, 24): D.f(f'M{x - 14} {y + 10}L{x} {y - 15}L{x + 14} {y + 10}z', 'naranja', 1); D.f(f'M{x} {y - 15}L{x + 14} {y + 10}h-7z', 'teja', .5)
        elif i in (3, 9, 15, 21, 26): D.f(circ(x, y, 9), 'verde', 1); D.l(f'M{x + 3} {y - 9}q8-10 2-20', .9, '#5d9068')
        else: D.f(circ(x, y, 8.4), None, .9)
    D.l('M172 46V12', 1.4); D.f('M172 12q12-5 22 3q-10 6-22 6z', 'rojo', .9); [pino(D, x, y, h, 'bosque', .7) for x, y, h in ((14, 328, 30), (30, 330, 24), (326, 330, 32), (308, 331, 22), (336, 326, 20))]

# ================= 29 bloqueo
X29, Y29 = [38, 106, 174, 242, 310], [42, 120, 198]
@t('29', 344, 240, 115)
def _(D):
    D.f(irregular(1, -114, 342, 468, 1.5, 9), '#2a3350', 1, tapa=False); D.a(nube(230, 60, 90, 36, 9), 'malva', .5); D.a(nube(140, 200, 80, 28, 9), 'mar', .4); D.a(nube(80, -70, 80, 30, 9), 'mar', .4); D.a(nube(270, 310, 80, 30, 9), 'malva', .5); estrellas(D, None, 90, 9); [D.n(circ(x, y, 1), 0, '#f7ecc8') for x, y in ((30, -20), (70, -90), (120, -50), (180, -96), (230, -30), (300, -80), (330, -20), (40, 260), (100, 300), (160, 270), (210, 330), (320, 270), (60, 336))]; pon(D, 'tierra', 286, -58, 58); D.f(circ(70, 298, 22), 'gris', 1); D.l(circ(62, 292, 5) + circ(78, 304, 4) + circ(76, 288, 2.4), .7); pon(D, 'nave', 200, 304, 64, -24)
    D.f('M1 34Q78 60 80 120Q78 184 1 208z', 'teja', 1.2, linea='#111'); D.r('M50 60Q80 90 78 128Q74 180 1 208Q50 150 50 60z', 60, 7, .5); D.l('M2 80Q40 78 62 86M2 120Q50 112 78 122M2 160Q40 154 66 162', .8, '#8d3240'); D.f(circ(28, 98, 9, 6), 'ocre', .7); D.f('M284 14Q298 4 312 14Q302 20 284 14z', 'ocre', .7); D.f(circ(298, 12, 8), 'lila', .8); D.l('M284 16Q300 22 313 9', 1, '#f4ead2')
    N = {'L': (0, 1), 'R': (4, 1), **{f'{c}{r}': (c, r) for c in (1, 2, 3) for r in (0, 1, 2)}}; E = [('L', f'1{r}') for r in range(3)] + [('R', f'3{r}') for r in range(3)] + [(f'{c}{r}', f'{c + 1}{r}') for c in (1, 2) for r in range(3)] + [(f'{c}{r}', f'{c}{r + 1}') for c in (1, 2, 3) for r in (0, 1)] + [('21', k) for k in ('10', '12', '30', '32')]
    for a, b in E: (c1, r1), (c2, r2) = N[a], N[b]; D.l(f'M{X29[c1]} {Y29[r1]}L{X29[c2]} {Y29[r2]}', 1.8, '#e9d9a8', .9)
    for c, r in N.values(): D.f(circ(X29[c], Y29[r], 21), '#46527a', 1.1, linea='#f2e4b4'); D.l(circ(X29[c], Y29[r], 15), .5, '#f2e4b4')

# ================= 30 faro (una escena por sala)
def esc30(k):
    def d(f): T['30-' + k] = (344, 200, f, 66); return f
    return d
def lluvia(D, n=60, sem=1, x0=0, x1=344, y1=200, y0=0): r = random.Random(sem); [D.l(f'M{r.uniform(x0, x1)} {r.uniform(y0, y1)}l-3 9', .45, '#e4edf0', .8) for _ in range(n)]
def pared(D, c='#6f6a66'): D.f(irregular(1, -65, 342, 330, 1.5, 9), c, 1, tapa=False); [D.l(f'M{x + (18 if r % 2 else 0)} {r * 20 + 4}h{22}v14', .4, '#2b2826', .7) for r in range(-3, 13) for x in range(6, 330, 44) if (x * 7 + r * 13) % 3]; D.r('M250 -64H342V264H210z', 60, 9, .4)
@esc30('puerta')
def _(D):
    D.f(irregular(1, -65, 342, 330, 1.5, 9), '#35445c', 1, tapa=False); D.a(nube(80, 40, 80, 20, 9), '#5d6e88', .9); D.a(nube(280, 30, 70, 18, 9), '#5d6e88', .9); D.f('M92 264L118 -66H230L256 264z', 'crema', 1.4); D.f('M100 150L103 110H245L248 150zM107 70L110 30H238L241 70zM113 -10L116 -50H232L235 -10z', 'teja', .7); D.r('M190 -66H230L256 264H204z', 65, 7, .5)
    D.f('M138 200V104Q174 66 210 104V200z', 'piedra', 1.1); D.f('M146 200V108Q174 78 202 108V200z', 'cuero', 1.1); D.l('M160 92V200M174 86V200M188 92V200', .7); D.f('M144 124h60v8h-60zM144 168h60v8h-60z', 'plomo', .8); D.f(circ(192, 150, 4), 'oro', .8); D.f('M150 146L200 134L202 142L152 154z', 'pardo', .9)
    D.f('M0 176Q50 160 94 178L92 264H0zM250 180Q300 160 344 176V264H256z', 'plomo', 1); D.l('M0 168q8-7 16 0t16 0t16 0t16 0', .9, '#cfe0e6'); pon(D, 'farol', 74, 138, 44); D.a(circ(74, 142, 34), 'oro', .35); lluvia(D, 110, 1, 0, 344, 190, -60); D.f('M138 200H210L228 264H120z', 'piedra', 1); D.l('M134 214h80M130 230h88M126 246h96', .8); D.a(nube(60, -34, 60, 16, 8), '#5d6e88', .8); D.a(nube(300, -40, 50, 16, 8), '#5d6e88', .8); D.f('M268 184Q300 196 336 180L328 198H276z', 'pardo', .9); D.l('M280 178L320 160', 1.2)
@esc30('cisterna')
def _(D):
    pared(D, '#5c605e'); D.f('M120 -20H224V22H120z', '#c9b98a', 1); D.f(caja(2, -64, 340, 40), 'cuero', 1); D.a('M124 22H220L270 110H74z', 'oro', .35); D.f('M2 112Q90 104 172 112T342 110V264H2z', '#24333b', 1.2); [D.l(f'M{x} {y}q10-6 20 0t20 0t20 0', .8, '#8fb3bb') for x, y in ((14, 128), (110, 122), (230, 130), (50, 160), (190, 164), (270, 180), (110, 186), (30, 214), (190, 210), (260, 236), (90, 244))]
    with D.en(140, 84, .7, -14): S['aceite'](D)
    D.a(circ(176, 154, 44, 8), '#c9a63a', .4); D.l('M96 0V150M116 0V146', 1.8, '#a8794c'); [D.l(f'M96 {y}h20', 1.4, '#a8794c') for y in range(14, 146, 16)]; D.f('M262 176Q256 140 268 128Q276 118 282 130Q292 124 290 140Q304 142 298 176z', '#4b6a5c', .9); D.n(circ(276, 142, 2.6), 0, '#f2c84b'); D.n(circ(286, 143, 2.6), 0, '#f2c84b')
@esc30('almacen')
def _(D):
    pared(D, '#8a7560'); D.f(caja(2, 164, 340, 100), 'cuero', 1); D.l('M60 164l-34 100M150 164l-10 100M240 164l20 100M310 164l34 100', .5); D.f(caja(2, -64, 340, 22), 'cuero', 1); [D.f(f'M{x} {y}l{q} -{b} 7 {b - 3}z', 'cielo', .6) for x, y, q, b in ((80, 226, 6, 13), (210, 236, 4, 10), (290, 222, 5, 12))]; D.f(caja(110, 208, 50, 40), 'pardo', 1); D.l('M110 208l50 40M160 208l-50 40', .8)
    with D.en(30, 30, 1, 8): D.f('M0 0H112V120H0z', 'pardo', 1.1); D.n('M6 6H106V112H6z', 0, '#4a3425'); [D.f(f'M4 {y}H108v6H4z', 'pardo', .8) for y in (38, 74)]; D.f(circ(24, 28, 9, 10), 'mar', .7); D.f(caja(46, 16, 18, 22), 'crema', .7); D.f(circ(88, 28, 8, 10), 'teja', .7); D.f(caja(20, 54, 26, 20), 'ocre', .7); D.f(circ(72, 64, 10), 'verde', .7)
    pon(D, 'cerillas', 214, 144, 60); D.a(circ(214, 146, 46, 30), 'oro', .3); [D.f(f'M{x} {y}l{a} {-b} 7 {b - 3}z', 'cielo', .6) for x, y, a, b in ((160, 178, 5, 12), (178, 188, 3, 9), (262, 184, 6, 14), (292, 176, 4, 10), (146, 192, 6, 8))]; D.f('M276 60h50v50h-50z', '#35445c', 1.1); D.l('M301 60v50M276 85h50', 1); lluvia(D, 0)
@esc30('escalera')
def _(D):
    pared(D, '#77706b'); D.n(circ(172, 104, 74, 140), 1, '#2a2725')
    for i in range(12):
        a = math.radians(200 - i * 24); r1, r2 = 60 - i * 3, 24 - i * 1.2; x, y = 172 + r1 * math.cos(a) * 1.7, 150 - i * 10 + r1 * math.sin(a) * .42; x2, y2 = 172 + r2 * math.cos(a) * 1.4, 150 - i * 10 + r2 * math.sin(a) * .4
        if i == 5: continue
        D.f(f'M{x2} {y2}L{x} {y}L{x + 22 * math.sin(a)} {y + 8}L{x2 + 6} {y2 + 7}z', 'pardo', .9)
    D.f('M164 -66H180V264H164z', 'cuero', 1); D.f('M196 132l22 10-5 7-21-9z', 'pardo', .8); D.l('M200 126l-3-8M214 134l5-8M222 148l8 4', .8, '#f4ead2'); D.a('M140 -66H206L236 60H110z', 'oro', .35); pon(D, 'arana', 290, 40, 32); D.l('M290 -66V24', .6)
@esc30('cuarto')
def _(D):
    pared(D, '#5f6e70'); D.f(caja(2, 158, 340, 106), 'cuero', 1); D.l('M70 158l-30 106M160 158l-8 106M240 158l14 106M310 158l30 106', .5); D.f(caja(2, -64, 340, 20), 'cuero', 1); D.f(caja(50, -20, 60, 44), 'pardo', .9); D.f(caja(56, -14, 48, 32), 'mar', .6); D.f('M66 10l28 0-5 6h-18zM78 10v-16l12 12z', 'crema', .6); D.f(caja(210, 20, 70, 70), '#35445c', 1.2); D.l('M245 20v70M210 55h70', 1.2); lluvia(D, 0); [D.l(f'M{x} {y}l-3 8', .5, '#e4edf0') for x, y in ((222, 30), (236, 44), (256, 30), (268, 62), (228, 66), (258, 74))]
    D.f('M120 176V96Q124 84 138 86H196Q208 86 210 98V176z', 'cuero', 1.2); D.f('M112 176Q108 100 138 86Q144 58 166 58Q190 58 196 86Q226 100 222 176z', '#3a5560', 1.2); D.f('M140 74Q138 30 167 28Q196 30 194 74Q168 84 140 74z', '#2f4a55', 1.2); D.f('M134 54Q166 44 200 54L204 62Q168 52 130 62z', '#2f4a55', 1); D.r('M176 60Q222 100 222 176H190z', 65, 6, .55); D.l('M150 100Q166 108 184 100M144 130h46', .7)
    [D.l(f'M{x} {y}q-2 5 0 9', .9, '#a9cdd0') for x, y in ((130, 176), (152, 178), (180, 177), (206, 179), (142, 184))]; D.a('M110 180Q166 172 226 180Q230 196 166 196Q106 196 110 180z', '#8ec3cf', .8); pon(D, 'llave', 214, 146, 28); D.l('M206 132q6 2 8 6', .8); D.f(caja(30, 106, 56, 10), 'pardo', 1); D.f(caja(36, 116, 8, 44), 'pardo', .8); D.f(caja(72, 116, 8, 44), 'pardo', .8); pon(D, 'vela', 58, 86, 40); D.a(circ(58, 74, 30), 'oro', .3)
@esc30('cruce')
def _(D):
    pared(D, '#7a736c'); D.f(caja(2, 168, 340, 96), 'cuero', 1); D.l('M80 168l-30 96M172 168v96M264 168l30 96', .5); D.f(caja(2, -64, 340, 20), 'cuero', 1); D.l('M172 -44V42', 1.2); D.f('M36 172V60Q78 22 120 60V172z', 'piedra', 1.2); D.f('M46 172V66Q78 38 110 66V172z', '#35445c', 1); D.l('M46 128h64M56 128v42M72 128v42M88 128v42M102 128v42', 1.1, '#b9b5aa'); [D.l(f'M{x} {y}l-4 9', .6, '#e4edf0') for x, y in ((60, 70), (78, 62), (96, 76), (70, 96), (90, 104), (58, 112), (102, 98))]
    D.f('M222 172V60Q264 22 306 60V172z', 'piedra', 1.2); D.f('M232 172V66Q264 38 296 66V172z', 'verde', 1); D.l('M248 52v120M264 48v124M280 52v120', .6); D.f(caja(252, 106, 26, 24, 4), 'oro', 1); D.l('M257 106v-7q8-10 16 0v7', 1.4); D.n(circ(265, 116, 3)); D.f('M150 124h44v26h-44z', 'pardo', .9); D.l('M172 150v20', 1.6); D.l('M156 137l-0 0M160 137h10M160 137l5-4M160 137l5 4M188 137h-10M188 137l-5-4M188 137l-5 4', .9); D.f(circ(172, 54, 12), 'oro', .8); D.a(circ(172, 56, 36), 'oro', .25)
@esc30('galeria')
def _(D):
    D.f(irregular(1, -65, 342, 330, 1.5, 9), '#2f3d55', 1, tapa=False); [D.a(nube(x, y, rx, 18, 9, x), '#54657f', .9) for x, y, rx in ((70, 40, 70), (200, 26, 80), (310, 56, 50))]; D.f('M262 0L250 70L270 66L250 120L300 56L280 58L296 0z', 'oro', .9)
    D.f('M2 176Q40 150 80 172T170 168T260 174T342 164V264H2z', 'mar', 1); D.l('M20 172q-8-16 10-18q14 4 6 14M150 168q-8-16 10-18q14 4 6 14', .9, '#e4edf0'); D.f('M192 264L202 60H344V264z', 'crema', 1.2); D.f('M186 126H344V140H186z', 'plomo', 1.1); D.l('M186 92H344', 1.8); [D.l(f'M{x} 92v34', 1.1) for x in range(190, 340, 18)]; D.f(caja(236, -14, 100, 88), 'cielo', 1); D.l('M262 -14l14 46-12 42M300 -14v88M276 32l26 14', .8)
    with D.en(128, 56, .74, -24): S['asustado'](D)
    D.l('M172 92L188 92', 1.6); D.l('M20 80q40-10 80 0M10 104q40-12 86-2M34 126q30-8 66 0', .9, '#cfe0e6'); lluvia(D, 100, 4, 0, 344, 190, -60); D.f('M226 -14L286 -56L346 -14z', 'rojo', 1.1); D.a(nube(90, -40, 70, 14, 8), '#54657f', .9); D.l('M30 210q10-7 20 0t20 0M110 232q10-7 20 0t20 0', .8, '#cfe0e6')
@esc30('candado')
def _(D):
    D.f(irregular(1, -65, 342, 330, 1.5, 9), '#6a7a5e', 1, tapa=False); [D.f(caja(x, -64, 55, 328), ('#7d9068', '#73865f')[i % 2], .8) for i, x in enumerate(range(4, 340, 56))]; D.f('M2 60H342V92H2z', 'plomo', 1.1); [D.f(circ(x, 76, 6), 'gris', .8) for x in (26, 82, 262, 318)]; D.f('M2 206H342V238H2z', 'plomo', 1.1); [D.f(circ(x, 222, 6), 'gris', .8) for x in (26, 82, 172, 262, 318)]; D.f('M2 -44H342V-24H2z', 'plomo', 1); D.l('M132 92V66Q172 14 212 66V92', 5.2); D.l('M132 92V66Q172 14 212 66V92', 3.4, '#a3a09a'); D.f(caja(112, 84, 120, 96, 14), 'ocre', 1.5); D.r('M190 84H232V180H180z', 62, 7, .5); D.f(circ(172, 122, 17), 'cuero', 1); D.n(circ(172, 118, 8)); D.n('M168 120h8l5 32h-18z'); D.l('M124 96q18 6 30 2M206 172q12 0 18-8', .7); [D.a(circ(x, y, 7, 5), 'teja', .7) for x, y in ((128, 160), (214, 100), (140, 172))]
@esc30('linterna')
def _(D):
    D.f(irregular(1, -65, 342, 330, 1.5, 9), '#2f3d55', 1, tapa=False); D.a(nube(60, 60, 60, 18, 8), '#54657f', .8); D.a(nube(300, 50, 50, 16, 8), '#54657f', .8); D.f('M2 168Q90 160 172 168T342 166V264H2z', 'mar', .8); [D.f(caja(x, -40, 7, 216), 'plomo', .9) for x in (62, 134, 204, 276)]; D.f(caja(48, -52, 250, 14), 'plomo', 1); D.f(caja(36, 170, 274, 94), 'cuero', 1.1)
    D.f('M136 170L144 142H202L210 170z', 'ocre', 1.1); D.f('M130 140Q118 90 134 40H212Q228 90 216 140z', 'cielo', 1.4); [D.l(f'M{130 - 6 * math.sin(math.pi * (y - 40) / 100)} {y}Q173 {y + 9} {216 + 6 * math.sin(math.pi * (y - 40) / 100)} {y}', .7) for y in range(52, 140, 12)]; D.f('M130 40L148 20H198L216 40z', 'ocre', 1.1); D.f('M160 126Q154 92 173 76Q192 92 186 126z', '#5b4a3a', .9); D.r('M190 40H212Q228 90 216 140H186z', 62, 7, .5); pon(D, 'barco', 26, 150, 30) if 0 else None; lluvia(D, 60, 6, 210, 344, 160, -60); D.f('M44 -52L173 -100L302 -52z', 'rojo', 1.1); [D.l(f'M36 {y}H310', .6) for y in (194, 218, 242)]; D.l('M173 -38V20', 1.2); D.l('M8 158h26l-5 9H14zM18 158v-9M18 149h8', 1, '#dfe8ea')

# ================= 31 diana
ORD = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]
def _pol(r, a): a = math.radians(a - 90); return 172 + r * .583 * math.cos(a), 172 + r * .583 * math.sin(a)
def _cuna(r1, r2, a1, a2): p = [_pol(r1, a1 + (a2 - a1) * i / 5) for i in range(6)] + [_pol(r2, a2 - (a2 - a1) * i / 5) for i in range(6)]; return poli(p)
@t('31a', 344, 344)
def _(D):
    D.f(irregular(1, 1, 342, 342, 1.5, 9), '#8a5d3f', 1, tapa=False); [D.l(f'M2 {y}Q170 {y + 6} 342 {y - 2}', .45, '#4a2f1c') for y in range(20, 342, 24)]; D.r(irregular(1, 1, 342, 342, 1.5, 9), 2, 9, .3, largo=30, roto=.3, color='#4a2f1c'); D.f(circ(172, 172, 170.5), 'carbon', 1.4)
    for i, n in enumerate(ORD):
        a, b = i * 18 - 9, i * 18 + 9; o = i % 2 == 0
        for r1, r2, c in ((44, 122, '#3a3634' if o else '#f2e6c8'), (122, 152, 'rojo' if o else 'verde'), (152, 216, '#3a3634' if o else '#f2e6c8'), (216, 246, 'rojo' if o else 'verde')): D.f(_cuna(r1, r2, a, b), c, .7)
    D.f(circ(172, 172, 44 * .583), 'verde', .9); D.f(circ(172, 172, 19 * .583), 'rojo', .8)
@t('31b', 344, 344)
def _(D):
    D.f(irregular(1, 1, 342, 342, 1.5, 9), '#8a5d3f', 1, tapa=False); [D.l(f'M2 {y}Q170 {y + 6} 342 {y - 2}', .45, '#4a2f1c') for y in range(20, 342, 24)]
    for x in (18, 173): D.f(caja(x, 14, 153, 316), 'cuero', 1.5, doble=True); D.f(caja(x + 14, 28, 125, 288), 'pardo', 1); D.r(caja(x + 90, 28, 49, 288), 66, 8, .42); D.l(f'M{x + 24} 60q40 10 100-4M{x + 20} 150q50 14 110 0M{x + 26} 250q40 12 100-6', .45, '#4a2f1c')
    D.f(circ(164, 172, 6), 'oro', .9); D.f(circ(181, 172, 6), 'oro', .9); D.f(estrella(94, 172, 40, 17), 'oro', 1); D.f(estrella(250, 172, 40, 17), 'oro', 1); [D.f(caja(x, y, 12, 30, 2), 'plomo', .8) for x in (12, 320) for y in (50, 264)]

# ================= 32 dama
Q32, O32 = 27.6, 6.4
BLOQ = [(3, 2), (6, 4), (2, 7), (8, 8), (5, 9), (9, 3), (10, 6), (4, 5)]
@t('32', 344, 344)
def _(D):
    D.f(irregular(1, 1, 342, 342, 1.5, 9), '#7b4a52', 1.2, tapa=False); D.f(caja(O32, O32, 12 * Q32, 12 * Q32), '#f3e6cc', 1.4)
    for y in range(12):
        for x in range(12):
            X, Y = O32 + x * Q32, O32 + (11 - y) * Q32; sal = x == 11 or y == 11
            D._rell(1, caja(X, Y, Q32, Q32), ('#e7cfd2' if (x + y) % 2 else '#d3a9b0') if sal else ('#f3e6cc' if (x + y) % 2 else '#d9c3a0'))
            if (x * 5 + y * 3) % 11 == 0: D.l(f'M{X + 4} {Y + 6}q7 4 8 10t9 7', .3, '#a08a68')
    for i in range(1, 12): D.l(f'M{O32 + i * Q32} {O32}v{12 * Q32}M{O32} {O32 + i * Q32}h{12 * Q32}', .4, '#6d5640', .8)
    D.l(f'M{O32} {O32 + Q32}H{O32 + 11 * Q32}V{O32 + 12 * Q32}', 1.3, '#8d3240')
    for x, y in BLOQ: X, Y = O32 + (x + .5) * Q32, O32 + (11.5 - y) * Q32; D.a(circ(X + 2, Y + 11, 12, 4), '#5a4636', .5); pon(D, 'columna', X, Y - 2, 27)
    X, Y = O32 + .5 * Q32, O32 + 11.5 * Q32; D._rell(1, caja(X - Q32 / 2, Y - Q32 / 2, Q32, Q32), 'vino'); pon(D, 'trono', X, Y - 1, 29)

# ================= 33 Máscaras: siete puentes sobre un canal
def f33(D, a=0, b=0):
    D.f(caja(-4, -84, 352, 540 + b), '#e2cba6', 0, tapa=False); D.a(f'M-4 -84H348V{118 + a}H-4z', '#d99a7a', .55); D.a(f'M-4 {150 + a}H348V{276 + b}H-4z', '#c9b48e', .5)
    for i in range(7): # fachadas a los dos lados
        x = 3 + i * 48.6; D.l(f'M{x} -84V{112 + a}M{x} {158 + a}V{272 + b}', .45, '#8a5a44'); [D.l(f'M{x + 12} {y}V{y - 14}q12-14 24 0V{y}z', .55, '#8a5a44') for y in (-22, -52)]
    D.f(f'M-6 {112 + a}Q60 {106 + a} 172 {111 + a}T350 {109 + a}V{160 + a}Q240 {156 + a} 160 {160 + a}T-6 {158 + a}z', '#4f9aa8', 1.2); [D.l(f'M{x} {y + a}q6-4 12 0t12 0', .6, '#d8eef0') for x, y in ((6, 122), (60, 152), (104, 120), (160, 150), (206, 121), (254, 152), (300, 122), (316, 146))]
    for i in range(7): pon(D, 'puente', 27.5 + i * 48.2, 137 + a, 47)
    D.f(f'M-6 {274 + b}Q170 {268 + b} 350 {274 + b}V{460 + b}H-6z', '#7d3a4a', 1.1); D.r(f'M-6 {276 + b}H350V{460 + b}H-6z', 45, 13, .35, color='#5a2433'); D.l(f'M-6 {280 + b}Q170 {274 + b} 350 {280 + b}', .8, '#e2b04a')
t('33', 344, 372, 80)(f33); t('33a', 344, 430, 80)(lambda D: f33(D, 24, 58))
# ================= 34 La Corte del Bosque
def f34(D, b=0):
    D.f(caja(-4, -84, 352, 598), '#6d8f58', 0, tapa=False); D.a(irregular(18, 28, 308, 200 + b, 9, 7), '#c9d59a', 1); D.a(irregular(50, 56, 244, 146 + b, 8, 6), '#dfe3b4', .9); r = random.Random(4)
    for i in range(9): (pino if i % 2 else arbol)(D, -4 + i * 44, -18 + r.uniform(-10, 8), r.uniform(52, 72), ('bosque', 'verde', 'hoja')[i % 3], .9)
    for i in range(9): arbol(D, 14 + i * 42, 16 + r.uniform(-6, 4), r.uniform(34, 44), ('hoja', 'verde')[i % 2], .8, i)
    for y in (70, 122, 176): arbol(D, 4, y, 46, 'verde', .8, y); arbol(D, 340, y + 8, 46, 'hoja', .8, y + 1)
    for x, y in ((40, 196), (306, 206), (30, 214)): D.f(f'M{x - 3} {y}v-7h6v7z', 'crema', .6); D.f(f'M{x - 9} {y - 6}Q{x} {y - 20} {x + 9} {y - 6}z', 'rojo', .8); D.n(circ(x - 3, y - 10, 1), 0, '#fff'); D.n(circ(x + 3, y - 9, 1), 0, '#fff')
    [D.mata(r.uniform(30, 314), r.uniform(60, 215), 6, 3, .5, '#4d6b3a') for _ in range(16)]
    D.f(f'M-6 {226 + b}Q170 {218 + b} 350 {226 + b}V518H-6z', '#7c5636', 1.2); [D.l(f'M-6 {y}Q170 {y - 6} 350 {y}', .5, '#4a2f1c') for y in range(250 + b, 518, 26)]; D.r(f'M-6 {230 + b}H350V518H-6z', 3, 13, .3, largo=26, roto=.4, color='#4a2f1c')
t('34', 344, 372, 80)(f34); t('34a', 344, 430, 80)(lambda D: f34(D, 14))
# ================= 35 Vidrieras: talleres, andamio y rosetón
def panel35(f, c): return ('#4a78c8', '#eeb03c', '#cf4433', '#4f9a5a', '#8a62ae')[(c - f + 5) % 5]
def f35(D, alto=False):
    D.f(caja(-4, -94, 352, 620), '#b7ac9a', 0, tapa=False); r = random.Random(9)
    for f, y in enumerate(range(-94, 528, 30)): D.l(f'M-4 {y}H348', .5, '#6f665a'); [D.l(f'M{x + (f % 2) * 29} {y}v30', .5, '#6f665a') for x in range(-4, 350, 58)]
    [D.a(f'M{a} -94L{a + 40} -94L{b + 50} 90L{b} 90z', c, .22) for a, b, c in ((20, 0, 'oro'), (130, 120, 'agua'), (240, 250, 'rosa'))]
    for i in range(5): x = 36 + 68 * i; D.a(circ(x + 2, 42, 32, 31), '#6f665a', .5); D.f(circ(x, 38, 31), '#e9dfc6', 1.2); D.l(circ(x, 38, 25), .5)
    D.f(irregular(4, 76, 336, 42, 2, 8), '#a8794c', 1.2); D.r(irregular(4, 76, 336, 42, 2, 8), 2, 8, .32, largo=30, roto=.4, color='#5a3a22')
    D.f(irregular(3, 124, 338, 168, 1.6, 7), '#efe6d0', 1.4)
    for f in range(5):
        y = 129 + f * 31.6
        for k in range(f + 1): D.f(caja(136 - k * 31.6, y, 29, 29, 3), '#d8ccb0', .8)
        D.l(f'M168 {y + 14.5}h8m-4-4l5 4l-5 4', .8)
        for c in range(5): D.f(caja(181 + c * 31.6, y, 29, 29, 3), mezcla(panel35(f, c), '#f4ecd8', .62), .8)
    D.f(irregular(4, 299, 336, 38, 1.6, 7), '#8d8374', 1.1); [D.f(caja(66 + i * 38.6, 304, 34, 28, 3), '#cfc4ae', .7) for i in range(7)]; pon(D, 'rotos', 34, 318, 32)
    if alto: # el rosetón del rival, en pequeño
        D.f(irregular(4, 343, 336, 84, 1.6, 7), '#e4d9c0', 1.2)
        for f in range(5):
            y = 348.5 + f * 15
            for k in range(f + 1): D.f(caja(176 - k * 15, y, 13.4, 13.4, 2), '#d0c3a5', .5)
            for c in range(5): D.f(caja(204 + c * 15, y, 13.4, 13.4, 2), mezcla(panel35(f, c), '#e9dfc8', .66), .5)
t('35', 344, 344, 90)(f35); t('35a', 344, 430, 80)(lambda D: f35(D, True))
# ================= 36 La Comarca: mesa de mapas
@t('36', 344, 372, 80)
def _(D):
    D.f(caja(-4, -84, 352, 540), '#e6d3a4', 0, tapa=False); r = random.Random(3); [D.a(circ(r.uniform(0, 344), r.uniform(-70, 440), r.uniform(20, 60), r.uniform(14, 36)), '#d6bd86', .5) for _ in range(12)]
    [D.l(f'M{r.uniform(0, 300):.0f} {y}q14-16 28 0m-10-4q12-12 24 4', .45, '#a08a5a') for y in range(-60, 440, 46)]; [D.l(f'M{r.uniform(180, 320):.0f} {y}l5-12 5 12zm0 0v4', .45, '#a08a5a') for y in range(-40, 440, 52)]; [D.l(f'M{x} -84V456', .3, '#b89a68', .7) for x in range(24, 344, 60)]; [D.l(f'M-4 {y}H348', .3, '#b89a68', .7) for y in range(-60, 456, 60)]
    D.l('M-4 -30Q60 20 40 120T120 260T90 456', 1.6, '#8eb8c4', .7); pon(D, 'roseta', 316, 344, 40)
# ================= 37 Enjambre: el jardín
@t('37', 344, 372, 80)
def _(D):
    D.f(caja(-4, -84, 352, 540), '#8fb06c', 0, tapa=False); r = random.Random(12); [D.a(circ(r.uniform(0, 344), r.uniform(-80, 450), r.uniform(26, 60), r.uniform(18, 40)), r.choice(['#a5c27e', '#7da05e']), .6) for _ in range(20)]
    [D.mata(r.uniform(4, 340), r.uniform(-76, 450), r.uniform(6, 10), 4, .55, '#476b38') for _ in range(64)]
    for x, y, s0 in ((18, 14, 1), (326, 30, 1.1), (14, 350, 1.2), (330, 356, 1), (22, -46, 1.2), (322, -40, .9), (34, 428, 1), (300, 436, 1.2), (8, 180, .8), (338, 200, .8)):
        c = r.choice(['papel', 'oro', 'rosa', 'lila']); [D.f(circ(x + 8 * s0 * math.cos(math.radians(a)), y + 8 * s0 * math.sin(math.radians(a)), 5.4 * s0), c, .7) for a in range(0, 360, 72)]; D.f(circ(x, y, 4.4 * s0), 'naranja', .7)
    for x, y, a in ((60, 4, 20), (280, 2, -30), (56, 366, -20), (284, 372, 30)):
        with D.en(x, y, 1, a): D.f('M-24 0Q0 -16 24 0Q0 16 -24 0z', 'verde', .8); D.l('M-26 0H22M-8 0l6-6M4 0l6-6M-8 0l6 6M4 0l6 6', .5)
# ================= 38 Torres de Marfil: una isla entre nubes
@t('38', 344, 372, 80)
def _(D):
    D.f(caja(-4, -84, 352, 540), '#a9cbdc', 0, tapa=False); D.a('M-4 -84H348V20H-4z', '#7fa9c8', .8); [D.f(nube(x, y, a, b, 9, x), '#fffdf6', .8) for x, y, a, b in ((40, -40, 52, 18), (250, -56, 60, 20), (320, 6, 44, 14), (20, 30, 38, 13), (170, 6, 34, 11))]; [D.l(f'M{x} {y}q5-6 9 0q4-6 9 0', .8) for x, y in ((120, -30), (150, -44), (290, -20))]
    D.f('M2 358L14 392Q60 420 90 440L120 470H230L262 436Q300 420 330 390L342 358z', '#a8927a', 1.3); D.r('M200 362H342L330 390Q300 420 262 436L230 470H190z', 62, 9, .5); D.f(irregular(2, 50, 340, 316, 2.4, 9), '#93b070', 1.4)
    for f in range(5):
        for c in range(5): D.f(irregular(12 + c * 64.4, 58 + f * 60.4, 62, 58, 1, 3, f * 5 + c), '#efe6d2' if (f + c) % 2 else '#ddd0b4', .9)
    [D.mata(x, y, 6, 3, .5, '#4d6b3a') for x, y in ((8, 120), (338, 180), (7, 260), (337, 320), (100, 365), (240, 366))]; D.f(nube(40, 440, 70, 20, 9, 5), '#fffdf6', .8); D.f(nube(310, 452, 60, 18, 9, 6), '#fffdf6', .8)
# ================= 39 Siete Vidas: el callejón
def f39(D, b=0):
    D.f(caja(-4, -84, 352, 598), '#8d6a62', 0, tapa=False)
    for f, y in enumerate(range(-84, 262 + b, 14)): D.l(f'M-4 {y}H348', .4, '#5d3f3c'); [D.l(f'M{x + (f % 2) * 15} {y}v14', .4, '#5d3f3c') for x in range(-4, 350, 30)]
    D.a(f'M-4 -84H348V{262 + b}H-4z', '#3a3a5c', .42); D.a(f'M172 -84L30 {262 + b}H314z', '#f2dc8a', .22); D.f('M160 -84h24l8 14h-40z', 'carbon', .9); [D.f(caja(x, -70, 46, 54, 2), '#2f3b52', 1) for x in (30, 262)]; [D.l(f'M{x + 23} -70v54M{x} -43h46', .8) for x in (30, 262)]
    D.f(f'M-6 {258 + b}Q170 {252 + b} 350 {258 + b}V518H-6z', '#7a7478', 1.2); [D.l(d, .5, '#4a4745') for d in [f'M-4 {y + b}Q170 {y - 8 + b} 348 {y + b}' for y in (296, 342, 396, 440)] + [f'M60 {258 + b}L14 518', f'M170 {256 + b}V518', f'M280 {258 + b}L332 518']]; D.a(circ(260, 330 + b, 60, 16), '#5f7f94', .5)
t('39', 344, 372, 80)(f39); t('39a', 344, 430, 80)(lambda D: f39(D, 34))
# ================= 40 Pirotecnia: el cielo y la mecha de 35 casillas
def paso40(i, base=336, paso=66): f, c = divmod(i, 7); return 34 + 46 * (c if f % 2 == 0 else 6 - c), base - paso * f
def f40(D, z=0, base=336, paso=66, R0=17.5):
    D.f(caja(-4, -84, 352, 598), '#26304e', 0, tapa=False); D.a(f'M-4 {180 + z}H348V518H-4z', '#51466e', .8); D.a(f'M-4 {300 + z}H348V518H-4z', '#8a5668', .75); r = random.Random(8); [D.n(circ(r.uniform(4, 340), r.uniform(-80, 240), r.uniform(.5, 1.3)), 0, '#f7ecc8') for _ in range(110)]
    for x, y, c, R in ((60, -30, '#e8604a', 34), (270, -44, '#f2c84b', 38), (172, 10, '#8ec3cf', 26)): [D.l(f'M{x + R * .3 * math.cos(a)} {y + R * .3 * math.sin(a)}L{x + R * math.cos(a)} {y + R * math.sin(a)}', 1, c) for a in [i * 6.283 / 14 for i in range(14)]]
    x = -10
    for i in range(12): w = r.uniform(24, 40); hh = r.uniform(26, 70); D.n(caja(x, 372 + z - hh * .35, w, 100 + hh), .6, '#1f2238'); D.n(f'M{x - 2} {373 + z - hh * .35}l{w / 2 + 2} -12l{w / 2 + 2} 12z', .4, '#1f2238'); [D._rell(2, caja(x + 5 + q * 10, 386 + z - hh * .35 + b * 16, 5, 7), '#f2c84b') for q in range(int(w / 12)) for b in range(3) if r.random() < .55]; x += w
    p = [paso40(i, base, paso) for i in range(35)]; d = suave(p, False); D.l(d, 3.4); D.l(d, 2, '#c9a27a')
    for i, (a, b_) in enumerate(p): D.f(circ(a, b_, R0), '#5a4a78' if i > 3 and i % 5 == 0 else '#3b4568', 1, linea='#11131f')
t('40', 344, 372, 80)(f40); t('40a', 344, 430, 80)(lambda D: f40(D, 58, 394, 80, 20))

# ================= 41 Obsidiana: valle al atardecer, senda de la guerra y las dos ciudades
import cartas2 as K2
def f41(D, alto=False):
    D.f(caja(-4, -84, 352, 598), '#f3d9a6', 0, tapa=False); D.a('M-4 -84H348V20H-4z', '#d98a62', .85); D.a('M-4 -30H348V60H-4z', '#ecb57c', .6); D.f(circ(292, -22, 24), '#f6c65a', .9); D.f('M-4 40L36 -8L52 6L66 -6L108 40z', '#8d6a6a', 1); D.a('M36 -8L52 6L66 -6L72 4L58 16L46 12L34 14z', '#e8743a', 1); D.f(nube(54, -30, 26, 9, 9, 2), '#c9b0a8', .7)
    D.f('M-4 34Q90 20 180 32T348 26V514H-4z', '#c9c08a', .8); [K2.selva(D, x, y, k, c) for x, y, k, c in ((14, 60, .9, '#6f9a62'), (332, 56, 1, '#5f8f58'), (308, 44, .7, '#7ba66c'), (40, 46, .6, '#7ba66c'))]; D.a(irregular(16, 34, 312, 232, 6, 8), '#e6d6a6', .9)
    D.f(irregular(3, 3, 338, 24, 1.6, 9), '#a8744a', 1.1); D.l('M16 15H328', 1.4); [D.f(circ(172 + i * 17, 15, 4.6 if i % 3 else 6.6), ('#cc4236' if i % 3 == 0 and i else '#f4ead2'), .8) for i in range(-9, 10)]; pon(D, 'piramide', 11, 13, 1) if 0 else None
    D.f(irregular(3, 272, 338, 97, 1.8, 9), '#e9dcbc', 1.3); D.a('M6 300H338V303H6z', '#c9b083', .7)
    if alto: D.f(irregular(3, 374, 338, 54, 1.8, 9), '#dccaa2', 1.2)
    [D.mata(x, y, 6, 3, .5, '#6f7f3a') for x, y in ((20, 262), (326, 258), (10, 200), (334, 150))]
t('41', 344, 372, 80)(f41); t('41a', 344, 430, 80)(lambda D: f41(D, True))
# ================= 42 Abisal: tres aguas y la cubierta del barco
def f42(D, p=72, H=372):
    y0 = 3; D.f(caja(-4, -84, 352, 598), '#8fd0cf', 0, tapa=False); D.a('M-4 -84H348V-24H-4z', '#cfe6ea', 1); D.l('M-4 -24q8-5 16 0' + 't16 0' * 22, 1); [D.a(f'M{x} -24H{x + 26}L{x - 30} {p}H{x - 78}z', '#f4ffe9', .3) for x in (90, 200, 320)]; D.f(f'M-4 {y0 + p - 1}Q80 {y0 + p - 5} 172 {y0 + p}T348 {y0 + p - 2}V{y0 + 2 * p}H-4z', '#4f86ad', .9); D.f(f'M-4 {y0 + 2 * p - 1}Q90 {y0 + 2 * p + 3} 180 {y0 + 2 * p - 2}T348 {y0 + 2 * p}V514H-4z', '#33456f', .9); r = random.Random(4); [D.n(circ(r.uniform(2, 342), r.uniform(y0 + p, y0 + 3 * p), r.uniform(.4, 1)), 0, '#dff4f0') for _ in range(60)]
    for z in range(3): [D.f(caja(22 + c * 80.4, y0 + 2 + z * p, 78, p - 5, 6), ('#a9dcd6', '#5f94b8', '#3f5380')[z], .8, linea=('#3f8a8a', '#2b5677', '#1c2a4a')[z]) for c in range(4)]
    for x, y, q, k in ((9, -40, 'boya', 26),): pon(D, q, x + 8, y + 8, k)
    b = y0 + 3 * p + 1; D.f(f'M-6 {b}Q170 {b - 5} 350 {b}V514H-6z', '#a8744a', 1.2); [D.l(f'M-6 {y}Q170 {y - 3} 350 {y}', .5, '#5a3a22') for y in range(int(b) + 22, 514, 24)]; D.r(f'M-6 {b + 4}H350V514H-6z', 2, 13, .28, largo=26, roto=.4, color='#5a3a22'); [D.f(circ(x, b + 8, 2), '#5a4a3a', .5) for x in (10, 334)]
t('42', 344, 372, 80)(f42); t('42a', 344, 430, 80)(lambda D: f42(D, 84, 430))
# ================= 43 La Guerra del Desván: tarima, alfombra y casillas
HEX43 = [(q, r) for r in range(-3, 4) for q in range(-3, 4) if abs(q + r) <= 3]
ALF43 = [(-2, 2), (0, 2), (0, -2), (2, -2), (-3, 1), (3, -1), (-1, 0), (1, 0), (-1, -2), (1, 2)]
def f43(D, R=25, cy=184, a=44, b=326):
    D.f(caja(-4, -84, 352, 598), '#8d6440', 0, tapa=False); r = random.Random(6)
    for i, x in enumerate(range(-4, 350, 44)): D.f(caja(x, -84, 44, 598), ('#96683f', '#8a5f3a', '#9f7046')[i % 3], .8); [D.l(f'M{x} {y}h44', .7) for y in range(-60 + (i * 53) % 90, 514, 120)]; [D.l(f'M{x + r.uniform(8, 36):.0f} {y}q3 {r.uniform(20, 40):.0f} 0 {r.uniform(40, 70):.0f}', .35, '#4a2f1c') for y in range(-80, 480, 80)]
    D.a(f'M210 -84L344 -84V{cy}L120 {cy + 170}z', '#cfe0f4', .2); D.f(irregular(172 - R * 6.5, cy - R * 5.9, R * 13, R * 11.8, 3, 9), '#7d3a4a', 1.2); D.l(irregular(172 - R * 6.3, cy - R * 5.7, R * 12.6, R * 11.4, 2, 9), 1.1, '#e2b04a')
    for q, s0 in HEX43:
        x, y = 172 + R * 1.732 * (q + s0 / 2), cy + R * 1.5 * s0; D.f(poli([(x + R * .97 * math.sin(math.radians(60 * i)), y - R * .97 * math.cos(math.radians(60 * i))) for i in range(6)]), '#ecd9b0' if (q - s0) % 3 else '#e0c896', .9)
    [D.f(irregular(3, y, 338, h, 1.6, 9), '#5a4030', 1.2) for y, h in ((3, a - 6), (b, a + 2))]
t('43', 344, 372, 80)(f43); t('43a', 344, 430, 80)(lambda D: f43(D, 28, 213, 54, 372))
# ================= 44 La Posada Yokai: el valle de noche y las dos posadas (las mismas medidas que js/auto/posada.js)
def f44(D, H=372, ch=45, tj=24, fh=33):
    y0 = 3 + 5 * ch + 4 * 1.8 + 3; D.f(caja(-4, -84, 352, 598), '#4a5a86', 0, tapa=False); D.a('M-4 -84H348V-30H-4z', '#2f3b66', .9); D.a('M-4 -34H348V20H-4z', '#7a6a94', .6); r = random.Random(5); [D.n(circ(r.uniform(3, 341), r.uniform(-82, -20), r.uniform(.5, 1.3)), 0, '#fff7d8') for _ in range(46)]
    D.f(circ(286, -44, 19), '#fbf0c8', .9); D.f(nube(258, -30, 30, 7, 9, 2), '#8f9cc0', .5); import cartas3 as K3; K3.fuji(D, 84, 6, 1.9, '#5d6494'); D.f('M-4 2Q80 -12 180 0T348 -4V514H-4z', '#33506a', .8); [D.l(f'M{x} -2l0 -12', 1.2, '#1f3040') or D.f(f'M{x} {-24}l-6 14h12z', '#2f5a56', .7) for x in (8, 20, 150, 330, 342, 318)]
    D.a(caja(-4, 0, 352, y0), '#2b3f58', .8); D.f(f'M-4 {y0 - 2}Q90 {y0 - 6} 180 {y0 - 2}T348 {y0 - 3}V514H-4z', '#4f6a5c', .8); D.a(f'M-4 {H - 14}H348V514H-4z', '#3b5148', .8)
    yb = y0 + tj + 3 * fh
    for lado in (0, 1):
        x = 36 if lado == 0 else 176; ex = 3 if lado == 0 else 310; D.f(caja(x - 3, y0 + tj - 2, 138, 3 * fh + 4), '#8a5f3a', 1.2)
        for f in range(3):
            for c in range(4): a, b = x + c * 33 + 1, y0 + tj + f * fh + 1; D.f(caja(a, b, 31, fh - 3), '#2f3148', .8); D.a(caja(a + 1, b + 1, 29, fh - 5), '#54587c', .55); D.l(f'M{a + 15.5} {b}v{fh - 3}M{a} {b + (fh - 3) / 2}h31', .35, '#8a8fb4')
        D.f(caja(x - 6, yb, 144, 6), '#b9b0a0', .9); cx = x + 66; D.f(f'M{cx - 76} {y0 + tj + 1}Q{cx - 58} {y0 + tj - 4} {cx - 50} {y0 + 3}H{cx + 50}Q{cx + 58} {y0 + tj - 4} {cx + 76} {y0 + tj + 1}Q{cx} {y0 + tj - 5} {cx - 76} {y0 + tj + 1}z', '#3f5078', 1.3); [D.l(f'M{cx + q * 9} {y0 + 4}L{cx + q * 13.2:.0f} {y0 + tj - 4}', .5) for q in range(-5, 6)]; D.f(caja(cx - 52, y0, 104, 5), '#2f3b5c', 1)
        g = yb - fh; D.f(f'M{ex - 1} {g - 2}Q{ex + 15} {g - 10} {ex + 32} {g - 2}V{g + 3}H{ex - 1}z', '#3f5078', 1); D.l(f'M{ex + 2} {g + 2}V{yb}M{ex + 29} {g + 2}V{yb}', 1.6); D.a(caja(ex + 3, g + 3, 26, fh - 4), '#f3c86a', .55); D.f(caja(ex - 1, yb - 1, 33, 6), '#a8744a', .9)
        px = ex + 15; D.l(f'M{px} {g - 8}Q{px + (4 if lado else -4)} {g - 26} {px} {g - 40}', 2.6); D.l(f'M{px} {g - 8}Q{px + (4 if lado else -4)} {g - 26} {px} {g - 40}', 1.3, '#7c5636'); [D.f(nube(px + a, g - 42 + b, q, q * .7, 8, a), c, .7) for a, b, q, c in ((-6, 4, 9, '#e59ab4'), (7, 2, 9, '#d98aa8'), (0, -6, 10, '#f4b8c8'))]
    D.f(f'M-4 {yb + 22}Q60 {yb + 14} 120 {yb + 26}T260 {yb + 24}T348 {yb + 20}V514H-4z', '#5f8fa8', .9); [D.f(circ(x, yb + y, a, b), '#a8a294', .8) for x, y, a, b in ((30, 20, 10, 5), (150, 26, 12, 6), (300, 20, 11, 5))]; [D.f(circ(x, yb + y, 8, 3.4), '#7fae5c', .7) for x, y in ((70, 44), (210, 40), (270, 56))]
t('44', 344, 372, 80)(f44); t('44a', 344, 430, 80)(lambda D: f44(D, 430, 50.4, 30, 42))
