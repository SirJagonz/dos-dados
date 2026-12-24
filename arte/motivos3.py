"""Piezas de interfaz y piezas anchas."""
from pluma import *
M = {}; ANCHO = {'flota3': 3, 'flota2': 2}
def m(f): M[f.__name__] = f; return f
@m
def flota3(D): D.f('M6 52Q14 26 60 22H226Q284 28 296 52Q284 76 226 80H60Q14 78 6 52z', 'plomo'); D.f('M112 36H176Q190 52 176 68H112Q98 52 112 36z', 'gris'); D.f(circ(144, 52, 9), 'carbon', .8); D.l('M144 52h26', 1.4); D.l('M40 52h40M206 52h60', .7); [D.f(circ(x, 52, 4.5), 'oro', .7) for x in (40, 60, 80, 212, 232, 252)]; D.f('M6 52L-2 30L22 38zM6 52L-2 74L22 66z', 'rojo', .9); D.r('M60 66H290Q276 78 226 80H60Q20 78 10 62z', 12, 6, .5)
@m
def flota2(D): D.f('M8 26H140Q180 32 194 52Q180 72 140 78H8Q2 52 8 26z', 'gris'); D.f('M60 34H116V70H60z', 'crema'); D.f('M72 42H100V62H72z', 'cielo', .8); D.f(circ(32, 52, 12), 'plomo', .9); D.l('M32 52H4', 1.8); D.f(circ(146, 52, 10), 'plomo', .9); D.l('M146 52H178', 1.8); D.r('M8 66H186Q170 76 140 78H8z', 12, 6, .5)
@m
def flota1(D): D.f(circ(50, 52, 34), 'rojo'); D.f(circ(50, 52, 23), 'crema', .9); D.f(circ(50, 52, 11), 'oro'); D.l('M50 18V4M50 86V98M16 52H2M84 52H98', 1.2); D.r('M52 20Q84 24 84 52Q80 84 54 86Q74 60 52 20z', 55, 6, .5)
@m
def cerrojo_ab(D): D.n(circ(50, 50, 40)); D.f(circ(50, 50, 33), 'carbon', .6); D.f('M34 40Q50 28 66 40V72H34z', 'cuero', .8); D.l('M40 50h20M40 58h20M40 66h20', .5, '#cbb89a'); D.l('M22 26Q32 14 46 12', 1.4, '#cfc8ba')
@m
def candado(D): D.l('M30 46V30Q50 0 70 30V46', 3.8); D.l('M30 46V30Q50 0 70 30V46', 2.2, '#b9b5aa'); D.f('M16 44H84V92H16z', 'ocre'); D.f(circ(50, 64, 8), 'cuero', .9); D.n('M47 66h6l3 14h-12z'); D.r('M64 44H84V92H60z', 60, 6, .5)
@m
def visto(D): D.l('M14 54Q30 66 40 84Q56 40 92 14', 5.4, '#3f8f4f'); D.l('M14 54Q30 66 40 84Q56 40 92 14', .6)
@m
def tormenta(D): D.f(nube(50, 36, 44, 26, 9), 'plomo'); D.f('M52 52L34 76H48L40 98L68 68H54L62 52z', 'oro'); D.l('M24 66l-4 12M78 64l-4 12M86 72l-3 9', .9, '#2b6177')
@m
def flecha(D): D.f('M4 50L46 12V34H94V66H46V88z', 'ocre'); D.r('M46 50H94V66H46V88L20 64z', 60, 7, .5)
@m
def ayuda(D): D.f(circ(50, 50, 44), 'oro'); D.l('M36 36Q38 20 52 20Q68 22 66 38Q62 50 50 54V64', 3.4); D.n(circ(50, 77, 5)); D.r('M54 8Q92 14 92 50Q88 90 52 93Q86 66 54 8z', 55, 8, .45)
@m
def menu(D): [D.f(f'M10 {y}Q50 {y - 4} 90 {y + 1}L89 {y + 12}Q50 {y + 9} 11 {y + 13}z', 'cuero', .9) for y in (18, 44, 70)]
@m
def asustado(D): D.f('M22 98Q20 62 40 56H60Q80 62 78 98z', 'verde'); D.r('M58 56Q80 62 78 98H62z', 60, 5, .5); D.f(circ(50, 34, 20, 22), 'carne'); D.f('M28 34Q18 20 30 14Q26 2 44 8Q52 -4 60 8Q78 2 74 18Q80 28 72 36Q66 20 50 22Q36 20 28 34z', 'cuero'); D.f(circ(42, 36, 5.4, 6), None, .8); D.f(circ(59, 36, 5.4, 6), None, .8); D.n(circ(42, 37, 1.8)); D.n(circ(59, 37, 1.8)); D.n(circ(51, 49, 4, 5)); D.l('M22 66L2 52M78 66L98 50', 3.6); D.l('M22 66L2 52M78 66L98 50', 2, '#5d9068')
@m
def dados(D):
    D.f('M6 44L44 32L58 70L20 84z', None); [D.n(circ(x, y, 3.4)) for x, y in ((20, 50), (32, 58), (44, 66))]
    with D.en(68, 40, 1, 14): D.f('M-20 -20H20V20H-20z', None); [D.n(circ(x, y, 3.4)) for x, y in ((-10, -10), (10, 10), (10, -10), (-10, 10), (0, 0))]
@m
def dodo(D): pass
del M['dodo']
@m
def gema4(D): D.f('M50 6L92 36L76 92H24L8 36z', 'oro'); D.l('M50 6V40L8 36M50 40L92 36M50 40L24 92M50 40L76 92', .6); D.r('M50 40L92 36L76 92z', 60, 7, .5)
@m
def cama(D): D.f('M8 40H92V80H8z', 'malva')
del M['cama']
@m
def lupa(D): D.f(circ(40, 40, 30), 'cielo'); D.l('M62 62L92 92', 5.5); D.l('M62 62L92 92', 3, '#a8794c'); D.l('M24 36Q28 24 40 22', 1.6, '#fff')
@m
def sonar_(D): D.l('M18 82A46 46 0 0 1 18 18M34 68A26 26 0 0 1 34 32', 2.4, '#3f7560'); D.f(circ(60, 50, 13), 'verde'); D.l('M82 28A32 32 0 0 1 82 72', 2.4, '#3f7560')
@m
def torpedo(D): D.f('M20 38H72Q94 40 98 50Q94 60 72 62H20z', 'gris'); D.f('M72 38Q94 40 98 50Q94 60 72 62z', 'rojo'); D.f('M20 38L4 26V74L20 62z', 'plomo'); D.l('M-4 40h-8M-4 50h-12M-4 60h-8', .8); D.r('M24 52H96Q92 60 72 62H24z', 12, 6, .5)
