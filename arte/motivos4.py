"""Piezas de los juegos de mesa (33-40), en caja de 100x100."""
from pluma import *
M = {}
def m(f): M[f.__name__] = f; return f
def pone(n, f): M[n] = f
CJ = ('J0', 'J1'); SU = ('#a9c3ee', '#f0b3a6')
# ---------- iconos de Siete Vidas
@m
def pescado(D): D.f('M10 50Q30 18 62 30Q70 34 76 44L94 26Q88 50 94 74L76 56Q66 78 40 74Q22 70 10 50z', '#7fb3c8', 1.1); D.a('M12 52Q36 66 74 58Q62 76 40 74Q22 70 12 52z', '#fffdf6', .9); D.l('M34 34Q42 50 34 68', .9); D.n(circ(24, 46, 3.4)); D.l('M46 40q6 4 0 8M56 40q6 4 0 8M50 54q6 4 0 8M62 48q5 4 0 7', .6); D.l('M80 44l8-8M80 56l8 8M78 50h12', .6)
@m
def garra(D): D.f('M14 92Q8 44 40 6Q32 50 36 90Q26 98 14 92z', 'crema', 1.1); D.f('M40 94Q36 46 64 10Q58 52 62 90Q50 100 40 94z', 'crema', 1.1); D.f('M66 92Q64 54 90 18Q86 58 86 88Q76 96 66 92z', 'crema', 1.1); D.a('M14 78Q24 86 37 78L36 92Q24 98 14 92zM40 80Q50 88 62 80V92Q50 100 40 94zM66 80Q76 86 86 80V89Q76 96 66 92z', 'rojo', .9)
@m
def roba(D):
    with D.en(34, 54, 1, -14): D.f(caja(-22, -32, 44, 64, 5), 'azul', 1); D.f(circ(0, 0, 10), 'oro', .7)
    with D.en(60, 46, 1, 10): D.f(caja(-22, -32, 44, 64, 5), 'papel', 1.1); D.l('M0 16V-14M-10 -5L0 -16L10 -5', 2, '#3f8f4f')
@m
def destierra(D): D.f('M22 92V44Q50 4 78 44V92z', 'gris', 1.2); D.l('M50 36V64M39 46H61', 2.4); D.r('M62 26Q78 36 78 44V92H66z', 62, 6, .5); D.f('M10 92Q50 82 90 92V98H10z', 'hoja', .9)
@m
def tiraya(D):
    with D.en(46, 40, 1, -20): D.f(caja(-24, -32, 48, 60, 5), 'papel', 1.1); D.l('M-12 -16L12 14M12 -16L-12 14', 2.6, '#c8402f')
    D.l('M78 40V84M66 72L78 88L90 72', 2.6)
@m
def aguante(D): D.f('M50 6Q70 18 90 14Q94 66 50 96Q6 66 10 14Q30 18 50 6z', '#c9a27a', 1.3); D.l('M50 8V94M12 44H88', .8); D.r('M66 16L90 14Q92 62 56 90z', 62, 7, .5)
@m
def bigote(D): D.n('M50 44Q28 30 10 48Q4 54 2 44Q0 70 26 66Q44 64 50 54Q56 64 74 66Q100 70 98 44Q96 54 90 48Q72 30 50 44z')
# ---------- Máscaras: poderes
@m
def p_arle(D): D.f('M10 34Q30 20 50 32Q70 20 90 34Q92 62 70 66Q56 64 50 54Q44 64 30 66Q8 62 10 34z', 'papel', 1.1); [D.a(f'M{x} {y}l9 11l-9 11l-9-11z', c, 1) for x, y, c in ((22, 30, 'rojo'), (42, 34, 'oro'), (60, 34, 'verde'), (80, 32, 'mar'))]; [D.n(circ(x, 45, 7, 5)) for x in (32, 68)]; D.f('M50 32Q40 12 26 8M50 32Q60 12 74 8', None, 1, tapa=False); D.f(circ(25, 8, 5), 'oro', .8); D.f(circ(75, 8, 5), 'oro', .8); D.l('M24 78q26 14 52 0', 1.4, '#c8402f')
@m
def p_medico(D): D.f('M22 26Q30 10 58 12Q84 18 82 46Q80 70 58 72Q46 74 40 66Q22 78 4 94Q8 66 22 50Q18 38 22 26z', 'crema', 1.2); D.f(circ(52, 38, 11), 'carbon', .9); D.f(circ(52, 38, 7), 'agua', .6); D.l('M22 50Q34 58 40 66M14 78l8-7M10 84l3 2', .7); D.f('M14 18Q50 -4 92 20L88 26Q50 8 18 26z', 'carbon', .9); D.f('M34 12Q36 -4 58 -2Q74 0 74 14Q52 6 34 12z', 'carbon', .9); D.r('M70 20Q84 30 82 46Q80 70 58 72Q76 48 70 20z', 58, 6, .5)
@m
def p_colom(D): D.f('M8 44Q26 26 50 40Q74 26 92 44Q94 72 70 74Q56 72 50 62Q44 72 30 74Q6 72 8 44z', 'rosa', 1.1); [D.n(circ(x, 54, 8.6, 6)) for x in (30, 70)]; D.l('M14 46Q26 34 44 44M56 44Q74 34 86 46', 1, '#8d3240'); D.f('M50 40Q38 24 42 4Q54 14 54 40z', 'papel', .9); D.f('M46 40Q30 30 24 12Q42 16 50 38zM54 40Q70 30 76 12Q58 16 50 38z', 'malva', .9); D.f(circ(50, 42, 4.6), 'oro', .8); D.l('M92 48Q100 60 94 78', 1.1, '#8d3240')
@m
def puente(D): D.f('M2 66Q50 14 98 66V84H80Q76 56 50 54Q24 56 20 84H2z', 'piedra', 1.2); D.l('M4 58Q50 8 96 58', 1.6); [D.l(f'M{x} {y}v-9', 1) for x, y in ((14, 54), (30, 42), (50, 36), (70, 42), (86, 54))]; D.l('M10 70h9M84 70h9M34 50l5 6M66 50l-5 6M50 44v9', .6)
# ---------- Bosque
@m
def baya(D): D.l('M34 50Q44 20 66 10M66 54Q64 30 66 10', 1.5, '#5b8a4f'); D.f('M64 12Q84 2 94 18Q78 28 64 12z', 'hoja', .9); D.f(circ(32, 66, 20), '#b83a4c', 1.1); D.f(circ(68, 72, 20), '#c8455a', 1.1); D.l('M22 58q4-7 11-6M58 64q4-7 11-6', 1.2, '#fff')
@m
def bellota(D): D.f('M20 44Q20 84 50 96Q80 84 80 44z', '#c98d4a', 1.2); D.f('M12 44Q14 20 50 18Q86 20 88 44Q50 54 12 44z', '#7c5636', 1.2); D.l('M50 18V6', 2.4); D.l('M24 30l10 12M42 24l12 20M60 24l12 18M34 26l-8 14M56 24l-14 20M74 28l-12 16', .6); D.l('M34 62q2 14 10 20', 1, '#fff3dc')
# ---------- Vidrieras: 5 vidrios emplomados
def _vid(c, dib):
    def f(D): D.f(caja(3, 3, 94, 94, 5), c, 2); D.a('M8 8H92L8 92z', '#ffffff', .2); dib(D); D.l('M12 26Q14 14 28 12', 1.6, '#fff')
    return f
def _v0(D): D.l('M4 36Q28 20 50 36T96 36M4 66Q28 50 50 66T96 66', 2.2); D.a('M4 36Q28 20 50 36T96 36V66Q72 82 50 66T4 66z', '#8fb4ea', .7)
def _v1(D): D.f(circ(50, 50, 20), '#ffe08a', 2); [D.l(f'M{50 + 21 * math.cos(math.radians(a)):.1f} {50 + 21 * math.sin(math.radians(a)):.1f}L{50 + 56 * math.cos(math.radians(a)):.1f} {50 + 56 * math.sin(math.radians(a)):.1f}', 2) for a in range(0, 360, 45)]
def _v2(D): D.f('M50 12L88 50L50 88L12 50z', '#f08a78', 2.1); D.f('M50 32L68 50L50 68L32 50z', '#c8402f', 1.7)
def _v3(D): D.f('M16 84Q14 24 84 16Q86 78 16 84z', '#a5d098', 2.1); D.l('M8 92L72 28M34 66V46M34 66H54M50 50V34M50 50H66', 1.5)
def _v4(D): [D.f(circ(50 + 20 * math.cos(math.radians(a)), 50 + 20 * math.sin(math.radians(a)), 16), '#c9a9dc', 1.8) for a in range(-90, 270, 72)]; D.f(circ(50, 50, 12), 'oro', 1.7)
for _i, (_c, _d) in enumerate((('#4a78c8', _v0), ('#eeb03c', _v1), ('#cf4433', _v2), ('#4f9a5a', _v3), ('#8a62ae', _v4))): pone(f'vidrio{_i}', _vid(_c, _d))
@m
def martillo(D):
    with D.en(50, 50, 1, 40): D.f('M-6 -18H6V52Q0 58 -6 52z', '#c9a27a', 1.1); D.f('M-30 -44H22L34 -34L22 -20H-30z', 'plomo', 1.2); D.l('M-18 -44V-20', .8); D.r('M0 -44H22L34 -34L22 -20H6z', 60, 6, .5)
@m
def rotos(D): D.f('M8 84L30 40L46 66L38 90z', '#cf4433', 1.1); D.f('M44 88L56 34L84 24L74 62L88 86z', '#8ec3cf', 1.1); D.l('M56 34L70 58L88 86M70 58L44 88', .8); D.f('M26 30L42 10L50 32z', '#eeb03c', 1)
# ---------- La Comarca
def _aldeano(c):
    def f(D): D.f('M50 6Q66 6 66 24Q66 34 58 40Q76 44 92 60Q88 70 72 64Q72 76 88 96H12Q28 76 28 64Q12 70 8 60Q24 44 42 40Q34 34 34 24Q34 6 50 6z', c, 1.7); D.l('M40 18q3-7 10-7', 1.5, '#fff'); D.r('M58 42Q76 46 90 60Q86 68 72 64Q72 76 86 94H60z', 60, 7, .55)
    return f
# ---------- Enjambre: losetas hexagonales
HEX = poli([(50 + 55 * math.sin(math.radians(60 * i)), 50 - 55 * math.cos(math.radians(60 * i))) for i in range(6)])
def patas(D, l, t=2.2): [D.l(d, t) for d in l]
def bi_R(D): D.f('M44 44Q16 14 10 36Q8 56 42 54zM56 44Q84 14 90 36Q92 56 58 54z', '#e6f1f2', 1); D.f('M50 38Q66 42 66 62Q64 84 50 90Q36 84 34 62Q34 42 50 38z', 'oro', 1.2); D.n('M36 56Q50 62 64 56L65 64Q50 71 35 64zM37 72Q50 79 63 72L59 80Q50 85 41 80z', .4); D.f(circ(50, 32, 12), 'oro', 1.1); D.n(circ(45, 32, 2.6)); D.n(circ(55, 32, 2.6)); D.f('M40 22L38 8L46 15L50 6L54 15L62 8L60 22z', '#e2803a', .9)
def bi_E(D): patas(D, ['M34 44L14 34L10 22', 'M32 58L10 60L6 70', 'M34 72L18 84', 'M66 44L86 34L90 22', 'M68 58L90 60L94 70', 'M66 72L82 84']); D.f('M50 30Q74 34 72 62Q68 86 50 88Q32 86 28 62Q26 34 50 30z', '#5d9068', 1.3); D.l('M50 36V88', 1.3); D.l('M34 50Q42 44 47 50M66 50Q58 44 53 50M34 66Q42 60 47 66M66 66Q58 60 53 66', .8); D.f('M36 34Q38 18 50 18Q62 18 64 34Q50 40 36 34z', '#3f6f56', 1.1); D.f('M44 19Q34 14 38 2Q46 6 48 17zM56 19Q66 14 62 2Q54 6 52 17z', 'carbon', .9); D.l('M36 44q3-5 8-6', 1.2, '#fff')
def bi_G(D): D.f('M22 60Q28 40 56 42Q80 44 84 56Q74 72 48 72Q28 72 22 60z', '#a3b552', 1.2); D.l('M52 62L70 22L86 82', 3.4); D.l('M52 62L70 22L86 82', 1.5, '#a3b552'); D.l('M40 70L30 88M54 71L56 88', 1.9); D.f('M12 48Q14 32 28 34Q40 40 36 56Q28 66 18 62Q10 58 12 48z', '#b9c96a', 1.1); D.f(circ(22, 46, 4.6), 'papel', .8); D.n(circ(21, 46, 2.2)); D.l('M22 34Q20 14 40 8M28 34Q34 20 54 18', .9); D.l('M44 50Q60 46 78 56M46 58Q60 56 74 60', .7)
def bi_A(D): patas(D, ['M40 46Q22 24 10 34L4 50', 'M38 52Q18 42 6 58', 'M40 60Q20 64 14 84', 'M44 64Q32 78 34 94', 'M60 46Q78 24 90 34L96 50', 'M62 52Q82 42 94 58', 'M60 60Q80 64 86 84', 'M56 64Q68 78 66 94'], 1.9); D.f(circ(50, 64, 18, 19), '#8d5a72', 1.2); D.l('M50 52l6 8-6 8-6-8z', .9, '#f0d8c8'); D.f(circ(50, 40, 12, 11), '#a4708a', 1.1); [D.n(circ(a, b, r)) for a, b, r in ((45, 38, 2.6), (55, 38, 2.6), (41, 33, 1.3), (59, 33, 1.3))]; D.l('M46 47l2 5M54 47l-2 5', 1, '#fffdf6')
def bi_H(D): patas(D, ['M46 50L24 38L14 46', 'M46 54L22 58L12 70', 'M46 58L28 76L26 90', 'M54 50L76 38L86 46', 'M54 54L78 58L88 70', 'M54 58L72 76L74 90'], 1.8); D.f(circ(50, 74, 13, 17), '#c4553a', 1.2); D.f(circ(50, 51, 7, 9), '#c4553a', 1); D.f(circ(50, 31, 12, 12), '#d2674a', 1.1); D.n(circ(45, 30, 2.4)); D.n(circ(55, 30, 2.4)); D.l('M44 21Q38 8 26 10M56 21Q62 8 74 10', 1.2); D.l('M41 70Q50 76 59 70M41 79Q50 85 59 79', .7); D.l('M46 40l3-3M54 40l-3-3', .8)
def bi_P(D): D.f('M48 40Q24 10 8 22Q4 50 44 58zM52 40Q76 10 92 22Q96 50 56 58z', '#cdb6da', 1.2); D.f('M46 56Q18 60 20 82Q38 90 48 66zM54 56Q82 60 80 82Q62 90 52 66z', '#b39ac6', 1.1); [D.f(circ(a, 33, 6.4), 'oro', .8) for a in (24, 76)]; [D.n(circ(a, 33, 2.4)) for a in (24, 76)]; D.f('M50 34Q57 38 56 56Q55 78 50 84Q45 78 44 56Q43 38 50 34z', '#7a6288', 1); D.f(circ(50, 32, 7.4), '#8d74a0', .9); D.l('M47 25Q42 12 32 10M53 25Q58 12 68 10', 1); D.l('M36 16l-4-4M64 16l4-4M12 44l6-3M88 44l-6-3', .6)
for _j in (0, 1):
    pone(f'aldeano{_j}', _aldeano(CJ[_j]))
    for _b, _f in (('R', bi_R), ('E', bi_E), ('G', bi_G), ('A', bi_A), ('H', bi_H), ('P', bi_P)):
        def _h(D, j=_j, g=_f):
            D.f(HEX, SU[j], 0); D.l(HEX, 3.1, CJ[j]); D.l(HEX, 1)
            with D.en(50, 51, .72):
                with D.en(-50, -50): g(D)
        pone(f'b{_b}{_j}', _h)
# ---------- Torres de Marfil (vistas algo desde arriba)
def _piso(w, hh, c, vent):
    def f(D):
        y = 62; r = w * .36; D.f(f'M{50 - w} {y}V{y + hh}A{w} {r} 0 0 0 {50 + w} {y + hh}V{y}z', c, 1.4); D.r(f'M{50 + w * .4} {y}V{y + hh + r * .9}Q{50 + w} {y + hh + r * .4} {50 + w} {y + hh}V{y}z', 62, 6, .55); D.f(circ(50, y, w, r), 'papel', 1.3); D.l(circ(50, y, w * .78, r * .74), .6)
        n = vent; [D.n(f'M{50 + a * w * .62 - 3.4} {y + hh + r * (1 - a * a * .35) - 1}v-8q3.4-5 6.8 0v8z', 0) for a in ([-1, 0, 1] if n == 3 else [-.55, .55] if n == 2 else [0])]
    return f
pone('piso1', _piso(46, 14, '#efe4c8', 3)); pone('piso2', _piso(37, 14, '#e8d8b2', 2)); pone('piso3', _piso(28, 14, '#dfcb9c', 1))
@m
def cupula(D): D.f('M22 66Q20 26 50 20Q80 26 78 66Q50 84 22 66z', '#3f8f96', 1.5); D.l('M50 22Q34 40 36 72M50 22Q66 40 64 72', .8); D.r('M60 24Q80 34 78 66Q70 74 60 75Q70 48 60 24z', 60, 6, .5); D.l('M50 20V8', 1.4); D.f(circ(50, 8, 5), 'oro', 1); D.l('M30 44q3-10 10-14', 1.5, '#fff')
def _mago(c, o, barba):
    def f(D): D.f('M24 96Q24 58 40 52H60Q76 58 76 96Q50 104 24 96z', c, 1.4); D.r('M58 54Q76 60 76 96L62 99z', 62, 6, .55); D.f(circ(50, 42, 15, 14), 'carne', 1.1); D.n(circ(44, 40, 2.1)); D.n(circ(56, 40, 2.1)); D.f('M35 44Q36 74 50 80Q64 74 65 44Q58 52 50 50Q42 52 35 44z', barba, 1); D.f('M26 34Q34 26 38 24L48 -6Q60 -2 58 8Q60 18 64 24Q70 28 76 34Q50 42 26 34z', c, 1.3); D.f(estrella(50, 18, 6, 2.6), 'oro', .7); D.l('M84 98V38', 2.6); D.l('M84 98V38', 1.3, '#a8794c'); D.f(circ(84, 32, 7.4), o, 1.1)
    return f
pone('mago0', _mago('J0', 'oro', 'papel')); pone('mago1', _mago('J1', 'agua', '#d9b98c'))
def _esc(c, dib):
    def f(D): D.f(circ(50, 50, 46), c, 1.4); D.l(circ(50, 50, 38), .6); dib(D)
    return f
def e0(D): D.l('M18 40H60Q76 38 72 26Q62 18 58 30M14 54H76Q90 56 84 70Q74 78 70 66M24 68H50Q62 70 58 80', 2.8, '#fffdf6'); D.l('M18 40H60Q76 38 72 26Q62 18 58 30M14 54H76Q90 56 84 70Q74 78 70 66M24 68H50Q62 70 58 80', .7)
def e1(D): D.f('M12 66Q24 22 58 24Q82 28 80 48Q72 38 62 42Q52 50 60 62Q72 70 88 62Q82 82 50 82Q24 82 12 66z', '#8ec3cf', 1.2); D.l('M24 64Q32 38 54 34M34 72Q38 56 48 50', .9, '#fffdf6')
def e2(D): D.f('M58 10L28 54H46L36 90L74 42H54L66 10z', 'oro', 1.4)
def e3(D): D.f(caja(26, 54, 48, 26), 'piedra', 1.2); D.f(caja(32, 28, 36, 26), 'crema', 1.2); D.l('M50 54V80M38 28V54', .7); D.r('M58 28H68V54H74V80H62z', 62, 6, .5)
def e4(D): D.f('M44 82Q46 50 26 34Q42 36 48 50Q46 30 56 16Q58 34 54 52Q64 42 78 40Q58 56 56 82z', '#a8794c', 1.2); D.l('M44 82Q34 84 26 92M50 82V94M56 82Q66 84 74 92', 1.6); D.f('M26 34Q14 32 14 20Q28 20 26 34zM56 16Q48 6 56 0Q66 8 56 16zM78 40Q82 26 92 28Q92 42 78 40z', 'hoja', .9)
def e5(D): D.f('M18 66Q18 24 50 20Q82 24 82 66z', '#3f8f96', 1.3); D.f(caja(14, 66, 72, 11), 'piedra', 1.1); D.l('M50 20Q34 40 36 66M50 20Q66 40 64 66M50 20V10', .9); D.f(circ(50, 10, 4), 'oro', .8)
def e6(D): [D.l(f'M50 50L{50 + 36 * math.cos(math.radians(a)):.1f} {50 + 36 * math.sin(math.radians(a)):.1f}M{50 + 22 * math.cos(math.radians(a)):.1f} {50 + 22 * math.sin(math.radians(a)):.1f}l{12 * math.cos(math.radians(a + 45)):.1f} {12 * math.sin(math.radians(a + 45)):.1f}M{50 + 22 * math.cos(math.radians(a)):.1f} {50 + 22 * math.sin(math.radians(a)):.1f}l{12 * math.cos(math.radians(a - 45)):.1f} {12 * math.sin(math.radians(a - 45)):.1f}', 2, '#fffdf6') for a in range(-90, 270, 60)]
def e7(D): D.n('M50 50q-10-2-6-12q10-8 18 2q8 16-8 24q-22 6-30-14q-2-26 24-30q32 0 34 30q-2 34-34 36', 1.6, '#1e1a18') if 0 else D.l('M50 50q-8-2-5-10q9-8 16 2q7 14-8 21q-20 5-27-12q-2-24 22-28q30 0 32 28q-2 31-32 33', 3, '#1e1a18'); D.f(circ(50, 47, 4), 'oro', .8)
for _i, (_c, _d) in enumerate((('#7fa9b8', e0), ('#3f7f9c', e1), ('#6a5fa0', e2), ('#b98a5a', e3), ('#c9d8a4', e4), ('#e8c79a', e5), ('#5d86c0', e6), ('#a98fc0', e7))): pone(f'escuela{_i}', _esc(_c, _d))
# ---------- Pirotecnia: fichas de la bolsa
def _pir(c, dib):
    def f(D): D.f(circ(50, 50, 46), c, 1.6); D.a('M12 30Q30 6 58 6Q24 24 12 60z', '#fff', .28); dib(D)
    return f
def c0(D): D.n(circ(50, 58, 22)); D.l('M62 40Q70 24 82 28', 1.8, '#c9a27a'); D.f(estrella(82, 26, 9, 4, 6), 'oro', .6); D.l('M38 52q3-8 10-9', 1.6, '#fff')
def c1(D): D.f('M22 64L30 34L52 24L76 36L80 62L58 80L34 78z', 'carbon', 1.2); D.l('M30 34L48 46L76 36M48 46L58 80', .9, '#b9b5aa')
def c2(D): [D.l(f'M{50 + 9 * math.cos(math.radians(a)):.1f} {50 + 9 * math.sin(math.radians(a)):.1f}L{50 + 33 * math.cos(math.radians(a)):.1f} {50 + 33 * math.sin(math.radians(a)):.1f}', 2.6, '#fff3dc') for a in range(0, 360, 30)]; D.f(circ(50, 50, 8), 'oro', 1)
def c3(D): [D.l(f'M50 50Q{50 + 20 * math.cos(math.radians(a)):.1f} {40 + 20 * math.sin(math.radians(a)):.1f} {50 + 32 * math.cos(math.radians(a + 26)):.1f} {54 + 32 * math.sin(math.radians(a + 26)):.1f}', 2, '#e4f2ff') for a in range(0, 360, 45)]; D.f(circ(50, 50, 6), 'papel', .9)
def c4(D): D.f(estrella(50, 50, 34, 14, 8), '#fff0b0', 1.1); D.f(circ(50, 50, 10), 'naranja', 1)
def c5(D): [D.f(circ(50 + r * math.cos(math.radians(a)), 50 + r * math.sin(math.radians(a)), 4.4), '#eaffd8', .7) for r, n in ((14, 5), (30, 10)) for a in [i * 360 / n for i in range(n)]]
def c6(D): D.f('M50 14L62 40L88 50L62 60L50 88L38 60L12 50L38 40z', '#e6d8f4', 1.2); D.l('M50 26V74M26 50H74', .8)
def c7(D): [D.l(f'M50 22L{x} 84', 1.5, '#8a8478') for x in (18, 30, 42, 58, 70, 82)]; D.f(circ(50, 22, 7), 'oro', 1); [D.f(estrella(x, 84, 5, 2.2, 4), 'oro', .5) for x in (18, 42, 58, 82)]
for _i, (_c, _d) in enumerate((('#efe6d2', c0), ('#d98a3a', c1), ('#cc4236', c2), ('#3f74c0', c3), ('#eebb3a', c4), ('#4f9a5a', c5), ('#8562a8', c6), ('#e9e6df', c7))): pone(f'polvo{_i}', _pir(_c, _d))
def _cohete(c):
    def f(D): D.l('M50 62V100', 2.4); D.l('M50 62V100', 1.1, '#c9a27a'); D.f('M34 34H66V70H34z', c, 1.4); D.f('M28 36L50 2L72 36z', 'oro', 1.3); D.l('M34 46L66 56M34 56L66 66', 1.4, '#fffdf6'); D.r('M56 34H66V70H56z', 62, 5, .5); D.l('M36 70Q28 78 34 88', 1.2)
    return f
pone('cohete0', _cohete('J0')); pone('cohete1', _cohete('J1'))
@m
def cubo(D): D.l('M20 36Q50 -10 80 36', 1.8); D.f('M16 36H84L74 92Q50 98 26 92z', 'gris', 1.3); D.f(circ(50, 36, 34, 9), 'agua', 1); D.r('M66 40H83L74 92L62 94z', 62, 6, .5); D.l('M20 56H80M23 74H77', .7)
@m
def mecha(D): D.l('M14 88Q40 92 36 64Q32 40 56 42Q74 44 70 28', 5); D.l('M14 88Q40 92 36 64Q32 40 56 42Q74 44 70 28', 3, '#c9a27a'); D.f(estrella(70, 22, 20, 8, 8), 'oro', 1); D.f(circ(70, 22, 6), 'naranja', .7)
@m
def bolsa(D): D.f('M34 32Q4 60 14 84Q26 98 50 98Q74 98 86 84Q96 60 66 32z', '#a8794c', 1.4); D.f('M28 14Q38 22 50 16Q62 22 72 14Q74 26 66 34H34Q26 26 28 14z', '#c9a27a', 1.2); D.l('M32 33Q50 38 68 33', 2.2, '#c8402f'); D.f(estrella(50, 68, 15, 6), 'oro', .9); D.r('M66 36Q92 60 86 84Q76 96 58 98Q80 70 66 36z', 60, 6, .5)
@m
def maquina(D): D.f(caja(18, 26, 64, 46, 8), '#c98a4a', 1.4); D.f(caja(26, 34, 48, 26, 5), '#2f4a44', 1); [D.f(circ(x, 46, 6), 'oro', .7) for x in (39, 61)]; D.l('M50 26V12', 1.5); D.f(circ(50, 9, 5), 'rojo', 1); D.l('M38 66H62M44 63v6M50 63v6M56 63v6', .8); D.f('M12 40h6v18h-6zM82 40h6v18h-6z', 'plomo', 1); D.f('M26 72H74L82 96H18z', '#8d5a3a', 1.2); D.f(circ(50, 85, 6), 'oro', .8)
@m
def pasa(D): D.f(caja(26, 6, 48, 88, 8), 'carbon', 1.3); D.f(caja(31, 16, 38, 64), '#cfe2e2', .9); D.f(circ(50, 87, 3.4), 'papel', .6); D.l('M40 48H62M54 38L64 48L54 58', 2.4, '#c8402f')
