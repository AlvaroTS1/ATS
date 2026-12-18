"""Geometria oficial da marca ATS. Unidades do quadro 2048 do logo do site (topo y=454, base y=1536).
O A é o símbolo oficial vetorizado; T e S seguem as regras dele: corte inclinado igual ao da barra do A
(dx/dy = 787/1079), traço ~0,19 da altura, frestas entre peças e dois tons (peça clara + dobra escura)."""
TOP, BASE = 454.0, 1536.0
H = BASE - TOP
SLOPE = 787 / 1079            # inclinação da barra do A
T = 205.0                     # espessura de traço de T e S
C = T * SLOPE                 # largura do chanfro inclinado
G = 22.0                      # fresta entre peças

# A oficial (três peças): barra clara, pico, dobra escura
A_BAR  = [(267,1533),(1054,454),(1212,668),(548,1536)]
A_PEAK = [(1410,944),(1688,1322),(1678,1402),(1756,1418),(1838,1528),(1567,1534),(1388,1310),(993,1294),(1040,1222),(1196,1206)]
A_FOLD = [(1088,902),(1180,968),(1150,1040),(1052,1222),(986,1292),(776,1478),(905,1300),(972,1166),(1050,1010)]
A_X0, A_X1 = 267.0, 1838.0

def letter_T(x0, w=740.0):
    bar  = [(x0, TOP+T), (x0+C, TOP), (x0+w, TOP), (x0+w-C, TOP+T)]
    sx = x0 + (w - T) / 2 + C * 0.18
    # pé com corte inclinado (mesma inclinação do A)
    stem = [(sx, TOP+T+G), (sx+T, TOP+T+G), (sx+T, BASE-T*0.55), (sx+T-T*0.55*SLOPE*0.0, BASE-T*0.55), (sx+T-C*0.55, BASE), (sx, BASE)]
    return {'light': [bar], 'dark': [stem]}

def letter_S(x0, w=700.0):
    """S angular: peça clara (topo + espinha + miolo com chanfro) e dobra escura (descida + base)."""
    mid = (TOP + BASE) / 2
    up = [(x0, TOP+T), (x0+C, TOP), (x0+w, TOP), (x0+w, TOP+T), (x0+T, TOP+T), (x0+T, mid-T/2),
          (x0+w, mid-T/2), (x0+w, mid+T/2), (x0+C*0.6, mid+T/2), (x0, mid+T/2-T*0.6)]
    lo = [(x0+w-T, mid+T/2+G), (x0+w, mid+T/2+G), (x0+w, BASE-T), (x0+w-C, BASE), (x0, BASE), (x0, BASE-T), (x0+w-T, BASE-T)]
    return {'light': [up], 'dark': [lo]}

def monogram():
    """Monograma ATS encaixado: a barra do T paira sobre o pico do A (a haste fica livre do pé do A)
    e o chanfro de entrada do S corre paralelo ao corte final do T, separados pela mesma fresta."""
    out = [('fold', A_FOLD), ('bar', A_BAR), ('peak', A_PEAK)]
    tx = 1636.0                                   # haste do T começa logo depois do pé do A
    t = letter_T(tx); out += [('light', p) for p in t['light']] + [('dark', p) for p in t['dark']]
    sx = tx + 740 - C + 3.2 * G                   # chanfros paralelos T|S
    s_ = letter_S(sx); out += [('light', p) for p in s_['light']] + [('dark', p) for p in s_['dark']]
    return out, (A_X0, TOP, sx + 700, BASE)

def symbol():
    return [('fold', A_FOLD), ('bar', A_BAR), ('peak', A_PEAK)], (A_X0, TOP, A_X1, BASE)
