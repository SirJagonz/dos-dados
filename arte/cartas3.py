"""Cartas de La Posada Yokai: lugares del camino (lpN), esquinas (lp9), fondos de clan (clN), cajas de mercancías (gen) y dorsos."""
from cartas2 import *
import motivos6 as M6
PW, PH = 120, 90
def lp(n, w=PW, h=PH):
    def d(f): X[n] = (w, h, f); return f
    return d
def tarde(D, arriba='#e9a27c', abajo='#f8dfae', suelo='#9db56e', y=52, h=PH): D.f(caja(-2, -2, 124, h + 4), abajo, 0, tapa=False); D.a('M-2 -2H122V26H-2z', arriba, .85); D.f(f'M-2 {y}Q30 {y - 6} 64 {y}T122 {y - 2}V{h + 2}H-2z', suelo, .9)
def fuji(D, x, y, k=1, c='#7d7ca6'):
    with D.en(x, y, k): D.f('M-46 0Q-20 -12 -9 -34H9Q20 -12 46 0z', c, 1); D.f('M-9 -34H9Q13 -24 17 -19L10 -22L5 -14L0 -21L-6 -14L-10 -22L-17 -19Q-13 -24 -9 -34z', '#fffdf6', .7)
def casita(D, x, y, w, h, techo='#4a5a78', pared='#f4e6c8', luz='#ffd877'):
    D.f(caja(x - w / 2, y - h, w, h), pared, 1); D.f(caja(x - w * .3, y - h * .72, w * .6, h * .5), luz, .8); D.l(f'M{x} {y - h * .72}v{h * .5}M{x - w * .3} {y - h * .47}h{w * .6}', .6); D.f(f'M{x - w * .72} {y - h + 1}Q{x - w * .45} {y - h - 3} {x - w * .34} {y - h * 1.55}H{x + w * .34}Q{x + w * .45} {y - h - 3} {x + w * .72} {y - h + 1}z', techo, 1.1); D.l(f'M{x - w * .2} {y - h * 1.5}l{-w * .1} {h * .5}M{x} {y - h * 1.5}v{h * .5}M{x + w * .2} {y - h * 1.5}l{w * .1} {h * .5}', .5)
def pone6(D, k, x, y, w, rot=0, fx=1):
    with D.en(x, y, w / 100, rot, fx):
        with D.en(-50, -50): M6.M[k](D)
def cerezo(D, x, y, k=1):
    with D.en(x, y, k): D.l('M0 0Q4 -14 -2 -24Q-6 -32 -14 -36M0 -18Q8 -26 14 -32', 3.4); D.l('M0 0Q4 -14 -2 -24Q-6 -32 -14 -36M0 -18Q8 -26 14 -32', 1.8, '#7c5636'); [D.f(nube(a, b, r, r * .72, 8, i), c, .8) for i, (a, b, r, c) in enumerate(((-15, -40, 13, '#f4b8c8'), (14, -38, 13, '#f0a6bc'), (0, -48, 13, '#f9cfd8')))]
def tori(D, x, y, k=1):
    with D.en(x, y, k): D.f('M-22 0L-20 -44H-14L-15 0zM22 0L20 -44H14L15 0z', '#d2473a', 1.1); D.f('M-25 -36H25V-31H-25z', '#d2473a', 1); D.f('M-34 -52Q0 -44 34 -52L32 -44Q0 -38 -32 -44z', '#d2473a', 1.2); D.f('M-36 -56Q0 -47 36 -56L35 -51Q0 -43 -35 -51z', '#3a3440', 1); D.f('M-4 -43H4V-32H-4z', '#eeb03c', .8)
@lp('lp0') # arrozal: bancales con agua
def _(D):
    tarde(D, '#f0b48a', '#fae6b8', '#8fb05c', 34); fuji(D, 84, 34, .62); [D.f(d, c, 1) for d, c in (('M-2 40Q40 34 122 40V52Q60 46 -2 52z', '#a9d2d6'), ('M-2 52Q60 46 122 52V68Q60 60 -2 66z', '#8cc0ca'), ('M-2 66Q60 60 122 68V92H-2z', '#a9d2d6'))]
    [D.l(f'M{x} {y}l-3 -{h}M{x} {y}v-{h + 1}M{x} {y}l3 -{h}', 1, '#3f7a3c') for y, h, x0, dx in ((48, 5, 6, 12), (62, 6, 2, 14), (80, 8, 8, 16)) for x in range(x0, 120, dx)]; pone6(D, 'criado0', 88, 56, 40) if 0 else None
    with D.en(34, 74, .5): D.f('M-22 0Q-20 -30 2 -30Q22 -28 20 0z', '#4a6a9c', 1.8); D.f('M4 -36Q22 -52 46 -26Q28 -18 8 -22z', '#e6c888', 1.9); D.l('M18 -12L34 4', 3.4)
@lp('lp1') # jardín de té: hileras redondeadas
def _(D):
    tarde(D, '#c9dfc4', '#f4f0cc', '#7fa95c', 36); fuji(D, 30, 36, .55, '#8a9ab4'); casita(D, 98, 40, 22, 14, '#8a5a3c')
    for i, y in enumerate((44, 56, 70, 86)): k = .8 + i * .18; [D.f(f'M{x - 12 * k} {y}Q{x - 12 * k} {y - 12 * k} {x} {y - 12 * k}Q{x + 12 * k} {y - 12 * k} {x + 12 * k} {y}z', ('#6fa04c', '#5d9048', '#7fb05a')[(i + int(x)) % 3], .9) for x in np.arange(-4 + i * 7, 128, 21 * k)]
    with D.en(58, 66, .52): D.f('M-18 34Q-22 -2 0 -6Q22 -2 18 34z', '#c8486a', 1.8); D.f(circ(0, -16, 12), '#f7dcc2', 1.6); D.f('M0 -42L30 -18Q0 -10 -30 -18z', '#e6c888', 1.9); D.f('M10 10H34L30 26H14z', '#c9a05a', 1.6); D.f(nube(22, 9, 12, 5, 7, 2), '#a4d06a', 1.2)
@lp('lp2') # telar
def _(D):
    D.f(caja(-2, -2, 124, 94), '#ecd2a4', 0, tapa=False); D.a('M-2 -2H122V30H-2z', '#c99a6a', .7); D.a('M-2 68H122V92H-2z', '#b98a52', .8); [D.l(f'M{x} -2V68', .5, '#8a5f36') for x in range(10, 120, 20)]; D.l('M-2 68H122', .9)
    D.f('M18 14H26V84H18zM92 14H100V84H92z', '#a8744a', 1.2); D.f('M12 16H106V24H12z', '#a8744a', 1.2); D.f('M14 66H104V74H14z', '#a8744a', 1.2); [D.l(f'M{x} 24V46', .7, '#fff4f8') for x in range(30, 91, 4)]; D.f('M28 44H90V66H28z', '#a066b8', 1.1); [D.f(circ(x, y, 3), c, .5) for x, y, c in ((38, 52, '#fbe08a'), (52, 58, '#f4b8c8'), (66, 51, '#fbe08a'), (80, 58, '#f4b8c8'))]; D.f('M34 38H84V43H34z', '#e6c888', .9); D.f('M46 74Q60 84 78 78L84 90H40z', '#c48fd4', 1)
    D.f(circ(110, 78, 8), '#e58fb2', 1); D.l('M104 74q6-3 12 2M104 80q6 3 12-1', .7); D.f(circ(8, 80, 7), '#6fb3c8', 1); D.l('M3 77q5-2 10 1M3 83q5 2 10-1', .7)
@lp('lp3') # recibidor: noren y puerta iluminada
def _(D):
    D.f(caja(-2, -2, 124, 94), '#5a4a5e', 0, tapa=False); D.f('M14 92V20H106V92z', '#a8744a', 1.2); D.f('M26 92V28H94V92z', '#ffd877', 1); D.a('M40 92L52 46H68L80 92z', '#fff2c0', .9); D.f('M-2 24Q16 18 22 4H98Q104 18 122 24V30H-2z', '#4a5a78', 1.3); [D.l(f'M{x} 6l{(x - 60) * .22:.1f} 20', .6) for x in range(30, 95, 11)]; [D.f(f'M{x} 30H{x + 16.4}V58Q{x + 8} 61 {x} 57z', '#3f5fa0', 1) for x in (27, 43.8, 60.6, 77.4)]; D.f(circ(60, 43, 8.4), None, 2, tapa=False, linea='#fffdf6'); D.f('M34 84H86V92H34z', '#c9a27a', .9)
    for x in (10, 110): D.l(f'M{x} 30V38', 1.2); D.a(circ(x, 50, 13), '#ffd877', .4); D.f(f'M{x - 7} 40Q{x} 37 {x + 7} 40Q{x + 11} 51 {x + 7} 61Q{x} 64 {x - 7} 61Q{x - 11} 51 {x - 7} 40z', '#e0503c', 1); D.l(f'M{x - 9} 46h18M{x - 10} 53h20', .6)
    D.f('M52 92V74Q60 60 68 74V92z', '#3a3440', .9); D.f(circ(57, 74, 1.6), '#fff2a8', .1); D.f(circ(63, 74, 1.6), '#fff2a8', .1)
@lp('lp4') # mercado
def _(D):
    tarde(D, '#e9a27c', '#f8dfae', '#c9a878', 60)
    for x, w, c, c2 in ((30, 50, '#cc4236', '#fbf0d8'), (88, 54, '#3f8a86', '#fbf0d8')):
        D.l(f'M{x - w / 2 + 3} 28V82M{x + w / 2 - 3} 28V82', 2); D.f(f'M{x - w / 2} 58H{x + w / 2}V84H{x - w / 2}z', '#a8744a', 1.1); D.f(f'M{x - w / 2 - 3} 32L{x - w / 2 + 5} 12H{x + w / 2 - 5}L{x + w / 2 + 3} 32z', c, 1.2); [D.a(f'M{x - w / 2 - 3 + (i + .5) * (w + 6) / 4:.1f} 32L{x - w / 2 + 5 + (i + .5) * (w - 10) / 4:.1f} 12h{(w - 10) / 9:.1f}L{x - w / 2 - 3 + (i + 1) * (w + 6) / 4:.1f} 32z', c2, 1) for i in range(4)]
    pone6(D, 'arroz', 18, 50, 20); pone6(D, 'arroz', 40, 50, 20); pone6(D, 'seda', 76, 50, 20); pone6(D, 'te', 100, 48, 20); D.f(circ(59, 70, 7), 'carne', .9); D.f('M46 92Q46 78 59 77Q72 78 72 92z', '#6a7f3c', 1); D.f('M59 56L74 68Q59 73 44 68z', '#e6c888', 1)
@lp('lp5') # puente de la niebla
def _(D):
    D.f(caja(-2, -2, 124, 94), '#8fa8b8', 0, tapa=False); D.a('M-2 -2H122V34H-2z', '#5f7a9a', .8); D.f(circ(92, 18, 10), '#fbf0c8', .8); D.f(nube(26, 26, 30, 9, 9, 1), '#c4d2da', .5); [D.l(f'M{x} {y}V{y - 34}', 2.2, '#3f5a5e') for x, y in ((8, 56), (18, 52), (112, 54))]; [D.f(f'M{x} {y}l-9 14h18z', '#4a6f6a', .7) for x, y in ((8, 12), (8, 24), (18, 14), (112, 14), (112, 28))]
    D.f('M-2 78Q60 34 122 78V86Q60 46 -2 86z', '#cc4236', 1.3); D.l('M-2 62Q60 20 122 62', 2.6); D.l('M-2 62Q60 20 122 62', 1.4, '#cc4236'); [D.l(f'M{x} {78 - 43 * (1 - ((x - 60) / 62) ** 2) * .52:.0f}v-15', 1.6) for x in range(8, 118, 13)]
    D.l('M60 42V18', 1.4); D.a(circ(62, 28, 16), '#ffe9a0', .6); D.f('M55 20H69Q74 29 69 39H55Q50 29 55 20z', '#f3b24e', 1); D.l('M52 26h20M52 32h20', .5); [D.f(nube(x, y, a, b, 10, x), '#eef2f0', .7) for x, y, a, b in ((22, 84, 34, 10), (92, 88, 40, 11), (58, 74, 20, 5))]
@lp('lp6') # taller de amuletos
def _(D):
    D.f(caja(-2, -2, 124, 94), '#f0d8ae', 0, tapa=False); D.a('M-2 -2H122V40H-2z', '#d8a878', .6); D.f('M-2 10H122V16H-2z', '#8a5f36', 1); D.l('M-2 13H122', .4)
    for i, (x, c, h) in enumerate(((16, '#e2604a', 30), (38, '#4a86c0', 36), (60, '#eeb03c', 30), (82, '#5d9f6c', 36), (104, '#a066b8', 30))): D.l(f'M{x} 16V{h - 6}', 1.2, '#cc4236'); D.f(f'M{x - 8} {h + 2}L{x} {h - 5}L{x + 8} {h + 2}L{x + 9} {h + 24}H{x - 9}z', c, 1.1); D.f(caja(x - 4.4, h + 6, 8.8, 13), '#fdf0cc', .7); D.l(f'M{x} {h + 8}v9', .9)
    D.f('M-2 70H122V92H-2z', '#a8744a', 1.2); D.f('M20 66Q34 60 48 66L46 74H22z', '#e2604a', 1); D.f(circ(66, 68, 6), '#f2c84b', .9); D.l('M82 72L104 62', 1.8, '#6a4a34'); D.f('M100 60l9-3-3 8z', NEG6, .8); D.f(circ(90, 80, 5, 3), '#5a2a34', .8)
@lp('lp7') # carreta
def _(D):
    tarde(D, '#f0b48a', '#fae0b0', '#b9b06a', 48); cerezo(D, 100, 52, .9); fuji(D, 26, 48, .6); D.f('M-2 74Q60 66 122 74V84Q60 78 -2 86z', '#d9bd86', .8); D.l('M76 60L112 66', 3); D.l('M76 60L112 66', 1.6, '#a8744a'); D.f('M18 52H80V64H18z', '#a8744a', 1.2); D.f('M20 52Q16 34 32 34Q46 34 44 52z', '#e0c080', 1.1); D.l('M26 36v15M36 35v16', .7); D.f('M42 52V30H64V52z', '#8a5f36', 1.1); D.l('M42 41H64M53 30V52', .7); D.f('M60 52Q60 40 70 40Q80 40 78 52z', '#7fae5c', 1); D.f(circ(48, 70, 14), '#c99a5a', 1.4); D.f(circ(48, 70, 4), '#5a3a24', .8); [D.l(f'M{48 + 4 * math.cos(a):.1f} {70 + 4 * math.sin(a):.1f}L{48 + 13 * math.cos(a):.1f} {70 + 13 * math.sin(a):.1f}', 1.2) for a in np.arange(0, 6.28, .785)]
@lp('lp8') # santuario
def _(D):
    D.f(caja(-2, -2, 124, 94), '#5a6a94', 0, tapa=False); D.a('M-2 -2H122V30H-2z', '#38456e', .8); D.f(circ(28, 18, 10), '#fbf0c8', .8); [D.l(f'M{x} 92V{y}', 3, '#2f4a48') for x, y in ((8, 20), (112, 16), (100, 30))]; [D.f(f'M{x} {y}l-13 18h26z', '#3f6a5c', .8) for x, y in ((8, 6), (8, 22), (112, 2), (112, 18), (100, 24))]; D.f('M-2 74Q60 60 122 74V92H-2z', '#5d8a5c', .9); [D.f(f'M{60 - w} {y}H{60 + w}V{y + 6}H{60 - w}z', '#cfc6b4', .8) for w, y in ((14, 62), (18, 68), (23, 74), (29, 80))]; casita(D, 60, 62, 26, 15, '#3a3440', '#cc4236'); tori(D, 60, 92, 1.18)
    for x, y in ((26, 66), (94, 66)): D.f(f'M{x - 6} {y}L{x} {y - 8}L{x + 6} {y}z', '#cfc6b4', .9); D.f(caja(x - 4, y, 8, 7), '#ffd877', .9); D.f(caja(x - 2.4, y + 7, 4.8, 12), '#cfc6b4', .9)
NEG6 = '#2b2733'
@lp('lp9') # esquina: aquí cobra el oni
def _(D):
    D.f(caja(-2, -2, 124, 94), '#7a4a5a', 0, tapa=False); D.a('M-2 -2H122V40H-2z', '#3f3a5c', .85); D.a('M-2 52H122V92H-2z', '#4a3440', .8); [D.l(d, 3.4, '#2b2733') for d in ('M6 92Q10 60 4 36M4 60L16 44M5 48L-2 38', 'M114 92Q108 58 116 30M112 58L100 42M113 46L120 38')]; tori(D, 60, 88, 1.5); D.a(circ(60, 30, 20), '#ff9a5a', .35)
# fondos de clan, apaisados
def cl(n, f): X[f'cl{n}'] = (120, 84, f)
def c0(D): D.f(caja(-2, -2, 124, 88), '#a9d8e0', 0, tapa=False); D.a('M-2 -2H122V24H-2z', '#dff2ee', .8); D.f('M-2 58Q14 50 30 58T62 58T94 58T126 58V88H-2z', '#5fa8c8', .9); D.l('M6 70q10-6 20 0M44 74q10-6 20 0M84 68q10-6 20 0', 1, '#d8f0f4'); [D.f(f'M{x} {y}a11 5 0 1 0 1 0l-1 5z', '#7fb05a', .7) for x, y in ((14, 58), (106, 62))]
def c1(D): D.f(caja(-2, -2, 124, 88), '#f2cf98', 0, tapa=False); D.a('M-2 -2H122V26H-2z', '#e2a070', .7); fuji(D, 26, 56, .8, '#a8806a'); D.f('M50 62L88 20L126 62z', '#b98a5c', .9); D.f('M-2 60Q50 50 122 60V88H-2z', '#8a9a54', .9); [D.f(f'M{x} {y}l-7 13h14z', '#5d8048', .8) for x, y in ((10, 54), (20, 60), (108, 54), (98, 62))]
def c2(D): D.f(caja(-2, -2, 124, 88), '#f4b070', 0, tapa=False); D.f(circ(60, 34, 27), '#fbe0a0', .7); D.f('M-2 64Q50 54 122 64V88H-2z', '#c87a44', .9); [D.l(f'M{x} {y}q-6 -{h} -12 -{h + 4}M{x} {y}q0 -{h} 4 -{h + 8}M{x} {y}q6 -{h - 2} 12 -{h}', 1.1, '#8a4a24') for x, y, h in ((16, 70, 22), (106, 72, 24), (94, 78, 16), (30, 80, 14))]
def c3(D): D.f(caja(-2, -2, 124, 88), '#c9acd4', 0, tapa=False); D.a('M-2 -2H122V24H-2z', '#8f70a4', .7); D.f('M-2 62H122V88H-2z', '#8a6a7c', .9); [D.l(f'M{x} 62L{x + (x - 60) * .4:.0f} 88', .6) for x in range(6, 120, 18)]; D.f('M4 20H30V62H4z', '#f0e2ee', .9); D.l('M17 20V62M4 34H30M4 48H30', .6); D.f('M90 20H116V62H90z', '#f0e2ee', .9); D.l('M103 20V62M90 34H116M90 48H116', .6)
def c4(D): D.f(caja(-2, -2, 124, 88), '#8f9cc8', 0, tapa=False); D.a('M-2 -2H122V30H-2z', '#5a669c', .8); D.f(circ(96, 20, 11), '#fbf4d8', .8); D.f(nube(30, 68, 40, 12, 10, 3), '#d6dcf0', .6); D.f(nube(96, 74, 40, 12, 10, 5), '#c4cce8', .6); r = random.Random(4); [D.n(circ(r.uniform(3, 117), r.uniform(3, 46), r.uniform(.5, 1.3)), 0, '#fff7d8') for _ in range(18)]
for _n, _f in enumerate((c0, c1, c2, c3, c4)): cl(_n, _f)
@lp('gen', 120, 84) # estera con cajón de mercancías
def _(D): D.f(caja(-2, -2, 124, 88), '#e6cf94', 0, tapa=False); [D.l(f'M-2 {y}H122', .35, '#a88a4c', .8) for y in range(4, 86, 5)]; D.a('M-2 -2H10V88H-2zM110 -2H122V88H110z', '#5d8a6a', .9); D.l('M10 -2V88M110 -2V88', .9); D.l('M4 6v8M4 24v8M4 42v8M4 60v8M116 6v8M116 24v8M116 42v8M116 60v8', 1, '#f2e6b8')
