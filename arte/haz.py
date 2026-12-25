"""Genera las ilustraciones: python3 haz.py t|s|p|c [claves...]  (t tableros, s piezas, p portadas, c cartas y losetas). Requiere: pip install cairocffi numpy opencv-python-headless pillow"""
import sys, os
from pluma import *
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); WEB = os.path.join(RAIZ, 'img')
def tablero(k):
    import tableros as TB
    w, h, f, ex = TB.T[k]; D = Dibujo(w, h + 2 * ex, 3, 11, pluma=3.7, tiembla=1.15); D.M = D.M @ np.array([[1, 0, 0], [0, 1, ex], [0, 0, 1.0]]); f(D); return D.guarda(f'{WEB}/t/{k}.webp', q=80)
def pieza(n):
    import motivos1 as A, motivos2 as B, motivos3 as C3, motivos4 as D4, motivos5 as E5, motivos6 as F6
    M = {**A.M, **B.M, **C3.M, **D4.M, **E5.M, **F6.M}; w = C3.ANCHO.get(n, 1); D = Dibujo(116 * w if w == 1 else 100 * w + 16, 116, 1.9, 7, pluma=4.6, tiembla=1.2)
    with D.en(8, 8): M[n](D)
    return D.guarda(f'{WEB}/s/{n}.webp', q=82)
def portada(k):
    import portadas as PB
    f = PB.P[k]; D = Dibujo(320, 220, 2, 13, pluma=3.3, tiembla=1.1); f(D); return D.guarda(f'{WEB}/p/{k}.webp', q=80)
def carta(k):
    import cartas3 as K
    w, h, f = K.X[k]; e = {'g': 3, 'l': 2.6}.get(k[0], 3.6); D = Dibujo(w, h, e, 17, pluma={'g': 3.9, 'l': 3.6}.get(k[0], 4), tiembla=1.1); f(D); return D.guarda(f'{WEB}/c/{k}.webp', q=80)
if __name__ == '__main__':
    q = sys.argv[1]; ks = sys.argv[2:]
    from multiprocessing import Pool
    if q == 't': import tableros as TB; ks = ks or list(TB.T); fn = tablero
    elif q == 's': import motivos1 as A, motivos2 as B, motivos3 as C3, motivos4 as D4, motivos5 as E5, motivos6 as F6; ks = ks or [*A.M, *B.M, *C3.M, *D4.M, *E5.M, *F6.M]; fn = pieza
    elif q == 'c': import cartas3 as K; ks = [k for k in K.X if not ks or any(k.startswith(p) for p in ks)]; fn = carta
    else: import portadas as PB; ks = ks or list(PB.P); fn = portada
    with Pool(2) as p: r = p.map(fn, ks, chunksize=1)
    d = q; tot = sum(os.path.getsize(f'{WEB}/{d}/{k}.webp') for k in ks); print(len(ks), 'imágenes', tot // 1024, 'KB')
