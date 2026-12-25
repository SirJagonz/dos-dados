"""Piezas de Obsidiana, Abisal y La Guerra del Desván, en caja de 100x100."""
from pluma import *
M = {}
def m(f): M[f.__name__] = f; return f
def pone(n, f): M[n] = f
CJ = ('J0', 'J1'); SU = ('#d3e0f6', '#f8d6cc')
# ---------- La Guerra del Desván: juguetes
def oj(D, x, y, r=2.6): D.n(circ(x, y, r)); D.n(circ(x + r * .3, y - r * .4, r * .34), 0, '#fff')
def cuerda(D, x, y, k=1, rot=0):
    with D.en(x, y, k, rot): D.l('M0 0V-10', 2.6); D.l(circ(-6, -15, 5), 2.2, '#c98a2a'); D.l(circ(6, -15, 5), 2.2, '#c98a2a'); D.l(circ(-6, -15, 5), .6); D.l(circ(6, -15, 5), .6)
def ju_soldado(D): D.f('M28 92H72V98H28z', 'verde', 1.1); D.f('M38 72H49V92H36zM51 72H62L64 92H51z', '#3a4a70', 1.1); D.f('M34 46Q36 40 50 40Q64 40 66 46V74H34z', '#cc4236', 1.3); D.l('M36 48L62 72M64 48L38 72', 2.2, '#fffdf6'); D.f(circ(50, 60, 3), 'oro', .7); D.f(circ(50, 32, 11), 'carne', 1.1); D.a(circ(43, 35, 2.6), 'rosa', 1); D.a(circ(57, 35, 2.6), 'rosa', 1); oj(D, 46, 31, 1.7); oj(D, 54, 31, 1.7); D.l('M46 37q4 2 8 0', .8); D.f('M37 26V4Q50 -2 63 4V26Q50 31 37 26z', 'carbon', 1.2); D.f('M46 14h8l-4 7z', 'oro', .7); D.l('M72 84V16', 2.6); D.l('M72 84V30', 1.3, '#a8744a'); D.f('M66 52h10v8H66z', '#cc4236', .9)
def ju_cascanueces(D): D.f('M32 90H68V98H32z', 'pardo', 1); D.f('M36 66H49V90H35zM51 66H64L65 90H51z', '#f4ead2', 1.1); D.f('M30 46H70V70H30z', '#4a78c8', 1.3); D.l('M36 52H64M36 58H64M36 64H64', 1.5, '#f2c84b'); D.f('M22 46H32V68H22zM68 46H78V68H68z', '#4a78c8', 1); D.f('M32 18H68V36H32z', 'carne', 1.2); D.f('M36 36H64V48H36z', '#fffdf6', 1.1); [D.l(f'M{x} 36v5', .8) for x in (42, 47, 52, 57)]; oj(D, 42, 25, 2.4); oj(D, 58, 25, 2.4); D.l('M38 20l8 1M62 20l-8 1', 1.4); D.f('M47 26h6l-3 6z', '#e8a79c', .7); D.f('M34 33Q42 28 50 33Q58 28 66 33Q58 39 50 35Q42 39 34 33z', '#fffdf6', .9); D.f('M30 18V4L38 11L50 0L62 11L70 4V18z', 'oro', 1.2)
def ju_balancin(D): D.l('M8 80Q50 108 92 80', 4); D.l('M8 80Q50 108 92 80', 2.2, '#cc4236'); D.l('M32 66L26 88M66 66L74 88', 4.4); D.l('M32 66L26 88M66 66L74 88', 2.8, '#f4ead2'); D.f('M20 44Q30 36 48 42Q60 40 64 26L62 14L70 18Q82 16 88 30L94 40Q92 48 84 46L76 42Q78 60 70 68Q50 76 28 68Q16 60 20 44z', '#f4ead2', 1.4); D.f('M64 24Q54 26 52 40Q60 40 68 30L66 16z', '#8d5a3a', 1); D.f('M20 46Q6 46 8 66Q18 64 24 54z', '#8d5a3a', 1); D.f('M38 40Q48 46 56 40L56 58Q46 64 36 58z', '#cc4236', 1.1); oj(D, 79, 28, 2.2); D.l('M88 42l-6-2M70 40L88 32', 1); [D.a(circ(x, y, 3.4), '#c9bba6', 1) for x, y in ((28, 54), (66, 56), (62, 64))]
def ju_tirachinas(D): D.f('M44 98V60Q24 54 20 22L30 18Q34 44 50 48Q66 44 70 18L80 22Q76 54 56 60V98z', '#a8744a', 1.4); D.r('M54 58Q70 52 74 22L80 22Q76 54 56 60V98H50V60z', 62, 6, .5); D.l('M44 74H56M44 80H56M44 86H56', 1.8, '#cc4236'); D.l('M25 24Q42 34 47 34M75 24Q58 34 53 34', 2.2, '#4a4745'); D.f('M42 28H58V40H42z', '#7c5636', 1); D.f(circ(50, 32, 7), '#8a8f96', 1.1); D.l('M20 26h9M71 26h9', 1.6, '#4a4745'); D.l('M50 18V4M42 20L38 8M58 20L62 8', .9)
def ju_canon(D): D.f('M20 60L74 26Q86 24 88 36Q90 44 84 48L34 78Q18 80 20 60z', '#5d8f7a', 1.4); D.f(circ(83, 36, 6, 9), 'carbon', 1); D.l('M40 48L52 68M60 36L70 55', 2, '#f2c84b'); D.l('M82 34Q98 26 88 12Q80 2 92 -2', 1); D.f('M70 2L84 -4L90 8L77 15z', '#d8ab72', 1.1); D.f(circ(40, 78, 18), '#cc4236', 1.4); D.f(circ(40, 78, 6), 'oro', 1); [D.l(f'M{40 + 7 * math.cos(math.radians(a)):.1f} {78 + 7 * math.sin(math.radians(a)):.1f}L{40 + 16 * math.cos(math.radians(a)):.1f} {78 + 16 * math.sin(math.radians(a)):.1f}', 1.4) for a in range(0, 360, 60)]
def ju_osito(D): D.f(circ(26, 22, 11), '#b9814e', 1.2); D.f(circ(74, 22, 11), '#b9814e', 1.2); D.a(circ(26, 22, 5.6), '#e8c79a', 1); D.a(circ(74, 22, 5.6), '#e8c79a', 1); D.f(circ(50, 72, 26, 25), '#c48f5a', 1.4); D.a(circ(50, 76, 15, 15), '#e8c79a', 1); D.f(circ(20, 66, 9, 13), '#b9814e', 1.1); D.f(circ(80, 66, 9, 13), '#b9814e', 1.1); D.f(circ(32, 92, 11, 8), '#b9814e', 1.1); D.f(circ(68, 92, 11, 8), '#b9814e', 1.1); D.f(circ(50, 34, 28, 25), '#c48f5a', 1.4); D.f(circ(50, 42, 12, 9), '#f0dcb8', .9); D.n(circ(50, 38, 4, 3)); D.l('M50 41v4q-4 4-7 1M50 45q4 4 7 1', .9); oj(D, 38, 30, 3); oj(D, 62, 30, 3); D.f('M36 58L50 63L64 58L64 70L50 64L36 70z', '#cc4236', 1); D.l('M60 80l8 6M68 80l-8 6', .9)
def ju_peonza(D): D.l('M50 16V4', 3); D.f(circ(50, 6, 5), 'oro', 1); D.f('M10 40Q50 6 90 40Q86 62 50 96Q14 62 10 40z', '#4a78c8', 1.5); D.a('M12 42Q50 56 88 42Q86 52 80 60Q50 70 20 60Q14 52 12 42z', '#f2c84b', 1); D.a('M28 70Q50 76 72 70L60 84Q50 88 40 84z', '#cc4236', 1); D.l('M10 40Q50 56 90 40M19 60Q50 71 81 60M28 70Q50 77 72 70', 1); oj(D, 42, 34, 3); oj(D, 58, 34, 3); D.l('M44 41q6 4 12 0', 1); D.l('M2 60q-6 8 0 16M98 60q6 8 0 16', 1.1)
def ju_avioneta(D): D.f('M16 46Q40 34 74 38Q88 42 88 52Q86 62 70 62Q36 64 16 54z', '#cc4236', 1.4); D.f('M16 50L6 28L20 32L28 46z', '#eeb03c', 1.1); D.f('M10 54L4 62L22 60L28 54z', '#eeb03c', 1); D.f('M32 24Q56 16 78 24L76 32Q54 26 34 32z', '#eeb03c', 1.2); D.f('M30 66Q54 74 80 66L78 58Q56 64 32 60z', '#eeb03c', 1.2); D.l('M40 31V60M68 30V60', 1.5); D.f(circ(56, 36, 8), 'carne', 1); D.f('M47 34Q50 24 60 26Q66 30 65 35z', '#7c5636', .9); D.n(circ(59, 37, 1.6)); D.f(circ(90, 51, 5), 'plomo', 1); D.f('M88 46Q84 26 92 22Q98 28 92 46zM92 56Q98 76 90 80Q84 74 88 56z', '#c9a27a', 1); D.f(circ(48, 80, 7), 'carbon', 1); D.f(circ(66, 80, 7), 'carbon', 1); D.l('M48 74L52 63M66 74L62 63', 1.3)
def ju_mono(D): D.f(circ(50, 74, 21, 21), '#8d5a3a', 1.3); D.f('M34 62H66V84Q50 92 34 84z', '#cc4236', 1.1); D.l('M50 62V88', .8); [D.f(circ(46, y, 1.8), 'oro', .5) for y in (70, 78)]; D.f(circ(24, 32, 9), '#e8b68a', 1.1); D.f(circ(76, 32, 9), '#e8b68a', 1.1); D.f(circ(50, 34, 24, 22), '#8d5a3a', 1.3); D.f('M34 30Q42 22 50 30Q58 22 66 30Q70 50 50 53Q30 50 34 30z', '#f0c89c', 1); oj(D, 43, 32, 2.8); oj(D, 57, 32, 2.8); D.f('M38 42Q50 52 62 42Q58 50 50 50Q42 50 38 42z', '#fffdf6', .9); D.f('M36 14Q50 6 64 14L60 0H40z', '#cc4236', 1.1); D.l('M50 0V-5', 1.4); D.f(circ(18, 66, 5, 14), 'oro', 1.3); D.f(circ(82, 66, 5, 14), 'oro', 1.3); D.l('M22 66H34M78 66H66', 3.2, '#8d5a3a'); D.l('M6 54l-5-4M4 66h-6M94 54l5-4M96 66h6', 1)
def ju_tambor(D): D.f('M34 26Q22 -2 34 -4Q44 2 44 24z', '#f4ead2', 1.2); D.f('M66 26Q78 -2 66 -4Q56 2 56 24z', '#f4ead2', 1.2); D.a('M36 18Q30 2 35 1Q40 6 41 18zM64 18Q70 2 65 1Q60 6 59 18z', 'rosa', 1); D.f('M26 98Q24 58 38 54H62Q76 58 74 98z', '#4a78c8', 1.3); D.f(circ(50, 38, 21, 19), '#f4ead2', 1.3); oj(D, 42, 35, 2.8); oj(D, 58, 35, 2.8); D.f('M47 41h6l-3 4z', 'rosa', .7); D.l('M50 45v3q-4 3-7 0M50 48q4 3 7 0', .9); D.f('M47 50h6v5h-6z', '#fff', .6); D.f('M28 66H72V92Q50 100 28 92z', '#cc4236', 1.3); D.f(circ(50, 66, 22, 7), '#fffdf6', 1.2); D.l('M30 74l7 18 7-16 6 18 6-18 7 16 7-18', 1, '#f2c84b'); D.l('M20 54L44 64M80 54L56 64', 2.6); D.l('M20 54L44 64M80 54L56 64', 1.3, '#c9a27a')
def ju_robot(D): D.l('M50 12V2', 1.6); D.f(circ(50, 1, 4), '#cc4236', 1); D.f('M28 12H72V42H28z', '#a9b4bc', 1.4); D.f(circ(40, 25, 6), '#f2c84b', 1); D.f(circ(60, 25, 6), '#f2c84b', 1); D.n(circ(40, 25, 2.2)); D.n(circ(60, 25, 2.2)); D.f('M38 34H62V39H38z', '#fffdf6', .8); D.l('M44 34v5M50 34v5M56 34v5', .7); D.f('M24 46H76V82H24z', '#5f9a9c', 1.4); D.f('M34 52H66V68H34z', '#fffdf6', .9); D.l('M38 64q6-14 12-4t12-6', 1.2, '#cc4236'); [D.f(circ(x, 75, 3), c, .7) for x, c in ((38, '#cc4236'), (50, '#f2c84b'), (62, '#84a860'))]; D.f('M10 50H24V58H18V74H10zM76 50H90V74H82V58H76z', '#a9b4bc', 1.1); D.f('M30 82H46V97H26zM54 82H70L74 97H54z', '#a9b4bc', 1.1); D.r('M66 46H76V82H66z', 62, 5, .5); cuerda(D, 78, 46, .8, 60)
def ju_matrioska(D): D.f('M50 0Q74 2 74 28Q74 38 78 46Q88 66 80 92Q50 102 20 92Q12 66 22 46Q26 38 26 28Q26 2 50 0z', '#cc4236', 1.5); D.f(circ(50, 27, 17, 18), 'carne', 1.1); D.f('M33 24Q36 10 50 9Q64 10 67 24Q58 14 50 16Q42 14 33 24z', '#5a3a24', .9); oj(D, 44, 28, 2.1); oj(D, 56, 28, 2.1); D.a(circ(39, 33, 3.4), 'rosa', 1); D.a(circ(61, 33, 3.4), 'rosa', 1); D.f('M47 35q3 4 6 0q-3-2-6 0z', '#cc4236', .6); D.f('M30 56Q50 44 70 56Q78 74 70 88Q50 94 30 88Q22 74 30 56z', '#f2dca0', 1); [D.f(circ(50 + 8 * math.cos(math.radians(a)), 71 + 8 * math.sin(math.radians(a)), 5.4), '#d8607e', .8) for a in range(-90, 270, 72)]; D.f(circ(50, 71, 4.6), 'oro', .8); D.f('M34 80Q30 70 38 68Q42 76 35 81zM66 80Q70 70 62 68Q58 76 65 81z', '#5d9068', .8); D.l('M18 62Q24 60 26 62M82 62Q76 60 74 62', 1)
def ju_sorpresa(D): D.f('M18 58H82V98H18z', '#4a78c8', 1.4); D.f(estrella(50, 78, 14, 6), 'oro', 1); D.r('M70 58H82V98H70z', 62, 5, .5); D.f('M18 58L6 44L30 40L40 56zM82 58L94 44L70 40L60 56z', '#3a5f9e', 1.1); D.l('M44 57L56 53L43 50L57 46L44 43', 2.4, '#8a8f96'); D.f(circ(50, 28, 17), '#fbf0e0', 1.3); D.f(circ(50, 31, 5), '#cc4236', .9); oj(D, 43, 25, 2.2); oj(D, 57, 25, 2.2); D.f('M39 34Q50 45 61 34Q56 42 50 42Q44 42 39 34z', '#cc4236', .8); D.f('M33 18Q20 14 16 0Q34 0 44 12zM67 18Q80 14 84 0Q66 0 56 12z', '#cc4236', 1.1); D.f('M40 13Q42 -4 50 -8Q58 -4 60 13Q50 9 40 13z', '#f2c84b', 1.1); [D.f(circ(x, y, 3.6), 'oro', .8) for x, y in ((15, 0), (85, 0), (50, -8))]
def ju_tren(D): D.f('M46 20H84V70H46z', '#4f8a6a', 1.4); D.f('M40 12H90V22H40z', '#cc4236', 1.2); D.f('M54 30H76V46H54z', '#cfe2e2', 1); D.f('M8 42H48V70H8z', '#5d9f7c', 1.4); D.f('M16 42L12 18H32L28 42z', 'carbon', 1.2); D.f('M9 12H35V20H9z', '#eeb03c', 1); D.f(circ(12, 56, 5, 9), 'oro', 1); D.l('M22 42V70M38 42V70', 1.4, '#f2c84b'); D.f('M4 70H90V78H4z', '#cc4236', 1.1); [D.f(circ(x, 84, r), 'carbon', 1.2) for x, r in ((18, 9), (40, 9), (70, 12))]; [D.f(circ(x, 84, 3.4), 'oro', .8) for x in (18, 40, 70)]; D.l('M18 84H70', 1.6, '#b9b5aa'); D.f(nube(28, 2, 13, 6, 7, 3), '#f4f0e6', .9)
def ju_bailarina(D): D.l('M50 60V94M50 60L70 78L52 84', 3.4); D.l('M50 60V94M50 60L70 78L52 84', 2, '#f1cba6'); D.f('M46 90h8l1 8h-10z', '#e88aa8', .9); D.f(suave([(14, 60), (24, 50), (38, 48), (50, 50), (62, 48), (76, 50), (86, 60), (76, 66), (64, 64), (50, 69), (36, 64), (24, 66)]), '#f0a8c0', 1.3); D.l('M30 52l-4 10M42 51l-3 13M58 51l3 13M70 52l4 10', .7); D.f('M42 34H58L60 52H40z', '#e88aa8', 1.1); D.l('M42 36Q24 24 34 4M58 36Q76 24 66 4', 3.2); D.l('M42 36Q24 24 34 4M58 36Q76 24 66 4', 1.8, '#f1cba6'); D.f(circ(50, 22, 10, 11), 'carne', 1.1); D.f('M40 22Q40 10 50 10Q60 10 60 22Q54 15 50 16Q46 15 40 22z', '#7c4a2a', 1); D.f(circ(50, 7, 5), '#7c4a2a', 1); D.n(circ(46.4, 24, 1.5)); D.n(circ(53.6, 24, 1.5)); D.l('M47 29q3 2 6 0', .8)
JU = [ju_soldado, ju_cascanueces, ju_balancin, ju_tirachinas, ju_canon, ju_osito, ju_peonza, ju_avioneta, ju_mono, ju_tambor, ju_robot, ju_matrioska, ju_sorpresa, ju_tren, ju_bailarina]
def _ficha(j, g, k=.79, dy=1):
    def f(D):
        D.f(circ(50, 50, 48), SU[j], 0); D.l(circ(50, 50, 46.4), 3, CJ[j]); D.l(circ(50, 50, 48.8), 1.1)
        with D.en(50, 50 + dy, k):
            with D.en(-50, -47): g(D)
    return f
def ju_llave(D): D.l(circ(34, 26, 17), 7); D.l(circ(66, 26, 17), 7); D.l(circ(34, 26, 17), 4.6, 'oro'); D.l(circ(66, 26, 17), 4.6, 'oro'); D.f('M43 34H57V88Q50 94 43 88z', 'oro', 1.4); D.f('M57 64H70V72H57zM57 77H66V84H57z', 'oro', 1.1); D.r('M52 36H57V88L52 91z', 62, 5, .5)
for _j in (0, 1):
    for _i, _g in enumerate(JU): pone(f'ju{_i}_{_j}', _ficha(_j, _g))
    pone(f'ju15_{_j}', _ficha(_j, ju_llave, .74))
    def _al(D, j=_j): D.f(circ(50, 50, 46), CJ[j], 1.4); [D.l(f'M{50 + 46 * math.cos(math.radians(a)):.1f} {50 + 46 * math.sin(math.radians(a)):.1f}L{50 + 52 * math.cos(math.radians(a)):.1f} {50 + 52 * math.sin(math.radians(a)):.1f}', 1.4) for a in range(0, 360, 15)]; D.f(circ(50, 50, 34), 'crema', 1); D.f(circ(50, 50, 22), CJ[j], 1); D.f(estrella(50, 50, 16, 7), 'oro', .9)
    pone(f'alfombra{_j}', _al)
@m
def alfombra(D): D.f(circ(50, 50, 46), '#a89a86', 1.4); [D.l(f'M{50 + 46 * math.cos(math.radians(a)):.1f} {50 + 46 * math.sin(math.radians(a)):.1f}L{50 + 52 * math.cos(math.radians(a)):.1f} {50 + 52 * math.sin(math.radians(a)):.1f}', 1.4) for a in range(0, 360, 15)]; D.f(circ(50, 50, 34), 'crema', 1); D.f(circ(50, 50, 22), '#c9bba6', 1); D.f(estrella(50, 50, 15, 6.4), '#f4ead2', .9)
@m
def baul(D): D.f('M8 44Q8 12 50 12Q92 12 92 44z', '#a8693c', 1.5); D.f('M8 44H92V88H8z', '#b97a48', 1.5); D.f('M20 16L28 14V88H20zM72 14L80 16V88H72z', '#5a4a3a', 1); D.f('M42 38H58V56H42z', 'oro', 1.2); D.n(circ(50, 46, 3)); D.r('M80 44H92V88H80z', 62, 5, .5); D.l('M8 60H20M28 60H72M80 60H92M8 74H20M28 74H72', .6)
@m
def cajon(D): D.f('M10 34L24 18H76L90 34V90H10z', '#d8b98a', 1.4); D.l('M10 34H90M24 18L22 34M76 18L78 34', .9); D.f('M36 34H64V50H36z', '#fffdf6', 1); D.r('M74 34H90V90H74z', 62, 6, .5); D.l('M30 66H70M30 76H58', 1)
# ---------- Obsidiana: materias, signos, escudo, cacao y dones
@m
def rM(D):
    with D.en(50, 52, 1, -16): D.f('M-40 -14H34V16H-40z', '#b07a48', 1.4); D.f(circ(-40, 1, 9, 15), '#ecd5a0', 1.2); D.l(circ(-40, 1, 4.4, 8), .7); D.f(circ(34, 1, 7, 15), '#8d5a3a', 1.1); D.l('M-24 -7H20M-26 3H24M-22 10H14', .7)
@m
def rP(D): D.f('M8 40L34 22L92 34L92 72L66 88L8 74z', '#d3c6a8', 1.5); D.l('M8 40L66 54L92 34M66 54V88', 1.1); D.r('M66 54L92 34V72L66 88z', 62, 6, .5); D.l('M22 54l12 3M40 72l10 2', .8)
@m
def rO(D): D.f('M50 2L74 34L82 74L56 98L24 82L20 38z', '#2a2734', 1.5); D.l('M50 2L48 40L24 82M48 40L74 34M48 40L56 98', 1, '#a9a2c8'); D.a('M50 2L48 40L20 38z', '#6a6288', .9); D.a('M48 40L74 34L82 74z', '#45405a', .9)
@m
def rJ(D): D.f(circ(50, 50, 42), '#4fa477', 1.6); D.f(circ(50, 50, 15), 'papel', 1.3); D.l(circ(50, 50, 29), 1, '#d2f0dc'); D.l('M20 36Q28 18 44 14', 2, '#e4f8ea'); [D.l(f'M{50 + 24 * math.cos(math.radians(a)):.1f} {50 + 24 * math.sin(math.radians(a)):.1f}L{50 + 34 * math.cos(math.radians(a)):.1f} {50 + 34 * math.sin(math.radians(a)):.1f}', 1.2) for a in range(45, 405, 90)]
@m
def rL(D): D.f('M24 96Q10 50 44 16Q62 -2 84 4Q92 34 70 62Q50 86 30 90z', '#3f9a8a', 1.5); D.f(circ(66, 26, 13, 11), '#f2c84b', 1); D.f(circ(67, 25, 6, 5), '#3a4a90', .8); D.l('M20 100Q34 60 62 34', 1.4); D.l('M30 74l-8-4M36 62l-12-4M44 52l-13-4M40 72l12 2M48 60l14 0M54 50l14-3', .9)
def _sig(c, dib):
    def f(D): D.f('M22 6H78Q94 6 94 22V78Q94 94 78 94H22Q6 94 6 78V22Q6 6 22 6z', c, 1.5); D.l('M24 13H76Q87 13 87 24V76Q87 87 76 87H24Q13 87 13 76V24Q13 13 24 13z', .7); dib(D)
    return f
def s0(D): D.f(circ(50, 50, 16), 'oro', 1.3); [D.f(poli([(50 + 20 * math.cos(math.radians(a - 12)), 50 + 20 * math.sin(math.radians(a - 12))), (50 + 34 * math.cos(math.radians(a)), 50 + 34 * math.sin(math.radians(a))), (50 + 20 * math.cos(math.radians(a + 12)), 50 + 20 * math.sin(math.radians(a + 12)))]), 'oro', .9) for a in range(0, 360, 45)]
def s1(D): D.f('M62 20Q28 22 28 50Q28 78 62 80Q44 68 44 50Q44 32 62 20z', '#f4ead2', 1.4); D.f(circ(66, 50, 6), '#f4ead2', 1)
def s2(D): D.f(estrella(50, 50, 34, 13, 4), '#fffdf6', 1.4); D.f(circ(50, 50, 7), '#cc4236', 1)
def s3(D): D.f('M40 74Q34 34 50 18Q66 34 60 74Q50 82 40 74z', 'oro', 1.3); D.l('M42 40h16M41 52h18M41 64h18M50 22V78', .8); D.f('M38 78Q20 66 24 42Q38 52 42 76zM62 78Q80 66 76 42Q62 52 58 76z', '#84a860', 1.1)
def s4(D): D.f('M26 62Q20 26 52 24Q82 26 78 56Q74 80 50 78Q34 76 36 58Q40 42 54 44Q66 48 62 58Q58 66 50 62', '#f4d8c4', 1.5); D.l('M26 62L18 78L38 74', 1.4)
def s5(D): [D.f(circ(50 + 18 * math.cos(math.radians(a)), 50 + 18 * math.sin(math.radians(a)), 12.5), '#f0a8b8', 1.1) for a in range(-90, 270, 60)]; D.f(circ(50, 50, 10), 'oro', 1.1)
for _i, (_c, _d) in enumerate((('#cc6a4a', s0), ('#4a6a9c', s1), ('#7a5a90', s2), ('#b98a4a', s3), ('#4f93ab', s4), ('#5d9068', s5))): pone(f'signo{_i}', _sig(_c, _d))
@m
def chimal(D): [D.f(f'M{30 + i * 10} 74Q{26 + i * 10} 92 {30 + i * 10} 99Q{37 + i * 10} 92 {36 + i * 10} 74z', c, .8) for i, c in enumerate(('#3f9a6a', '#eeb03c', '#3f9a6a', '#eeb03c'))]; D.f(circ(50, 44, 40), '#cc4236', 1.6); D.f(circ(50, 44, 28), 'oro', 1.2); D.f('M50 20L58 38L76 44L58 50L50 68L42 50L24 44L42 38z', '#3f8a9a', 1.1)
@m
def cacaop(D): D.f('M12 54Q14 18 52 14Q90 18 90 48Q86 84 48 86Q14 84 12 54z', '#8d5534', 1.7); D.l('M20 50Q50 34 84 44', 1.3); D.l('M24 40Q34 26 52 24', 2.2, '#d8a070'); D.r('M70 22Q90 30 90 48Q86 84 48 86Q78 60 70 22z', 58, 6, .5)
def _don(dib):
    def f(D): D.f('M50 3Q80 2 92 24Q102 52 88 78Q68 100 42 96Q12 92 5 62Q0 30 18 14Q32 4 50 3z', '#c4b698', 1.6); D.l('M50 11Q74 10 84 28Q92 52 80 73Q64 90 44 88Q20 84 13 60Q8 34 24 20Q36 12 50 11z', .7); dib(D)
    return f
def d0(D): D.f(circ(50, 50, 24), '#eeb03c', 1.2); D.f(circ(50, 50, 10), '#cc4236', 1); [D.l(f'M{50 + 12 * math.cos(math.radians(a)):.1f} {50 + 12 * math.sin(math.radians(a)):.1f}L{50 + 23 * math.cos(math.radians(a)):.1f} {50 + 23 * math.sin(math.radians(a)):.1f}', 1.2) for a in range(0, 360, 45)]
def d1(D): D.l('M28 78V26M72 78V26M50 78V26M24 40H76M24 58H76', 3); D.l('M28 78V26M72 78V26M50 78V26M24 40H76M24 58H76', 1.6, '#a8744a')
def d2(D): D.f('M24 74L34 40H66L76 74z', '#f4ead2', 1.2); D.f('M34 40V26H66V40z', '#cc4236', 1.1); D.n('M44 74V58h12v16z')
def d3(D): D.f('M26 76V44Q50 14 74 44V76H60V52Q50 40 40 52V76z', '#8a7a62', 1.2); D.f(circ(50, 68, 9, 8), '#8d5534', 1)
def d4(D): D.f('M30 34H70V74Q50 82 30 74z', '#cc4236', 1.2); D.f(circ(50, 34, 20, 6), '#f4ead2', 1.1); D.l('M30 48l10 12 10-12 10 12 10-12', 1.2, '#f2c84b')
def d5(D): D.f('M22 52Q50 24 78 52Q50 80 22 52z', '#fffdf6', 1.3); D.f(circ(50, 52, 12), '#3f9a8a', 1.1); D.n(circ(50, 52, 5)); D.l('M50 32V18M32 36L24 24M68 36L76 24', 1.5)
def d6(D): [D.f(f'M{x} {y}v-14h18v14zM{x - 3} {y - 14}l12-11 12 11z', c, 1) for x, y, c in ((22, 58, '#eeb03c'), (54, 58, '#cc4236'), (38, 80, '#3f9a8a'))]
def d7(D): D.f('M42 74Q36 38 50 22Q64 38 58 74Q50 80 42 74z', 'oro', 1.2); D.l('M43 44h14M43 56h14M50 26V76', .8); D.f('M40 78Q22 68 26 46Q40 54 44 76zM60 78Q78 68 74 46Q60 54 56 76z', '#84a860', 1)
def d8(D): [D.f(d, '#f7edd0', 1.1) for d in ('M20 34L40 28V68L20 74z', 'M40 28L60 34V74L40 68z', 'M60 34L80 28V68L60 74z')]; [D.f(circ(x, y, 4), c, .7) for x, y, c in ((30, 46, '#cc4236'), (50, 48, '#3f9a8a'), (70, 46, '#4a78c8'))]
def d9(D): D.f('M20 52Q24 34 50 34Q76 34 80 52Q76 70 50 70Q24 70 20 52z', '#f4e2c4', 1.4); D.l('M30 52Q50 40 70 52M30 52Q50 64 70 52M40 38l4 9M60 38l-4 9M40 67l4-9M60 67l-4-9', 1.1)
for _i, _d in enumerate((d0, d1, d2, d3, d4, d5, d6, d7, d8, d9)): pone(f'don{_i}', _don(_d))
# ---------- Abisal
@m
def krill(D): D.f('M8 44Q22 22 56 26Q84 32 92 50Q84 62 58 62Q26 62 8 44z', '#f0906e', 1.4); D.f('M12 44L-2 32L0 54z', '#e07a58', 1); [D.l(f'M{x} 28q-6 14 0 33', .9) for x in (30, 44, 58)]; [D.l(f'M{x} 62q-2 10-9 16', 1.5, '#c8553d') for x in (30, 42, 54, 66)]; D.n(circ(80, 46, 4.4)); D.l('M88 42Q100 28 98 16M90 46Q104 40 106 30', 1.2)
@m
def alga(D): D.f('M44 98Q20 78 32 56Q42 40 28 22Q26 8 36 2Q54 18 52 40Q50 56 56 62Q50 80 56 98z', '#5d9a5c', 1.4); D.f('M56 98Q50 76 66 62Q78 48 70 30Q80 26 86 34Q94 56 80 72Q66 82 68 98z', '#7fb069', 1.3); D.l('M46 94Q34 74 42 56Q50 40 38 14M62 94Q62 78 74 66Q84 54 80 40', .8)
@m
def comodin(D): D.f(circ(50, 50, 42), '#f4ead2', 1.5); D.f('M50 50V8A42 42 0 0 1 86.4 71z', '#f0906e', 1); D.f('M50 50L86.4 71A42 42 0 0 1 13.6 71z', '#7fb069', 1); D.f('M50 50L13.6 71A42 42 0 0 1 50 8z', '#7fb3c8', 1)
@m
def hueva(D): D.f(circ(50, 52, 38, 40), '#f6b27a', 1.7); D.f(circ(56, 58, 16), '#d8603c', 1.1); D.l('M24 42Q30 24 46 20', 3, '#fff4e2')
@m
def debajo(D):
    with D.en(56, 40, 1, 12): D.f(caja(-24, -30, 48, 60, 5), '#4f86ad', 1.1)
    D.f(caja(18, 30, 52, 62, 5), 'papel', 1.3); D.l('M44 44V74M33 63L44 76L55 63', 3, '#3f6fae')
@m
def colmillo(D): D.f('M10 14Q50 34 90 14Q92 30 82 34Q80 66 68 90Q58 66 56 38H44Q42 66 32 90Q20 66 18 34Q8 30 10 14z', '#fffdf6', 1.6); D.a('M10 14Q50 34 90 14Q92 30 82 34Q50 42 18 34Q8 30 10 14z', '#d8607e', .9)
@m
def luzp(D): D.a(circ(50, 54, 46), '#f2ef8a', .6); D.f(circ(50, 54, 24), '#fffbd0', 1.4); [D.l(f'M{50 + 31 * math.cos(math.radians(a)):.1f} {54 + 31 * math.sin(math.radians(a)):.1f}L{50 + 43 * math.cos(math.radians(a)):.1f} {54 + 43 * math.sin(math.radians(a)):.1f}', 2, '#c98a2a') for a in range(0, 360, 45)]
