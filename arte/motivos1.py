"""Motivos en una caja de 100x100. Cada función recibe el Dibujo y dibuja en coordenadas locales."""
from pluma import *
M = {}
def m(f): M[f.__name__] = f; return f

# ---------- objetos comunes
@m
def corazon(D): D.f('M50 88C20 62 8 46 10 30C12 12 38 8 50 28C62 8 88 12 90 30C92 46 80 62 50 88z', 'rojo'); D.r('M72 16Q92 18 90 32Q88 52 56 82Q74 50 72 16z', 60, 7, .5); D.l('M22 26q4-9 12-9', 1.2, '#fff')
@m
def moneda(D): D.f(circ(56, 54, 36, 38), 'ambar'); D.f(circ(48, 50, 36, 38), 'oro'); D.l(circ(48, 50, 26, 28), .6); D.f(estrella(48, 50, 16, 7), 'ambar', .7); D.l('M80 70l8 4M82 56l9 2M76 82l7 5', .5)
@m
def pocion(D):
    D.f('M40 12h20v22q28 10 28 34q0 24-38 24t-38-24q0-24 28-34z', 'cielo'); D.a('M18 58q16-8 32 0t32-2q8 34-32 34t-32-32z', 'rojo', .95); D.l('M18 58q16-8 32 0t33-2', .7); D.f('M38 4h24v10h-24z', 'pardo'); D.l(circ(40, 72, 4) + circ(58, 78, 3) + circ(52, 66, 2), .6); D.l('M24 62q0-14 14-20', .9, '#fff')
@m
def antorcha(D):
    D.f('M44 50h12l-3 46h-6z', 'pardo'); D.f('M36 38h28l-5 16h-18z', 'cuero'); D.f('M50 2q22 18 18 32q-2 10-18 10t-18-10q-2-12 8-20q0 8 6 10q6-8 4-22z', 'naranja'); D.f('M50 20q9 9 7 16q-2 6-7 6t-7-6q-1-6 7-16z', 'oro', .6); D.l('M42 48h16', .6)
@m
def espada(D):
    with D.en(50, 50, 1, 45): D.f('M44 -54L50 -66L56 -54V18H44z'.replace('44', '-6').replace('50 -66', '0 -66').replace('56', '6'), 'gris'); D.l('M0 -58V14', .6); D.f('M-20 18h40v9h-40z', 'oro'); D.f('M-5 27h10v18h-10z', 'cuero'); D.f(circ(0, 50, 7), 'oro'); D.l('M-5 33h10M-5 39h10', .5)
@m
def escudo(D):
    D.f('M50 6Q68 16 88 14Q92 66 50 96Q8 66 12 14Q32 16 50 6z', 'pardo'); D.f('M50 20Q63 27 76 26Q78 62 50 82Q22 62 24 26Q37 27 50 20z', 'azul', .8); D.f('M44 32h12v14h12v11h-12v18h-12v-18h-12v-11h12z', 'oro', .7); D.r('M66 26h12Q80 62 54 80z', 60, 6, .5)
@m
def llave(D):
    with D.en(50, 50, 1, 40): D.f(circ(0, -28, 18), 'oro'); D.f(circ(0, -28, 8), None, .8); D.f('M-4 -11h8v52h-8z', 'oro'); D.f('M4 22h13v7h-13zM4 33h9v7h-9z', 'oro', .9)
@m
def cofre(D):
    D.f('M10 46L15 22Q50 4 85 22L90 46z', 'cuero'); D.f('M10 46h80v40h-80z', 'pardo'); D.l('M24 46v40M76 46v40M20 44Q22 24 28 18M80 44Q78 24 72 18', .8); D.l('M10 60h80M10 73h80', .45); D.r('M64 46h26v40h-26z', 62, 6, .45); D.f('M42 38h16v22h-16z', 'oro'); D.n(circ(50, 47, 3)); D.l('M50 48v7')
@m
def calavera(D):
    D.f('M14 42Q12 8 50 8Q88 8 86 42Q86 60 72 66L70 84Q50 94 30 84L28 66Q14 60 14 42z', 'hueso'); D.n(circ(33, 44, 11, 12)); D.n(circ(67, 44, 11, 12)); D.n('M50 56l-6 11h12z'); D.l('M33 78h34M42 73v11M50 74v12M58 73v11', .7); D.r('M70 16Q88 26 86 44Q86 60 72 66L70 84L62 87Q78 50 70 16z', 55, 6, .5)

# ---------- 01 cripta
@m
def rata(D):
    D.l('M20 72Q2 74 6 54Q10 44 4 36', 1.3, '#a4605a'); D.f('M18 80Q12 48 44 42Q60 38 72 50Q90 56 96 70Q88 80 70 78L64 82H26z', 'plomo'); D.f(circ(68, 44, 9), 'rosa'); D.f(circ(58, 46, 8), 'rosa'); D.n(circ(82, 60, 2.6)); D.n(circ(96, 69, 3)); D.l('M84 72l12 6M82 74l10 10M84 66l14-4', .5); D.r('M18 80Q12 48 44 42Q30 62 40 80z', 50, 6, .5); D.f('M40 80q8-8 14 0zM68 80q6-7 12 0z', 'rosa', .7); D.l('M76 77l2 5M79 77l2 5', .5)
@m
def esqueleto(D):
    D.l('M50 44V74M50 74L38 96M50 74L64 96M50 50L28 62L24 78M50 50L72 60L82 46', 2.1, '#efe6cf'); D.l('M50 42V72L38 96h-6M50 72L64 96h7', 1); D.l('M50 50L28 62L24 78M50 50L72 60L80 44', 1); D.l('M36 50q14 8 28 0M38 57q12 7 24 0M40 64q10 6 20 0', .9); D.f('M40 70h20l-4 8h-12z', 'hueso', .8)
    D.f('M32 20Q32 4 50 4Q68 4 68 20Q68 30 60 33L59 41H41L40 33Q32 30 32 20z', 'hueso'); D.n(circ(42, 21, 5)); D.n(circ(58, 21, 5)); D.l('M45 37v4M50 36v5M55 37v4M47 29l3-3 3 3', .6)
    with D.en(80, 44, .5, 20): D.f('M-5 -8L0 -76L5 -8z', 'gris'); D.f('M-15 -8h30v7h-30z', 'ocre')
@m
def necrofago(D):
    D.f('M22 96Q18 56 34 46Q24 40 28 22Q34 4 52 6Q72 6 74 24Q76 42 66 48Q82 58 80 96z', 'oliva'); D.r('M60 48Q82 58 80 96H62z', 60, 5, .5); D.f(circ(42, 26, 7), 'oro', .8); D.f(circ(60, 26, 7), 'oro', .8); D.n(circ(43, 27, 2.6)); D.n(circ(59, 27, 2.6)); D.n('M36 38Q52 50 66 38Q62 48 52 48Q40 48 36 38z'); D.f('M41 40l3 6 3-5zM55 41l3 5 3-6z', None, .5); D.f('M24 60Q6 62 8 80l5-2 1 7 5-4 3 6 4-6Q28 74 32 68zM78 60Q96 60 94 78l-5-2-1 7-5-4-3 6-4-6Q74 74 70 68z', 'oliva'); D.l('M42 60q8 5 18 0M40 70q10 6 22 0M34 12l-6-6M70 12l8-5', .6)
@m
def caballero(D):
    D.f('M20 98Q14 60 34 52H66Q86 60 80 98z', 'plomo'); D.r('M60 52Q86 60 80 98H62z', 60, 5, .5); D.f('M30 50V22Q32 4 50 4Q68 4 70 22V50Q50 60 30 50z', 'gris'); D.n('M34 26H66V33H34z'); D.l(circ(42, 30, 1.6) + circ(58, 30, 1.6), 1, '#e33'); D.l('M50 34v18M42 40v8M58 40v8', .8); D.f('M50 4Q44 -8 66 -4Q82 0 80 20Q72 6 54 8z', 'vino'); D.f(circ(22, 62, 13), 'gris'); D.f(circ(78, 62, 13), 'gris'); D.l('M36 66h28M34 78h32', .7); D.f('M40 60h20l-10 34z', 'vino', .7)
@m
def rey(D):
    D.f('M10 98Q14 62 38 58H62Q86 62 90 98z', 'vino'); D.r('M58 58Q86 62 90 98H66z', 60, 5, .5); D.f('M24 34Q22 14 50 14Q78 14 76 34Q76 46 67 50L65 64Q50 72 35 64L33 50Q24 46 24 34z', 'hueso'); D.n(circ(38, 36, 8, 9)); D.n(circ(62, 36, 8, 9)); D.l(circ(38, 37, 1.8) + circ(62, 37, 1.8), 1.3, '#ff5a3a'); D.n('M50 44l-4 8h8z'); D.l('M38 59h24M44 55v9M50 56v9M56 55v9', .7)
    D.f('M24 22L16 -4L34 8L50 -10L66 8L84 -4L76 22Q50 10 24 22z', 'oro'); D.f(circ(50, 5, 3.4), 'rojo', .7); D.l('M28 74q-4 12-4 24M72 74q4 12 4 24', .6); D.f('M36 72h28l-6 12h-16z', 'oro', .8)
@m
def trampa(D):
    D.n('M8 70L22 56H78L92 70L84 92H16z');
    for x, hh in ((22, 26), (35, 38), (50, 32), (64, 42), (77, 24)): D.f(f'M{x - 6} 80L{x} {80 - hh}L{x + 6} 80z', 'gris', .9); D.l(f'M{x + 2} 78L{x} {84 - hh}', .4)
    D.f('M4 88h92v8H4z', 'piedra'); D.l('M24 88v8M46 88v8M70 88v8', .5); D.a('M58 40l6-4 4 10z', 'rojo', .9)
@m
def fuente(D):
    D.f('M20 98V26Q50 -6 80 26V98z', 'piedra'); D.r('M66 14Q80 22 80 30V98H66z', 60, 6, .45); D.f('M36 30Q50 14 64 30Q66 46 50 48Q34 46 36 30z', 'gris'); D.n(circ(44, 32, 2.4)); D.n(circ(56, 32, 2.4)); D.n(circ(50, 41, 3)); D.l('M50 44q-2 12 0 26M46 44q-4 12-3 26M54 44q4 12 3 26', .8, '#3a7f95'); D.f('M10 66h80q-2 26-20 28H30Q12 92 10 66z', 'piedra'); D.f(circ(50, 67, 39, 7), 'agua', .8); D.l('M30 68q6-3 12 0M56 67q8-4 16 0', .5); D.r('M62 72h28q-4 22-20 22z', 60, 6, .5)
@m
def mercader(D):
    D.f('M12 98Q10 60 36 52H64Q90 60 88 98z', 'malva'); D.r('M60 52Q90 60 88 98H64z', 60, 5, .5); D.f('M28 50Q22 10 50 8Q78 10 72 50Q50 66 28 50z', 'malva'); D.n('M36 46Q32 20 50 20Q68 20 64 46Q50 54 36 46z'); D.l(circ(44, 34, 2) + circ(56, 34, 2), 1.4, '#ffd34a'); D.l('M43 43q7 5 14 0', .9, '#f1cba6'); D.f('M32 72h36l5 22H27z', 'pardo'); D.f(circ(42, 70, 6), 'oro', .8); D.f(circ(54, 68, 6), 'oro', .8); D.f(circ(62, 72, 5), 'oro', .8)
@m
def entrada(D):
    D.f('M8 98V30Q50 -14 92 30V98z', 'piedra'); D.n('M24 98V38Q50 8 76 38V98z');
    for i in range(5): D.f(f'M{24 + i * 4} {92 - i * 11}h{52 - i * 8}v9h{-52 + i * 8}z', 'gris' if i % 2 else 'piedra', .7)
    D.l('M8 60h15M8 78h15M10 42h14M92 60H77M92 78H77M90 42H76M32 10l8 14M68 10l-8 14M50 4v14', .6)
@m
def heroe(D, c='J0'):
    D.f('M28 98Q24 66 38 56H62Q78 66 74 98z', c); D.r('M58 56Q78 66 74 98H60z', 60, 5, .45); D.f(circ(50, 36, 19, 20), 'carne'); D.f('M28 34Q28 8 50 8Q72 8 72 34Q50 24 28 34z', 'plomo'); D.l('M50 8V28', .8); D.f('M47 28h6v14h-6z', 'gris', .7); D.n(circ(42, 40, 2.2)); D.n(circ(58, 40, 2.2)); D.l('M44 50q6 4 12 0', .7)
    D.l('M70 70L86 58', 2.2); D.f('M83 40h6v34h-6z', 'pardo', .8); D.f('M86 16q12 12 8 20q-3 6-8 6t-8-6q-2-10 8-20z', 'naranja', .9); D.f(circ(24, 74, 13, 15), 'pardo'); D.f(circ(24, 74, 4), 'oro', .7)

# ---------- 02 reinos
def pino(D, x, y, h, c='bosque', t=.9):
    w = h * .36; D.f(f'M{x - h * .05} {y}v{-h * .2}h{h * .1}v{h * .2}z', 'cuero', t * .8)
    D.f(f'M{x} {y - h}L{x + w * .62} {y - h * .62}L{x + w * .3} {y - h * .64}L{x + w * .84} {y - h * .36}L{x + w * .4} {y - h * .39}L{x + w} {y - h * .13}Q{x} {y - h * .05} {x - w} {y - h * .13}L{x - w * .4} {y - h * .39}L{x - w * .84} {y - h * .36}L{x - w * .3} {y - h * .64}L{x - w * .62} {y - h * .62}z', c, t)
    D.r(f'M{x} {y - h}L{x + w} {y - h * .13}H{x + w * .1}z', 60, 5, t * .5)
def arbol(D, x, y, h, c='hoja', t=.9, sem=0):
    D.f(f'M{x - h * .07} {y}Q{x - h * .02} {y - h * .2} {x - h * .06} {y - h * .4}h{h * .12}Q{x + h * .02} {y - h * .2} {x + h * .07} {y}z', 'cuero', t); D.f(nube(x, y - h * .64, h * .36, h * .33, 8, sem), c, t)
    D.r(f'M{x} {y - h}Q{x + h * .45} {y - h * .9} {x + h * .36} {y - h * .5}Q{x + h * .2} {y - h * .28} {x} {y - h * .32}Q{x + h * .2} {y - h * .6} {x} {y - h}z', 55, 5, t * .5); D.l(f'M{x - h * .2} {y - h * .7}q{h * .06} {-h * .07} {h * .12} 0M{x - h * .06} {y - h * .84}q{h * .06} {-h * .07} {h * .12} 0', t * .6)
@m
def bosque(D): arbol(D, 30, 62, 52, 'hoja', 1); pino(D, 70, 66, 58, 'bosque', 1); arbol(D, 50, 96, 52, 'verde', 1, 3); D.mata(14, 94, 10); D.mata(86, 94, 10)
@m
def bosque2(D): pino(D, 28, 64, 54, 'bosque', 1); pino(D, 60, 54, 48, 'verde', 1); arbol(D, 76, 92, 54, 'hoja', 1, 5); pino(D, 38, 97, 52, 'verde', 1); D.mata(12, 90, 9)
@m
def campo(D):
    D.f('M4 20Q50 8 96 18V94Q50 100 4 92z', 'oro', 0, tapa=False)
    for i, x in enumerate((14, 30, 46, 62, 78)): D.l(f'M{x} 94Q{x + 6} 56 {x + 6} 18', .6); [D.l(f'M{x + 5} {y}q-7-3-7-10M{x + 5} {y}q7-3 7-10', .8, '#a5691d') for y in (28, 40, 52)]
    D.l('M6 95Q50 88 95 95', .8)
@m
def campo2(D):
    D.f('M4 12Q50 6 96 12V94Q50 98 4 92z', '#d9c14e', 0, tapa=False)
    for y in (24, 42, 60, 78): D.l(f'M6 {y}Q50 {y - 7} 94 {y + 1}', .8); [D.mata(x, y + 1, 11, 3, .8, (90, 110, 50)) for x in range(16, 92, 15)]
@m
def agua(D):
    D.f('M2 10Q50 4 98 10V92Q50 98 2 92z', 'agua', 0, tapa=False)
    for i, y in enumerate((24, 44, 64, 84)): o = -8 if i % 2 else 0; D.l(f'M{6 + o} {y}q10-12 20 0t20 0t20 0t20 0', 1, '#2b6177')
    D.f('M58 58q10-9 20 0q6-6 8-6q-3 8 0 14q-4 0-8-6q-10 8-20-2z', 'naranja', .7); D.n(circ(63, 57, 1.4))
@m
def agua2(D):
    D.f('M2 10Q50 4 98 10V92Q50 98 2 92z', 'agua', 0, tapa=False)
    for i, y in enumerate((20, 42, 64, 86)): o = -8 if i % 2 else 2; D.l(f'M{6 + o} {y}q10-12 20 0t20 0t20 0t20 0', 1, '#2b6177')
    D.l('M20 74Q18 50 24 36M27 76Q27 52 32 42', .9); D.f('M21 24h6v14h-6zM30 32h5v12h-5z', 'cuero', .7)
def casa(D, x, y, w, c='teja', p='crema', t=.9):
    h = w * .52; D.f(f'M{x} {y}v{-h}h{w}v{h}z', p, t); D.r(f'M{x + w * .7} {y}v{-h}h{w * .3}v{h}z', 65, 5, t * .5); D.f(f'M{x - w * .12} {y - h}L{x + w * .5} {y - h - w * .55}L{x + w * 1.12} {y - h}z', c, t); D.f(f'M{x + w * .36} {y}v{-h * .6}q{w * .13} {-w * .14} {w * .26} 0v{h * .6}z', 'cuero', t * .8)
    D.l(f'M{x + w * .12} {y - h - w * .14}h{w * .72}M{x + w * .28} {y - h - w * .3}h{w * .42}', t * .5); D.f(f'M{x + w * .74} {y - h * .7}h{w * .14}v{h * .3}h{-w * .14}z', 'oro', t * .6)
@m
def aldea(D): casa(D, 48, 58, 34, 'azul', 'crema', 1); D.f('M20 60V22h16V60z', 'piedra', 1); D.f('M16 24L28 2L40 24z', 'teja', 1); D.f(circ(28, 34, 5), 'oro', .6); casa(D, 26, 94, 42, 'teja', 'crema', 1); D.mata(82, 92, 11); D.mata(12, 90, 9)
@m
def montana(D):
    D.f('M4 92L30 34L46 62L62 14L96 92z', 'gris'); D.f('M62 14L74 42L66 38L60 46L54 38z', None, .8); D.f('M30 34L38 50L30 48L24 48z', None, .7); D.r('M62 14L96 92H66L70 52z', 65, 6, .6); D.r('M30 34L46 62L42 92H34z', 70, 6, .5); D.mata(12, 94, 8); D.mata(84, 95, 8)
@m
def montana2(D):
    D.f('M2 92L22 48L38 70L50 26L70 60L78 46L98 92z', '#a99f94'); D.f('M50 26L60 43L54 42L48 50L44 46z', None, .8); D.r('M50 26L70 60L74 92H54z', 65, 6, .6); D.r('M22 48L38 70L34 92H26z', 70, 6, .5); D.r('M78 46L98 92H82z', 65, 6, .6); D.mata(14, 95, 8)
@m
def ceniza(D):
    D.f('M4 14Q50 6 96 14V92Q50 98 4 92z', '#8f8578', 0, tapa=False); D.n('M30 90L34 44L22 32L36 38L40 22L44 40L56 32L46 48L48 90z', .7); D.n('M66 92L70 62L62 54L72 56L76 44L78 60L86 58L78 68L78 92z', .7); D.l('M20 24q-6-8 2-14M62 24q-7-8 2-18', .8); D.p('M6 70H94V96H6z', 26, .8); D.a('M40 80q10-14 18 0q-8 10-18 0z', 'naranja', .9)
@m
def dragon(D):
    D.f('M58 40Q74 4 98 8Q88 20 92 30Q82 28 82 42Q74 40 72 54z', 'vino'); D.l('M60 42Q76 20 98 8M66 46Q80 30 92 30', .6)
    D.f('M6 30Q10 16 26 18L30 8L36 18Q48 20 48 34Q46 44 54 50Q76 48 78 68Q78 88 54 90Q34 90 28 78Q50 84 58 74Q54 66 42 64Q30 58 32 44Q20 46 8 40z', 'teja'); D.r('M54 50Q76 48 78 68Q78 88 54 90Q66 76 54 50z', 55, 5, .5); D.f('M42 64Q30 58 32 44Q40 48 42 54Q46 62 58 70Q56 78 48 81Q56 72 42 64z', 'oro', .6)
    D.n(circ(26, 27, 2.8)); D.l('M8 34q8 4 14 2M12 28l3 1', .7); D.f('M28 78Q12 74 8 92Q18 88 22 96Q26 86 34 86z', 'teja', .9); D.f('M4 42Q-8 52 2 64Q4 56 10 62Q10 50 14 42z', 'naranja', .8)

# ---------- 03 deriva
@m
def grieta(D): D.n('M48 4L40 26L54 34L38 56L56 62L44 96L70 54L54 50L68 30L52 24L60 4z', .6); D.l('M40 56L20 62M56 34L80 28M50 70L74 80', 1); D.a(circ(52, 50, 34), 'naranja', .55)
@m
def rumbo(D): D.f(circ(50, 50, 40), 'pardo'); D.f(circ(50, 50, 27), 'crema'); [D.l(f'M{50 + 8 * math.cos(a)} {50 + 8 * math.sin(a)}L{50 + 47 * math.cos(a)} {50 + 47 * math.sin(a)}', 1.6) for a in [i * math.pi / 3 for i in range(6)]]; D.f(circ(50, 50, 9), 'oro'); D.r('M60 14Q88 26 88 52L78 52Q76 32 58 24z', 50, 5, .5)
@m
def campo_fuerza(D): D.f('M50 6Q90 14 90 52Q88 82 50 96Q12 82 10 52Q10 14 50 6z', 'cielo'); D.l('M50 20Q76 26 76 52Q74 72 50 82', .9, '#2a6f9a'); D.f('M50 26L38 54h10l-4 22 20-30h-11l7-20z', 'oro', .8); D.r('M66 12Q90 18 90 52Q88 82 60 92Q82 60 66 12z', 60, 6, .5)
@m
def reactor(D):
    D.f('M24 92V22Q50 6 76 22V92z', 'gris'); D.f('M34 82V32Q50 24 66 32V82z', 'menta'); D.l('M50 26v58', .4); [D.l(f'M36 {y}q14-6 28 0', .8, '#2f8f5f') for y in (42, 54, 66, 76)]; D.f('M54 34L40 60h9l-3 18 15-26h-9l5-18z', 'oro', .8); D.f('M14 90h72v8H14z', 'plomo'); D.r('M66 18Q76 20 76 24V90H67z', 60, 5, .5); D.l('M24 36H12V70M76 36h12V70', 1.2)
@m
def oxigeno(D):
    D.f('M22 62h56l-7 34H29z', 'teja'); D.f('M18 54h64v10H18z', 'teja'); D.l('M50 54V22', 1.4); D.f('M50 36Q24 38 18 16Q44 10 50 36z', 'hoja'); D.f('M50 30Q76 34 84 8Q56 4 50 30z', 'verde'); D.f('M50 48Q34 52 28 40Q42 34 50 48z', 'hoja', .8); D.l('M50 36Q34 30 24 20M50 30Q64 22 78 12', .6); D.r('M62 64h15l-6 32h-10z', 60, 5, .5); D.l(circ(88, 34, 4) + circ(94, 22, 2.6) + circ(10, 40, 3), .7)
@m
def taller(D):
    with D.en(50, 50, 1, 45): D.f('M-9 -20V44Q0 54 9 44V-20Q22 -28 18 -48L8 -38H-8L-18 -48Q-22 -28 -9 -20z', 'gris'); D.f(circ(0, 40, 4), None, .7); D.r('M1 -20h8V44Q4 50 1 49z', 0, 6, .5)
    with D.en(50, 50, 1, -45): D.f('M-5 -8h10V48h-10z', 'pardo'); D.f('M-20 -26Q-6 -34 10 -30L22 -20V-8H-20z', 'plomo'); D.l('M10 -30V-8', .6)
@m
def motor(D):
    D.f('M30 8h40v20H30z', 'plomo'); D.f('M26 28h48l12 34H14z', 'gris'); D.r('M60 28h14l12 34H66z', 65, 5, .5); D.l('M20 46h60M16 56h68', .6); D.f('M20 62Q14 80 28 90Q30 78 38 80Q40 96 50 99Q60 96 62 80Q70 78 72 90Q86 80 80 62z', 'naranja'); D.f('M36 62Q34 76 50 88Q66 76 64 62z', 'oro', .7)
@m
def nave(D, c='gris'):
    D.f('M10 50L30 36Q66 22 96 50Q66 78 30 64z', c); D.f('M30 36L18 14L52 30zM30 64L18 86L52 70z', 'teja'); D.f('M62 38Q80 40 84 50Q80 60 62 62Q56 50 62 38z', 'cielo'); D.r('M30 54Q66 66 94 52Q66 78 30 64z', 20, 5, .5); D.f('M10 42L-6 50L10 58z', 'naranja'); D.l('M38 36v28M28 50h20', .6)

# ---------- 04 pólvora
@m
def barco(D, c='J0'):
    D.f('M8 62Q20 66 86 60Q96 56 98 50Q96 76 80 88H24Q12 82 8 62z', 'pardo'); D.l('M14 72Q50 76 92 68M20 80H86', .55); D.r('M62 64Q90 62 97 52Q94 78 80 88H60z', 25, 5, .5); D.l('M50 62V4M76 60V24', 1.5); D.f('M28 14Q50 20 72 14Q78 30 74 44Q50 48 26 44Q32 30 28 14z', c); D.f('M66 28Q78 30 90 28Q93 38 90 50Q78 52 66 50Q69 38 66 28z', c, .9); D.f('M50 2h20l-6 5 6 6H50z', 'carbon', .8); D.l('M8 62L46 12', .5)
    D.f(circ(50, 30, 6), None, .7); D.n(circ(48, 29, 1.2)); D.n(circ(52, 29, 1.2)); D.n(circ(36, 74, 2.4)); D.n(circ(50, 74, 2.4)); D.n(circ(64, 73, 2.4)); D.l('M0 92q8-7 16 0t16 0t16 0t16 0t16 0t16 0', .9, '#2b6177')
M['barco0'] = lambda D: barco(D, 'J0'); M['barco1'] = lambda D: barco(D, 'J1')
def palmera(D, x, y, h, t=.9, inc=8):
    X = x + inc; D.f(f'M{x - h * .05} {y}Q{x} {y - h * .5} {X - h * .03} {y - h * .75}h{h * .07}Q{x + h * .12} {y - h * .45} {x + h * .06} {y}z', 'pardo', t); Y = y - h * .75
    for a, b in ((-.52, .12), (-.4, -.18), (.4, -.2), (.55, .1), (.08, -.3)): D.f(f'M{X} {Y}Q{X + a * h * .5} {Y + b * h - h * .14} {X + a * h} {Y + b * h + h * .1}Q{X + a * h * .5} {Y + b * h + h * .04} {X} {Y}z', 'verde', t * .8)
    D.f(circ(X - 2, Y + 3, h * .05) + circ(X + 4, Y + 4, h * .05), 'cuero', t * .6)
@m
def isla(D):
    D.f('M4 82Q24 56 52 60Q84 60 96 82Q70 96 48 94Q20 96 4 82z', 'arena'); D.p('M14 80Q50 64 86 82Q50 92 14 80z', 16, .6); palmera(D, 42, 78, 70, 1.1); D.f('M66 80Q66 66 78 66Q90 68 88 80z', 'gris', .9); D.l('M0 92q8-6 16 0M84 94q8-6 16 0', .8, '#2b6177')
@m
def remolino(D): D.a(circ(50, 50, 44), 'mar', .75); D.l('M50 50q6-8 12 0q4 14-12 16q-22 0-20-20q4-22 28-20q28 4 26 30q-4 30-36 28q-36-4-34-38q4-26 28-34', 1.5); D.l('M88 24q8 10 8 22M10 76q8 14 20 18', .8)
@m
def tesoro(D): D.f('M6 84Q26 62 50 66Q80 64 94 84Q50 100 6 84z', 'arena'); D.l('M28 30L72 78M72 30L28 78', 3.4, '#b5342a'); D.l('M14 40l5 6M10 58l7 2M80 24l5-5M86 42l8-2', .7)
@m
def ancla(D): D.f(circ(50, 14, 9), 'plomo'); D.f(circ(50, 14, 3.4), None, .6); D.f('M45 22h10v52h-10z', 'plomo'); D.f('M28 30h44v8H28z', 'pardo'); D.f('M50 94Q18 90 10 60L22 66Q28 78 46 78h8Q72 78 78 66L90 60Q82 90 50 94z', 'plomo'); D.r('M54 78Q72 78 78 66L90 60Q82 90 54 93z', 45, 5, .5)
@m
def canon(D): D.f('M8 40Q4 28 18 24L82 30V52L18 58Q4 54 8 40z', 'carbon'); D.f('M80 26h10v30H80z', 'plomo'); D.f('M14 60L60 56L72 78H8z', 'pardo'); D.f(circ(26, 80, 13), 'cuero'); D.f(circ(60, 80, 13), 'cuero'); D.l('M26 68v24M14 80h24M60 68v24M48 80h24', .6); D.l('M8 26Q0 16 8 10', .9)

# ---------- 05 villa
@m
def cuervo(D):
    D.n('M12 34Q22 14 42 18Q56 22 62 38L92 62L78 62L88 76L70 70Q56 82 42 78Q22 70 26 48L4 40z', 1); D.f(circ(33, 30, 4.4), 'oro', .5); D.n(circ(33, 30, 1.8)); D.l('M46 44Q62 50 72 64M42 54Q54 62 60 72', .7, '#8b8782'); D.l('M44 78L40 96M54 78L54 96M32 97L46 95M48 97h14', 1.1)
@m
def farol(D):
    D.l('M36 20Q50 -4 64 20', 1.2); D.f('M32 18h36l6 12H26z', 'plomo'); D.f('M28 30h44l4 48H24z', 'oro'); D.f('M50 38Q62 52 58 64Q56 70 50 70T42 64Q38 52 50 38z', 'naranja', .8); D.l('M39 30l-3 48M61 30l3 48', .8); D.f('M20 78h60v12H20z', 'plomo'); D.r('M62 30h10l4 48H64z', 60, 5, .5)
@m
def fantasma(D):
    D.f('M18 92Q14 8 50 8Q86 8 82 92L70 80L60 94L50 80L38 94L30 80z', 'humo'); D.n(circ(40, 38, 5.5, 8)); D.n(circ(61, 38, 5.5, 8)); D.n(circ(51, 58, 6, 9)); D.r('M66 14Q86 26 82 92L70 80Q80 46 66 14z', 65, 6, .5)
def _sello(D, c): D.f('M50 6L60 14L73 10L78 23L91 28L88 41L97 51L88 61L91 74L78 79L73 92L60 88L50 97L40 88L27 92L22 79L9 74L12 61L3 51L12 41L9 28L22 23L27 10L40 14z', c); D.l(circ(50, 51, 27), .8); D.f('M50 32Q62 38 62 50Q62 62 50 70Q38 62 38 50Q38 38 50 32z', None, .8); D.n(circ(45, 49, 2.6)); D.n(circ(55, 49, 2.6)); D.l('M44 60h12', .8); D.r('M66 12L78 23L91 28L88 41L97 51L88 61L91 74L78 79L70 80Q84 50 66 12z', 60, 6, .45)
@m
def sello0(D): _sello(D, 'J0')
@m
def sello1(D): _sello(D, 'J1')

# ---------- 06 ceniza
def _coche(D, c):
    D.f('M4 66Q4 50 20 48L30 30Q50 22 66 30L78 46Q94 48 96 60L94 74H6z', c); D.f('M34 34Q48 28 62 34L70 46H28z', 'cielo', .8); D.l('M49 30v17', .7); D.r('M62 48L78 46Q94 48 96 60L94 74H66z', 62, 5, .5); D.f(circ(25, 76, 14), 'carbon'); D.f(circ(76, 76, 14), 'carbon'); D.f(circ(25, 76, 6), 'gris', .8); D.f(circ(76, 76, 6), 'gris', .8)
    D.f('M88 60l12-4-4 12z', 'gris', .8); D.f('M86 68l13 0-7 9z', 'gris', .8); D.f('M14 48V34h7v14z', 'plomo', .8); D.l('M13 28q-8-4-4-12M20 26q0-8 8-10', .6); D.f('M40 22h18v8H40z', 'pardo', .7)
@m
def coche0(D): _coche(D, 'J0')
@m
def coche1(D): _coche(D, 'J1')
@m
def bidon(D): D.f('M22 28L34 16H78V94H22z', 'rojo'); D.f('M44 6h22v10H44z', 'carbon'); D.f('M22 28L34 16L40 8L30 4L14 20z', 'plomo'); D.l('M32 40L68 82M68 40L32 82', 1.4); D.r('M62 16h16V94H64z', 60, 6, .5)
@m
def mina(D):
    for a in range(0, 360, 45): D.f(f'M{50 + 26 * math.cos(math.radians(a - 13)):.1f} {54 + 26 * math.sin(math.radians(a - 13)):.1f}L{50 + 45 * math.cos(math.radians(a)):.1f} {54 + 45 * math.sin(math.radians(a)):.1f}L{50 + 26 * math.cos(math.radians(a + 13)):.1f} {54 + 26 * math.sin(math.radians(a + 13)):.1f}z', 'gris', .9)
    D.f(circ(50, 54, 30), 'carbon'); D.f(circ(50, 54, 9), 'rojo'); D.l('M30 44Q34 32 46 30', 1.2, '#e8e2d2')
@m
def horda(D):
    for x, y, k in ((26, 40, .5), (62, 36, .55), (42, 60, .6)):
        with D.en(x - 24, y - 22, k): calavera(D)
    D.l('M10 96L18 60M90 96L82 56M50 98V92', 1.4); D.f('M10 60L20 40L28 62z', 'gris', .9); D.f('M74 58L84 34L92 58z', 'gris', .9)
@m
def refugio(D): D.f('M8 96V40L22 28H78L92 40V96z', 'plomo'); D.r('M66 28H78L92 40V96H70z', 65, 5, .5); D.n('M32 96V56Q50 38 68 56V96z'); D.f('M40 96V62Q50 54 60 62V96z', 'oro', .6); D.l('M8 54h24M68 54h24M8 74h24M68 74h24', .6); D.l('M50 28V6', 1.4); D.f('M50 6h26l-8 7 8 7H50z', 'verde', .9)

# ---------- 07 golpe
@m
def ganzua(D):
    D.l('M14 82L70 26Q80 14 90 22Q94 30 84 34', 2); D.l('M24 92L82 46L78 36', 1.6); D.f('M4 82Q10 72 22 74Q30 82 24 92Q12 98 4 82z', 'cuero'); D.l(circ(60, 70, 1.4), 1)
@m
def soplon(D):
    D.f('M14 98Q14 66 38 62H60Q82 66 84 98z', 'pardo'); D.r('M58 62Q82 66 84 98H64z', 60, 5, .5); D.f(circ(48, 42, 20, 22), 'carne'); D.f('M16 30Q50 18 82 30Q80 36 50 32T16 30z', 'carbon'); D.f('M28 28Q28 6 50 8Q70 6 70 28Q50 24 28 28z', 'carbon'); D.l('M30 24Q50 20 70 24', 1.3, '#d94a3a'); D.n(circ(42, 40, 2.2)); D.n(circ(56, 40, 2.2)); D.f('M58 56Q74 46 80 52Q78 62 64 66z', 'carne', .9); D.l('M44 54q5 2 8-1', .7); D.l('M84 40q8 4 6 14M88 30q14 6 10 28', .8)
@m
def taladro(D):
    D.f('M10 24H64V52H10z', 'naranja'); D.f('M22 52H42L36 92H18z', 'carbon'); D.f('M64 28h12v20H64z', 'plomo'); D.f('M76 33L98 38L76 43z', 'gris'); D.l('M80 34v8M86 35v5', .5); D.l('M18 32h36M18 40h36', .6); D.r('M44 24h20v28H44z', 60, 5, .5); D.f('M42 56h8v9h-7z', 'rojo', .8)

# ---------- 08 aquelarre
def _frasco(D, c, tipo):
    if tipo == 0: D.f('M36 20h28v16q16 6 16 24v32H20V60q0-18 16-24z', 'cielo'); D.a('M22 56h56v35H22z', c, .95); D.f('M33 8h34v13H33z', 'pardo')
    elif tipo == 1: D.f('M42 18h16v26q28 6 28 30q0 20-36 20T14 74q0-24 28-30z', 'cielo'); D.a('M16 66q34-10 68 0q4 26-34 26T16 66z', c, .95); D.f('M39 6h22v13H39z', 'pardo')
    else: D.f('M24 28h52v64H24z', 'cielo'); D.a('M25 44h50v47H25z', c, .95); D.f('M20 14h60v14H20z', 'plomo')
    D.l('M30 56v24', 1, '#ffffff'); D.r('M66 48h12v42H68z', 60, 6, .5)
for _i, (_c, _t) in enumerate((('hoja', 0), ('malva', 1), ('teja', 2), ('mar', 0), ('oro', 1), ('rosa', 2))): M[f'frasco{_i}'] = (lambda c, t: lambda D: _frasco(D, c, t))(_c, _t)
@m
def caldero(D):
    D.f('M22 88L14 98M78 88L86 98'); D.f('M10 40H90Q96 88 50 92Q4 88 10 40z', 'carbon'); D.f(circ(50, 40, 42, 10), 'hoja'); D.l(circ(36, 38, 5) + circ(56, 41, 7) + circ(70, 36, 3), .8); D.f('M4 36Q6 30 12 34M96 36Q94 30 88 34'); D.l('M18 52Q22 76 40 84', 1.3, '#cfc8ba'); D.l('M40 24q-8-10 2-20M58 24q8-10-2-22', 1, '#4f7a4a'); D.l('M22 88L12 99M78 88L88 99', 1.8)
@m
def gato(D):
    D.n('M30 96Q22 60 38 48Q26 40 30 12L42 24Q50 21 58 24L70 12Q74 40 62 48Q76 60 72 96z', 1); D.l('M72 90Q96 86 90 60Q88 50 96 44', 3.4); D.f(circ(42, 34, 4.6), 'oro', .4); D.f(circ(58, 34, 4.6), 'oro', .4); D.n(circ(42, 34, 1.2, 3.6)); D.n(circ(58, 34, 1.2, 3.6)); D.l('M34 42l-14 2M34 45l-12 6M66 42l14 2M66 45l12 6', .6); D.l('M47 41l3 2 3-2', .9, '#f0b0a8')
@m
def bruja(D):
    D.f('M22 98Q20 70 40 62H62Q80 70 80 98z', 'malva'); D.r('M60 62Q80 70 80 98H64z', 60, 5, .5); D.f('M30 58Q22 36 34 30H66Q78 36 70 58Q74 72 66 78L64 56H36L34 78Q26 72 30 58z', 'naranja'); D.f(circ(50, 48, 17, 18), 'menta'); D.f('M50 46Q62 50 56 56Q52 54 48 55z', 'menta', .8); D.n(circ(43, 45, 2.2)); D.n(circ(58, 44, 2.2)); D.l('M42 60q8 5 14-1M38 40l8 2M62 39l-7 2', .7)
    D.f('M10 36Q50 24 92 36Q90 44 50 38T10 36z', 'carbon'); D.f('M28 34Q38 14 48 2Q62 -2 72 8Q60 8 62 16Q66 24 72 34Q50 28 28 34z', 'carbon'); D.f('M30 32Q50 25 70 31L68 25Q50 20 34 26z', 'oro', .7)
@m
def dinamita(D):
    for x in (24, 42, 60): D.f(f'M{x} 34h17v58h-17z', 'rojo'); D.f(circ(x + 8.5, 34, 8.5, 4), 'rosa', .7)
    D.f('M20 54h62v14H20z', 'crema'); D.l('M26 61h50', .5); D.l('M50 32Q46 14 62 14Q76 16 80 6', 1.2); D.f(estrella(82, 8, 12, 5, 6), 'oro', .7)
