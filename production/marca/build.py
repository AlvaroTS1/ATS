"""Monta a pasta ATS-Sistemas-Marca-Oficial com todos os arquivos da marca."""
import os, shutil
from kit import *

J = lambda *p: os.path.join(OUT, *p)
if os.path.isdir(OUT): shutil.rmtree(OUT)

# ── 1. Logos ─────────────────────────────────────────────────────────────────
VARIANTES = {   # nome: (cor do texto, cor secundária, paleta, fundo para o PNG de visualização)
    'cor-fundo-escuro': (PRATA, CINZA, 'cor', NOITE),
    'cor-fundo-claro': (MARINHO, '#5A6B7D', 'marinho', '#FFFFFF'),
    'branco': ('#FFFFFF', '#FFFFFF', 'branco', NOITE),
    'preto': ('#0A0D12', '#0A0D12', 'preto', '#FFFFFF'),
}
for nome, (tc, sc_, pal, bg) in VARIANTES.items():
    for tipo, fn in (('principal', lambda: logo_principal(tc, pal)),
                     ('horizontal', lambda: logo_horizontal(tc, sc_, pal)),
                     ('simbolo', lambda: simbolo(pal))):
        scene, W, H = fn()
        base = f'ats-sistemas-{tipo}-{nome}'
        save_svg(scene, W, H, J('1-Logos', 'SVG-vetor', base + '.svg'))
        save_pdf(scene, W, H, J('1-Logos', 'PDF-grafica', base + '.pdf'))
        for largura in ((512, 1024, 2048) if tipo == 'simbolo' else (800, 1600, 3200)):
            to_png(scene, W, H, largura / W, J('1-Logos', 'PNG-transparente', f'{base}-{largura}px.png'), transparent=True, ss=2)
        # versão com fundo, para ver rápido
        scene_bg = [('rect', 0, 0, W, H, bg)] + scene
        to_png(scene_bg, W, H, 1600 / W, J('1-Logos', 'PNG-com-fundo', f'{base}.png'), ss=2)

# ícones do símbolo (app, favicon, redes)
for px in (16, 32, 48, 64, 128, 180, 192, 256, 512, 1024):
    h = 100.0; w = mark_width('a', h); side = w * 1.42
    scene = [('rect', 0, 0, side, side, NOITE, side * 0.22), ('glow', side / 2, side * 0.58, side * 0.6, '#1E7BFF', 0.35),
             mark_item('a', (side - w * 0.86) / 2, (side - h * 0.86) / 2 + side * 0.02, h * 0.86, 'cor')]
    to_png(scene, side, side, px / side, J('1-Logos', 'Icones', f'ats-icone-{px}.png'), transparent=True, ss=3 if px < 200 else 2)

# ── 2. Cartão de visitas (90 × 50 mm + 3 mm de sangria) ──────────────────────
BW, BH, B = 96.0, 56.0, 3.0       # página com sangria
X0, Y0 = B, B                     # canto do corte
def frente():
    s = [('rect', 0, 0, BW, BH, NOITE), ('glow', BW * 0.5, BH * 0.62, 46, '#1466E8', 0.30), ('glow', BW * 0.5, BH * 0.30, 30, '#3CC8FF', 0.10)]
    h = 15.5; w = mark_width('ats', h)
    s.append(mark_item('ats', (BW - w) / 2, 14.8, h, 'cor'))
    size = 2.35; label = 'SISTEMAS'
    track = (w - text_width(label, 300, size, 0)) / (size * (len(label) - 1))
    s.append(('text', label, 300, size, (BW - w) / 2, 14.8 + h + 4.1, track, PRATA, 'start'))
    s.append(('line', BW / 2 - 4, Y0 + 39.6, BW / 2 + 4, Y0 + 39.6, 0.18, AZUL))
    s.append(('text', LEMA, 300, 2.25, BW / 2, Y0 + 43.6, 0.04, CINZA, 'middle'))
    return s

def verso():
    s = [('rect', 0, 0, BW, BH, GRAFITE), ('glow', BW * 0.86, BH * 0.15, 40, '#1466E8', 0.16)]
    L = X0 + 7.0
    s.append(mark_item('ats', L, Y0 + 6.6, 4.6, 'cor'))
    s.append(('text', EMPRESA, 500, 2.55, L, Y0 + 15.6, 0.01, PRATA, 'start'))
    s.append(('text', LEMA, 300, 2.05, L, Y0 + 19.0, 0.02, AZUL, 'start'))
    rows = [('WHATSAPP', WHATS_TXT), ('E-MAIL', EMAIL), ('SITE', SITE), ('INSTAGRAM', INSTA)]
    y = Y0 + 25.6
    for lab, val in rows:
        s.append(('text', lab, 500, 1.45, L, y, 0.22, '#5E7A96', 'start'))
        s.append(('text', val, 400, 2.3, L + 15.2, y + 0.1, 0.0, PRATA, 'start'))
        y += 4.15
    s.append(('line', L, Y0 + 41.6, X0 + 90 - 7, Y0 + 41.6, 0.12, '#243241'))
    s.append(('text', f'CNPJ {CNPJ}   ·   {CIDADE}', 400, 1.6, L, Y0 + 45.0, 0.04, CINZA, 'start'))
    q = 17.5; qx = X0 + 90 - 7 - q; qy = Y0 + 19.0
    s.append(('qr', WHATS_URL, qx, qy, q, '#06080B', '#F2F5F8'))
    s.append(('text', 'FALE NO WHATSAPP', 500, 1.3, qx + q / 2, qy + q + 2.6, 0.18, '#7FA3C4', 'middle'))
    return s

def crop_marks(c):
    c.setStrokeColorRGB(0, 0, 0); c.setLineWidth(0.25)
    for x in (B, BW - B):
        c.line(x * MM, 0, x * MM, (B - 1) * MM); c.line(x * MM, (BH - B + 1) * MM, x * MM, BH * MM)
    for y in (B, BH - B):
        c.line(0, y * MM, (B - 1) * MM, y * MM); c.line((BW - B + 1) * MM, y * MM, BW * MM, y * MM)

D = J('2-Cartao-de-visitas')
os.makedirs(D, exist_ok=True)
c = rl_canvas.Canvas(os.path.join(D, 'cartao-ats-GRAFICA-90x50mm-sangria-3mm.pdf'), pagesize=(BW * MM, BH * MM))
c.setTitle('Cartão de visitas — ATS Sistemas (90×50 mm, sangria 3 mm)')
draw_pdf(c, frente(), BW, BH); c.showPage(); draw_pdf(c, verso(), BW, BH); c.showPage(); c.save()
c = rl_canvas.Canvas(os.path.join(D, 'cartao-ats-com-marcas-de-corte.pdf'), pagesize=(BW * MM, BH * MM))
draw_pdf(c, frente(), BW, BH); crop_marks(c); c.showPage(); draw_pdf(c, verso(), BW, BH); crop_marks(c); c.showPage(); c.save()
for nome, sc in (('frente', frente()), ('verso', verso())):
    save_svg(sc, BW, BH, os.path.join(D, f'cartao-{nome}.svg'))
    to_png(sc, BW, BH, 300 / 25.4, os.path.join(D, f'cartao-{nome}-300dpi.png'), ss=2)

# ── 3. Redes e WhatsApp ──────────────────────────────────────────────────────
R = J('3-Redes-sociais-e-WhatsApp')
def perfil(side=1080.0):
    h = side * 0.30; w = mark_width('a', h)
    return [('rect', 0, 0, side, side, NOITE), ('glow', side / 2, side * 0.56, side * 0.55, '#1466E8', 0.42),
            ('glow', side / 2, side * 0.42, side * 0.3, '#3CC8FF', 0.12),
            mark_item('a', (side - w) / 2, side / 2 - h * 0.56, h, 'cor')]
to_png(perfil(), 1080, 1080, 1.0, os.path.join(R, 'perfil-whatsapp-instagram-facebook-1080.png'), ss=2)

def perfil_monograma(side=1080.0):
    h = side * 0.20; w = mark_width('ats', h)
    return [('rect', 0, 0, side, side, NOITE), ('glow', side / 2, side * 0.55, side * 0.55, '#1466E8', 0.40),
            mark_item('ats', (side - w) / 2, side / 2 - h * 0.55, h, 'cor')]
to_png(perfil_monograma(), 1080, 1080, 1.0, os.path.join(R, 'perfil-alternativo-monograma-1080.png'), ss=2)

def capa(W=1640.0, H=624.0):
    h = H * 0.27; w = mark_width('ats', h)
    s = [('rect', 0, 0, W, H, NOITE), ('glow', W * 0.5, H * 0.62, W * 0.42, '#1466E8', 0.34), ('glow', W * 0.5, H * 0.3, W * 0.2, '#3CC8FF', 0.10)]
    s.append(mark_item('ats', (W - w) / 2, H * 0.24, h, 'cor'))
    size = h * 0.15; label = 'SISTEMAS'
    track = (w - text_width(label, 300, size, 0)) / (size * (len(label) - 1))
    s.append(('text', label, 300, size, (W - w) / 2, H * 0.24 + h + size * 1.55, track, PRATA, 'start'))
    s.append(('text', LEMA, 300, H * 0.045, W / 2, H * 0.86, 0.04, CINZA, 'middle'))
    return s
to_png(capa(), 1640, 624, 1.0, os.path.join(R, 'capa-facebook-1640x624.png'), ss=2)
to_png(capa(1584, 396), 1584, 396, 1.0, os.path.join(R, 'capa-linkedin-1584x396.png'), ss=2)

def assinatura(W=1200.0, H=300.0):
    s = [('rect', 0, 0, W, H, NOITE), ('glow', 180, H * 0.55, 260, '#1466E8', 0.30)]
    h = 92; w = mark_width('ats', h)
    s.append(mark_item('ats', 60, (H - h) / 2 - 6, h, 'cor'))
    s.append(('line', 60 + w + 44, 60, 60 + w + 44, H - 60, 2, '#243241'))
    x = 60 + w + 88
    s.append(('text', EMPRESA, 500, 34, x, 92, 0.0, PRATA, 'start'))
    s.append(('text', LEMA, 300, 25, x, 132, 0.02, AZUL, 'start'))
    s.append(('text', f'WhatsApp {WHATS_TXT}   ·   {EMAIL}', 400, 23, x, 192, 0.0, '#C7D0D9', 'start'))
    s.append(('text', f'{SITE}   ·   {INSTA}   ·   CNPJ {CNPJ}', 400, 21, x, 232, 0.0, CINZA, 'start'))
    return s
to_png(assinatura(), 1200, 300, 1.0, os.path.join(R, 'assinatura-email-1200x300.png'), ss=2)

# ── 4. Fontes e guia ─────────────────────────────────────────────────────────
F = J('4-Fontes-e-guia')
os.makedirs(F, exist_ok=True)
for w_ in (300, 400, 500, 600, 700): shutil.copy(FONTS[w_], F)
shutil.copy(os.path.join(HERE, 'IBMPlexSans-LICENSE.txt'), F)

def guia(W=210.0, H=297.0):
    s = [('rect', 0, 0, W, H, NOITE), ('glow', W * 0.5, 70, 120, '#1466E8', 0.28)]
    h = 30; w = mark_width('ats', h)
    s.append(mark_item('ats', (W - w) / 2, 34, h, 'cor'))
    size = 4.4; label = 'SISTEMAS'; track = (w - text_width(label, 300, size, 0)) / (size * (len(label) - 1))
    s.append(('text', label, 300, size, (W - w) / 2, 34 + h + 8, track, PRATA, 'start'))
    s.append(('text', LEMA, 300, 6.2, W / 2, 96, 0.02, AZUL, 'middle'))
    s.append(('text', 'GUIA DA MARCA', 600, 3.2, 20, 122, 0.25, '#5E7A96', 'start'))
    s.append(('line', 20, 126, W - 20, 126, 0.25, '#243241'))
    txt = [('O monograma', 'O A é o símbolo oficial da ATS. O T e o S seguem as mesmas regras: corte inclinado'),
           ('', 'igual ao da barra do A, mesma espessura, frestas entre as peças e dois tons de azul.'),
           ('Uso', 'Monograma ATS + SISTEMAS é a assinatura principal. O A sozinho é o ícone (perfil, app).'),
           ('Área livre', 'Mantenha em volta do logo um espaço livre de, no mínimo, a altura do T.'),
           ('Tamanho mínimo', 'Impresso: 18 mm de largura. Tela: 120 px. O ícone A: 16 px.'),
           ('Não faça', 'Não distorça, não gire, não troque as cores nem aplique sombra ou contorno.')]
    y = 138
    for t, d in txt:
        if t: s.append(('text', t, 600, 3.5, 20, y, 0.0, PRATA, 'start'))
        s.append(('text', d, 400, 3.1, 62, y, 0.0, '#AEB9C4', 'start')); y += 8
    s.append(('text', 'CORES', 600, 3.2, 20, y + 8, 0.25, '#5E7A96', 'start'))
    cores = [('Noite', NOITE), ('Ciano ATS', '#38B6FF'), ('Azul ATS', '#1A6FEA'), ('Profundo', '#0B3B9A'), ('Prata', PRATA)]
    x = 20; yy = y + 13
    for nome, hx in cores:
        s.append(('rect', x - 0.3, yy - 0.3, 30.6, 20.6, '#2A3A4C', 2.2)); s.append(('rect', x, yy, 30, 20, hx, 2))
        s.append(('text', nome, 500, 3.0, x, yy + 26, 0.0, PRATA, 'start'))
        s.append(('text', hx.upper(), 400, 2.7, x, yy + 30.5, 0.02, CINZA, 'start')); x += 35
    yy += 44
    s.append(('text', 'TIPOGRAFIA', 600, 3.2, 20, yy, 0.25, '#5E7A96', 'start'))
    s.append(('text', 'IBM Plex Sans', 600, 9, 20, yy + 13, 0.0, PRATA, 'start'))
    s.append(('text', 'Light 300 · Regular 400 · Medium 500 · SemiBold 600 · Bold 700  —  a mesma do site', 400, 3.0, 20, yy + 20, 0.0, '#AEB9C4', 'start'))
    s.append(('text', f'{EMPRESA}   ·   CNPJ {CNPJ}   ·   {CIDADE}   ·   {SITE}', 400, 2.6, W / 2, H - 14, 0.0, CINZA, 'middle'))
    return s
save_pdf(guia(), 210, 297, os.path.join(F, 'guia-da-marca-ATS.pdf'))
to_png(guia(), 210, 297, 1240 / 210, os.path.join(F, 'guia-da-marca-ATS.png'), ss=2)
print('kit pronto em', OUT)
