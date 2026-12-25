"""Una ilustración por juego, 320x220."""
from pluma import *
from tableros import S, pon, estrellas, lluvia, irregular, bloque, T
from motivos1 import pino, arbol, casa, palmera
import motivos1 as A, motivos2 as B
P = {}
def p(f): P[f.__name__[1:]] = f; return f
def cielo(D, c, c2=None, y=110): D.f('M0 0H320V220H0z', c, 0, tapa=False); (D.a(f'M0 0H320V{y}Q160 {y + 14} 0 {y - 8}z', c2, 1) if c2 else None)
def suelo(D, y, c, ond=8, t=1): D.f(f'M-4 {y + ond}Q80 {y - ond} 160 {y}T324 {y + ond / 2}V226H-4z', c, t)
@p
def _01(D):
    cielo(D, '#6d6660'); D.r('M0 0H320V220H0z', 30, 9, .4, roto=.3, largo=34); D.f('M50 224V96Q160 -30 270 96V224z', 'piedra', 1.5); D.n('M74 224V104Q160 4 246 104V224z'); D.r('M200 40Q270 60 270 96V224H246V104z', 60, 6, .5); D.l('M50 130h24M50 170h24M246 130h24M246 170h24M110 34l12 18M210 34l-12 18M160 18v20', .8)
    D.a(circ(160, 124, 74), '#a8632f', .55); D._rell(2, circ(160, 124, 0.1), TINTA); D.c = None
    pon(D, 'rey', 160, 124, 128); pon(D, 'antorcha', 28, 100, 62); pon(D, 'antorcha', 292, 100, 62); D.a(circ(28, 76, 30), 'oro', .3); D.a(circ(292, 76, 30), 'oro', .3); pon(D, 'calavera', 34, 192, 42); pon(D, 'calavera', 284, 198, 34); pon(D, 'llave', 74, 202, 38, 30)
@p
def _02(D):
    cielo(D, '#f3dfb0', '#cfe3df', 96); pon(D, 'montana', 70, 92, 110); pon(D, 'montana2', 150, 96, 96); suelo(D, 122, 'oliva'); suelo(D, 160, 'hoja'); D.f('M190 124Q240 140 200 160T150 226H232Q230 190 262 168T216 122z', 'agua', 1); D.l('M196 142q8-5 16 0M206 166q10-6 20 0M184 196q12-6 24 0', .7, '#2b6177')
    pon(D, 'bosque', 44, 164, 78); pon(D, 'aldea', 122, 186, 74); pon(D, 'bosque2', 292, 188, 68); pon(D, 'dragon', 240, 62, 120)
@p
def _03(D):
    cielo(D, '#27344d'); D.a(nube(250, 40, 90, 44, 9), 'malva', .6); D.a(nube(50, 180, 80, 50, 9), 'mar', .5); estrellas(D, None, 90, 2, ); D.f(circ(264, 182, 62), 'teja', 1.2); D.r('M270 122Q324 130 326 190V226H250z', 60, 7, .5); D.f('M186 196Q264 226 344 152L336 142Q264 206 186 184z', 'ocre', .9); pon(D, 'nave', 134, 104, 176, -18); pon(D, 'grieta', 118, 112, 40); D.f(circ(52, 40, 9), 'crema', .7); D.f(circ(36, 62, 5), 'gris', .7); D.f(circ(74, 30, 4), 'gris', .7)
@p
def _04(D):
    cielo(D, '#cfe3e2', '#f0d3b0', 80); D.a(nube(70, 40, 50, 14, 8), '#fffdf6', 1); D.a(nube(260, 30, 46, 12, 8), '#fffdf6', 1); D.f('M-4 140Q80 130 160 140T324 138V226H-4z', 'mar', 1); pon(D, 'isla', 268, 122, 76); pon(D, 'barco', 112, 94, 158)
    D.f('M196 226Q180 170 204 142Q222 122 236 140Q242 152 230 156Q222 148 218 158Q206 180 222 226zM262 226Q276 190 298 178Q314 172 314 186Q304 186 296 200Q286 212 288 226z', 'malva', 1.2); D.l(circ(206, 168, 4) + circ(204, 184, 5) + circ(206, 204, 6) + circ(284, 202, 4) + circ(278, 216, 5), .8); [D.l(f'M{x} {y}q8-7 16 0t16 0t16 0', .9, '#dff0f0') for x, y in ((14, 182), (120, 196), (60, 208))]
@p
def _05(D):
    cielo(D, '#40506b'); D.f(circ(238, 60, 42), 'oro', 1); D.a(nube(220, 90, 70, 12, 8), '#7a88a0', .9); D.a(nube(60, 40, 60, 14, 8), '#5d6c88', .9); suelo(D, 188, '#3f4a44'); D.f('M96 200V96H224V200z', '#6f6470', 1.3); D.f('M84 98L120 54H200L236 98z', '#5a3f4c', 1.3); D.f('M190 110V46L212 14L234 46V110z', '#6f6470', 1.2); D.f('M184 48L212 4L240 48z', '#5a3f4c', 1.2); D.r('M180 96H224V200H190z', 62, 6, .5); [D.f(f'M{x} {y}v-22q8-9 16 0v22z', c, .9) for x, y, c in ((108, 140, 'oro'), (136, 140, 'noche'), (166, 140, 'oro'), (204, 84, 'oro'), (108, 184, 'noche'), (178, 184, 'oro'))]; D.f('M138 200v-34q12-10 24 0v34z', 'cuero', 1)
    D.l('M40 200Q50 130 36 60M44 130Q20 110 14 84M44 104Q66 90 70 62M40 84Q26 70 26 50', 2.6, '#1d1a18'); pon(D, 'cuervo', 72, 44, 46); pon(D, 'fantasma', 276, 160, 70); D.n('M130 26q-4-9-14-6 5 3 5 8 6-2 10 2 4-5 10-2 0-6 5-8-10-3-16 6z')
@p
def _06(D):
    cielo(D, '#e6bd86', '#d98a5a', 90); D.f(circ(170, 70, 34), 'oro', 1); D.n('M0 110V78h16V50h16v60h10V66h22v44h8V34l14-10v86zM320 108V60h-18v48h-10V40h-24v68h-8V70h-20v38z', 0, '#a2705c'); suelo(D, 112, '#cfa070'); D.f('M120 116H196L330 226H-10z', '#77726e', 1.2); [D.f(f'M{156 - i * 1.6} {124 + i * i * 7}h{5 + i * 4}l{1 + i} {7 + i * 4}h-{7 + i * 5}z', 'crema', .5) for i in range(4)]; pon(D, 'coche0', 104, 158, 132); pon(D, 'coche1', 246, 136, 84); pon(D, 'cactus', 24, 138, 48); pon(D, 'calavera', 300, 190, 34); D.l('M10 176h-20M26 190H0', .8)
@p
def _07(D):
    cielo(D, '#4a4350'); D.r('M0 0H320V220H0z', 0, 16, .4); D.f('M88 14H264V204H88z', 'plomo', 1.6); D.f(circ(176, 108, 78), '#c9c7bf', 1.4); D.f(circ(176, 108, 60), '#e0dccf', .8); [D.f(circ(176 + 60 * math.cos(math.radians(a)), 108 + 60 * math.sin(math.radians(a)), 11), 'carbon', .9) for a in range(0, 360, 40)]; [D.l(f'M176 108L{176 + 36 * math.cos(math.radians(a))} {108 + 36 * math.sin(math.radians(a))}', 4) for a in (20, 80, 140, 200, 260, 320)]; D.f(circ(176, 108, 17), 'oro', 1.1); D.r('M200 32Q256 50 254 108Q250 170 200 184Q236 110 200 32z', 58, 7, .5)
    D.a('M-10 226L60 90L330 40V226z', '#f4e6a8', .18); pon(D, 'soplon', 52, 146, 130); pon(D, 'dinamita', 290, 176, 62); [D.f(circ(x, y, 8), 'oro', .8) for x, y in ((230, 208), (246, 212), (214, 213))]
@p
def _08(D):
    cielo(D, '#5b4a6e', '#46395c', 60); D.f(circ(258, 48, 34), 'oro', 1); D.a(nube(80, 180, 120, 26, 10), 'hoja', .35); D.f('M-4 34H150V44H-4z', 'cuero', 1); [pon(D, f'frasco{i}', 20 + i * 38, 16, 38) for i in range(4)]; suelo(D, 190, '#3a2f3e'); pon(D, 'caldero', 118, 156, 124); pon(D, 'bruja', 226, 124, 150); pon(D, 'gato', 36, 166, 76); [D.f(circ(x, y, r), 'hoja', .8) for x, y, r in ((96, 84, 6), (128, 66, 9), (150, 88, 5), (112, 52, 4))]
@p
def _09(D):
    cielo(D, '#f0cf9a', '#e99b62', 86); D.f(circ(66, 60, 28), 'oro', 1); D.f('M178 122V70H196V58H232V66H252V122z', 'teja', 1.1); D.r('M222 60H252V122H226z', 70, 6, .5); D.f('M262 122V88H280V80H306V122z', 'teja', 1); suelo(D, 120, '#e6bd80'); D.l('M-4 196H324', 2); D.l('M-4 208H324', 1.6); [D.l(f'M{x} 190l-6 24', 2.8, '#7a5534') for x in range(6, 330, 22)]; pon(D, 'locomotora', 136, 138, 140); pon(D, 'cactus', 288, 148, 74); pon(D, 'cactus', 18, 140, 44); D.f(nube(92, 50, 26, 12, 8), None, .8); D.f(nube(50, 36, 20, 9, 7), None, .7)
@p
def _10(D):
    cielo(D, '#cfe6df', '#f3dcae', 70); D.f('M190 112L232 44L250 50L262 42L312 112z', '#a4887a', 1.1); D.a('M232 44L250 50L262 42L268 52L228 56z', 'naranja', .9); D.f(nube(248, 24, 24, 13, 7), 'gris', .8); suelo(D, 108, 'hoja'); palmera(D, 30, 150, 120, 1.1, 16); palmera(D, 292, 168, 110, 1.1, -14); pon(D, 'dino0', 120, 104, 116); pon(D, 'trex', 226, 136, 120, fx=-1); pon(D, 'dino1', 54, 172, 72); [pon(D, 'valla', x, 200, 66) for x in (30, 94, 158, 222, 286)]
@p
def _11(D):
    cielo(D, '#34466a'); estrellas(D, None, 50, 4); pon(D, 'luna', 276, 42, 60); D.f('M-4 180L96 66L198 180z', 'arena', 1.2); D.r('M96 66L198 180H130z', 62, 7, .5); D.f('M150 186L224 104L304 186z', 'ocre', 1.1); D.r('M224 104L304 186H256z', 62, 7, .5); suelo(D, 176, '#e0b978'); pon(D, 'thot', 164, 130, 150); [pon(D, n, x, y, 48) for n, x, y in (('escarabajo', 44, 194), ('anj', 254, 190), ('ojo', 296, 154), ('loto', 100, 200))]
@p
def _12(D):
    cielo(D, '#4d3658'); [D.a(f'M160 110L{160 + 260 * math.cos(math.radians(a))} {110 + 260 * math.sin(math.radians(a))}L{160 + 260 * math.cos(math.radians(a + 11))} {110 + 260 * math.sin(math.radians(a + 11))}z', 'vino', .7) for a in range(0, 360, 24)]
    for x, y, r, c, n in ((76, 74, 50, 'rojo', '100'), (246, 62, 44, 'azul', '50'), (164, 40, 28, 'oro', '10')): D.f(estrella(x, y, r, r * .84, 14), c, 1.2); D.f(circ(x, y, r * .7), 'crema', .9); D.f(circ(x, y, r * .34), c, .8)
    with D.en(20, 128, 1.05, 4): B.M['flipper'](D)
    with D.en(300, 128, 1.05, -4, fx=-1): B.M['flipper'](D)
    pon(D, 'bola', 164, 132, 60); D.l('M120 96Q140 100 146 112M108 106Q124 112 134 124', 1.2, '#f4ead2'); pon(D, 'estrellita', 286, 128, 30); pon(D, 'estrellita', 26, 128, 24)
@p
def _13(D):
    D.M = D.M @ np.array([[320 / 344, 0, 0], [0, 1.158, 0], [0, 0, 1.0]]); T['13'][2](D); D.M = np.array([[2, 0, 0], [0, 2, 0], [0, 0, 1.0]]); D.k = 1; pon(D, 'cubilete', 118, 170, 76, 18); pon(D, 'dados', 190, 186, 62)
@p
def _14(D):
    cielo(D, '#cfe3e2'); D.f('M-4 96V30H324V96z', 'crema', 1.2); [D.f(f'M{x} 92V60q11-16 22 0v32z', '#b89a78', .8) for x in range(8, 320, 32)]; D.f('M-4 22H324V34H-4z', 'piedra', 1); D.f('M-4 88H324V130H-4z', '#d8b486', 1); r = random.Random(3); [(D.f(f'M{x} {126 + (i % 2) * 5}q0-13 9-13t9 13z', r.choice(['rojo', 'azul', 'crema', 'verde', 'oro', 'malva']), .7), D.f(circ(x + 9, 106 + (i % 2) * 5, 7), r.choice(['carne', 'piel', 'pardo']), .7)) for i, x in enumerate(range(-4, 320, 17))]
    D.f('M-4 130H324V226H-4z', '#ecd29c', 1.2)
    with D.en(20, 96, 1.14): B.cuadriga(D, 'rojo')
    with D.en(190, 74, .86): B.cuadriga(D, 'azul')
    [D.a(nube(x, y, 14, 7, 6), '#d8b486', 1) for x, y in ((20, 206), (44, 212), (180, 160))]; D.l('M10 196H-10M20 184H0', .8)
@p
def _15(D):
    cielo(D, '#4f4744'); D.r('M0 0H320V220H0z', 40, 9, .42, roto=.3, largo=30); D.f('M60 -4Q30 60 60 110Q20 160 40 226H290Q310 160 262 120Q296 60 250 -4z', '#e2d0ac', 1.5); D.a('M60 -4Q160 60 250 -4z', '#bcd8dc', 1); [D.f(f'M{x} {y}l{w / 2} {h} {w / 2}-{h}z', '#a4978a', .9) for x, y, w, h in ((70, 60, 20, 40), (226, 40, 22, 44), (100, 40, 14, 24))]; D.l('M152 -4V96', 1.6, '#8a5f36'); pon(D, 'espeleo0', 152, 118, 92); D.a('M160 84L300 40V120z', 'oro', .35); D.f('M40 190Q160 160 290 194V226H36z', '#a4978a', 1.1); [pon(D, f'gema{n}', x, y, 46) for n, x, y in ((0, 70, 184), (2, 224, 180), (3, 262, 194), (1, 110, 198))]; pon(D, 'espeleo1', 206, 156, 58) if 0 else None; D.n('M218 92q-3-7-11-5 4 3 4 7 4-1 7 2 3-4 8-2 0-5 4-7-8-2-12 5z')
@p
def _16(D):
    cielo(D, '#3c4b5e', '#2f3b50', 60); D.f(circ(258, 46, 26), 'crema', .9); [pino(D, x, y, h, c, .9) for x, y, h, c in ((20, 150, 120, '#3b5a52'), (58, 140, 96, '#456a5c'), (300, 150, 126, '#3b5a52'), (268, 142, 90, '#456a5c'), (110, 128, 70, '#456a5c'), (226, 128, 74, '#3b5a52'))]; suelo(D, 146, '#5f7157'); pon(D, 'cabana', 162, 108, 112); D.a(circ(162, 120, 70), 'oro', .22); pon(D, 'zombi', 60, 170, 96); pon(D, 'zombi', 262, 176, 90, fx=-1); pon(D, 'barricada', 160, 194, 78)
@p
def _17(D):
    cielo(D, '#e6c9a8', '#5a6278', 70); D.f('M70 226V20H262V226z', '#a4543f', 1.4); D.r('M220 20H262V226H214z', 62, 6, .5); [D.f(caja(x, y, 34, 40), c, 1) for x in (88, 148, 208) for y, c in ((36, 'carbon'), (98, 'oro'))]; [pon(D, 'llama', x, y, s) for x, y, s in ((106, 40, 58), (226, 42, 54), (166, 22, 40), (166, 106, 44))]; D.f(nube(150, 0, 60, 18, 9), 'gris', .9); D.f(nube(236, 8, 46, 14, 8), 'gris', .8); D.f('M148 226V168H184V226z', 'verde', 1); pon(D, 'asustado', 226, 118, 38); pon(D, 'bombero', 58, 158, 126); D.f('M96 178L128 160L132 170L100 190z', 'oro', .9); D.a('M130 164L226 70L240 100L134 172z', 'cielo', .85); D.l('M130 162Q180 120 224 66M134 170Q190 136 240 98', .8, '#2b6177')
@p
def _18(D):
    cielo(D, '#2b2f4e'); D.a('M0 90H320V220H0z', '#8a4560', .7); D.f(circ(160, 96, 48), 'naranja', .8); estrellas(D, None, 30, 5); r = random.Random(12)
    for i in range(11): x = -10 + i * 31; h = r.uniform(80, 176); D.n(caja(x, 222 - h, 32, h), .8, '#23253f'); [D._rell(2, caja(x + 5 + a * 9, 230 - h + b * 14, 5, 7), r.choice(['#f2c84b', '#e8a79c', '#8ec3cf', '#23253f', '#23253f'])) for a in range(3) for b in range(int(h / 15))]
    D.f('M60 226V70H118V226z', '#5a5f86', 1.3); D.f('M202 226V90H262V226z', '#7a5470', 1.3); [D.f(caja(70 + a * 21, 84 + b * 24, 15, 16), 'J0' if (a + b) % 3 else 'oro', .8) for a in range(2) for b in range(5)]; [D.f(caja(212 + a * 22, 104 + b * 24, 16, 16), 'J1' if (a + b) % 3 else 'oro', .8) for a in range(2) for b in range(5)]; D.l('M89 70V44M232 90V62', 1.4, '#e8e2d2'); D.f(circ(89, 42, 4), 'rojo', .8); D.f(circ(232, 60, 4), 'menta', .8); pon(D, 'robot', 160, 164, 96)
@p
def _19(D):
    cielo(D, '#c9dfc8', '#f0dcae', 70); [arbol(D, x, y, h, c, 1, i) for i, (x, y, h, c) in enumerate(((22, 150, 140, 'verde'), (66, 136, 100, 'hoja'), (300, 150, 144, 'verde'), (258, 134, 96, 'hoja')))]; pon(D, 'templo', 160, 94, 176); suelo(D, 178, '#c8a878'); palmera(D, 40, 206, 120, 1.1, 18); pon(D, 'idolo', 268, 164, 84); pon(D, 'explora0', 104, 176, 72); pon(D, 'explora1', 190, 184, 64); pon(D, 'serpiente', 40, 194, 40) if 0 else None
@p
def _20(D):
    cielo(D, '#d6e4e2', '#f0d8b4', 60); D.f('M-4 118L30 40L62 86L96 20L140 118z', '#8f9aa0', 1.2); D.f('M96 20L112 56L100 50L92 60L84 48z', None, .8); D.r('M96 20L140 118H100z', 66, 7, .5); D.f('M190 118L236 34L262 80L290 50L330 118z', '#8f9aa0', 1.2); D.r('M236 34L262 80L266 118H240z', 66, 7, .5); D.f('M-4 116Q160 106 324 116V226H-4z', 'mar', 1); D.f('M210 122Q270 104 324 116V226H250Q230 170 210 122z', 'hoja', 1.1); pon(D, 'casalarga', 278, 126, 72); pon(D, 'drakkar0', 108, 126, 164); pon(D, 'runa', 288, 184, 56); [D.l(f'M{x} {y}q8-7 16 0t16 0t16 0', .9, '#dff0f0') for x, y in ((20, 200), (150, 204), (180, 176))]
@p
def _21(D):
    cielo(D, '#4f93ab', '#cfe0dc', 62); pon(D, 'destructor', 232, 38, 104); D.a('M0 70H320V130H0z', '#5d9db0', .5); D.a('M0 140H320V220H0z', '#2f5f78', .75); D.l('M-4 68q10-7 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0', 1, '#24566a'); pon(D, 'submarino', 118, 132, 176); [D.l(circ(x, y, r), .8, '#dff0f0') for x, y, r in ((214, 128, 4), (224, 114, 6), (218, 98, 4), (26, 104, 4))]; D.l('M214 134A40 40 0 0 1 214 186M232 124A60 60 0 0 1 232 198M250 114A80 80 0 0 1 250 210', 1.2, '#dff0f0'); D.f('M-4 206Q80 190 160 206T324 200V226H-4z', '#7a6f5a', 1); D.f(circ(286, 170, 14), 'carbon', 1); [D.l(f'M{286 + 14 * math.cos(a)} {170 + 14 * math.sin(a)}L{286 + 21 * math.cos(a)} {170 + 21 * math.sin(a)}', 1.4) for a in [i * .785 for i in range(8)]]; D.l('M286 191V204', .8)
@p
def _22(D):
    cielo(D, '#27344d'); estrellas(D, None, 70, 8); pon(D, 'tierra', 254, 52, 84); D.f('M-4 160Q100 126 200 146T324 140V226H-4z', '#cfc9bd', 1.3); [D.f(circ(x, y, a, b), '#a49b8b', .9) for x, y, a, b in ((40, 196, 26, 9), (218, 176, 20, 7), (150, 210, 18, 6))]; [D.n(f'M{x - a * .7} {y - 1}Q{x} {y - b} {x + a * .7} {y - 1}Q{x} {y + b * .3} {x - a * .7} {y - 1}z', 0) for x, y, a, b in ((40, 196, 26, 9), (218, 176, 20, 7))]; pon(D, 'astronauta', 98, 108, 142); pon(D, 'bandera', 276, 142, 76); pon(D, 'pelota', 186, 92, 22); D.l('M138 160Q160 100 176 96', .9, '#f4ead2'); D.r('M200 146Q270 134 324 140V226H240z', 20, 8, .4)
@p
def _23(D):
    cielo(D, '#f3d9a0', '#eeb277', 80); D.f(circ(66, 54, 30), 'naranja', 1); suelo(D, 120, '#e6bd74', 16); D.r('M160 120Q250 112 324 124V160Q240 140 180 150z', 14, 7, .4, color='#a8743a'); pon(D, 'zoco', 250, 82, 84); suelo(D, 150, '#eccb8b', -12); [pon(D, 'camello', x, y, s) for x, y, s in ((66, 154, 96), (158, 158, 90), (244, 166, 84))]; D.l('M108 132Q118 146 124 150M196 138Q206 150 210 154', .8); pon(D, 'cactus', 300, 178, 44); D.r('M0 196Q100 180 200 204T320 206V220H0z', 8, 8, .4, color='#a8743a')
@p
def _24(D):
    cielo(D, '#a9cfd6', '#f3dcae', 60); [D.a(f'M160 90L{160 + 240 * math.cos(math.radians(a))} {90 + 240 * math.sin(math.radians(a))}L{160 + 240 * math.cos(math.radians(a + 12))} {90 + 240 * math.sin(math.radians(a + 12))}z', '#f3dcae', .6) for a in range(0, 360, 24)]; suelo(D, 168, 'hoja'); pon(D, 'carpa', 160, 96, 180); pon(D, 'elefante', 58, 162, 100); pon(D, 'payaso', 264, 152, 92); D.l('M-4 24Q60 50 110 20M210 20Q260 50 324 24', .9); [D.f(f'M{x} {y}h12l-6 13z', c, .7) for x, y, c in ((8, 31, 'rojo'), (32, 37, 'oro'), (58, 37, 'azul'), (84, 31, 'verde'), (222, 26, 'oro'), (246, 36, 'rojo'), (272, 37, 'verde'), (298, 32, 'azul'))]
@p
def _25(D):
    cielo(D, '#f0d3b8', '#e9b79a', 60); pon(D, 'fuji', 160, 68, 170); D.a(nube(60, 60, 50, 10, 8), '#fffdf6', .9); D.a(nube(270, 84, 50, 10, 8), '#fffdf6', .9); D.f('M-4 140H324V226H-4z', '#8ec3cf', 1); D.f('M-4 176Q160 120 324 176V200Q160 146 -4 200z', 'rojo', 1.4); [D.l(f'M{x} {176 - 50 * (1 - ((x - 160) / 164) ** 2) * .55}v22', .7) for x in range(6, 320, 18)]; D.r('M-4 190Q160 136 324 190V200Q160 146 -4 200z', 20, 6, .5); pon(D, 'samurai0', 92, 98, 116); pon(D, 'samurai1', 228, 98, 116, fx=-1); D.l('M20 40Q40 34 64 8M40 26Q36 12 24 4', 1.8, '#4a2f22'); [D.f(nube(x, y, 16, 11, 7, x), 'rosa', .8) for x, y in ((16, 10), (44, 8), (70, 6), (18, 36))]; D.l('M20 214q8-7 16 0t16 0M230 212q8-7 16 0t16 0', .9, '#2b6177')
@p
def _26(D):
    cielo(D, '#e9cf95', '#cfe0dc', 60); D.f('M36 120V84H60V60H84V36H128V60H152V84H176V120z', '#c9965a', 1.2); D.r('M128 36V60H152V84H176V120H136z', 62, 6, .5); D.l('M96 120V36M116 120V36', .8); D.f(circ(268, 40, 22), 'naranja', 1); suelo(D, 112, '#e0b978'); palmera(D, 212, 128, 80, 1, 10)
    with D.en(20, 128, 1): D.f('M0 20L30 0H284L262 84H-6z', 'cuero', 1.4)
    for f in range(3):
        for c in range(7): x, y = 28 + c * 37 - f * 5 + 16, 134 + f * 24; D.f(f'M{x} {y}h34l-4 22h-34z', ('#7fa9b8', '#f3e3bd', '#d08f63')[(c + f) % 3], .8)
    pon(D, 'roseta', 98, 170, 34); pon(D, 'roseta', 210, 146, 32); pon(D, 'ficha0', 150, 158, 40); pon(D, 'ficha1', 262, 176, 42); pon(D, 'leon', 48, 150, 74) if 0 else None
@p
def _27(D):
    cielo(D, '#c96f4a'); D.r('M0 0H320V220H0z', 30, 11, .35, roto=.3); D.f(circ(160, 110, 104), '#f3e6c6', 1.4); [D.l(f'M{160 + r * math.cos(math.radians(a))} {110 + r * math.sin(math.radians(a))}A{r} {r} 0 1 1 {160 + r * math.cos(math.radians(a - 26))} {110 + r * math.sin(math.radians(a - 26))}', 2.6, '#8a4a30') for r, a in ((92, 100), (78, 280), (64, 60))]; D.f(circ(160, 110, 52), '#d9a77a', 1); pon(D, 'minotauro', 160, 108, 104); pon(D, 'teseo', 40, 164, 92); pon(D, 'ovillo', 276, 182, 52); D.l('M250 190Q200 214 150 206T70 210', 1.6, '#c8402f')
@p
def _28(D):
    cielo(D, '#a9cbd8', '#cfe2e6', 60); D.a(nube(60, 44, 50, 14, 8), '#fffdf6', 1); D.a(nube(280, 70, 46, 13, 8), '#fffdf6', 1); D.f('M-4 226L60 110L92 140L176 16L236 124L262 100L324 226z', '#dedbd6', 1.5); D.f('M176 16L206 72L190 64L180 84L164 62L150 78L140 70z', None, .9); D.r('M176 16L236 124L262 100L324 226H220z', 63, 7, .55); D.a('M176 16L236 124L262 100L324 226H210z', '#8fa3b5', .6); D.l('M176 18V-4', 1.2); D.f('M176 -2l22 6-22 7z', 'rojo', .8); D.l('M120 132Q146 110 160 74', 1, '#8d3240'); pon(D, 'alpinista0', 98, 130, 88); pon(D, 'alpinista1', 208, 160, 78); [pon(D, n, x, 188, 62) for n, x in (('piedra', 36), ('tijera', 286))]; pon(D, 'papel', 160, 194, 54)
@p
def _29(D):
    cielo(D, '#2a3350'); D.a(nube(210, 60, 90, 40, 9), 'malva', .55); estrellas(D, None, 80, 3); D.f(circ(12, 120, 88), 'teja', 1.3); D.r('M40 40Q100 60 100 120Q98 190 30 206Q80 130 40 40z', 60, 7, .5); D.l('M-4 90Q50 84 92 100M-4 130Q50 124 98 138', .9, '#8d3240'); [D.l(d, 1.2, '#e9d9a8') for d in ('M140 60L280 110M140 180L280 110M140 60V180',)]; pon(D, 'crucero0', 150, 48, 84, 14); pon(D, 'crucero0', 158, 118, 92); pon(D, 'crucero0', 150, 184, 84, -14); pon(D, 'contra1', 270, 110, 92)
@p
def _30(D):
    cielo(D, '#35445c'); D.a(nube(60, 50, 80, 24, 9), '#5d6e88', .9); D.a(nube(280, 36, 70, 20, 9), '#5d6e88', .9); D.a('M172 58L-10 10V96zM172 58L330 20V92z', '#f2dc8a', .5); D.f('M-4 176Q40 160 80 176T170 174T250 176T324 170V226H-4z', 'mar', 1); D.f('M100 226Q110 184 172 184Q240 182 252 226z', 'plomo', 1.2); D.f('M144 188L154 78H190L200 188z', 'crema', 1.4); D.f('M147 156L150 126H194L197 156zM152 100L154 78H190L192 100z', 'rojo', .8); D.r('M176 78H190L200 188H176z', 64, 6, .5); D.f('M148 68H196V78H148z', 'plomo', 1); D.f('M156 44H188V68H156z', 'oro', 1); D.f('M150 44L172 22L194 44z', 'rojo', 1.1); D.f('M166 188v-18q6-7 12 0v18z', 'cuero', .8); lluvia(D, 60, 3, 0, 320, 170); D.f('M40 190l44-3-8 16H50z', 'pardo', .9); pon(D, 'asustado', 62, 176, 30); D.f('M262 226Q250 176 274 160Q300 158 296 186Q292 206 304 226z', '#4b6a5c', 1); D.f(circ(276, 176, 4), 'oro', .5); D.f(circ(288, 177, 4), 'oro', .5)
@p
def _31(D):
    cielo(D, '#8a5d3f'); [D.l(f'M0 {y}Q150 {y + 6} 320 {y - 2}', .5, '#4a2f1c') for y in range(20, 220, 26)]
    m0, k0 = D.M, D.k; D.M = D.M @ np.array([[.62, 0, 26], [0, .62, 3], [0, 0, 1.0]]); D.k = .8; f = T['31a'][2]; sup = D.f; D.f = lambda d, *a, **k: D if (a and a[0] == '#8a5d3f') else sup(d, *a, **k); l0 = D.l; r0 = D.r; D.l = lambda d, t=1, color=TINTA, *a, **k: D if color == '#4a2f1c' else l0(d, t, color, *a, **k); D.r = lambda *a, **k: D; D.w, D.h = 344, 344; f(D); D.f = sup; D.l = l0; D.r = r0; D.w, D.h = 320, 220; D.M, D.k = m0, k0
    pon(D, 'dardo0', 173, 74, 78); pon(D, 'dardo1', 226, 96, 84); pon(D, 'jarra', 278, 168, 86)
@p
def _32(D):
    cielo(D, '#8d5a66', '#6f4450', 50); [D.f(f'M{x} -4h26v176h-26z', '#c9a7a0', 1) for x in (18, 276)]; D.f('M84 -4H236V40Q160 70 84 40z', 'vino', 1.1); D.l('M84 30Q160 60 236 30M110 -4V44M210 -4V44', .7, '#e0b050'); D.f('M-4 168H324V226H-4z', '#f3e6cc', 1.2); [D.a(f'M{160 + (x - 160) * .6} 168h{24}L{160 + (x + 40 - 160) * 1.06} 226H{160 + (x - 160) * 1.06}z', '#c9a27a', .9) for x in range(-40, 360, 80)]; pon(D, 'trono', 228, 118, 128); pon(D, 'dama', 108, 112, 142); pon(D, 'columna', 32, 178, 40) if 0 else None; pon(D, 'gato', 170, 186, 44)
import cartas as KA
def carta(D, k, x, y, w, rot=0):
    """Una carta de cartas.py puesta sobre la mesa."""
    W, H, f = KA.X[k]
    with D.en(x, y, w / W, rot):
        with D.en(-W / 2, -H / 2): D.a(caja(3, 4, W, H, 6), '#2b2320', .45); D.f(caja(0, 0, W, H, 7), 'papel', 0)
        with D.en(-W / 2, -H / 2):
            with D.clip(caja(0, 0, W, H, 7)): f(D)
            D.l(caja(0, 0, W, H, 7), 1.4)
@p
def _33(D):
    cielo(D, '#e9b98a', '#d98a70', 90); D.f(circ(250, 60, 26), '#fbe6a8', .9); [D.f(f'M{x} 150V{y}h{w}V150z', c, 1) for x, y, w, c in ((-6, 60, 54, '#c4705a'), (48, 84, 40, '#e0b67e'), (88, 70, 34, '#b8604e'), (232, 86, 38, '#d99a6a'), (270, 64, 60, '#b8604e'))]; [D.n(f'M{x} {y}v-14q6-9 12 0v14z', .3) for x, y in ((8, 96), (28, 96), (8, 130), (28, 130), (60, 120), (98, 104), (98, 136), (244, 118), (282, 100), (304, 100), (282, 134), (304, 134))]; D.f('M150 150V40h20v110z', '#c9835a', 1); D.f('M146 42L160 6L174 42z', 'verde', 1)
    D.a('M-4 148H324V226H-4z', '#4f9aa8', 1); D.l('M-4 148H324', 1); [D.l(f'M{x} {y}q8-5 16 0t16 0', .8, '#d8eef0') for x, y in ((8, 164), (250, 160), (280, 200), (20, 208))]; pon(D, 'puente', 160, 146, 120); carta(D, 'm3', 74, 152, 74, -13); carta(D, 'm_comodin', 160, 160, 78, 2); carta(D, 'm2', 246, 152, 74, 13)
@p
def _34(D):
    cielo(D, '#7da06a', '#c9d9a8', 90); [pino(D, x, y, h, c, .9) for x, y, h, c in ((16, 130, 116, 'bosque'), (52, 120, 88, 'verde'), (304, 132, 120, 'bosque'), (268, 120, 90, 'verde'), (100, 110, 60, 'verde'), (224, 110, 60, 'bosque'))]; suelo(D, 128, '#5f8450'); [carta(D, k, x, y, 74, a) for k, x, y, a in (('b07', 52, 132, -20), ('b13', 104, 116, -9), ('b26', 268, 132, 20), ('b08', 216, 116, 9), ('b19', 160, 112, 0))]
@p
def _35(D):
    cielo(D, '#4b4660'); D.f('M36 226V96Q160 -70 284 96V226z', '#8d8374', 1.5); D.f(circ(160, 104, 88), '#3a3644', 1.4)
    for i in range(12):
        a, b = math.radians(i * 30 - 105), math.radians(i * 30 - 75); P = lambda r, t: (160 + r * math.cos(t), 104 + r * math.sin(t)); D.f(poli([P(40, a + .06), P(82, a + .03), P(86, (a + b) / 2), P(82, b - .03), P(40, b - .06)]), ('#4a78c8', '#eeb03c', '#cf4433', '#4f9a5a', '#8a62ae')[i % 5], 1.3); D.f(circ(*P(64, (a + b) / 2), 7), 'crema', .8)
    D.f(circ(160, 104, 34), '#f2c84b', 1.3); D.f(estrella(160, 104, 28, 13, 8), '#e2803a', 1); D.f(circ(160, 104, 9), 'papel', .9); [D.a(f'M160 104L{x} 226H{x + 50}z', c, .25) for x, c in ((20, 'oro'), (120, 'rosa'), (230, 'agua'))]; [pon(D, f'vidrio{i}', x, y, 40, a) for i, x, y, a in ((0, 34, 190, -12), (1, 78, 204, 8), (2, 246, 204, -8), (4, 290, 188, 12))]; pon(D, 'martillo', 162, 200, 42, 20)
@p
def _36(D):
    cielo(D, '#cfe2dc', '#f3dcae', 50); D.f('M-4 60Q60 20 120 52T240 44T324 60V226H-4z', '#8fae6c', 1); [carta(D, k, x, y, 88, a) for k, x, y, a in (('l12', 28, 78, 0), ('l11', 116, 78, 0), ('l14', 204, 78, 0), ('l13', 292, 78, 0), ('l15', 28, 166, 0), ('l00', 116, 166, 0), ('l16_2', 204, 166, 0), ('l16_1', 292, 166, 0))]; pon(D, 'aldeano0', 158, 186, 56); pon(D, 'aldeano1', 250, 74, 56)
@p
def _37(D):
    cielo(D, '#8fb06c'); r = random.Random(5); [D.mata(r.uniform(0, 320), r.uniform(10, 220), 10, 4, .7, '#476b38') for _ in range(40)]
    R = 41; [pon(D, n, 160 + R * 1.72 * (q + z / 2), 110 + R * 1.5 * z, R * 1.76) for n, q, z in (('bR0', 0, 0), ('bH1', 1, 0), ('bG0', -1, 0), ('bE1', 0, -1), ('bA0', 1, -1), ('bP1', -1, 1), ('bH0', 0, 1), ('bA1', 2, -1), ('bG1', -2, 1), ('bE0', 1, 1), ('bP0', -1, -1))]
@p
def _38(D):
    cielo(D, '#7fa9c8', '#cfe2e6', 120); [D.f(nube(x, y, a, b, 9, x), '#fffdf6', .8) for x, y, a, b in ((50, 40, 54, 18), (280, 30, 60, 20), (300, 110, 40, 14), (20, 120, 40, 14))]; D.f('M-4 178Q80 160 160 170T324 176V226H-4z', '#93b070', 1.2)
    def torre(x, y, n, k, cup=False):
        for i in range(n): pon(D, f'piso{i + 1}', x, y - i * k * .2, k)
        return y - n * k * .2
    torre(60, 160, 2, 100); pon(D, 'mago1', 60, 118, 76); torre(262, 162, 1, 104); torre(160, 156, 3, 128); pon(D, 'cupula', 262, 152, 84); pon(D, 'mago0', 160, 82, 84)
@p
def _39(D):
    KA.fondo(D, 4) if 0 else None; cielo(D, '#3a4a70', '#2f3b60', 60); estrellas(D, None, 60, 5); D.f(circ(262, 46, 28), '#f6e7b0', 1); D.f('M-4 226V130L50 96L104 132V226z', '#7a4a4a', 1.2); D.f('M220 226V134L272 104L326 136V226z', '#6a4458', 1.2); D.f('M96 226V150H232V226z', '#8d5a52', 1.2); [D.l(f'M{a} {y}h{w}', .5) for a, w in ((2, 98), (224, 98), (98, 132)) for y in (164, 180, 196, 212)]
    def gt(k, x, y, w): KA.cabeza(D, x, y, w, *k)
    KA.busto(D, 160, 118, 1.7, '#f4ead2', 'vino', 62); gt(('#f4ead2', '', 'agua'), 160, 108, 1.7); D.f('M126 70L120 38L140 54L160 30L180 54L200 38L194 70Q160 58 126 70z', 'oro', 1.3); D.f(circ(160, 52, 4), 'rojo', .8); KA.busto(D, 70, 146, 1.25, 'plomo', 'carbon', 66); gt(('plomo', 'r', 'oro', 'm'), 70, 140, 1.3); D.n('M73 126Q90 121 100 130Q99 144 86 146Q74 142 73 126z'); D.l('M38 116Q70 112 108 138', 1.6); KA.busto(D, 252, 148, 1.25, '#e8a45a', 'azul', 66); gt(('#e8a45a', 'rb', 'menta', 'g'), 252, 142, 1.3); D.f('M224 116Q228 92 252 92Q276 92 280 116Q252 124 224 116z', 'papel', 1.1); D.f('M221 114Q252 124 283 114V121Q252 131 221 121z', 'azul', .9); pon(D, 'pescado', 160, 198, 62)
@p
def _40(D):
    cielo(D, '#26304e', '#26304e', 60); D.a('M0 120H320V220H0z', '#6a4a6e', .8); estrellas(D, None, 70, 9)
    for x, y, c, c2, R in ((74, 62, '#e8604a', '#f7c9a0', 52), (250, 56, '#f2c84b', '#fff0b0', 56), (164, 40, '#6fb7d8', '#d8f0fa', 38)): [D.l(f'M{x + R * .25 * math.cos(a)} {y + R * .25 * math.sin(a)}Q{x + R * .7 * math.cos(a)} {y + R * .6 * math.sin(a)} {x + R * math.cos(a)} {y + R * math.sin(a) + 5}', 1.5, c if i % 2 else c2) for i, a in enumerate([i * 6.283 / 20 for i in range(20)])]; [D.f(circ(x + R * 1.08 * math.cos(a), y + R * 1.08 * math.sin(a) + 6, 2.4), c2, .4) for a in [i * 6.283 / 10 for i in range(10)]]
    x = -6; r = random.Random(3)
    for i in range(12): w = r.uniform(22, 36); hh = r.uniform(16, 42); D.n(caja(x, 196 - hh * .5, w, 60), .6, '#1f2238'); D.n(f'M{x - 2} {197 - hh * .5}l{w / 2 + 2} -11l{w / 2 + 2} 11z', .4, '#1f2238'); D._rell(2, caja(x + 7, 208 - hh * .5, 5, 7), '#f2c84b'); x += w
    pon(D, 'cohete1', 96, 156, 104, -14); pon(D, 'cohete0', 230, 154, 104, 14); pon(D, 'bolsa', 163, 172, 88); [pon(D, f'polvo{i}', x, y, 28) for i, x, y in ((2, 142, 122), (3, 172, 112), (5, 196, 132))]
import cartas2 as K2, motivos5 as M5
def suelto(D, f, x, y, w, rot=0, fx=1, base=100):
    with D.en(x, y, w / base, rot, fx):
        with D.en(-base / 2, -base * (.5 if base == 100 else .35)): f(D)
@p
def _41(D):
    cielo(D, '#d9764a', '#f6cf8a', 90); D.f(circ(160, 74, 46), '#f6c65a', 1.1); D.f('M-4 130L44 66L64 82L84 68L140 134z', '#7d5a62', 1.1); D.a('M44 66L64 82L84 68L92 80L74 96L58 90L42 92z', '#e8643a', 1); D.f('M-4 136Q160 118 324 134V226H-4z', '#7f8d4c', 1); K2.grada(D, 196, 196, 214, 138, 5, '#e6d2a4', techo='#c8402f'); [K2.selva(D, x, y, k, c) for x, y, k, c in ((26, 178, 1.9, '#3f7a4c'), (308, 186, 2, '#4f8a55'), (66, 160, 1.2, '#5f9a5c'))]
    suelto(D, M5.M['chimal'], 292, 188, 50, 12)
    with D.en(76, 164, 1.36): # el guerrero jaguar
        with D.en(-45, -32): D.f('M14 66Q16 46 32 44H58Q74 46 76 66z', '#3f6fae', 1.1); D.f('M20 20Q18 4 30 8L36 13H54L60 8Q72 4 70 20Q74 44 58 52H32Q16 44 20 20z', '#e8a83c', 1.4); D.f('M32 30Q45 24 58 30Q60 48 45 50Q30 48 32 30z', '#b9764a', 1.1); [D.l(circ(x, y, 1.9), .9) for x, y in ((28, 16), (38, 16), (45, 19), (52, 16), (62, 16), (25, 28), (65, 28), (26, 38), (64, 38))]; [D.f(f'M{x} 26l2 5 3-5z', 'papel', .6) for x in (35, 41, 47, 52)]; D.n(circ(39, 36, 1.8)); D.n(circ(51, 36, 1.8)); D.l('M41 44h8M45 38v3', .9)
    D.l('M128 214L136 96', 3); D.l('M128 214L136 96', 1.5, '#c9a27a'); D.f('M130 100L138 64L144 98z', '#23212c', 1); [suelto(D, M5.M[k], x, 204, 30) for k, x in (('rJ', 158), ('rO', 190), ('cacaop', 222))]
@p
def _42(D):
    D.f(caja(-4, -4, 328, 228), '#8fd0cf', 0, tapa=False); D.a('M-4 -4H324V40H-4z', '#d6f0e4', .9); [D.a(f'M{x} -4H{x + 30}L{x - 40} 150H{x - 100}z', '#f7ffe9', .35) for x in (110, 220, 330)]; D.f('M-4 82Q80 74 170 84T324 78V226H-4z', '#4f86ad', 1); D.f('M-4 144Q90 152 180 142T324 148V226H-4z', '#2f4068', 1); D.f('M-4 208Q60 196 140 206T324 200V226H-4z', '#59536e', 1); r = random.Random(3); [D.n(circ(r.uniform(4, 316), r.uniform(90, 200), r.uniform(.6, 1.5)), 0, '#dff4f0') for _ in range(40)]
    for n, x, y, w, f in ((2, 62, 42, 118, 1), (0, 262, 44, 92, -1), (13, 268, 118, 90, 1), (35, 132, 112, 128, 1), (24, 226, 180, 150, -1), (29, 44, 180, 92, 1), (31, 124, 192, 76, 1)): suelto(D, K2.CR[n], x, y, w, 0, f, 120)
@p
def _43(D):
    D.f(caja(-4, -4, 328, 228), '#6a4a34', 0, tapa=False); [D.l(f'M{x} -4V120', .8) for x in range(20, 324, 36)]; D.f('M-4 -4H324L160 -4z', None, .1); D.f(circ(238, 46, 34), '#33456f', 1.5); D.f(circ(248, 38, 13), '#f6e7b0', .9); D.l('M238 12V80M204 46H272', 2); D.a('M206 40L270 40L200 226H20z', '#cfe0f4', .26); D.f('M-4 122H324V226H-4z', '#a8744a', 1.2); [D.l(f'M{x} 122L{160 + (x - 160) * 1.7:.0f} 226', .7) for x in range(0, 330, 30)]; D.f('M20 226Q40 150 160 148Q280 150 300 226z', '#7d3a4a', 1.2); D.l('M36 226Q58 160 160 158Q262 160 284 226', 1, '#e2b04a')
    suelto(D, M5.M['baul'], 52, 104, 86); suelto(D, M5.M['cajon'], 292, 118, 62)
    for g, x, y, w, a, f in ((M5.ju_osito, 58, 172, 84, 0, 1), (M5.ju_soldado, 118, 160, 92, -5, 1), (M5.ju_robot, 206, 158, 96, 0, -1), (M5.ju_balancin, 268, 178, 84, 4, -1), (M5.ju_peonza, 160, 194, 46, 12, 1), (M5.ju_avioneta, 146, 52, 88, -8, 1)): suelto(D, g, x, y, w, a, f)
    [D.l(d, 1.6, '#f2c84b') for d in ('M160 158l-4-10M170 162l8-8M150 164l-9-6')] if 0 else None
import cartas3 as K3, motivos6 as M6
@p
def _44(D):
    cielo(D, '#2f3b66', '#7a6a94', 90); estrellas(D, None, 50, 5); D.f(circ(274, 34, 21), '#fbf0c8', 1.1); K3.fuji(D, 56, 116, 1.9, '#5d6494'); D.f('M-4 118Q80 104 180 114T324 110V226H-4z', '#33506a', .9); D.f('M-4 176Q160 160 324 176V226H-4z', '#4f5a6a', 1)
    x, w = 176, 168; D.f(caja(x - 84, 62, w, 122), '#8a5f3a', 1.4)
    for f in range(2):
        for c in range(4): a, b = x - 80 + c * 40.5, 70 + f * 58; D.f(caja(a, b, 38, 46), '#ffd877', 1); D.l(f'M{a + 19} {b}v46M{a} {b + 23}h38', .5, '#b98a3a')
    for i, (f, c) in ((8, (0, 0)), (13, (0, 1)), (0, (0, 2)), (16, (0, 3)), (9, (1, 0)), (12, (1, 1)), (17, (1, 2)), (10, (1, 3))): suelto(D, M6.YK[i], x - 61 + c * 40.5, 96 + f * 58, 40)
    for f, y in ((0, 64), (1, 120)): D.f(f'M{x - 104} {y + 5}Q{x - 86} {y - 1} {x - 80} {y - (22 if f == 0 else 6)}H{x + 80}Q{x + 86} {y - 1} {x + 104} {y + 5}Q{x} {y - 2} {x - 104} {y + 5}z', '#3f5078', 1.4); [D.l(f'M{x + q * 15} {y - (21 if f == 0 else 5)}L{x + q * 18} {y - 1}', .7) for q in range(-5, 6)]
    D.f(caja(x - 84, 38, 168, 6), '#2f3b5c', 1.1); [suelto(D, M6.M[k], a, b, 26) for k, a, b in (('farolj1', 84, 86), ('farolj1', 268, 86), ('farolj0', 84, 142), ('farolj0', 268, 142))]
    K3.cerezo(D, 26, 186, 1.7); suelto(D, M6.oni, 292, 176, 82, 0, -1); suelto(D, M6.M['criado0'], 74, 188, 54); suelto(D, M6.M['criado1'], 224, 200, 44, 0, -1); suelto(D, M6.YK[19], 34, 58, 40, -8)
    [suelto(D, M6.M[k], a, 206, 22) for k, a in (('arroz', 120), ('te', 146), ('seda', 172))]
