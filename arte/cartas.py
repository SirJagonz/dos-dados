"""Cartas y losetas de los juegos de mesa (33-40). X[clave] = (ancho, alto, función); salen en img/c/clave.webp"""
from pluma import *
import motivos1 as A, motivos2 as B, motivos3 as C3
from motivos1 import pino, arbol, casa
S = {**A.M, **B.M, **C3.M}; X = {}
def x(k, w, h):
    def d(f): X[k] = (w, h, f); return f
    return d
def pon(D, n, x, y, w, rot=0, fx=1):
    with D.en(x, y, w / 100, rot, fx):
        with D.en(-50, -50): S[n](D)
def estrellas(D, W, H, n, sem=1, color='#f7ecc8'):
    r = random.Random(sem); [D.n(circ(r.uniform(3, W - 3), r.uniform(3, H - 3), r.uniform(.5, 1.1)), 0, color) for _ in range(n)]

# ================= gatos: cabeza y busto con accesorios
def cabeza(D, x, y, k=1, c='naranja', pat='', ojos='oro', gesto='', fx=1, rot=0):
    o = mezcla(c, 'tinta', 0) if False else mezcla(c, '#3a2a20', .38)
    with D.en(x, y, k, rot, fx):
        d = 'M-25 -4L-24 -35L-9 -24Q0 -27 9 -24L24 -35L25 -4Q28 17 0 20Q-28 17 -25 -4z'; D.f(d, c, 1.1); D.f('M-20 -26L-19 -14L-12 -19z', 'rosa', .6); D.f('M20 -26L19 -14L12 -19z', 'rosa', .6)
        if 'r' in pat: D.l('M-6 -23l2 9M0 -24v11M6 -23l-2 9M-24 2l8 1M-23 8l8-1M24 2l-8 1M23 8l-8-1', 1.1, o)
        if 'p' in pat: D.a('M2 -24L9 -24L24 -34L25 -4Q22 4 12 4Q2 2 2 -10z', o, .9)
        if 'b' in pat: D.a('M0 -10Q6 4 18 6Q14 19 0 20Q-14 19 -18 6Q-6 4 0 -10z', '#fffdf6', 1)
        if gesto == 'z': D.l('M-15 -5q6 5 12 0M3 -5q6 5 12 0', 1.1)
        elif gesto == 'm': D.l('M-16 -11l12 5M16 -11l-12 5', 1.3); [D.f(circ(a, -3, 5, 4.6), ojos, .6) for a in (-9.5, 9.5)]; [D.n(circ(a, -3, 1.4, 3.6), 0) for a in (-9.5, 9.5)]
        elif gesto == 'g': [D.f(circ(a, -4, 7, 7.4), ojos, .7) for a in (-9.5, 9.5)]; [D.n(circ(a, -4, 3.6, 4.6), 0) for a in (-9.5, 9.5)]; [D.n(circ(a + 1.6, -6, 1.1), 0, '#fff') for a in (-9.5, 9.5)]
        else: [D.f(circ(a, -4, 5.6, 6), ojos, .6) for a in (-9.5, 9.5)]; [D.n(circ(a, -4, 1.6, 4.6), 0) for a in (-9.5, 9.5)]
        D.f('M-3.4 4h6.8l-3.4 4.4z', 'rosa', .7); D.l('M0 8.4Q-4 14 -9 10.5M0 8.4Q4 14 9 10.5', .8); D.l('M-14 7l-17-3M-14 10l-16 4M14 7l17-3M14 10l16 4', .45)
def busto(D, x, y, k=1, c='naranja', ropa=None, alto=46, pecho=None):
    with D.en(x, y, k):
        D.f(f'M-24 {alto}Q-28 22 -13 14H13Q28 22 24 {alto}z', ropa or c, 1.1); D.r(f'M8 14H13Q28 22 24 {alto}H12z', 62, 5, .45)
        if pecho: D.f(f'M-9 14H9Q12 30 7 {alto}H-7Q-12 30 -9 14z', pecho, .7)
def cola(D, x, y, k=1, c='naranja', fx=1):
    with D.en(x, y, k, 0, fx): D.l('M0 0Q22 -2 20 -22Q18 -34 28 -40', 5.6); D.l('M0 0Q22 -2 20 -22Q18 -34 28 -40', 3.6, C.get(c, c))
def zarpa(D, x, y, c='naranja', k=1): 
    with D.en(x, y, k): D.f(circ(0, 0, 6.6, 5.8), c, .9); D.l('M-2.4 1.6v3.4M1.6 1.8v3.4', .6)

W, H = 120, 72
def fondo(D, b):
    if b == 0: # puerto
        D.f(caja(-2, -2, W + 4, H + 4), '#cfe2e2', 0, tapa=False); D.a('M-2 44H122V76H-2z', '#5f9fb3', .9); D.l('M0 45H120', .7); D.l('M4 52q5-4 10 0t10 0M88 56q5-4 10 0t10 0M92 49q4-3 8 0', .5, '#2b6177')
        D.f('M8 44l4 6h20l4-6z', 'pardo', .7); D.l('M22 44V16', .9); D.f('M23 18L38 40H23z', 'crema', .7); D.f('M21 22L10 40H21z', 'crema', .7); D.f('M96 44V22h10v22z', 'rojo', .7); D.f('M94 22h14l-7-9z', 'carbon', .7); D.a('M96 30h10v6h-10z', '#fffdf6', 1)
    elif b == 1: # azotea
        D.f(caja(-2, -2, W + 4, H + 4), '#3a4a70', 0, tapa=False); D.a('M-2 30H122V76H-2z', '#6a5a80', .6); estrellas(D, W, 34, 18, 4); D.f(circ(98, 17, 11), '#f6e7b0', .7)
        D.f('M-2 76V52L16 40L36 54V76z', '#7a4a4a', .8); D.f('M84 76V50L104 38L124 52V76z', '#6a4458', .8); D.f('M8 44V32h9v7z', '#8a5a50', .7); D.l('M2 58h30M4 64h30M88 58h30M88 64h30', .4); D.f(caja(100, 56, 7, 8), 'oro', .5)
    elif b == 2: # cementerio
        D.f(caja(-2, -2, W + 4, H + 4), '#8fa39a', 0, tapa=False); D.a('M-2 -2H122V26H-2z', '#5d7480', .7); D.f(circ(20, 16, 9), '#eef0dc', .6); D.f('M-2 50Q60 40 122 52V76H-2z', '#5f7a5f', .8); D.f('M8 56V42q6-7 12 0v14z', 'gris', .8); D.f('M98 60V40q8-9 16 0v20z', 'gris', .8); D.l('M106 40v10M102 44h8', .7); D.l('M84 50V24M84 34l-8-8M84 30l8-9M76 26l-5 0M92 21l1-6', 1.1); D.a(nube(60, 62, 60, 7, 9), '#dfe6dc', .55)
    elif b == 3: # convento
        D.f(caja(-2, -2, W + 4, H + 4), '#ead8b4', 0, tapa=False); [D.f(f'M{a} 76V34Q{a + 13} 10 {a + 26} 34V76z', '#bcd6d8', .9) for a in (2, 92)]; D.a('M2 60H28V76H2zM92 60H118V76H92z', '#84a860', .8); D.l('M34 -2V76M88 -2V76', .5); D.r('M106 14Q118 24 118 34V76H110z', 62, 5, .35)
    else: # callejón
        D.f(caja(-2, -2, W + 4, H + 4), '#b98a6a', 0, tapa=False); [D.l(f'M0 {q}H120', .35, '#6b4433') for q in range(6, 62, 9)]; [D.l(f'M{(i * 17 + (q % 2) * 8)} {6 + q * 9}v9', .35, '#6b4433') for i in range(8) for q in range(6)]; D.f('M-2 60H122V76H-2z', '#8b8378', .8)
def g(n, b):
    def d(f):
        def q(D):
            fondo(D, b); k = 1 if n == 0 else .8 if n in (8, 14, 15, 20, 24, 26) else .86
            with D.en(60, 73, k):
                with D.en(-60, -73): f(D)
        X[f'g{n:02d}'] = (W, H, q); return f
    return d
CX, CY = 60, 36
@g(0, 4)
def _(D): D.f(circ(60, 62, 40, 9), 'gris', 1); D.f(circ(60, 60, 30, 6), 'papel', .7); D.f('M26 44L10 34L14 46L8 56L26 50z', 'hueso', 1); D.l('M26 47H86', 2); [D.l(f'M{q} 47l-5-13M{q} 47l-5 12', 1.3) for q in range(38, 82, 9)]; D.f('M82 30Q108 30 112 46Q106 60 82 60Q90 46 82 30z', 'hueso', 1.1); D.l('M98 40l6 6M104 40l-6 6', .9); D.l('M104 54q-6 1-8-2', .6)
@g(1, 4)
def _(D): cola(D, 74, 66, .7, '#e8c79a'); busto(D, 60, 34, .84, '#e8c79a', alto=48, pecho='papel'); cabeza(D, 60, 34, 1.05, '#e8c79a', 'r', 'agua', 'g'); zarpa(D, 40, 62, '#e8c79a', .8); D.f(circ(28, 62, 9), 'rojo', .9); D.l('M20 60q8-4 16 2M24 69q2-8 10-12M28 71Q18 76 8 70', .6)
@g(2, 4)
def _(D): D.f('M8 74V38H40V74z', 'plomo', 1); D.f('M4 38Q24 28 44 38z', 'gris', .9); D.l('M16 42V74M24 42V74M32 42V74', .6); cola(D, 86, 70, .8, '#d9a77a', 1); busto(D, 70, 34, .95, '#efe0c4', alto=44); D.a('M80 48Q92 56 90 76H76z', '#b8683a', .9); cabeza(D, 70, 30, 1, '#efe0c4', 'p', 'menta'); D.a('M46 2L48 26L58 8z', '#4a4745', .55)
@g(3, 0)
def _(D): busto(D, 60, 36, 1, 'naranja', 'papel', 42); D.l('M38 58h44M36 66h48', 1.4, '#3f6fae'); D.f('M50 50L60 66L70 50z', 'azul', .8); cabeza(D, 60, 34, 1, 'naranja', 'rb', 'menta', 'g'); D.f('M40 14Q44 0 60 0Q76 0 80 14Q60 20 40 14z', 'papel', 1); D.f('M38 13Q60 20 82 13V18Q60 25 38 18z', 'azul', .8)
@g(4, 0)
def _(D): busto(D, 52, 34, 1, 'gris', 'azul', 44); D.f('M40 50H64V80H40z', 'papel', .8); cabeza(D, 52, 32, 1, 'gris', 'b', 'oro'); D.f('M28 10Q52 -8 76 10Q72 16 52 12Q32 16 28 10z', 'rojo', .9); D.f('M72 9l12-5-2 10z', 'rojo', .7)
@g(5, 0)
def _(D): busto(D, 58, 34, 1.18, 'pardo', 'papel', 40); D.l('M30 56h56M28 64h60M30 72h56', 2.4, '#c8402f'); cabeza(D, 58, 32, 1.08, 'pardo', 'r', 'oro', 'm'); D.f('M36 8Q58 -4 80 8L78 14Q58 6 38 14z', 'carbon', .9); zarpa(D, 96, 54, 'pardo', 1.2); D.l('M98 60L110 28', 3); D.l('M98 60L110 28', 1.6, '#c9a27a'); D.f('M102 30Q112 14 120 30L114 26L110 32z', 'plomo', .9)
@g(6, 0)
def _(D): D.f(caja(4, 44, 34, 30), 'pardo', 1); D.l('M4 54h34M4 64h34M14 44v30', .5); D.f(caja(86, 50, 32, 24), 'pardo', 1); D.l('M86 50L118 74M118 50L86 74', .6); busto(D, 62, 34, 1, 'carbon', '#3f6f56', 44); cabeza(D, 62, 32, 1, 'plomo', '', 'oro', 'm'); D.f('M37 22Q62 14 87 22L86 34Q74 38 62 32Q50 38 38 34z', 'carbon', .8); [D.f(circ(62 + a, 28, 5, 5), 'oro', .5) for a in (-10, 10)]; [D.n(circ(62 + a, 28, 1.4, 4), 0) for a in (-10, 10)]; D.f('M34 14Q62 0 90 14Q76 18 62 14Q48 18 34 14z', 'cuero', .9); D.f('M44 12Q48 -4 62 -4Q76 -4 80 12z', 'cuero', .9)
@g(7, 0)
def _(D): cabeza(D, 60, 28, .96, '#e8a45a', 'rb', 'menta', 'g'); D.f('M30 40H90Q98 56 90 76H30Q22 56 30 40z', 'pardo', 1.2); D.l('M44 40Q40 58 44 76M60 40V76M76 40Q80 58 76 76', .6); D.f('M27 44H93L95 51H25z', 'plomo', .8); D.f('M26 64H94L93 71H27z', 'plomo', .8); zarpa(D, 44, 41, '#e8a45a'); zarpa(D, 76, 41, '#e8a45a'); D.r('M76 40H90Q98 56 90 76H76z', 62, 5, .4)
@g(8, 0)
def _(D): busto(D, 58, 34, 1.15, '#e8a45a', 'vino', 40); D.f('M46 48H70L66 78H50z', 'crema', .8); [D.f(circ(44 - i, 56 + i * 9, 2.2), 'oro', .6) for i in range(2)]; [D.f(circ(74 + i, 56 + i * 9, 2.2), 'oro', .6) for i in range(2)]; cabeza(D, 58, 34, 1.06, '#e8a45a', 'rb', 'menta', 'm'); D.f('M24 16Q30 2 58 -1Q88 2 94 16Q76 8 58 12Q40 8 24 16z', 'carbon', 1.1); D.l('M28 13Q58 -2 90 13', .9, '#f2c84b'); D.f('M84 8Q104 -10 112 6Q98 4 92 14z', 'rojo', .9); D.l('M104 72V50', 2.2); D.l('M104 52Q104 38 112 40Q118 46 110 52', 2); D.f('M98 62h12v14H98z', 'oro', .9)
@g(9, 1)
def _(D): D.f('M40 76V54H80V76z', '#a45a48', 1); D.f('M36 48H84V56H36z', '#c47a5a', 1); D.l('M40 64H80M54 56v8M68 56v8M48 64v12M62 64v12', .5); cola(D, 70, 48, .7, '#5a6478'); busto(D, 58, 26, .72, '#5a6478', alto=32); cabeza(D, 58, 24, .82, '#7a879c', 'r', 'oro', 'g'); D.f('M66 22L94 12L97 19L69 28z', 'oro', .9); D.f('M92 10L104 6L108 16L96 21z', 'ocre', .9)
@g(10, 1)
def _(D): D.l('M-2 62Q60 68 122 58', 1.5, '#e8dcc0'); cola(D, 74, 54, .85, 'crema'); D.f('M42 64Q40 44 58 42Q78 42 78 64L74 65Q72 56 66 56V65H60V56Q50 56 48 65z', 'crema', 1); D.f('M44 44Q60 38 77 46L75 52Q60 46 45 51z', 'rosa', .7); cabeza(D, 46, 30, .82, 'crema', 'p', 'menta'); D.l('M84 58Q90 40 88 20', 1.4); D.f('M64 22Q70 0 90 2Q110 4 112 24Q104 18 100 23Q94 17 88 22Q82 16 76 22Q70 17 64 22z', 'rojo', 1); D.l('M88 2Q78 10 76 22M90 2Q100 10 100 23', .6)
@g(11, 1)
def _(D): D.f('M72 -4H84V78H72z', 'plomo', 1); D.l('M72 18h12M72 46h12', .8); cola(D, 40, 66, .8, '#d98a4a', -1); D.f('M46 74Q34 56 44 42Q56 34 72 40L82 34L84 42L72 52Q66 56 66 62L82 62L82 70L64 72z', '#d98a4a', 1.1); D.l('M46 54l10 2M45 62l10 0', 1, '#7c4a26'); cabeza(D, 50, 28, .84, '#d98a4a', 'r', 'menta', 'm', rot=8); D.l('M92 26l12 8M91 33l13 9M90 41l12 8', 1.4, '#f3e6c6')
@g(12, 1)
def _(D): busto(D, 60, 34, 1.12, 'plomo', 'carbon', 40); cabeza(D, 60, 33, 1.16, 'plomo', 'r', 'oro', 'm'); D.n('M62 22Q76 18 84 24Q84 36 73 37Q63 35 62 22z'); D.l('M35 14Q56 12 88 30', 1.8); D.l('M44 40l-7 11M40 41l8 9', .8, '#8d3240'); D.f('M50 50L60 57L70 50L66 62H54z', 'rojo', .8); D.a('M33 -4L38 8L46 2z', '#3a4a70', 1); D.l('M34 2l5 6 6-5', .9)
@g(13, 1)
def _(D): D.f('M34 78V26H86V78z', '#a45a48', 1.2); D.f('M28 18H92V30H28z', '#c47a5a', 1.2); D.l('M34 40h52M34 52h52M34 64h52M50 30v10M68 30v10M42 40v12M60 40v12M78 40v12M50 52v12M68 52v12M42 64v14M60 64v14', .5); D.f(nube(52, 6, 20, 9, 8, 3), 'gris', .8); D.f(nube(78, 0, 18, 8, 8, 4), 'gris', .7); D.n(caja(44, 40, 32, 22, 4)); [D.f(circ(a, 51, 5.4, 5.4), 'oro', .4) for a in (53, 67)]; [D.n(circ(a, 51, 1.4, 4.4), 0) for a in (53, 67)]; D.r('M70 30H86V78H74z', 62, 5, .45)
@g(14, 1)
def _(D): D.f('M22 78Q30 46 50 44H72Q92 46 100 78z', 'vino', 1.1); D.a('M40 46Q60 56 82 46L84 54Q60 64 38 54z', '#fffdf6', 1); D.l('M40 46Q60 56 82 46L84 54Q60 64 38 54z', .9); D.n('M50 52l1 4M60 54v4M71 52l-1 4', .5); cabeza(D, 61, 32, 1.06, '#f4ead2', '', 'agua', ''); D.f('M40 10L36 -10L49 0L61 -14L73 0L86 -10L82 10Q61 3 40 10z', 'oro', 1.1); D.f(circ(61, 0, 2.8), 'rojo', .6); D.l('M78 40l3 5', .5)
@g(15, 2)
def _(D): busto(D, 58, 34, 1, 'carbon', 'cuero', 44); cabeza(D, 58, 34, 1, '#6a6560', 'b', 'oro'); D.f('M30 16H86V21H30z', 'carbon', .9); D.f('M42 16V-2H74V16z', 'carbon', .9); D.a('M42 10H74V15H42z', 'vino', 1); D.l('M96 76V26', 2.6); D.l('M96 76V26', 1.4, '#a8794c'); D.f('M88 26H104V12Q96 2 88 12z', 'gris', 1); zarpa(D, 95, 52, '#6a6560', 1.1)
@g(16, 2)
def _(D): D.n('M24 80Q30 40 46 40Q32 26 38 2L52 12Q60 9 68 12L82 2Q88 26 74 40Q90 40 96 80z', 1.4); [D.f(circ(a, 24, 6.4, 5), '#f2ef8a', .4) for a in (50, 70)]; [D.n(circ(a, 24, 1.4, 4.2), 0) for a in (50, 70)]; D.l('M46 33Q60 42 74 33', .9, '#e8e2d2'); D.l('M52 35l2 4 2-3M64 36l2 3 2-4', .6, '#e8e2d2'); D.l('M94 70Q114 66 108 46Q104 36 114 28', 3.8); D.l('M20 60l-10 4M22 66l-10 7M98 58l6 10', .6)
@g(17, 2)
def _(D): busto(D, 60, 28, 1.05, '#b7a3cb', 'malva', 46); cabeza(D, 60, 26, .98, '#cdbdd8', '', 'oro', 'z'); D.f('M34 14Q60 -10 86 14Q84 19 60 12Q36 19 34 14z', 'malva', .9); D.f(circ(60, 6, 3), 'oro', .6); D.f(circ(60, 60, 15), '#bfe3e0', 1.1); D.l('M50 56q4-8 12-8', .9, '#fff'); D.l('M54 64q4-6 8 0t6-2', .7, '#85699c'); zarpa(D, 42, 62, '#cdbdd8', 1.1); zarpa(D, 78, 62, '#cdbdd8', 1.1); [D.l(f'M{a} {b}l0-6M{a - 3} {b - 3}h6', .6, '#fff8d8') for a, b in ((30, 36), (92, 30), (98, 50))]
@g(18, 2)
def _(D): busto(D, 52, 34, 1.1, 'plomo', '#4b5f55', 42); cabeza(D, 52, 33, 1.05, '#8a8f94', 'p', 'oro', 'm'); D.f('M24 40Q52 54 80 40L82 50Q52 62 22 50z', '#3a4a44', .9); pon(D, 'cuervo', 94, 30, 50, 0, -1)
@g(19, 2)
def _(D): D.f('M22 78V34H98V78z', 'piedra', 1.2); D.f('M14 34L60 6L106 34z', 'gris', 1.2); D.f('M30 40h9v38h-9zM81 40h9v38h-9z', 'papel', .9); D.n('M46 78V52Q60 38 74 52V78z'); [D.f(circ(a, 60, 4.6), 'oro', .3) for a in (54, 66)]; [D.n(circ(a, 60, 1.2, 3.6), 0) for a in (54, 66)]; cabeza(D, 60, 24, .3, 'gris', '', 'gris', 'z'); D.r('M74 34H98V78H86z', 62, 5, .45); D.l('M16 78Q20 60 14 50M104 78Q100 66 108 56', 1, '#3f6f56')
@g(20, 2)
def _(D): busto(D, 60, 36, 1.12, 'papel', 'noche', 40); D.f('M48 50L60 78L72 50Q60 58 48 50z', 'papel', .8); D.f('M52 52L60 57L68 52V62L60 57L52 62z', 'rojo', .8); cabeza(D, 60, 34, 1.08, '#f0e9da', '', 'oro', ''); D.f(circ(70.5, 29.6, 8.4), None, 1, tapa=False); D.l('M78 34Q86 46 80 58', .6); D.n('M60 42Q46 36 34 44Q30 48 26 42Q28 54 42 51Q54 50 60 45Q66 50 78 51Q92 54 94 42Q90 48 86 44Q74 36 60 42z', .6); D.f('M32 12H88V17H32z', 'carbon', .9); D.f('M42 12V-12H78V12z', 'carbon', .9); D.a('M42 4H78V11H42z', 'vino', 1)
def toca(D, x, y, k, c='carbon', f='papel'): # velo de monja: detrás y banda
    with D.en(x, y, k): D.f('M-34 44Q-40 -10 -26 -28Q0 -46 26 -28Q40 -10 34 44Q20 30 0 30Q-20 30 -34 44z', c, 1.1)
@g(21, 3)
def _(D): toca(D, 60, 36, 1); busto(D, 60, 36, .9, 'papel', 'plomo', 48); D.f('M42 48Q60 62 78 48L80 56Q60 72 40 56z', 'papel', .8); cabeza(D, 60, 36, .92, '#e8c79a', 'r', 'agua', 'g'); D.f('M38 16Q60 4 82 16L80 23Q60 13 40 23z', 'papel', .9); D.l('M60 66v10M56 70h8', 1, '#e2b04a')
@g(22, 3)
def _(D): D.l('M82 -4V14', 1.8); D.f('M58 54Q66 46 66 30Q68 12 82 12Q96 12 98 30Q98 46 106 54z', 'oro', 1.2); D.f(circ(82, 58, 5), 'ocre', .9); D.r('M88 14Q98 18 98 30Q98 46 106 54H92z', 62, 5, .45); D.l('M62 48H102', .6); D.l('M50 8L78 -2', 1.6, '#c9a27a'); toca(D, 38, 38, .86); busto(D, 38, 38, .8, 'papel', 'plomo', 50); cabeza(D, 38, 38, .8, '#d9a06a', 'b', 'menta', ''); D.f('M19 20Q38 10 57 20L55 26Q38 17 21 26z', 'papel', .8); D.l('M110 26q5 6 0 14M55 20q-3 4 0 9', .8)
@g(23, 3)
def _(D): busto(D, 48, 34, 1, 'crema', 'papel', 44); D.l('M44 54v4M44 62v4', 1.2); cabeza(D, 48, 34, .98, '#f1d9a8', 'r', 'menta', 'z'); D.f('M30 14Q22 -2 36 -4Q42 -14 52 -8Q66 -12 68 0Q74 10 66 15Q48 9 30 14z', 'papel', 1); D.f('M31 12Q48 7 66 13L65 20Q48 14 32 19z', 'papel', .8); D.f('M74 50H114Q114 74 94 76Q74 74 74 50z', 'carbon', 1.1); D.f(circ(94, 50, 20, 4.6), '#e2803a', .8); D.l('M86 40q-4-8 2-12M96 40q-4-9 3-14M105 41q-3-7 2-10', .8, '#fffdf6'); D.l('M70 60L92 48', 1.8, '#a8794c')
@g(24, 3)
def _(D): D.f('M20 80Q18 40 44 38H76Q102 40 100 80z', 'cuero', 1.2); D.r('M76 38Q102 40 100 80H86z', 62, 5, .45); D.l('M20 66Q60 76 100 66', 1.8, '#e8dcc0'); D.l('M64 71l2 12M70 70l4 10', 1, '#e8dcc0'); cabeza(D, 60, 30, 1.18, '#e9a765', 'rb', 'menta', 'z'); D.f('M36 -2Q60 -18 84 -2Q82 8 74 4Q60 -4 46 4Q38 8 36 -2z', 'cuero', .9); D.f('M28 44Q60 58 92 44L88 52Q60 64 32 52z', 'cuero', .9)
@g(25, 3)
def _(D): cabeza(D, 60, 30, .96, '#f4ead2', 'p', 'agua', 'z'); D.f('M22 46H98L88 78H32z', '#d8ab62', 1.2); [D.l(f'M{24 + q} {54 + q * .7}H{96 - q}', .7) for q in (0, 6, 12)]; [D.l(f'M{q} 46L{q + (60 - q) * .16} 78', .6) for q in range(30, 98, 8)]; D.f('M18 40Q60 50 102 40L102 48Q60 58 18 48z', '#c48f48', 1); zarpa(D, 48, 43, '#f4ead2'); zarpa(D, 73, 43, '#f4ead2'); D.f('M88 42l12-8 2 9 9 2-10 6z', 'rojo', .7)
@g(26, 3)
def _(D): [D.l(f'M60 34L{60 + 70 * math.cos(math.radians(a))} {34 + 70 * math.sin(math.radians(a))}', .7, '#e2b04a') for a in range(8, 360, 20)]; toca(D, 60, 36, 1.12, 'noche'); busto(D, 60, 36, 1.02, 'papel', 'noche', 44); D.f('M40 50Q60 66 80 50L84 60Q60 78 36 60z', 'papel', .9); cabeza(D, 60, 35, 1.02, '#efe6d6', 'b', 'agua', ''); D.f('M36 14Q60 0 84 14L82 22Q60 10 38 22z', 'papel', .9); D.l('M60 62v14M54 67h12', 1.8, '#c98a2a'); D.f('M50 2L60 -10L70 2Q60 -2 50 2z', 'oro', .8); D.l('M102 78V16', 2.4); D.l('M102 78V16', 1.2, '#e2b04a'); D.l('M102 18Q102 2 113 6Q119 14 109 18', 2.2, '#e2b04a')
@x('g_dorso', W, H)
def _(D): D.f(caja(-2, -2, W + 4, H + 4), '#4a5a86', 0, tapa=False); D.r(caja(-2, -2, W + 4, H + 4), 45, 7, .4, color='#2f3b60'); D.f(circ(60, 36, 25), '#f2c84b', 1); D.f(circ(60, 43, 9, 8), 'carbon', .8); [D.f(circ(60 + a, 43 + b, 4.4, 5.2), 'carbon', .7) for a, b in ((-13, -7), (-5, -14), (5, -14), (13, -7))]

# ================= La Corte del Bosque: 10 animales por 3 cortes (72 x 100)
CORTE = [('#5b6fa8', '#cfd8ec', 'luna_'), ('#d9962e', '#f6e3b4', 'miel_'), ('#5b8a4f', '#d8e4bf', 'musgo_')]
def simbolo(D, k, x, y, w):
    with D.en(x, y, w / 20):
        if k == 0: D.f('M4 -9Q-9 -8 -9 1Q-8 10 4 9Q-3 5 -3 0Q-3 -6 4 -9z', '#5b6fa8', .8)
        elif k == 1: D.f('M0 -10Q9 1 8 5Q6 11 0 11Q-6 11 -8 5Q-9 1 0 -10z', '#e5a02c', .8); D.l('M-4 4q0 4 3 4', .6, '#fff')
        else: D.f('M-8 8Q-10 -8 9 -9Q10 8 -8 8z', '#5b8a4f', .8); D.l('M-9 10Q-2 2 5 -5', .6)
def ropa(D, c, cuello='papel'): D.f('M8 102Q8 74 26 68H46Q64 74 64 102z', c, 1.1); D.r('M44 68H46Q64 74 64 102H50z', 62, 5, .45); (D.f('M20 70Q36 82 52 70L54 77Q36 90 18 77z', cuello, .8) if cuello else None)
def ojo2(D, x, y, r=2.2): D.n(circ(x, y, r)); D.n(circ(x + r * .3, y - r * .4, r * .34), 0, '#fff')
def raton(D, c): ropa(D, c); D.f(circ(18, 34, 13), '#b8a898', 1); D.f(circ(18, 35, 8), 'rosa', .6); D.f(circ(54, 34, 13), '#b8a898', 1); D.f(circ(54, 35, 8), 'rosa', .6); D.f('M18 48Q18 30 36 30Q54 30 54 48Q52 64 36 72Q20 64 18 48z', '#c4b5a4', 1.1); ojo2(D, 28, 48); ojo2(D, 44, 48); D.f(circ(36, 65, 3.6), 'rosa', .7); D.l('M30 63l-15-3M30 66l-15 3M42 63l15-3M42 66l15 3', .5); D.f('M27 30Q36 16 48 28L46 33Q36 26 28 34z', c, .8); D.l('M46 27Q56 14 58 20', .9, '#c8402f')
def erizo(D, c):
    ropa(D, c); p = []; [p.append((36 + (31 if i % 2 else 25) * math.cos(math.radians(150 + i * 10.4)), 52 + (31 if i % 2 else 25) * math.sin(math.radians(150 + i * 10.4)))) for i in range(24)]; D.f(poli(p), '#6b5240', 1); [D.l(f'M{36 + a * 17:.0f} {50 + b * 17:.0f}l{a * 6:.0f} {b * 6:.0f}', .7, '#e8d8b8') for a, b in ((-.9, -.3), (-.6, -.75), (-.2, -.98), (.25, -.97), (.65, -.75), (.92, -.3))]
    D.f('M16 56Q18 38 36 40Q54 38 56 56Q52 70 36 73Q20 70 16 56z', '#ecd3ac', 1.1); ojo2(D, 28, 54); ojo2(D, 44, 54); D.n(circ(36, 64, 3.6, 3)); D.l('M36 67q-3 4-7 2M36 67q3 4 7 2', .7); D.l('M62 100V38', 2); D.l('M62 100V38', 1, '#c9a27a'); D.f('M62 40L56 30L62 18L68 30z', 'gris', .8)
def urraca(D, c): ropa(D, c); D.f('M16 58Q12 24 38 22Q60 24 58 50Q58 68 38 72Q20 72 16 58z', '#2f343c', 1.1); D.a('M22 62Q36 56 54 62Q48 74 36 74Q26 73 22 62z', '#fffdf6', 1); D.f(circ(42, 42, 5.4), 'oro', .7); D.n(circ(43, 42, 2.4)); D.f('M54 40Q70 44 74 54Q62 54 54 54z', 'plomo', .9); D.l('M55 47L72 53', .6); D.f(circ(66, 62, 7), None, .1); D.l(circ(66, 63, 6.4), 1.8, '#e2b04a'); D.l(circ(66, 63, 6.4), .5); D.f('M62 55l4-4 4 4-4 4z', 'cielo', .7); D.l('M24 30q8-6 16-5', .9, '#6f8fb8')
def rana(D, c): ropa(D, c); D.f(circ(20, 36, 11), '#7da650', 1); D.f(circ(52, 36, 11), '#7da650', 1); D.f('M8 54Q10 38 36 38Q62 38 64 54Q62 72 36 73Q10 72 8 54z', '#8cb55c', 1.1); [D.f(circ(a, 35, 6.6), 'papel', .7) for a in (20, 52)]; [D.n(circ(a, 36, 3)) for a in (21, 51)]; D.l('M14 56Q36 72 58 56', 1.2); D.n(circ(32, 51, .9)); D.n(circ(40, 51, .9)); D.a(circ(16, 60, 4), 'rosa', .8); D.a(circ(56, 60, 4), 'rosa', .8); D.f('M12 92Q16 80 30 84L52 74L54 78L34 92Q28 104 16 100z', '#b8743a', .9); D.f(circ(22, 92, 3), 'carbon', .4)
def tejon(D, c): ropa(D, c, '#cdbb98'); D.f(circ(16, 34, 7), '#4a4745', .9); D.f(circ(56, 34, 7), '#4a4745', .9); D.f('M12 50Q12 28 36 28Q60 28 60 50Q56 66 36 74Q16 66 12 50z', '#f1ead8', 1.1); D.n('M20 32Q26 30 29 32Q31 50 26 62Q16 56 16 46Q16 38 20 32z', .4); D.n('M52 32Q46 30 43 32Q41 50 46 62Q56 56 56 46Q56 38 52 32z', .4); [D.n(circ(a, 48, 2.2), 0, '#fffdf6') for a in (24, 48)]; [D.n(circ(a, 48, 1.1), 0) for a in (24, 48)]; D.n(circ(36, 67, 4.6, 3.6)); D.f('M8 26Q36 12 64 26L62 31Q36 20 10 31z', 'oro', .8); D.f(circ(36, 20, 6), 'oro', .8); D.a(circ(36, 20, 14), 'oro', .3)
def ardilla(D, c): D.f('M50 96Q78 80 66 50Q62 34 70 24Q50 20 46 44Q44 70 50 96z', '#c4672f', 1); D.l('M58 78Q64 58 58 38', .7); ropa(D, c); D.f('M16 36L14 16L28 30zM56 36L56 16L43 30z', '#c4672f', .9); D.f('M12 48Q14 28 36 28Q58 28 58 48Q56 68 36 72Q14 68 12 48z', '#d67a3c', 1.1); D.a('M20 56Q36 46 52 56Q50 72 36 73Q22 72 20 56z', '#fff3dc', 1); ojo2(D, 27, 46, 2.8); ojo2(D, 45, 46, 2.8); D.n(circ(36, 57, 2.8, 2.2)); D.f('M33 63h6v6h-6z', 'papel', .6); D.f('M24 84Q24 78 34 78Q44 78 44 84Q42 96 34 98Q26 96 24 84z', '#a8794c', .9); D.f('M22 84Q24 74 34 74Q44 74 46 84z', '#7c5636', .8)
def liebre(D, c): ropa(D, c); D.f('M26 40Q12 14 20 2Q32 6 34 36z', '#cbb090', 1); D.f('M46 40Q60 14 52 2Q40 6 38 36z', '#cbb090', 1); D.a('M27 34Q18 14 22 7Q29 12 31 34zM45 34Q54 14 50 7Q43 12 41 34z', 'rosa', .9); D.f('M16 50Q18 34 36 34Q54 34 56 50Q54 68 36 73Q18 68 16 50z', '#d8c0a0', 1.1); ojo2(D, 27, 49, 2.6); ojo2(D, 45, 49, 2.6); D.f('M33 57h6l-3 4z', 'rosa', .6); D.f('M33 65h6v6h-6z', 'papel', .6); D.l('M29 61l-14-2M29 64l-13 4M43 61l14-2M43 64l13 4', .45); D.f('M40 88L66 76L74 70V90L66 84L42 94z', 'oro', .9)
def zorro(D, c): ropa(D, c, 'papel'); D.f('M12 44L8 16L28 30zM60 44L64 16L44 30z', '#d2622e', 1.1); D.n('M10 22L9 17L15 21zM62 22L63 17L57 21z', .3); D.f('M10 44Q14 26 36 28Q58 26 62 44Q56 58 36 76Q16 58 10 44z', '#dd7034', 1.1); D.a('M10 46Q24 48 32 62L36 75Q16 60 10 46zM62 46Q48 48 40 62L36 75Q56 60 62 46z', '#fff6e4', 1); D.l('M20 44q6-4 11 2M52 44q-6-4-11 2', 1.2); D.n(circ(26, 47, 1.8)); D.n(circ(46, 47, 1.8)); D.n(circ(36, 73, 3.8, 3)); D.f('M8 30Q20 8 58 22Q64 26 60 30Q34 20 8 30z', c, .9); D.f('M50 20Q66 2 74 12Q64 14 58 24z', 'papel', .8)
def lobo(D, c): ropa(D, c, 'carbon'); D.f('M12 42L10 12L28 28zM60 42L62 12L44 28z', '#6d7480', 1.1); D.f('M8 46Q12 24 36 26Q60 24 64 46L56 52L58 60L48 60Q46 74 36 76Q26 74 24 60L14 60L16 52z', '#828a96', 1.1); D.a('M22 52Q36 44 50 52Q50 70 36 75Q22 70 22 52z', '#e6e3da', 1); D.l('M18 38l13 6M54 38l-13 6', 1.3); D.f(circ(27, 46, 3.6, 3), 'oro', .6); D.f(circ(45, 46, 3.6, 3), 'oro', .6); D.n(circ(27.6, 46, 1.4)); D.n(circ(44.4, 46, 1.4)); D.n(circ(36, 57, 4.4, 3.2)); D.l('M36 60V65M25 65Q36 72 47 65', .8); D.f('M28 67l2 5 3-4zM44 67l-2 5-3-4z', 'papel', .5); D.r('M48 28Q62 28 64 46L56 52L50 50z', 60, 4, .45)
def oso(D, c): D.f('M2 104Q2 72 24 66H48Q70 72 70 104z', c, 1.2); D.a('M14 70Q36 90 58 70L62 80Q36 100 10 80z', '#fffdf6', 1); D.l('M14 70Q36 90 58 70L62 80Q36 100 10 80z', .9); D.n('M24 80v4M36 86v4M48 80v4', .5); D.f(circ(14, 32, 9), '#7c5636', 1); D.f(circ(58, 32, 9), '#7c5636', 1); D.f('M8 48Q10 24 36 24Q62 24 64 48Q62 72 36 74Q10 72 8 48z', '#8f6540', 1.1); D.f(circ(36, 59, 13, 11), '#d9b98c', .8); D.n(circ(36, 54, 4.6, 3.4)); D.l('M36 57V62Q31 66 28 63M36 62Q41 66 44 63', .8); ojo2(D, 25, 45, 2.4); ojo2(D, 47, 45, 2.4); D.f('M17 27L13 4L26 15L36 1L46 15L59 4L55 27Q36 17 17 27z', 'oro', 1.1); D.f(circ(36, 14, 2.8), 'rojo', .6)
ANIMAL = [raton, erizo, urraca, rana, tejon, ardilla, liebre, zorro, lobo, oso]
def _corte(k, i):
    c, p, _ = CORTE[k]
    def f(D):
        D.f(caja(-2, -2, 76, 104), 'papel', 0, tapa=False); D.a(irregular(5, 6, 62, 88, 3, 5, i + k * 10), p, 1); D.l('M20 20Q40 10 60 14', .1, p)
        with D.clip(caja(3, 3, 66, 94)):
            if k == 0: D.f(circ(52, 26, 16), '#f1edd8', .4); D.a(circ(46, 23, 14), p, 1)
            elif k == 1: [D.l(poli([(46 + a * 15 + (b % 2) * 7.5 + 8 * math.cos(math.radians(60 * q + 30)), 16 + b * 13 + 8 * math.sin(math.radians(60 * q + 30))) for q in range(6)]), .45, '#c98a2a') for a in range(2) for b in range(3)]
            else: [D.l(f'M{q} 8q3 10 -2 20M{q} 14l5-4M{q} 20l-5-4', .5, '#5b8a4f') for q in (40, 52, 64)]
            with D.en(5, 14, .87): ANIMAL[i](D, c)
        D.l(caja(2.5, 2.5, 67, 95, 6), 1.1); simbolo(D, k, 11, 31, 11)
    return f
def irregular(x, y, w, h, j=5, n=6, sem=0):
    r = random.Random(f'{x}{y}{sem}'); q = lambda a: a + r.uniform(-j, j); p = [(x + w * i / n, q(y)) for i in range(n)] + [(q(x + w), y + h * i / n) for i in range(n)] + [(x + w - w * i / n, q(y + h)) for i in range(n)] + [(q(x), y + h - h * i / n) for i in range(n)]; return suave(p)
for _k in range(3):
    for _i in range(10): X[f'b{_k * 10 + _i:02d}'] = (72, 100, _corte(_k, _i))
@x('b_dorso', 72, 100)
def _(D): D.f(caja(-2, -2, 76, 104), '#6f4a52', 0, tapa=False); D.r(caja(-2, -2, 76, 104), 45, 7, .45, color='#4a2f38'); D.l(caja(2.5, 2.5, 67, 95, 6), 1.1); D.l(caja(7, 7, 58, 86, 5), .7, '#e2b04a'); D.f('M36 78V56M36 56', None, .1); D.f('M33 80Q35 62 32 54H40Q37 62 39 80z', 'cuero', .8); D.f(nube(36, 40, 21, 18, 9, 2), '#7d9a5c', 1); D.f('M24 34L22 18L30 25L36 14L42 25L50 18L48 34Q36 28 24 34z', 'oro', .9)

# ================= Máscaras (72 x 100): símbolo arriba, estampa abajo
FAM = [('#c8553d', '#f3d6c4'), ('#3f7f9c', '#cfe4e6'), ('#4a4745', '#e0dace'), ('#6a5fa0', '#dcd6ea'), ('#c2577c', '#f4d5da'), ('#b8892c', '#f3e4b4')]
def f_leon(D, c): D.f(estrella(36, 58, 33, 24, 13), '#d9853c', 1); D.f(circ(36, 58, 20, 21), '#f0c878', 1.1); [D.n(circ(a, 54, 2.2, 2.8)) for a in (28, 44)]; D.l('M24 48q4-3 8-1M48 48q-4-3-8-1', .9); D.f('M32 60h8l-4 5z', 'cuero', .7); D.l('M36 65Q31 72 26 68M36 65Q41 72 46 68', .9); D.l('M22 64l-9 0M50 64l9 0', .5); D.f('M14 88Q36 76 58 88V96H14z', c, .9); D.l('M22 90h28', .7, '#f7e7c0')
def f_gondola(D, c): D.a('M2 74H70V98H2z', '#8ec3cf', 1); D.l('M6 86q5-4 10 0t10 0t10 0t10 0t10 0', .7, '#2b6177'); D.f('M4 52Q6 72 22 76H52Q66 72 68 44L60 50Q58 64 46 66H24Q12 64 12 52z', 'carbon', 1.1); D.f('M66 46l6-8-9 0-1 8z', 'oro', .7); D.f('M26 66V58H46V66z', 'rojo', .8); D.l('M20 82L46 26', 1.5); D.f('M42 62Q42 46 50 44Q58 46 57 60z', 'papel', .9); D.l('M43 52h14M43 57h14', 1.1, '#c8402f'); D.f(circ(50, 38, 6.4), 'carne', .9); D.f('M41 35Q50 30 60 35L59 37H41z', 'ocre', .8); D.f('M45 34Q50 27 55 34z', 'ocre', .7); D.l('M51 34l7 3', .8, '#c8402f')
def f_gato(D, c): D.n('M14 96Q12 70 24 64Q14 52 18 30L30 40Q36 38 42 40L54 30Q58 52 48 64Q60 70 58 96z', 1); D.f('M16 48Q26 42 36 50Q46 42 56 48Q56 60 46 61Q39 60 36 55Q33 60 26 61Q16 60 16 48z', 'oro', .8); [D.n(circ(a, 53, 3.4, 4)) for a in (27, 45)]; [D.n(circ(a, 53, 1, 1.4), 0, '#f7ecc8') for a in (28, 46)]; D.l('M33 65l3 2 3-2', .8, '#e8a79c'); D.l('M24 66l-12 2M24 69l-11 5M48 66l12 2M48 69l11 5', .6, '#8a8480'); D.l('M56 48Q64 44 66 34', 1.2, '#c8402f'); D.l('M54 92Q70 88 64 72', 2.6)
def f_luna(D, c): D.a(circ(36, 60, 32), '#8d84bd', .8); D.f('M46 28Q14 30 14 60Q16 90 48 92Q28 80 30 60Q30 40 46 28z', '#f3e6b8', 1.1); D.n(circ(24, 54, 1.8, 2.4)); D.l('M20 49q4-3 7-1M26 62Q31 63 29 66M22 72q5 3 9-1', .8); D.a(circ(21, 65, 3.4), 'rosa', .9); [D.f(estrella(a, b, r, r * .4, 4), '#f7ecc8', .5) for a, b, r in ((54, 42, 6), (60, 66, 5), (46, 62, 4))]
def f_rosa(D, c): D.l('M36 64Q38 82 32 98', 2.4); D.l('M36 64Q38 82 32 98', 1.3, '#5d9068'); D.f('M36 84Q50 72 58 78Q52 90 36 88z', 'hoja', .8); D.f('M34 78Q22 68 14 74Q20 84 34 83z', 'hoja', .8); D.f(nube(36, 50, 23, 21, 7, 3), '#d8607e', 1.1); D.f(nube(36, 49, 15, 14, 6, 5), '#e58398', .9); D.l('M36 49q-6-4-1-8q8-1 8 6q-1 9-10 8q-9-3-7-11', 1); D.r('M44 32Q60 40 58 56Q52 70 40 70Q54 54 44 32z', 55, 4, .45)
def f_llave(D, c): 
    with D.en(36, 60, .92, 24): D.f(circ(0, -20, 14), 'oro', 1.1); D.f(circ(0, -20, 6), 'papel', .8); D.f('M-3.6 -6h7.2v46h-7.2z', 'oro', 1); D.f('M3.6 24h11v7h-11zM3.6 34h8v6h-8z', 'oro', .9)
    D.l('M20 44Q8 52 12 66Q18 74 10 84', 1.6, '#c8402f'); D.f('M6 82h9l-2 12H7z', 'rojo', .8)
ESTAMPA = [f_leon, f_gondola, f_gato, f_luna, f_rosa, f_llave]
def emblema(D, k, x, y, w):
    with D.en(x, y, w / 24):
        c = FAM[k][0]
        if k == 0: D.f(estrella(0, 0, 11, 7.6, 9), c, .7); D.n(circ(-3, -1.4, 1)); D.n(circ(3, -1.4, 1)); D.l('M-3 4q3 2 6 0', .6)
        elif k == 1: D.f('M-11 -4Q-9 7 0 7Q9 7 11 -6L8 -4Q7 2 0 2Q-7 2 -9 -4z', c, .7); D.l('M-3 2L4 -10', .8)
        elif k == 2: D.n('M-9 9Q-12 -2 -9 -10L-4 -6Q0 -7 4 -6L9 -10Q12 -2 9 9z', .5); [D.n(circ(a, 0, 1.8, 2), 0, '#f2c84b') for a in (-4, 4)]
        elif k == 3: D.f('M5 -10Q-9 -9 -9 1Q-8 10 5 10Q-2 6 -2 0Q-2 -6 5 -10z', c, .7)
        elif k == 4: D.f(nube(0, 0, 10, 9.6, 6, 2), c, .7); D.l('M0 1q-3-3 0-5q5 0 4 5q-3 4-7 1', .6)
        else: D.f(circ(-5, 0, 5.6), c, .7); D.f(circ(-5, 0, 2), 'papel', .5); D.f('M0 -1.6h11v7h-3v-4H0z', c, .7)
def _masc(k):
    c, p = FAM[k]
    def f(D):
        D.f(caja(-2, -2, 76, 104), 'papel', 0, tapa=False); D.a(irregular(4, 26, 64, 70, 2, 5, k), p, 1); D.a('M2 2H70V26Q36 30 2 25z', p, .5)
        with D.clip(caja(3, 3, 66, 94)): ESTAMPA[k](D, c)
        D.l(caja(2.5, 2.5, 67, 95, 6), 1.1); D.l('M4 26Q36 28 68 25', .6); emblema(D, k, 53, 15, 21)
    return f
for _k in range(6): X[f'm{_k}'] = (72, 100, _masc(_k))
@x('m_dorso', 72, 100)
def _(D):
    D.f(caja(-2, -2, 76, 104), '#7d2f43', 0, tapa=False); [D.l(f'M{a} -4L{a + 60} 104M{a + 60} -4L{a} 104', .5, '#b98a3a') for a in range(-60, 80, 20)]; D.l(caja(2.5, 2.5, 67, 95, 6), 1.1); D.f('M10 46Q22 34 36 44Q50 34 62 46Q62 64 48 65Q40 64 36 57Q32 64 24 65Q10 64 10 46z', 'oro', 1.1); [D.n(circ(a, 52, 5.4, 4)) for a in (24, 48)]; D.f('M34 40Q30 22 36 12Q42 22 38 40z', 'papel', .8); D.f('M30 42Q18 28 22 18Q32 26 34 40zM42 42Q54 28 50 18Q40 26 38 40z', 'rojo', .8)
@x('m_comodin', 72, 100)
def _(D):
    D.f(caja(-2, -2, 76, 104), 'papel', 0, tapa=False)
    with D.clip(caja(3, 3, 66, 94)):
        [D.a(f'M{a * 17 + (b % 2) * 8.5} {b * 14 - 14}l8.5 14l-8.5 14l-8.5-14z', c, 1) for b in range(9) for a, c in zip(range(-1, 6), ('#d8604a', '#e8b84a', '#5d9068', '#4f93ab', '#d8604a', '#e8b84a', '#5d9068'))]
        D.f('M14 98Q16 82 28 78H44Q56 82 58 98z', 'papel', 1); D.f(circ(36, 56, 19, 22), 'carne', 1.1); D.n('M17 50Q26 44 36 50Q46 44 55 50Q54 60 45 60Q39 59 36 55Q33 59 27 60Q18 60 17 50z', .4); [D.n(circ(a, 53, 3), 0, '#fffdf6') for a in (27, 45)]; [D.n(circ(a, 53, 1.4), 0) for a in (27, 45)]; D.l('M28 68Q36 75 44 68', 1.2, '#c8402f'); D.f('M16 42Q10 20 2 30Q8 8 26 24Q34 6 40 24Q58 6 70 28Q60 22 56 42Q36 32 16 42z', 'rojo', 1.1); [D.f(circ(a, b, 3.6), 'oro', .7) for a, b in ((3, 32), (36, 12), (68, 30))]
    D.l(caja(2.5, 2.5, 67, 95, 6), 1.1)

# ================= La Comarca: 18 losetas de 100 x 100 (mismo orden que LOS en js/reglas/comarca.js)
from contextlib import contextmanager
@contextmanager
def giro(D, d):
    with D.en(50, 50, 1, 90 * d):
        with D.en(-50, -50): yield
def senda(D, d, w=6):
    p = np.concatenate([q for q, _, _ in aplana(d)]); p = p[np.r_[True, np.hypot(*np.diff(p, axis=0).T) > .01]]; T = np.gradient(p, axis=0); T /= np.maximum(np.hypot(*T.T), 1e-6)[:, None]; N = np.c_[-T[:, 1], T[:, 0]]; a, b = p + N * w, p - N * w
    D.f(poli([*a, *b[::-1]]), '#efdcae', 0); D.l(poli(a, False), .95); D.l(poli(b, False), .95); D.l(d, .5, '#b89a68', tb=1.4)
MED = [(50, -14), (114, 50), (50, 114), (-14, 50)]
def camino(D, l):
    if len(l) == 1: a = MED[l[0]]; senda(D, f'M{a[0]} {a[1]}L{50 + (a[0] - 50) * .1} {50 + (a[1] - 50) * .1}')
    else: a, b = MED[l[0]], MED[l[1]]; senda(D, f'M{a[0]} {a[1]}L{50 + (a[0] - 50) * .72} {50 + (a[1] - 50) * .72}Q50 50 {50 + (b[0] - 50) * .72} {50 + (b[1] - 50) * .72}L{b[0]} {b[1]}')
GIRO = [0] # cuartos de vuelta de la loseta que se está dibujando: el terreno gira, las casas no
def donde(x, y):
    for _ in range(GIRO[0]): x, y = 100 - y, x
    return x, y
def casita(D, x, y, w=17, c='teja'):
    x, y = donde(x, y - w * .42); y += w * .42; h = w * .56; D.f(f'M{x - w / 2} {y}v{-h}h{w}v{h}z', 'crema', .75); D.f(f'M{x - w * .62} {y - h}L{x} {y - h - w * .56}L{x + w * .62} {y - h}z', c, .8); D.n(f'M{x - w * .12} {y}v{-h * .6}h{w * .24}v{h * .6}z', 0)
def casitas(D, l): [casita(D, *q) for q in sorted(l, key=lambda q: donde(q[0], q[1] - q[2] * .42)[1])]
@contextmanager
def terreno(D):
    with giro(D, GIRO[0]): yield
VIL = '#dcb67e'
def muro(D, d, t=2.6):
    with terreno(D): D.l(d, t * 1.5); D.l(d, t * .72, '#a08a72')
def solar(D, d):
    with terreno(D): D.f(d, VIL, 0)
def villa(D, l, esc, sem=0):
    k = tuple(l)
    if len(k) == 4: solar(D, 'M-6 -6H106V106H-6z'); casitas(D, [(22, 34, 19, 'teja'), (50, 28, 17, 'azul'), (78, 36, 19, 'teja'), (24, 64, 17, 'ocre'), (76, 66, 18, 'azul'), (30, 92, 19, 'teja'), (56, 94, 17, 'ocre'), (82, 94, 17, 'teja')]); D.f('M41 74V44h18v30z', 'piedra', 1); D.f('M37 46L50 26L63 46z', 'vino', 1); D.n('M46 74v-10q4-5 8 0v10z', 0)
    elif len(k) == 3: solar(D, 'M-6 -6H106V104Q82 66 50 66Q18 66 -6 104z'); casitas(D, [(20, 28, 19, 'teja'), (46, 22, 17, 'ocre'), (74, 28, 20, 'azul'), (16, 60, 17, 'azul'), (40, 54, 18, 'teja'), (64, 54, 17, 'teja'), (86, 60, 17, 'ocre')]); muro(D, 'M-6 104Q18 66 50 66Q82 66 106 104')
    elif k == (0, 3): solar(D, 'M-6 -6H108Q56 52 -6 108z'); casitas(D, [(18, 26, 19, 'teja'), (44, 20, 17, 'azul'), (70, 18, 16, 'teja'), (16, 54, 18, 'ocre'), (40, 46, 18, 'teja'), (14, 80, 15, 'azul')]); muro(D, 'M108 -6Q56 52 -6 108')
    elif k == (1, 3): solar(D, 'M-6 -4Q50 38 106 -4V104Q50 62 -6 104z'); casitas(D, [(14, 40, 17, 'teja'), (15, 70, 17, 'azul'), (38, 56, 17, 'ocre'), (62, 56, 17, 'teja'), (86, 40, 17, 'azul'), (85, 70, 17, 'teja')]); muro(D, 'M-6 -4Q50 38 106 -4'); muro(D, 'M-6 104Q50 62 106 104')
    else:
        g0 = GIRO[0]; GIRO[0] = (g0 + k[0]) % 4
        try: solar(D, 'M-4 -6H104Q82 32 50 32Q18 32 -4 -6z'); casitas(D, [(28, 17, 14, 'teja'), (50, 24, 16, 'azul'), (72, 17, 14, 'ocre')]); muro(D, 'M-4 -6Q18 32 50 32Q82 32 104 -6')
        finally: GIRO[0] = g0
    if esc:
        x, y = donde(*{4: (50, 52), 3: (50, 40)}.get(len(k), (12, 12) if k == (0, 3) else (50, 50)))
        with D.en(x, y, .2):
            with D.en(-50, -50): D.f('M50 2Q70 14 94 12Q98 68 50 100Q2 68 6 12Q30 14 50 2z', 'azul', 1.5); D.f(estrella(50, 48, 30, 13), 'oro', 1)
def ermita(D): D.f('M34 66V42H60V66z', 'papel', 1); D.f('M30 44L47 28L64 44z', 'teja', 1); D.f('M58 66V30H72V66z', 'papel', 1); D.f('M55 32L65 14L75 32z', 'azul', 1); D.l('M65 14V6M61 9h8', .9); D.n('M42 66v-9q5-6 10 0v9z', 0); D.n(circ(65, 42, 2.6), 0); D.r('M66 30H72V66H66z', 60, 4, .4); [D.f(f'M{x} {y}q-3-5 0-7q3 2 0 7z', 'bosque', .5) for x, y in ((26, 68), (80, 70))]
LOSETA = [[('E', [])], [('E', []), ('R', [2])], [('C', [0, 1, 2, 3], 1)], [('C', [0, 1, 3], 1)], [('C', [0, 1, 3]), ('R', [2])], [('C', [0, 3], 1)], [('C', [0, 3]), ('R', [1, 2])], [('C', [1, 3])], [('C', [0]), ('C', [1])], [('C', [0]), ('C', [2])], [('C', [0])], [('C', [0]), ('R', [1, 3])], [('C', [0]), ('R', [1, 2])], [('C', [0]), ('R', [3, 2])], [('C', [0]), ('R', [1]), ('R', [2]), ('R', [3])], [('R', [0, 2])], [('R', [2, 3])], [('R', [1]), ('R', [2]), ('R', [3])]]
def _los(i, g=0):
    def f(D):
        GIRO[0] = g
        D.f('M-6 -6H106V106H-6z', '#a9c07a', 0, tapa=False); r = random.Random(i * 7 + 3); [D.a(circ(r.uniform(5, 95), r.uniform(5, 95), r.uniform(8, 18), r.uniform(6, 12)), '#96b168', .6) for _ in range(5)]
        [D.mata(r.uniform(8, 92), r.uniform(14, 96), 5, 3, .5, '#4d6b3a') for _ in range(9)]
        if i in (0, 1, 10, 15, 16): [arbol(D, *(lambda p: (p[0], p[1] + 8))(donde(x, y - 8)), 19, c, .7, q) for q, (x, y, c) in enumerate({0: ((14, 30, 'hoja'), (88, 34, 'verde'), (20, 94, 'verde'), (84, 96, 'hoja')), 1: ((14, 30, 'verde'), (88, 92, 'hoja')), 10: ((22, 76, 'hoja'), (74, 84, 'verde'), (48, 92, 'hoja')), 15: ((16, 40, 'hoja'), (84, 76, 'verde')), 16: ((76, 34, 'hoja'), (88, 62, 'verde'), (56, 26, 'verde'))}[i])]
        sg = LOSETA[i]
        with terreno(D): [camino(D, s[1]) for s in sg if s[0] == 'R']
        if sum(s[0] == 'R' for s in sg) == 3: D.f(circ(50, 50, 11), '#efdcae', .9); D.f(circ(50, 50, 5), 'gris', .7)
        [villa(D, s[1], len(s) > 2) for s in sg if s[0] == 'C']; [ermita(D) for s in sg if s[0] == 'E']; D.l('M1 1H99V99H1z', .7, '#3b3222'); GIRO[0] = 0
    return f
for _i in range(18):
    for _g in range(4): X[f'l{_i:02d}' + (f'_{_g}' if _g else '')] = (100, 100, _los(_i, _g))
