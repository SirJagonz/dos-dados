from pluma import *
from motivos1 import pino, arbol, casa, palmera, M as M1
M = {}
def m(f): M[f.__name__] = f; return f
def par(nombre):
    """Registra una pieza en los dos colores de jugador."""
    def dec(f): M[nombre + '0'] = lambda D: f(D, 'J0'); M[nombre + '1'] = lambda D: f(D, 'J1'); return f
    return dec
R = math.radians

# ---------- 09 raíles
def _rail(D, d1, d2, trav):
    for t in trav: D.l(t, 3, '#7a5534')
    D.l(d1, 1.5, '#3a3836'); D.l(d2, 1.5, '#3a3836')
def _arcv(cx, cy, r, a, b): return f'M{cx + r * math.cos(R(a)):.1f} {cy + r * math.sin(R(a)):.1f}A{r} {r} 0 0 {1 if b > a else 0} {cx + r * math.cos(R(b)):.1f} {cy + r * math.sin(R(b)):.1f}'
def _recta(D): _rail(D, 'M39 -1V101', 'M61 -1V101', [f'M30 {y}h40' for y in (8, 25, 42, 59, 76, 93)])
def _curva(D, cx, cy, a, b): _rail(D, _arcv(cx, cy, 39, a, b), _arcv(cx, cy, 61, a, b), [f'M{cx + 30 * math.cos(R(q)):.1f} {cy + 30 * math.sin(R(q)):.1f}L{cx + 70 * math.cos(R(q)):.1f} {cy + 70 * math.sin(R(q)):.1f}' for q in [a + (b - a) * f for f in (.1, .37, .63, .9)]])
@m
def via1(D): _recta(D)
@m
def via2(D): _curva(D, 100, 100, 180, 270)          # sur (2) - este (1)
@m
def via3(D): _curva(D, 100, 100, 180, 270); _curva(D, 0, 0, 0, 90)
@m
def via4(D):
    _recta(D)
    with D.en(100, 0, 1, 90): _recta(D)
@m
def via5(D): # oeste (3) - este (1) - sur (2)
    with D.en(100, 0, 1, 90): _recta(D)
    _rail(D, 'M39 60V101', 'M61 60V101', [f'M30 {y}h40' for y in (76, 93)])
@m
def locomotora(D):
    D.f('M6 34H36V78H6z', 'rojo'); D.f('M2 26H42V35H2z', 'carbon'); D.f('M13 42h15v14h-15z', 'cielo', .8); D.f('M36 46H82Q90 46 90 60V78H36z', 'verde'); D.f('M70 46V26H64V16H84V26H78V46z', 'carbon'); D.f('M48 46q0-10 8-10t8 10z', 'oro', .9); D.f('M88 76L102 92H78z', 'plomo', .9); D.r('M60 62H90V78H60z', 20, 5, .5)
    for x, r in ((20, 13), (48, 10), (70, 10)): D.f(circ(x, 84, r), 'oro'); D.l(f'M{x - r} 84h{2 * r}M{x} {84 - r}v{2 * r}', .5)
    D.f(nube(66, 6, 11, 7, 6), None, .7); D.f(nube(44, 0, 13, 8, 7), None, .7); D.f(circ(90, 54, 4), 'oro', .7)
@m
def cactus(D): D.f('M42 96V24Q42 8 52 8Q62 8 62 24V96z', 'verde'); D.f('M42 62H26Q14 60 14 46V36Q20 28 25 36V46Q26 50 32 50H42zM62 52H74Q86 50 86 36V26Q80 18 75 26V36Q74 40 70 40H62z', 'verde'); D.l('M49 18V92M56 18V92M19 40v8M80 30v8', .5); D.mata(26, 96, 9); D.mata(78, 96, 9); D.f(circ(52, 8, 4), 'rosa', .7)
@m
def bocamina(D): D.f('M2 94L20 40L40 18L62 12L84 38L98 94z', 'pardo'); D.r('M62 12L84 38L98 94H76z', 65, 6, .55); D.n('M28 94V52H70V94z'); D.f('M22 44H76V54H22z', 'cuero'); D.f('M24 52h9v42h-9zM65 52h9v42h-9z', 'cuero'); D.l('M40 94L46 70M58 94L52 70M41 86h16M44 78h11', .9, '#cfc8ba'); D.f('M40 60h18v14l-4 6H44l-4-6z', 'plomo', .8)
@m
def estacion(D): D.f('M8 92V44H92V92z', 'crema'); D.f('M0 46L14 18H86L100 46z', 'teja'); D.f('M40 92V60H60V92z', 'cuero'); D.f('M16 56h16v16H16zM68 56h16v16H68z', 'cielo', .8); D.f(circ(50, 32, 9), None, .8); D.l('M50 32v-5M50 32l4 2', .6); D.r('M72 46H92V92H76z', 65, 6, .5); D.l('M8 34h30M62 34h30', .5)

# ---------- 10 cercado
@m
def dino0(D): # cuello largo
    D.f('M4 74Q18 74 26 60Q34 44 56 46Q66 46 70 34L74 14Q76 4 88 8Q96 12 92 20L84 22Q82 48 78 60Q76 70 70 72L70 92H60L59 76H42L41 92H31L30 74Q16 82 4 74z', 'hoja'); D.n(circ(85, 13, 1.8)); D.r('M26 60Q34 44 56 46Q50 66 30 74z', 50, 6, .5); D.l('M40 50q4 4 0 8M50 48q4 5 0 9M60 48q3 5 0 9', .7)
@m
def dino1(D): # tríceratops
    D.f('M4 66Q12 40 44 40L74 46L72 92H62L60 78H36L34 92H24L22 78Q8 78 4 66z', 'ocre'); D.f('M54 20Q76 14 82 38Q82 56 66 62Q50 58 50 38z', 'teja'); D.f('M64 40Q82 38 94 56Q92 66 78 66Q66 64 62 54z', 'ocre'); D.f('M70 42L82 22L78 44z', None, .8); D.f('M88 52L97 42L93 56z', None, .8); D.n(circ(74, 51, 2)); D.r('M4 66Q12 40 44 40Q30 58 26 78Q8 78 4 66z', 55, 6, .5); D.l('M56 28l4 6M66 22l2 7M76 26l-1 6', .6)
@m
def dino2(D): # estegosaurio
    for x, y, s in ((24, 40, 10), (38, 28, 13), (54, 26, 13), (68, 36, 10)): D.f(f'M{x - s * .7} {y + 10}L{x} {y - s}L{x + s * .7} {y + 10}z', 'teja', .9)
    D.f('M2 60Q12 60 22 46Q44 26 68 44Q74 56 84 58Q96 58 97 68Q92 76 78 74L74 92H64L62 78H38L36 92H26L25 74Q12 72 2 60z', 'mar'); D.n(circ(88, 65, 1.8)); D.l('M92 71l-6 1', .5); D.r('M25 74Q24 56 34 44Q22 46 14 62z', 55, 6, .5); D.l('M4 58l-2-8M9 58l-1-9', .8)
@m
def trex(D):
    D.f('M4 84Q22 84 30 66Q36 50 46 40Q46 14 70 12Q94 12 94 30L92 38L72 40L90 44Q88 52 72 50Q68 66 62 72L66 92H54L48 78L42 92H30L34 76Q20 92 4 84z', 'rojo'); D.f('M72 40l4-1 1 5zM80 39l4-1 1 5zM87 38l4-1v5z', None, .5); D.n(circ(74, 24, 3)); D.l('M68 17l10 4', .9); D.l('M60 54l12 4l-2 5M58 58l10 7', 1); D.r('M30 66Q36 50 46 40Q54 56 48 78L34 76z', 55, 5, .55); D.l('M50 30l-5-4M46 40l-6-3M40 50l-6-3', .8)
@m
def valla(D): D.f('M4 34h92v9H4zM4 58h92v9H4z', 'pardo', .9); D.f('M10 18l6-7 6 7V84H10zM44 18l6-7 6 7V84H44zM78 18l6-7 6 7V84H78z', 'cuero', .9)
@m
def arbolito(D): palmera(D, 44, 92, 80, 1.1, 6); D.mata(24, 94, 12); D.mata(72, 94, 12)

# ---------- 11 thot
@m
def ojo(D): D.f('M4 46Q30 16 60 24Q82 30 96 44Q70 66 44 64Q20 60 4 46z', 'crema'); D.f(circ(50, 43, 16, 17), 'mar'); D.n(circ(50, 43, 7)); D.l('M2 30Q34 2 92 28', 2.2); D.l('M44 64Q42 80 34 92', 1.8); D.l('M56 64Q66 90 86 88Q96 84 90 76Q84 74 82 80', 1.8); D.l(circ(47, 40, 1.5), 1, '#fff')
@m
def anj(D): D.f('M44 48Q24 32 30 16Q36 4 50 4Q64 4 70 16Q76 32 56 48H84V60H56V96H44V60H16V48z', 'oro'); D.f('M50 40Q38 28 41 19Q44 13 50 13Q56 13 59 19Q62 28 50 40z', 'crema', .8); D.r('M50 50H84V60H56V96H51z', 60, 6, .5)
@m
def escarabajo(D):
    D.l('M30 40L10 26M28 56H6M30 72L12 88M70 40L90 26M72 56H94M70 72L88 88', 1.6); D.f('M50 30Q80 32 78 62Q74 92 50 94Q26 92 22 62Q20 32 50 30z', 'mar'); D.f('M32 34Q36 16 50 16Q64 16 68 34Q50 42 32 34z', 'azul'); D.l('M50 38V92M24 54Q50 44 76 54', .9); D.f(circ(50, 9, 8), 'naranja'); D.r('M56 40Q78 40 76 64Q72 86 54 92z', 60, 5, .5); D.l('M30 52Q28 66 34 78', 1, '#fff')
@m
def loto(D):
    D.l('M50 62Q48 80 52 96', 1.6, '#3f6f56')
    for a, c in ((-64, 'lila'), (64, 'lila'), (-34, 'rosa'), (34, 'rosa'), (0, 'crema')):
        with D.en(50, 66, 1, a): D.f('M0 0Q-17 -26 0 -60Q17 -26 0 0z', c); D.l('M0 -8V-40', .4)
    D.f('M30 64Q50 78 70 64Q64 82 50 82Q36 82 30 64z', 'verde')
@m
def thot(D):
    D.f('M20 98Q18 66 40 60H64Q82 66 82 98z', 'crema'); D.f('M32 60H70L64 74H38z', 'mar'); D.l('M36 66H67', .6); D.f('M42 62Q38 40 46 30Q36 24 24 40Q10 54 2 76Q2 44 24 22Q38 8 54 14Q70 22 66 42Q64 54 66 62z', 'plomo'); D.f('M56 12Q80 18 78 62H64Q70 38 56 12z', 'azul'); D.f(circ(45, 24, 3.6), 'oro', .7); D.n(circ(45, 24, 1.6)); D.f(circ(56, 0, 11), 'oro'); D.l('M38 6Q46 20 60 14Q72 10 74 0', 1.4); D.r('M58 74H82V98H62z', 60, 5, .5)
@m
def luna(D): D.f('M62 6Q20 12 20 50Q20 90 62 94Q36 74 38 50Q38 24 62 6z', 'oro'); D.l(circ(28, 46, 3) + circ(31, 64, 2.4), .6)
@m
def piramide(D): D.f('M4 90L50 14L96 90z', 'arena'); D.f('M50 14L96 90H66z', 'ocre'); D.r('M50 14L96 90H66z', 65, 6, .5); D.l('M22 60h36M14 74h48M32 44h22M38 60v14M28 74v16M46 74v16M44 44v16', .5); D.f(circ(84, 20, 10), 'naranja', .9)

# ---------- 12 bola
@m
def bola(D): D.f(circ(50, 50, 42), 'gris'); D.r('M50 8Q92 12 92 50Q88 90 50 92Q80 66 50 8z', 55, 6, .5); D.l('M22 42Q26 22 46 20', 2.4, '#fff'); D.f(circ(34, 34, 5), None, 0)
@m
def flipper(D): D.f('M14 30Q26 14 42 26L92 72Q94 82 84 82L22 56Q8 46 14 30z', 'rojo'); D.f(circ(28, 38, 9), 'oro'); D.n(circ(28, 38, 3)); D.r('M40 60L84 82Q94 82 92 72L60 44z', 0, 6, .5)

# ---------- 13 farol
@m
def jarra(D): D.f('M68 40Q94 36 92 60Q90 82 68 78V68Q80 70 81 58Q80 48 68 50z', 'pardo'); D.f('M16 32H70V92Q44 98 16 92z', 'pardo'); D.l('M30 34V93M44 34V95M57 34V93', .7); D.f('M14 48H72V56H14zM14 76H72V84H14z', 'plomo', .8); D.f(nube(43, 26, 32, 13, 9), 'crema'); D.f('M22 34q2 14 6 14t4-12z', 'crema', .8); D.r('M56 34H70V92H58z', 65, 6, .5)
@m
def cubilete(D): D.f('M24 14L10 84Q50 98 90 84L76 14Q50 6 24 14z', 'cuero'); D.f('M22 22Q50 14 78 22L80 32Q50 24 20 32z', 'pardo', .8); D.l('M14 66Q50 78 86 66', .8); D.r('M62 14L76 14L90 84Q80 90 66 92z', 70, 5, .55); D.l('M34 38Q30 56 30 70', 1, '#e9d8b8'); D.f(circ(50, 50, 12), 'oro', .9); D.f(estrella(50, 50, 8, 3.5), None, .6)
@m
def capitan(D):
    D.f('M10 98Q12 72 36 66H64Q88 72 90 98z', 'azul'); D.r('M62 68Q88 72 90 98H66z', 60, 5, .5); D.f('M44 70L50 84L56 70z', None, .8); D.f(circ(50, 46, 21, 23), 'carne'); D.f('M28 50Q26 82 50 84Q74 82 72 50Q64 60 58 56Q50 52 42 56Q36 60 28 50z', 'pardo'); D.l('M44 66q6 4 12 0', .8); D.l('M38 62q-2 10 4 16M62 62q2 10-4 16M50 72v10', .6); D.n(circ(59, 43, 2.6)); D.n('M34 38H48V46Q41 52 34 46z'); D.l('M30 34L70 42', 1)
    D.f('M6 32Q22 26 26 12Q50 -6 74 12Q78 26 94 32Q72 38 50 28Q28 38 6 32z', 'carbon'); D.f(circ(50, 14, 6), None, .7); D.l('M42 22l16 5M58 22l-16 5', .7, '#efe6d2'); D.f(circ(74, 56, 4), 'oro', .7)
@m
def vela(D): D.f('M36 40h26v52H36z', 'crema'); D.f('M28 90h44v8H28z', 'plomo'); D.f('M36 40q6 16 10 0q2 26 8 0z', 'crema', .7); D.l('M49 40v-8', .9); D.f('M49 6Q62 22 56 32Q49 38 43 32Q38 22 49 6z', 'naranja', .9)

# ---------- 14 circo
def cuadriga(D, c='teja'):
    D.f('M30 40Q36 26 54 28L72 20Q78 8 86 12L96 26L90 32L82 30L76 46Q74 56 66 58H38Q28 54 30 40z', 'pardo'); D.l('M40 56L30 74L36 82M46 58L52 72L46 82M64 57L76 68L70 80M70 52L88 58L90 68', 1.6); D.n(circ(87, 22, 1.8)); D.l('M72 20Q66 28 64 32M76 15Q70 20 68 28', 1.2); D.l('M30 40Q22 40 20 50', 1.4); D.f('M2 34H20L26 62H6z', c); D.f(circ(14, 72, 14), 'oro'); D.l('M14 58v28M0 72h28M4 62l20 20M24 62L4 82', .5); D.f(circ(14, 14, 7.5), 'carne', .9); D.f('M5 12Q6 0 16 2Q24 4 22 12z', 'rojo', .9); D.f('M8 22H20V36H6z', c, .9); D.l('M20 26L70 28', .6)
@m
def cuadriga_(D): cuadriga(D)
@par('denario')
def _den(D, c): D.f(circ(50, 50, 42), c); D.l(circ(50, 50, 33), .8, '#fff'); D.r('M50 8Q92 12 92 50Q88 90 50 92Q82 62 50 8z', 55, 7, .45)
@m
def laurel(D):
    for sx in (-1, 1):
        with D.en(50, 0, 1, 0, sx): D.l('M4 92Q44 80 36 26', 1.2, '#3f6f56'); [D.f(f'M{x} {y}q{dx} {-14} {dx * 1.6} {-22}q{-dx * 1.4} 2 {-dx * 1.6} 22z', 'hoja', .7) for x, y, dx in ((14, 88, 10), (24, 80, 11), (32, 68, 11), (37, 54, 10), (38, 40, 8), (30, 74, -8), (36, 58, -9), (37, 44, -8))]

# ---------- 15 sima
def _gema(D, c, n):
    P = {0: 'M30 26H70L88 46L50 90L12 46z', 1: 'M50 8L84 30V68L50 92L16 68V30z', 2: 'M36 10H64L88 36V64L64 90H36L12 64V36z', 3: 'M50 4L70 34L96 50L70 66L50 96L30 66L4 50L30 34z'}[n]
    D.f(P, c); D.l({0: 'M12 46H88M30 26L40 46L50 90L60 46L70 26', 1: 'M50 8V40L16 68M50 40L84 68M50 40L16 30M50 40L84 30', 2: 'M36 30H64L70 50L64 70H36L30 50zM36 10V30M64 10V30M88 36L70 50M64 90V70M36 90V70M12 36L30 50', 3: 'M30 34L50 50L70 34M30 66L50 50L70 66M50 4V50M50 96V50M4 50H96'}[n], .6); D.r({0: 'M60 46H88L50 90z', 1: 'M50 40L84 30V68L50 92z', 2: 'M64 30L88 36V64L64 90V70z', 3: 'M50 50L70 34L96 50L70 66L50 96z'}[n], 60, 6, .5)
for _n, _c in enumerate(('hoja', 'mar', 'lila', 'rojo')): M[f'gema{_n}'] = (lambda c, n: lambda D: _gema(D, c, n))(_c, _n)
@par('espeleo')
def _esp(D, c): D.f('M22 98Q22 64 40 58H60Q78 64 78 98z', c); D.r('M58 58Q78 64 78 98H64z', 60, 5, .5); D.f(circ(50, 42, 19, 20), 'carne'); D.f('M26 34Q26 10 50 10Q74 10 74 34Q50 26 26 34z', 'oro'); D.f(circ(50, 20, 7), None, .9); D.a('M50 14L88 -8L98 18z', 'oro', .6); D.n(circ(43, 45, 2.4)); D.n(circ(57, 45, 2.4)); D.l('M44 53q6 4 12 0', .8); D.l('M30 66Q50 88 70 66', 1.4, '#efe6d2'); D.f('M12 70h14v22H12z', 'cuero', .9)
@m
def lampara(D): D.l('M34 24Q50 2 66 24', 1.4); D.f('M34 24h32l6 12H28z', 'ocre'); D.f('M30 36h40v36H30z', 'crema'); D.f('M50 42Q60 54 56 62Q50 68 44 62Q40 54 50 42z', 'naranja', .8); D.f('M24 72h52l4 20H20z', 'ocre'); D.r('M60 72h16l4 20H62z', 60, 5, .5); D.l('M40 36v36M60 36v36', .6)
@m
def tienda(D): D.f('M4 90L46 16L92 90z', 'ocre'); D.f('M46 16L92 90H64z', 'naranja'); D.n('M46 34L32 90H58z'); D.f('M46 30Q38 60 24 90H34Q44 62 46 30z', 'crema', .7); D.l('M46 16L42 6M46 16L52 6M4 90L-2 96M92 90l6 6', 1); D.r('M46 16L92 90H74z', 65, 6, .5)

# ---------- 16 amanecer
@m
def zombi(D):
    D.f('M30 98L32 62Q34 54 50 54Q68 54 70 62L72 98z', 'plomo'); D.f('M34 60L6 52L4 60L34 74zM66 60L94 48L97 56L68 74z', 'menta'); D.l('M4 52l-4-4M3 56H-3M96 48l4-5M98 52h5', 1); D.f('M28 34Q26 8 50 8Q74 8 72 34Q72 56 50 58Q28 56 28 34z', 'menta'); D.f(circ(41, 32, 7), None, .8); D.f(circ(61, 32, 5.4), None, .8); D.n(circ(42, 33, 2.2)); D.n(circ(60, 32, 2)); D.n('M38 46Q50 40 62 47Q50 54 38 46z'); D.l('M44 44v4M52 43v4', .7, '#fff'); D.l('M52 10l4 8l5-3M34 14l-4-6M46 8V1M64 12l5-6', .8); D.r('M60 12Q74 18 72 34Q72 52 58 57Q70 34 60 12z', 60, 5, .5); D.l('M40 72l8 6M60 70l-6 8M46 86h10', .7)
@m
def cabana(D): D.f('M14 92V48H86V92z', 'pardo'); D.l('M14 58h72M14 68h72M14 78h72', .6); D.f('M4 52L24 18H76L96 52z', 'teja'); D.f('M40 92V62H60V92z', 'cuero'); D.f('M20 58h14v14H20zM66 58h14v14H66z', 'oro', .9); D.l('M27 58v14M20 65h14M73 58v14M66 65h14', .6); D.f('M62 20V4H74V20z', 'plomo', .9); D.f(nube(76, -4, 11, 6, 6), None, .7); D.r('M60 18H76L96 52H70z', 65, 6, .5); D.l('M14 42h72M20 30h58', .5)
@m
def barricada(D): D.f('M2 36L96 26L98 40L4 52z', 'pardo'); D.f('M2 62L97 58L98 72L4 78z', 'ocre'); D.f('M18 14L32 12L38 92L24 94zM66 10L80 9L82 90L68 92z', 'cuero'); D.n(circ(27, 44, 2)); D.n(circ(73, 36, 2)); D.n(circ(30, 70, 2)); D.n(circ(75, 66, 2)); D.l('M44 34l12-1M44 70l16-2', .5)
@m
def bengala(D): D.l('M20 94L58 46', 4.2); D.l('M20 94L58 46', 2.4, '#c8402f'); D.f(estrella(64, 34, 32, 12, 9), 'naranja'); D.f(estrella(64, 34, 17, 8, 8), 'oro', .6); D.l('M96 6l-6 6M98 34h-6M64 -2v6M30 14l6 6', .8)
@m
def persona(D): D.f('M22 98Q20 62 40 56H60Q80 62 78 98z', 'verde'); D.r('M58 56Q80 62 78 98H62z', 60, 5, .5); D.f(circ(50, 34, 20, 22), 'carne'); D.f('M28 34Q24 8 50 8Q78 8 72 36Q66 20 50 22Q36 20 28 34z', 'cuero'); D.n(circ(43, 38, 2.4)); D.n(circ(58, 38, 2.4)); D.l('M44 48q6 4 12 0', .8)
@m
def pinos(D): pino(D, 30, 92, 74, 'bosque', 1); pino(D, 72, 94, 84, 'verde', 1); pino(D, 52, 99, 56, 'bosque', 1)

# ---------- 17 parque
@m
def llama(D): D.f('M50 4Q58 24 72 36Q88 54 80 74Q72 96 50 96Q26 96 20 74Q14 54 30 36Q34 50 42 48Q46 26 50 4z', 'naranja'); D.f('M52 44Q56 56 64 64Q70 76 62 86Q56 92 48 92Q36 90 34 78Q34 68 42 62Q44 70 48 68Q50 56 52 44z', 'oro', .8); D.l('M28 60Q24 74 32 84', .8)
@m
def humo(D): D.f(nube(50, 52, 42, 34, 10, 4), 'gris'); D.l('M30 52q8-12 20-4q14 8 4 16q-10 2-10-6M62 40q10-4 14 6M28 66q6 6 14 4', .8)
@m
def bombero(D):
    D.f('M18 98Q18 64 38 58H62Q82 64 82 98z', 'rojo'); D.r('M60 58Q82 64 82 98H64z', 60, 5, .5); D.l('M22 78H78M50 60V98', 2, '#f2c84b'); D.f(circ(50, 40, 19, 20), 'carne'); D.f('M18 34Q50 20 82 34Q84 40 72 38Q50 30 28 38Q16 40 18 34z', 'rojo'); D.f('M28 32Q26 8 50 6Q74 8 72 32Q50 24 28 32z', 'rojo'); D.f('M42 10h16v14l-8 5-8-5z', 'oro', .8); D.n(circ(43, 42, 2.4)); D.n(circ(58, 42, 2.4)); D.l('M42 51Q50 46 58 51', 1.4)
@m
def puerta(D): D.f('M20 96V12H80V96z', 'verde'); D.f('M30 22H70V48H30zM30 58H70V86H30z', 'hoja', .7); D.f(circ(72, 56, 4), 'oro', .8); D.f('M12 94h76v6H12z', 'piedra', .8)
@m
def manguera(D): D.f(circ(44, 54, 34), 'rojo'); D.l(circ(44, 54, 26) + circ(44, 54, 18), .8); D.f(circ(44, 54, 9), 'plomo'); D.f('M66 28L88 6L98 16L76 38z', 'oro')

# ---------- 18 neón
@m
def credito(D): D.f('M50 6L88 28V72L50 94L12 72V28z', 'malva'); D.f('M50 20L76 35V65L50 80L24 65V35z', 'rosa', .8); D.l('M62 40Q50 32 42 42Q36 52 44 60Q54 66 62 58M50 28V72', 1.5); D.r('M50 6L88 28V72L66 84z', 55, 7, .4)
@m
def fama(D): D.f(estrella(50, 52, 46, 20), 'oro'); D.r('M50 32L61 38L96 38L68 60L78 90L50 72z', 60, 6, .5); D.n(circ(43, 50, 2.6)); D.n(circ(58, 50, 2.6)); D.l('M42 58q8 8 17 0', .9)
@m
def robot(D): D.f('M22 34H78V84H22z', 'gris'); D.f('M30 44H70V60H30z', 'carbon'); D.f(circ(41, 52, 5), 'rosa', .6); D.f(circ(59, 52, 5), 'menta', .6); D.l('M36 72H64M42 68v8M50 68v8M58 68v8', .7); D.l('M50 34V18', 1.2); D.f(circ(50, 13, 6), 'rojo', .9); D.f('M12 48h10v20H12zM78 48h10v20H78z', 'plomo', .9); D.r('M62 34H78V84H66z', 62, 5, .5)

# ---------- 19 templo
@m
def serpiente(D): D.f('M20 90Q4 88 8 74Q12 62 34 64Q54 66 52 54Q50 46 34 46Q16 44 18 28Q22 12 48 14L62 10Q82 8 84 22Q84 36 66 34L50 28Q34 26 34 32Q36 36 48 36Q70 38 70 56Q70 78 40 76Q24 74 24 78Q30 82 52 82Q74 82 90 70Q86 94 52 94z', 'verde'); D.n(circ(70, 19, 2.6)); D.l('M84 22L98 26M98 26l5-4M98 26l5 4', 1, '#c8402f'); D.l('M30 50l6 8M40 48l6 9M56 44l8 8M58 60l10 4M14 72l8 6M36 66l0 9M46 66l2 9', .7)
@m
def arana(D): D.l('M34 48L14 30L4 40M32 56L10 54L0 66M34 64L16 74L10 90M40 70L30 86L32 98M66 48L86 30L96 40M68 56L90 54L100 66M66 64L84 74L90 90M60 70L70 86L68 98M50 20V-4', 1.6); D.f(circ(50, 58, 22, 20), 'carbon'); D.f(circ(50, 32, 14, 13), 'carbon'); D.f(circ(45, 30, 3.4), 'oro', .5); D.f(circ(56, 30, 3.4), 'oro', .5); D.f('M44 52L56 52L46 68H56z', 'rojo', .6)
@m
def dardos(D):
    for y in (24, 50, 76): D.l(f'M20 {y}H82', 1.8, '#7c5636'); D.f(f'M80 {y - 7}L98 {y}L80 {y + 7}z', 'plomo', .9); D.f(f'M4 {y - 9}L22 {y - 2}V{y + 2}L4 {y + 9}L10 {y}z', 'rojo', .9); D.l(f'M-2 {y - 5}h-8M-2 {y + 5}h-8', .6)
@m
def derrumbe(D): D.f('M10 60L18 36L40 32L48 54L34 70z', 'piedra'); D.f('M44 34L54 8L82 12L88 36L64 46z', 'gris'); D.f('M50 64L70 48L94 60L90 88L58 92z', '#a99f94'); D.f('M8 92L20 72L44 78L46 94z', 'gris'); D.r('M66 10L82 12L88 36L64 46z', 60, 6, .5); D.r('M76 50L94 60L90 88L74 90z', 60, 6, .5); D.l('M22 24V8M34 22V4M92 28V44M6 50V34', .8)
@m
def momia(D): D.f('M26 98Q20 60 32 50Q24 8 50 6Q76 8 68 50Q80 60 74 98z', 'hueso'); D.l('M30 18Q50 28 70 16M28 28Q50 24 72 30M30 46Q50 54 69 44M32 54Q50 46 68 56M28 66Q50 76 73 62M25 78Q50 70 75 80M26 90Q50 96 75 88', .8); D.n('M34 32Q50 28 66 33L65 42Q50 38 35 42z'); D.f(circ(43, 37, 3.4), 'rojo', .4); D.f(circ(58, 37, 3.4), 'rojo', .4); D.l('M70 54Q90 60 92 80M68 20Q80 18 84 8', 1.2); D.r('M62 10Q74 22 68 50Q80 60 74 98H62z', 65, 6, .4)
@m
def idolo(D): D.f('M18 92H82V80H18z', 'piedra'); D.f('M28 80Q24 60 34 54Q18 44 24 22Q34 6 50 6Q66 6 76 22Q82 44 66 54Q76 60 72 80z', 'oro'); D.f('M34 26h12v9H34zM54 26h12v9H54z', 'menta', .8); D.n(circ(40, 31, 2)); D.n(circ(60, 31, 2)); D.l('M50 28L46 42H54z', .8); D.n('M36 46H64V51H36z'); D.l('M42 46v5M50 46v5M58 46v5', .5, '#fff'); D.l('M24 20L10 10M76 20L90 10M50 6V-4M30 66h40M34 72h32', .8); D.r('M62 10Q82 24 72 46L66 54Q76 60 72 80H60z', 60, 6, .5)
@m
def templo(D):
    for i, (x, y, w) in enumerate(((4, 78, 92), (14, 60, 72), (24, 43, 52), (34, 27, 32))): D.f(f'M{x} {y + 18}V{y}H{x + w}V{y + 18}z', 'piedra' if i % 2 else 'gris'); D.r(f'M{x + w * .74} {y}H{x + w}V{y + 18}H{x + w * .78}z', 62, 5, .45); D.l(f'M{x + 9} {y + 9}h8M{x + w - 24} {y + 7}h7', .5)
    D.f('M40 28V10H60V28z', 'gris'); D.f('M36 11H64L50 0z', 'verde'); D.n('M46 28V17H54V28z'); D.f('M42 96L46 28H54L58 96z', 'crema', .8); [D.l(f'M{45.4 - (y - 28) * .045:.1f} {y}h{9.2 + (y - 28) * .09:.1f}', .5) for y in range(34, 96, 7)]
    D.mata(8, 97, 9, 4, .8, (60, 100, 60)); D.mata(90, 97, 9, 4, .8, (60, 100, 60)); D.l('M18 60q-3 8 0 14M78 44q4 6 1 12', 1, '#3f6f56')
@par('explora')
def _exp(D, c): D.f('M22 98Q22 66 40 60H60Q78 66 78 98z', c); D.r('M58 60Q78 66 78 98H64z', 60, 5, .5); D.f(circ(50, 42, 18, 20), 'carne'); D.f('M10 34Q50 18 90 34Q88 42 50 34T10 34z', 'pardo'); D.f('M30 32Q30 10 42 12Q50 18 58 12Q70 10 70 32Q50 24 30 32z', 'pardo'); D.l('M31 28Q50 20 69 28', 1.6, '#4a2c18'); D.n(circ(43, 43, 2.4)); D.n(circ(57, 43, 2.4)); D.l('M44 52q6 4 12 0', .8); D.l('M34 62L64 96', 2, '#4a2c18')

# ---------- 20 landnám
@m
def runa(D): D.f('M24 94Q18 40 32 16Q48 -2 66 14Q82 40 76 94z', 'gris'); D.r('M60 10Q82 34 76 94H62z', 65, 6, .5); D.l('M44 78V26L62 40L44 52', 2.6, '#b5342a'); D.mata(18, 96, 12); D.mata(82, 96, 12)
@par('drakkar')
def _drak(D, c): D.l('M50 62V6', 1.7); D.f('M20 12Q50 20 80 12Q86 32 80 50Q50 56 20 50Q14 32 20 12z', c); D.l('M34 15V52M50 17V54M66 15V52', 1.1, '#fff'); D.f('M4 44Q-4 34 6 26Q14 24 16 32Q10 32 12 40Q14 62 30 64H70Q86 62 88 40Q90 32 84 32Q86 24 94 26Q104 34 96 44Q94 88 70 90H30Q6 88 4 44z', 'pardo'); D.n(circ(8, 32, 1.8)); D.l('M12 74Q50 82 88 74', .6); [(D.f(circ(x, 68, 8), k, .9), D.n(circ(x, 68, 2))) for x, k in ((26, 'oro'), (42, 'crema'), (58, 'oro'), (74, 'crema'))]; D.l('M-4 94q8-6 16 0t16 0t16 0t16 0t16 0t16 0t16 0', .9, '#2b6177')
@m
def casalarga(D): D.f('M6 88Q4 60 20 44Q50 20 80 44Q96 60 94 88z', 'oliva'); D.f('M34 88V62Q50 46 66 62V88z', 'cuero'); D.n('M42 88V70Q50 62 58 70V88z'); D.l('M34 60L20 30M66 60L80 30', 1.6); D.l('M16 60Q24 48 32 44M12 74Q20 60 30 56M84 60Q76 48 68 44M88 74Q80 60 70 56', .7); D.r('M70 40Q96 58 94 88H72z', 60, 6, .5)

# ---------- 21 sonar
@m
def submarino(D): D.f('M4 60Q8 44 40 42H70Q94 44 98 60Q92 78 66 80H30Q8 76 4 60z', 'plomo'); D.f('M38 43L42 22H64L68 43z', 'gris'); D.l('M54 22V6H66', 1.6); D.l('M8 52L-4 42M8 68L-4 78', 1.6); D.f(circ(34, 60, 5), 'oro', .8); D.f(circ(52, 60, 5), 'oro', .8); D.f(circ(70, 60, 5), 'oro', .8); D.r('M4 66Q50 80 97 62Q92 78 66 80H30Q8 76 4 66z', 20, 5, .5)
@m
def destructor(D): D.f('M2 56H98L86 84H14z', 'plomo'); D.f('M24 56V40H44V56zM52 56V30H72V56z', 'gris'); D.f('M56 30V18H66V30z', 'teja', .9); D.l('M34 40V20M28 26h12M6 50L22 46M44 46L56 42', 1.2); D.f('M56 36h12v7H56z', 'cielo', .7); D.r('M56 58H97L86 84H50z', 25, 6, .5); D.l('M-2 90q8-6 16 0t16 0t16 0t16 0t16 0t16 0', .8, '#2b6177')
@m
def boya(D): D.f('M22 66Q50 56 78 66L70 86Q50 94 30 86z', 'rojo'); D.f('M36 62L44 26H56L64 62Q50 58 36 62z', 'crema'); D.f('M40 44h20l3 12H37z', 'rojo', .8); D.f(circ(50, 18, 9), 'oro'); D.l('M66 10q8 8 0 16M34 10q-8 8 0 16M74 4q14 14 0 28M26 4q-14 14 0 28', .8); D.l('M4 90q8-6 16 0t16 0t16 0t16 0t16 0', .9, '#2b6177')
@m
def explosion(D): D.f(estrella(50, 50, 48, 24, 9, -80), 'naranja'); D.f(estrella(50, 50, 28, 14, 8, -70), 'oro', .8); D.l('M44 44l12 12M56 44L44 56', 1.8, '#a52a1c')
@m
def salpicadura(D): D.f('M20 70Q8 60 14 46Q24 50 28 58Q24 34 34 22Q44 34 44 52Q48 26 60 14Q68 34 62 54Q72 42 84 42Q86 60 76 72Q50 84 20 70z', 'agua'); D.a(circ(50, 76, 40, 11), 'agua', .7); D.l(circ(50, 76, 40, 11), .9, '#2b6177'); D.l(circ(12, 30, 3) + circ(88, 26, 3.4) + circ(48, 6, 3), .8, '#2b6177')
@m
def misil(D):
    with D.en(50, 50, 1, 45): D.f('M-11 34V-18Q-10 -40 0 -52Q10 -40 11 -18V34z', 'gris'); D.f('M-11 -16Q-10 -40 0 -52Q10 -40 11 -16z', 'rojo'); D.f('M-11 14L-24 38L-11 34zM11 14L24 38L11 34z', 'plomo', .9); D.f('M-8 34L0 58L8 34z', 'naranja', .9); D.r('M2 -14H11V34H2z', 60, 6, .5)
@m
def radar(D): D.f(circ(50, 50, 44), 'verde'); D.l(circ(50, 50, 30) + circ(50, 50, 15), .7, '#d8efd0'); D.l('M50 6V94M6 50H94', .6, '#d8efd0'); D.a('M50 50L80 18Q96 34 94 50z', 'hoja', 1); D.l('M50 50L80 18', 1.4, '#e8ffd8'); D.f(circ(66, 40, 4), 'oro', .5); D.f(circ(30, 66, 3), 'oro', .5)

# ---------- 22 hoyo
@m
def astronauta(D):
    D.f('M20 60H34V88H20z', 'plomo'); D.f('M28 98L30 62Q32 54 50 54Q68 54 70 62L72 98H56L52 82H48L44 98z', 'crema'); D.r('M58 56Q70 58 72 98H60z', 65, 5, .45); D.f(circ(50, 32, 25), 'crema'); D.f('M32 30Q34 16 50 16Q68 16 69 32Q66 44 50 44Q34 44 32 30z', 'noche'); D.l('M40 24Q46 20 52 22', 1.6, '#fff'); D.f('M42 64h16v12H42z', 'cielo', .7); D.f(circ(46, 70, 2), 'rojo', .4); D.f(circ(54, 70, 2), 'oro', .4)
    D.l('M68 64L84 74L88 62', 3.4); D.l('M68 64L84 74L88 62', 2, '#f4ead2'); D.l('M92 54L74 98H66', 1.5)
@m
def pelota(D): D.f(circ(50, 50, 40), None); D.r('M56 12Q90 22 90 50Q88 86 54 90Q84 60 56 12z', 55, 7, .5); D.p('M20 30H70V78H20z', 22, 1.1)
@m
def bandera(D): D.n(circ(40, 90, 26, 6)); D.l('M40 90V8', 1.8); D.f('M42 8Q62 2 90 20Q66 26 42 40z', 'rojo'); D.r('M66 6L90 20Q66 26 60 30z', 60, 6, .5)
@m
def tierra(D): D.f(circ(50, 50, 44), 'agua'); D.f('M30 14Q52 10 56 24Q50 30 54 40Q42 52 32 44Q22 46 16 36Q20 20 30 14z', 'hoja', .7); D.f('M60 48Q78 42 90 52Q86 76 70 86Q60 78 64 66Q54 58 60 48z', 'hoja', .7); D.r('M50 6Q94 10 94 50Q90 92 50 94Q86 62 50 6z', 55, 6, .5)

# ---------- 23 caravana
@m
def camello(D):
    D.f('M10 48Q14 36 26 40Q32 18 44 40Q50 44 54 38Q62 18 70 42Q74 48 78 40L82 24Q84 12 96 16L100 24L90 30Q88 52 80 60Q74 66 72 64L74 94H66L62 68H34L30 94H22L22 64Q12 62 10 48z', 'ocre'); D.n(circ(91, 20, 1.6)); D.f('M34 40H64V54H34z', 'rojo', .9); D.l('M36 47h26M40 54v5M50 54v5M60 54v5', .6); D.l('M10 48Q4 54 8 64', 1.2); D.r('M22 64L24 50H34V68L30 94H22z', 60, 5, .5)
@m
def zoco(D): D.f('M4 94V52H96V94z', 'arena'); D.f('M26 52Q26 20 50 14Q74 20 74 52z', 'mar'); D.l('M50 14V4', 1.2); D.f('M50 4q8 2 2 8z', 'oro', .8); D.f('M6 52V22H18V52zM82 52V22H94V52z', 'arena'); D.f('M4 22L12 8L20 22zM80 22L88 8L96 22z', 'mar', .9); D.n('M38 94V72Q50 56 62 72V94z'); D.f('M12 68h16v12H12zM72 68h16v12H72z', 'teja', .8); D.r('M74 52H96V94H78z', 62, 5, .5); D.r('M54 16Q74 22 74 52H62z', 60, 5, .5)
@m
def odre(D): D.f('M42 18Q32 34 20 46Q8 64 22 82Q44 98 72 86Q92 70 80 50Q70 34 60 18z', 'pardo'); D.f('M40 6H62V18H40z', 'crema'); D.l('M42 24H60', 1.2); D.f('M48 44Q62 60 58 70Q50 78 40 70Q36 60 48 44z', 'agua', .9); D.r('M64 34Q80 50 80 60Q82 80 60 90Q74 62 64 34z', 60, 6, .5)
@m
def mercancia(D): D.f('M10 40H60V88H10z', 'pardo'); D.l('M10 40L60 88M60 40L10 88', .8); D.f('M52 56Q50 34 70 34Q92 36 92 62Q94 90 72 90Q52 88 52 56z', 'malva'); D.f('M58 36Q70 42 84 36L78 22H64z', 'malva', .9); D.l('M60 35Q70 40 82 35', 1.2, '#f2c84b'); D.f('M18 40Q18 16 38 18Q54 20 52 40z', 'teja'); D.r('M78 40Q94 50 92 66Q92 88 76 90Q86 66 78 40z', 60, 6, .5)
@m
def oasis(D): D.a(circ(50, 80, 46, 14), 'agua', .95); D.l(circ(50, 80, 46, 14), .9); palmera(D, 26, 82, 74, 1, 10); palmera(D, 70, 80, 56, .9, -8); D.l('M34 82q6-4 12 0M54 88q6-4 12 0', .6)
@m
def sol(D): [D.l(f'M{50 + 32 * math.cos(R(a)):.1f} {50 + 32 * math.sin(R(a)):.1f}L{50 + 46 * math.cos(R(a)):.1f} {50 + 46 * math.sin(R(a)):.1f}', 1.4, '#c86a1e') for a in range(0, 360, 30)]; D.f(circ(50, 50, 25), 'oro'); D.r('M54 26Q74 32 74 50Q72 72 52 75Q68 52 54 26z', 55, 6, .5)

# ---------- 24 gira
@m
def carpa(D):
    D.f('M10 94V54H90V94z', 'crema'); [D.a(f'M{x} 54h16v40h-16z', 'rojo', 1) for x in (10, 42, 74)]; D.l('M26 54V94M42 54V94M58 54V94M74 54V94', .7); D.f('M50 14Q36 40 4 54H96Q64 40 50 14z', 'rojo'); D.f('M50 14Q44 40 36 54H64Q56 40 50 14z', 'crema', .8); D.l('M4 54q8 8 15 0q8 8 15 0q8 8 16 0q8 8 15 0q8 8 15 0q8 8 16 0', .9); D.l('M50 14V2', 1.1); D.f('M50 2l16 5-16 6z', 'azul', .8); D.n('M42 94Q44 72 50 66Q56 72 58 94z'); D.r('M66 34Q80 48 96 54H72z', 60, 5, .5)
@m
def estrellita(D): D.f(estrella(50, 52, 46, 20), 'oro'); D.r('M50 32L61 38L96 38L68 60L78 90L50 72z', 60, 6, .5)
@m
def elefante(D): D.f('M10 92V54Q12 26 46 26Q78 22 82 46L80 92H64V72H30V92z', 'gris'); D.f(circ(74, 40, 21), 'gris'); D.f('M84 46Q100 60 90 84Q84 94 78 88Q88 72 74 56z', 'gris'); D.f('M66 26Q44 20 44 44Q48 62 66 54z', 'piedra'); D.n(circ(80, 36, 2.4)); D.f('M58 24L74 4L88 20z', 'rojo', .9); D.f(circ(74, 4, 4), 'oro', .7); D.f('M22 28Q40 22 52 27V46H22z', 'malva', .9); D.r('M10 92V56Q16 40 24 34V92z', 60, 6, .5); D.l('M10 54Q2 60 4 72', 1)
@m
def payaso(D): D.f(nube(22, 40, 17, 18, 7), 'naranja'); D.f(nube(78, 40, 17, 18, 7, 2), 'naranja'); D.f(circ(50, 48, 30, 33), 'crema'); D.f('M30 24L50 -8L70 24Q50 14 30 24z', 'azul'); D.f(circ(50, -6, 6), 'oro', .8); D.f(circ(50, 52, 8), 'rojo'); D.n(circ(38, 40, 3)); D.n(circ(62, 40, 3)); D.l('M38 32v16M62 32v16', .7); D.f('M32 62Q50 84 68 62Q50 72 32 62z', 'rojo', .9); D.f('M22 86L50 90L78 86L80 98L50 94L20 98z', 'oro')

# ---------- 25 puente
@par('samurai')
def _sam(D, c):
    D.f('M26 66L14 96H46L50 80L54 96H84L70 66z', 'noche'); D.r('M60 68H70L84 96H66z', 60, 5, .5); D.f('M26 40H70L74 70H22z', c); D.f('M40 40L50 58L58 40z', None, .8); D.f('M22 62H74V69H22z', 'crema', .9); D.f(circ(50, 26, 15, 16), 'carne'); D.n('M34 24Q32 6 50 6Q68 6 66 24Q58 14 50 15Q42 14 34 24z'); D.n(circ(51, 4, 6, 5)); D.n(circ(55, 28, 2)); D.n(circ(45, 28, 2)); D.l('M41 24l6 2M59 24l-6 2M46 36h8', .8); D.f('M66 42L82 56L76 62L62 56z', c, .9); D.f('M74 56L82 52L86 58L78 63z', 'carne', .8); D.l('M82 56L104 14', 2.6); D.l('M83 55L104 14', 1.5, '#dfe5e8'); D.l('M78 50l10 8', 1.6)
@m
def fuji(D): D.f('M-4 94Q30 80 40 24H62Q72 80 104 94z', 'azul'); D.f('M40 24H62Q66 44 72 54L64 48L58 58L50 46L44 58L38 50L32 54Q38 40 40 24z', None, .8); D.r('M56 58L72 54Q82 80 104 94H70z', 60, 6, .5); D.f(circ(82, 22, 12), 'rojo')
@m
def incienso(D): D.f('M14 74H86L78 92H22z', 'cuero'); D.f('M10 68H90V76H10z', 'pardo'); D.l('M50 68V30', 2, '#8d3240'); D.f(circ(50, 29, 3), 'naranja', .7); D.l('M50 24Q40 16 50 10T48 -4', 1, '#7f8286'); D.r('M60 76H85L78 92H64z', 60, 6, .5)

# ---------- 26 ur
@par('ficha')
def _fic(D, c): D.f(circ(50, 54, 42), 'carbon'); D.f(circ(50, 48, 42), c); [D.f(circ(50 + 20 * math.cos(R(a)), 48 + 20 * math.sin(R(a)), 5.4), None, .8) for a in (45, 135, 225, 315)]; D.f(circ(50, 48, 5.4), None, .8); D.l('M20 32Q28 16 46 12', 1.6, '#fff')
@m
def roseta(D):
    for a in range(0, 360, 45):
        with D.en(50, 50, 1, a): D.f('M0 -8Q-13 -26 0 -44Q13 -26 0 -8z', 'mar' if a % 90 else 'teja', .9)
    D.f(circ(50, 50, 9), 'oro', .9)
@m
def leon(D): D.f(nube(56, 40, 34, 34, 11), 'naranja'); D.f(circ(58, 42, 22, 23), 'ocre'); D.f(circ(42, 22, 6), 'ocre', .9); D.f(circ(74, 22, 6), 'ocre', .9); D.n(circ(50, 38, 2.6)); D.n(circ(66, 38, 2.6)); D.n('M54 46h8l-4 5z'); D.l('M58 51v5M50 60q8-4 8-4q0 0 8 4M44 50l-12-2M44 54l-12 4M72 50l12-2M72 54l12 4', .8); D.f('M20 98Q22 74 44 72H70Q90 76 90 98z', 'ocre')

# ---------- 27 dédalo
@m
def minotauro(D): D.f('M8 98Q10 68 34 64H66Q90 68 92 98z', 'cuero'); D.f('M24 28Q4 24 4 2Q14 16 30 18zM76 28Q96 24 96 2Q86 16 70 18z', 'crema'); D.f('M26 34Q24 14 50 14Q76 14 74 34L66 60Q64 74 50 74Q36 74 34 60z', 'pardo'); D.f('M36 58Q50 50 64 58Q66 74 50 76Q34 74 36 58z', 'rosa'); D.n(circ(44, 63, 2.6)); D.n(circ(56, 63, 2.6)); D.l('M44 68Q50 80 56 68', 1.6, '#e2a01f'); D.f(circ(39, 38, 4.6), 'oro', .6); D.f(circ(61, 38, 4.6), 'oro', .6); D.n(circ(40, 39, 2)); D.n(circ(60, 39, 2)); D.l('M32 30l12 5M68 30l-12 5', 1.3); D.n(nube(50, 14, 14, 7, 6)); D.f('M24 32L10 38L24 44zM76 32L90 38L76 44z', 'pardo', .9); D.r('M60 18Q76 20 74 34L66 60L60 58z', 60, 5, .5)
@m
def teseo(D): D.f('M22 98Q22 68 40 62H60Q78 68 78 98z', 'crema'); D.f('M36 62L70 98H78Q78 72 60 62z', 'J0'); D.f(circ(50, 42, 17, 20), 'carne'); D.f('M28 40Q26 14 52 14Q76 16 74 40V56L64 60V42H48V34H40V56L30 54z', 'oro'); D.f('M30 16Q34 -6 62 -2Q90 4 86 40Q78 14 56 14Q42 12 30 16z', 'rojo'); D.l('M34 8l4 7M46 0l2 12M60 -1l-1 14M74 6l-6 12M83 20l-8 6', .6); D.n(circ(46, 42, 2.4)); D.n(circ(58, 44, 2.4)); D.r('M62 64Q78 70 78 98H68z', 60, 5, .5)
@m
def ovillo(D): D.f(circ(48, 52, 36), 'rojo'); D.l('M16 40Q48 26 80 40M14 54Q50 40 84 56M22 74Q50 56 78 72M34 20Q20 50 36 84M52 16Q40 52 56 88M66 22Q62 50 74 76', .7); D.l('M78 78Q90 92 100 84T118 88', 1.6, '#c8402f')

# ---------- 28 ochomil
def _puno(D, x=0): pass
@m
def piedra(D): D.f('M20 66Q14 40 24 32Q30 22 40 28Q46 18 56 26Q64 20 72 28Q84 28 84 44V66Q82 88 54 90Q26 90 20 66z', 'carne'); D.l('M40 28Q36 40 38 48M56 26Q52 38 54 46M72 28Q68 38 70 46', .9); D.f('M18 60Q22 46 44 50Q62 52 60 62Q58 70 44 68Q34 68 26 72z', 'carne'); D.r('M66 48H84V66Q82 86 58 90Q74 72 66 48z', 60, 6, .5); D.f('M30 88H78L80 100H28z', 'rojo', .9)
@m
def papel(D): D.f('M28 58L22 26Q22 16 30 18Q34 20 36 28L40 46L38 12Q40 2 48 6Q50 8 50 16L52 44L56 10Q60 2 66 8Q68 12 66 20L64 46L74 24Q80 16 86 22Q88 28 84 34L74 64Q72 88 52 90Q34 90 28 74L10 54Q8 44 16 44Q22 46 28 58z', 'carne'); D.l('M34 66Q50 58 66 68M48 74Q52 66 62 60', .7); D.r('M66 50L84 34L74 64Q72 86 56 90Q68 70 66 50z', 60, 6, .5); D.f('M32 86H70L72 98H30z', 'azul', .9)
@m
def tijera(D): D.f('M34 54L20 14Q20 4 28 6Q34 8 36 16L48 46L58 10Q62 2 70 6Q74 10 72 18L64 50Q76 50 78 62V72Q74 90 54 92Q32 92 28 74V62Q28 56 34 54z', 'carne'); D.f('M30 60Q46 52 58 58Q64 64 58 70Q46 70 40 74z', 'carne'); D.l('M62 54Q58 62 62 68M72 54Q68 62 72 70', .8); D.r('M64 50Q76 50 78 62V72Q74 90 58 92Q70 70 64 50z', 60, 6, .5); D.f('M34 88H74L76 100H32z', 'verde', .9)
@par('alpinista')
def _alp(D, c): D.f('M20 60H34V92H20z', 'pardo'); D.f('M26 98L28 62Q32 52 50 52Q68 52 72 62L74 98H56L52 82H46L42 98z', c); D.r('M58 54Q70 56 74 98H60z', 62, 5, .5); D.f(circ(50, 34, 19), 'carne'); D.f('M28 32Q26 8 50 8Q74 8 72 32Q50 24 28 32z', c); D.f(circ(50, 5, 6), None, .8); D.f('M32 30H68V40Q60 46 52 40H48Q40 46 32 40z', 'naranja', .9); D.l('M70 62L88 52', 3.6); D.l('M70 62L88 52', 2.1, c); D.l('M90 26V96', 1.5); D.f('M78 30Q90 20 104 30L90 30z', 'plomo', .8)
@m
def tiendita(D): D.f('M4 90L50 18L96 90z', 'naranja'); D.f('M50 18L96 90H70z', 'teja'); D.n('M50 44L36 90H64z'); D.r('M50 18L96 90H78z', 65, 6, .5); D.a('M0 88H100V96H0z', 'cielo', .8); D.l('M0 92Q50 86 100 92', .7)

# ---------- 29 bloqueo
@par('crucero')
def _cru(D, c): D.f('M4 50L18 28L58 34L98 50L58 66L18 72z', c); D.f('M18 28L10 12L42 30zM18 72L10 88L42 70z', 'plomo'); D.f('M50 42L74 50L50 58z', 'cielo', .8); D.f('M6 40L-8 44L-4 50L-8 56L6 60z', 'naranja', .9); D.l('M22 40H44M22 60H44M34 30V70', .6); D.r('M20 56L58 60L98 50L58 66L18 72z', 15, 5, .5)
@par('contra')
def _con(D, c): D.f(circ(50, 56, 46, 17), c); D.f('M24 50Q26 20 50 20Q74 20 76 50Q50 60 24 50z', 'cielo'); D.f(circ(44, 42, 6), 'menta', .8); D.f(circ(57, 42, 6), 'menta', .8); D.n(circ(45, 42, 2.2)); D.n(circ(56, 42, 2.2)); D.f(circ(20, 60, 4), 'oro', .7); D.f(circ(40, 67, 4), 'oro', .7); D.f(circ(62, 67, 4), 'oro', .7); D.f(circ(80, 60, 4), 'oro', .7); D.l('M34 78L28 92M50 80V96M66 78L72 92', .9, '#c86a1e'); D.r('M60 44L94 50Q100 62 70 71z', 20, 5, .5)

# ---------- 30 faro
@m
def aceite(D): D.f('M20 30H76V94H20z', 'mar'); D.f('M30 14H50V30H30z', 'plomo'); D.f('M56 18Q74 6 84 22L78 30H56z', 'plomo', .9); D.f('M48 42Q64 60 58 72Q48 82 38 72Q32 60 48 42z', 'oro', .9); D.r('M62 30H76V94H64z', 62, 6, .5)
@m
def cerillas(D): D.f('M14 44H86V84H14z', 'ocre'); D.f('M22 52H78V76H22z', 'rojo', .8); D.l('M30 44L26 14M46 44V10M62 44L68 12', 2, '#d9b98a'); D.f(circ(26, 13, 4.6, 6), 'rojo', .8); D.f(circ(46, 9, 4.6, 6), 'rojo', .8); D.f(circ(68, 11, 4.6, 6), 'rojo', .8); D.l('M34 64h32', .9, '#fff'); D.r('M70 44H86V84H72z', 60, 6, .5)

# ---------- 31 diana
@par('dardo')
def _dar(D, c): # la punta cae en (8, 92)
    D.l('M8 92L34 66', 1.7, '#55524e'); D.f('M30 60L40 70L64 46L54 36z', 'oro'); D.l('M38 52l10 10M46 44l10 10', .6); D.l('M59 41L72 28', 2.4); D.f('M66 34L70 10L88 -2L84 16zM66 34L90 30L102 12L84 16z', c)

# ---------- 32 dama
@m
def dama(D): D.f('M26 96Q28 70 40 58H60Q72 70 74 96z', 'vino'); D.r('M58 58Q72 70 74 96H62z', 60, 5, .5); D.f('M20 92H80V99H20z', 'oro', .9); D.f('M32 34Q24 60 34 66L38 44zM68 34Q76 60 66 66L62 44z', 'cuero'); D.f(circ(50, 38, 17, 19), 'carne'); D.f('M33 34Q34 20 50 22Q66 20 67 34Q58 28 50 29Q42 28 33 34z', 'cuero', .8); D.f('M28 24L22 -2L38 12L50 -8L62 12L78 -2L72 24Q50 14 28 24z', 'oro'); D.f(circ(50, 9, 3.4), 'rojo', .6); D.n(circ(44, 40, 2)); D.n(circ(57, 40, 2)); D.l('M46 49q4 3 9 0', 1, '#b5342a'); D.f('M40 60Q50 70 60 60L56 74H44z', 'crema', .8)
@m
def trono(D): D.f('M22 60V14Q30 4 36 14Q50 -4 64 14Q70 4 78 14V60z', 'oro'); D.f('M32 58V24Q50 10 68 24V58z', 'vino'); D.f('M12 58H88V72H12z', 'vino'); D.f('M12 48H22V94H12zM78 48H88V94H78z', 'oro'); D.f('M22 72H78V82H22z', 'oro'); D.l('M40 34l6 6M54 34l6 6M47 46l6 6', .7, '#f2c84b'); D.f(circ(50, 9, 4), 'rojo', .7); D.r('M58 20Q68 24 68 28V58H60z', 60, 5, .5)
@m
def columna(D): D.f('M16 84H84V96H16z', 'piedra'); D.f('M26 24H74L70 84H30z', 'crema'); D.f('M14 12H86V24H14z', 'piedra'); D.l('M38 26l1 56M50 26v56M62 26l-1 56', .7); D.r('M62 24H74L70 84H60z', 65, 6, .5); D.l(circ(20, 24, 5) + circ(80, 24, 5), .7)
