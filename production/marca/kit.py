"""Gera o kit oficial da marca ATS Sistemas a partir de uma única geometria vetorial.
Saídas: SVG (vetor, texto em curvas), PNG (vários tamanhos) e PDF (gráfica, com sangria).
Uso: python kit.py  →  pasta ATS-Sistemas-Marca-Oficial/"""
import os, math, io
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from reportlab.pdfgen import canvas as rl_canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as RLTTFont
from reportlab.lib.colors import Color
import segno
import geometria as g

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'ATS-Sistemas-Marca-Oficial')

# ── Identidade ────────────────────────────────────────────────────────────────
EMPRESA = 'ATS Sistemas de Automações'
LEMA = 'Engenharia que vira produto.'
WHATS_TXT = '(54) 99146-2117'
WHATS_URL = 'https://wa.me/555491462117'
EMAIL = 'contato@atssistemas.ia.br'
SITE = 'atssistemas.ia.br'
INSTA = '@ats_sistemas'
CNPJ = '65.402.484/0001-40'
CIDADE = 'Espumoso · RS · Brasil'

NOITE = '#06080B'      # fundo
GRAFITE = '#0B0F15'
PRATA = '#E8ECEF'
CINZA = '#8E9BA8'
AZUL = '#38B6FF'
MARINHO = '#0B1626'    # texto sobre fundo claro

# gradientes (cor topo → cor base) por tipo de peça
PAL = {
    'cor':    {'bar': ('#7FE0FF', '#2AAEFF'), 'light': ('#7FE0FF', '#2AAEFF'),
               'peak': ('#43A9FF', '#1A6FEA'), 'dark': ('#2A86F2', '#1452D0'), 'fold': ('#1D63D6', '#0B3B9A')},
    'branco': {k: ('#FFFFFF', '#FFFFFF') for k in ('bar', 'light', 'peak', 'dark', 'fold')},
    'preto':  {k: ('#0A0D12', '#0A0D12') for k in ('bar', 'light', 'peak', 'dark', 'fold')},
    'marinho': {'bar': ('#1E9BEF', '#1E9BEF'), 'light': ('#1E9BEF', '#1E9BEF'), 'peak': ('#1670E0', '#1670E0'),
                'dark': ('#1458C8', '#1458C8'), 'fold': ('#0D3E96', '#0D3E96')},
}

FONTS = {w: os.path.join(HERE, f'IBMPlexSans-{w}.ttf') for w in (300, 400, 500, 600, 700)}
_ft = {w: TTFont(p) for w, p in FONTS.items()}
for w, p in FONTS.items():
    pdfmetrics.registerFont(RLTTFont(f'Plex{w}', p))


def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def text_width(s, weight, size, track=0.0):
    f = _ft[weight]; upm = f['head'].unitsPerEm; cmap = f.getBestCmap(); hm = f['hmtx']
    w = sum(hm[cmap.get(ord(ch), cmap[ord('?')])][0] for ch in s) * size / upm
    return w + track * size * max(len(s) - 1, 0)


# ── Cena: lista de itens em unidades livres (px ou mm) ───────────────────────
# ('rect', x, y, w, h, cor[, raio]) · ('glow', cx, cy, r, cor, opacidade)
# ('mark', peças, bbox, x, y, altura, paleta) · ('text', s, peso, tam, x, y_base, track, cor, ancora)
# ('qr', url, x, y, tamanho, cor_mod, cor_fundo) · ('line', x1, y1, x2, y2, esp, cor)

def mark_item(kind, x, y, height, pal='cor'):
    pieces, bbox = g.monogram() if kind == 'ats' else g.symbol()
    return ('mark', pieces, bbox, x, y, height, pal)


def mark_width(kind, height):
    _, (x0, y0, x1, y1) = g.monogram() if kind == 'ats' else g.symbol()
    return (x1 - x0) * height / (y1 - y0)


def _xf(pt, bbox, x, y, h):
    x0, y0, x1, y1 = bbox; s = h / (y1 - y0)
    return x + (pt[0] - x0) * s, y + (pt[1] - y0) * s


def _text_glyph_paths(s, weight, size, x, y, track):
    f = _ft[weight]; upm = f['head'].unitsPerEm; gs = f.getGlyphSet(); cmap = f.getBestCmap(); hm = f['hmtx']
    sc = size / upm; out = []; cx = x
    for ch in s:
        gn = cmap.get(ord(ch), cmap[ord('?')])
        rp = DecomposingRecordingPen(gs); gs[gn].draw(TransformPen(rp, (sc, 0, 0, -sc, cx, y)))
        out.append(rp.value)
        cx += hm[gn][0] * sc + track * size
    return out


def _anchor_x(s, weight, size, x, track, anchor):
    w = text_width(s, weight, size, track)
    return x - w / 2 if anchor == 'middle' else x - w if anchor == 'end' else x


# ── SVG ──────────────────────────────────────────────────────────────────────
def to_svg(scene, W, H):
    defs, body = [], []
    gid = [0]

    def grad(c1, c2, y1, y2):
        gid[0] += 1; i = f'g{gid[0]}'
        defs.append(f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="0" y1="{y1:.2f}" x2="0" y2="{y2:.2f}">'
                    f'<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>')
        return f'url(#{i})'

    for it in scene:
        k = it[0]
        if k == 'rect':
            _, x, y, w, h, c, *r = it
            body.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" rx="{(r[0] if r else 0):.2f}" fill="{c}"/>')
        elif k == 'glow':
            _, cx, cy, r, c, op = it
            gid[0] += 1; i = f'r{gid[0]}'
            defs.append(f'<radialGradient id="{i}" cx="{cx:.2f}" cy="{cy:.2f}" r="{r:.2f}" gradientUnits="userSpaceOnUse">'
                        f'<stop offset="0" stop-color="{c}" stop-opacity="{op}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>')
            body.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="url(#{i})"/>')
        elif k == 'mark':
            _, pieces, bbox, x, y, h, pal = it
            for typ, poly in pieces:
                pts = [_xf(p, bbox, x, y, h) for p in poly]
                c1, c2 = PAL[pal][typ]
                fill = c1 if c1 == c2 else grad(c1, c2, y, y + h)
                body.append('<path d="M' + ' L'.join(f'{a:.2f} {b:.2f}' for a, b in pts) + f' Z" fill="{fill}"/>')
        elif k == 'text':
            _, s, wgt, size, x, yb, track, c, anc = it
            x = _anchor_x(s, wgt, size, x, track, anc)
            d = []
            for rec in _text_glyph_paths(s, wgt, size, x, yb, track):
                pen = SVGPathPen(None)
                for op, args in rec: getattr(pen, op)(*args)
                d.append(pen.getCommands())
            body.append(f'<path d="{" ".join(d)}" fill="{c}"/>')
        elif k == 'qr':
            _, url, x, y, size, cm, cb = it
            m = segno.make(url, error='m', micro=False).matrix; n = len(m); q = 2; cell = size / (n + 2 * q)
            body.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{size:.2f}" height="{size:.2f}" rx="{cell*1.2:.2f}" fill="{cb}"/>')
            d = ''.join(f'M{x+(q+c)*cell:.3f} {y+(q+r)*cell:.3f}h{cell:.3f}v{cell:.3f}h-{cell:.3f}z' for r in range(n) for c in range(n) if m[r][c])
            body.append(f'<path d="{d}" fill="{cm}"/>')
        elif k == 'line':
            _, x1, y1, x2, y2, w, c = it
            body.append(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{c}" stroke-width="{w:.2f}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.2f} {H:.2f}" width="{W:.2f}" height="{H:.2f}">'
            f'<defs>{"".join(defs)}</defs>{"".join(body)}</svg>')


# ── PNG (PIL, superamostragem) ───────────────────────────────────────────────
def to_png(scene, W, H, px_per_unit, path=None, transparent=False, ss=3):
    S = px_per_unit * ss
    Wp, Hp = int(round(W * S)), int(round(H * S))
    img = Image.new('RGBA', (Wp, Hp), (0, 0, 0, 0) if transparent else (0, 0, 0, 255))

    def poly_fill(pts, c1, c2, y1, y2):
        m = Image.new('L', (Wp, Hp), 0); ImageDraw.Draw(m).polygon([(a * S, b * S) for a, b in pts], fill=255)
        if c1 == c2:
            layer = Image.new('RGBA', (Wp, Hp), hexrgb(c1) + (255,))
        else:
            yy = np.clip((np.arange(Hp) / S - y1) / max(y2 - y1, 1e-6), 0, 1)[:, None, None]
            a, b = np.array(hexrgb(c1), np.float32), np.array(hexrgb(c2), np.float32)
            grad = (a * (1 - yy) + b * yy).astype(np.uint8)
            layer = Image.fromarray(np.concatenate([np.broadcast_to(grad, (Hp, Wp, 3)), np.full((Hp, Wp, 1), 255, np.uint8)], 2), 'RGBA')
        img.paste(layer, (0, 0), m)

    for it in scene:
        k = it[0]
        if k == 'rect':
            _, x, y, w, h, c, *r = it
            m = Image.new('L', (Wp, Hp), 0)
            ImageDraw.Draw(m).rounded_rectangle([x * S, y * S, (x + w) * S, (y + h) * S], radius=(r[0] if r else 0) * S, fill=255)
            img.paste(Image.new('RGBA', (Wp, Hp), hexrgb(c) + (255,)), (0, 0), m)
        elif k == 'glow':
            _, cx, cy, r, c, op = it
            yy, xx = np.mgrid[0:Hp, 0:Wp].astype(np.float32) / S
            a = np.clip(1 - np.hypot(xx - cx, yy - cy) / r, 0, 1) ** 1.6 * op
            layer = Image.new('RGBA', (Wp, Hp), hexrgb(c) + (0,)); layer.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
            img.alpha_composite(layer)
        elif k == 'mark':
            _, pieces, bbox, x, y, h, pal = it
            for typ, poly in pieces:
                c1, c2 = PAL[pal][typ]
                poly_fill([_xf(p, bbox, x, y, h) for p in poly], c1, c2, y, y + h)
        elif k == 'text':
            _, s, wgt, size, x, yb, track, c, anc = it
            x = _anchor_x(s, wgt, size, x, track, anc)
            m = Image.new('L', (Wp, Hp), 0); d = ImageDraw.Draw(m)
            for rec in _text_glyph_paths(s, wgt, size, x, yb, track):
                # contorno → polígonos (curvas achatadas); regra par-ímpar via XOR
                for contour in _flatten(rec):
                    cm = Image.new('L', (Wp, Hp), 0)
                    ImageDraw.Draw(cm).polygon([(a * S, b * S) for a, b in contour], fill=255)
                    m = Image.fromarray(np.bitwise_xor(np.asarray(m), np.asarray(cm)))
            img.paste(Image.new('RGBA', (Wp, Hp), hexrgb(c) + (255,)), (0, 0), m)
        elif k == 'qr':
            _, url, x, y, size, cm_, cb = it
            m = segno.make(url, error='m', micro=False).matrix; n = len(m); q = 2; cell = size / (n + 2 * q)
            dr = ImageDraw.Draw(img)
            dr.rounded_rectangle([x * S, y * S, (x + size) * S, (y + size) * S], radius=cell * 1.2 * S, fill=hexrgb(cb) + (255,))
            for r in range(n):
                for c in range(n):
                    if m[r][c]:
                        dr.rectangle([(x + (q + c) * cell) * S, (y + (q + r) * cell) * S,
                                      (x + (q + c + 1) * cell) * S - 1, (y + (q + r + 1) * cell) * S - 1], fill=hexrgb(cm_) + (255,))
        elif k == 'line':
            _, x1, y1, x2, y2, w, c = it
            ImageDraw.Draw(img).line([x1 * S, y1 * S, x2 * S, y2 * S], fill=hexrgb(c) + (255,), width=max(1, int(round(w * S))))
    img = img.resize((int(round(W * px_per_unit)), int(round(H * px_per_unit))), Image.LANCZOS)
    if path:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        (img if transparent else img.convert('RGB')).save(path, dpi=(300, 300) if path.endswith('.png') else None) if path.endswith('.png') else img.convert('RGB').save(path, quality=95)
    return img


def _flatten(rec, steps=10):
    contours, cur, pt = [], [], (0, 0)
    for op, args in rec:
        if op == 'moveTo':
            if cur: contours.append(cur)
            cur = [args[0]]; pt = args[0]
        elif op == 'lineTo':
            cur.append(args[0]); pt = args[0]
        elif op == 'qCurveTo':
            pts = list(args); start = pt
            # TrueType: pontos de controle implícitos entre controles consecutivos
            ctrl = pts[:-1]; end = pts[-1]
            seq = []
            for i, c in enumerate(ctrl):
                nxt = end if i == len(ctrl) - 1 else ((c[0] + ctrl[i + 1][0]) / 2, (c[1] + ctrl[i + 1][1]) / 2)
                seq.append((c, nxt))
            for c, e in seq:
                for t in range(1, steps + 1):
                    u = t / steps
                    cur.append(((1 - u) ** 2 * start[0] + 2 * (1 - u) * u * c[0] + u * u * e[0],
                                (1 - u) ** 2 * start[1] + 2 * (1 - u) * u * c[1] + u * u * e[1]))
                start = e
            pt = end
        elif op == 'curveTo':
            c1, c2, e = args; s0 = pt
            for t in range(1, steps + 1):
                u = t / steps
                cur.append(((1-u)**3*s0[0]+3*(1-u)**2*u*c1[0]+3*(1-u)*u*u*c2[0]+u**3*e[0],
                            (1-u)**3*s0[1]+3*(1-u)**2*u*c1[1]+3*(1-u)*u*u*c2[1]+u**3*e[1]))
            pt = e
        elif op in ('closePath', 'endPath'):
            if cur: contours.append(cur); cur = []
    if cur: contours.append(cur)
    return [c for c in contours if len(c) > 2]


# ── PDF (reportlab, unidade = mm) ────────────────────────────────────────────
MM = 72 / 25.4


def draw_pdf(c, scene, W, H, ox=0.0, oy=0.0):
    """Desenha a cena (em mm) no canvas, com origem (ox, oy) no topo-esquerda da área."""
    def P(x, y): return ((ox + x) * MM, (H + oy - y) * MM)

    def col(h, a=1.0):
        r, g_, b = hexrgb(h); return Color(r / 255, g_ / 255, b / 255, alpha=a)

    if any(it[0] == 'glow' for it in scene):
        # fundo com brilho vira imagem (450 dpi); o resto segue vetorial por cima
        k_end = 0
        while k_end < len(scene) and scene[k_end][0] in ('rect', 'glow'): k_end += 1
        bg, scene = scene[:k_end], scene[k_end:]
        from reportlab.lib.utils import ImageReader
        im = to_png(bg, W, H, 450 / 25.4, ss=1)
        buf = io.BytesIO(); im.convert('RGB').save(buf, 'PNG'); buf.seek(0)
        c.drawImage(ImageReader(buf), *P(0, H), W * MM, H * MM)

    for it in scene:
        k = it[0]
        if k == 'rect':
            _, x, y, w, h, cc, *r = it
            c.setFillColor(col(cc)); x0, y0 = P(x, y + h)
            if r and r[0]: c.roundRect(x0, y0, w * MM, h * MM, r[0] * MM, stroke=0, fill=1)
            else: c.rect(x0, y0, w * MM, h * MM, stroke=0, fill=1)
        elif k == 'glow':
            _, cx, cy, r, cc, op = it
            c.saveState(); X, Y = P(cx, cy)
            c.radialGradient(X, Y, r * MM, (col(cc, op), col(cc, 0)), extend=False); c.restoreState()
        elif k == 'mark':
            _, pieces, bbox, x, y, h, pal = it
            for typ, poly in pieces:
                pts = [P(*_xf(p, bbox, x, y, h)) for p in poly]
                path = c.beginPath(); path.moveTo(*pts[0])
                for p in pts[1:]: path.lineTo(*p)
                path.close()
                c1, c2 = PAL[pal][typ]
                c.saveState(); c.clipPath(path, stroke=0, fill=0)
                X0, Ytop = P(0, y); _, Ybot = P(0, y + h)
                if c1 == c2:
                    c.setFillColor(col(c1)); c.rect(0, Ybot - 5, 5000, (Ytop - Ybot) + 10, stroke=0, fill=1)
                else:
                    c.linearGradient(0, Ytop, 0, Ybot, (col(c1), col(c2)), extend=True)
                c.restoreState()
        elif k == 'text':
            _, s, wgt, size, x, yb, track, cc, anc = it
            x = _anchor_x(s, wgt, size, x, track, anc)
            t = c.beginText(); t.setFont(f'Plex{wgt}', size * MM); t.setCharSpace(track * size * MM)
            t.setTextOrigin(*P(x, yb)); t.setFillColor(col(cc)); t.textOut(s); c.drawText(t)
        elif k == 'qr':
            _, url, x, y, size, cm_, cb = it
            m = segno.make(url, error='m', micro=False).matrix; n = len(m); q = 2; cell = size / (n + 2 * q)
            c.setFillColor(col(cb)); X, Y = P(x, y + size); c.roundRect(X, Y, size * MM, size * MM, cell * 1.2 * MM, stroke=0, fill=1)
            c.setFillColor(col(cm_))
            for r in range(n):
                for cc_ in range(n):
                    if m[r][cc_]:
                        X, Y = P(x + (q + cc_) * cell, y + (q + r + 1) * cell); c.rect(X, Y, cell * MM + 0.05, cell * MM + 0.05, stroke=0, fill=1)
        elif k == 'line':
            _, x1, y1, x2, y2, w, cc = it
            c.setStrokeColor(col(cc)); c.setLineWidth(w * MM); c.line(*P(x1, y1), *P(x2, y2))


# ── Composições ──────────────────────────────────────────────────────────────
def logo_principal(text_color, pal='cor', bg=None, pad=0.18):
    """Monograma ATS + SISTEMAS espaçado embaixo, na largura do monograma. Unidade: altura do monograma = 100."""
    h = 100.0; w = mark_width('ats', h)
    size = 15.5; label = 'SISTEMAS'
    track = (w - text_width(label, 300, size, 0)) / (size * (len(label) - 1))
    P = pad * w; W = w + 2 * P; Ht = h + 12 + size * 0.75 + 2 * P
    sc = ([('rect', 0, 0, W, Ht, bg)] if bg else [])
    sc += [mark_item('ats', P, P, h, pal), ('text', label, 300, size, P, P + h + 12 + size * 0.72, track, text_color, 'start')]
    return sc, W, Ht


def logo_horizontal(text_color, sub_color, pal='cor', bg=None, pad=0.16):
    h = 100.0; w = mark_width('ats', h)
    gap = 34; size = 30
    t1, t2 = 'SISTEMAS', 'DE AUTOMAÇÕES'
    tw = max(text_width(t1, 300, size, 0.32), text_width(t2, 400, size * 0.52, 0.30))
    P = pad * h * 1.4; W = P + w + gap + 1.6 + gap + tw + P; Ht = h + 2 * P
    sc = ([('rect', 0, 0, W, Ht, bg)] if bg else [])
    x = P; sc.append(mark_item('ats', x, P, h, pal)); x += w + gap
    sc.append(('line', x, P + 8, x, P + h - 8, 1.6, sub_color)); x += gap
    sc.append(('text', t1, 300, size, x, P + h * 0.52, 0.32, text_color, 'start'))
    sc.append(('text', t2, 400, size * 0.52, x, P + h * 0.52 + size * 0.95, 0.30, sub_color, 'start'))
    return sc, W, Ht


def simbolo(pal='cor', bg=None, pad=0.16):
    h = 100.0; w = mark_width('a', h); P = pad * w; W = w + 2 * P; Ht = h + 2 * P
    return ([('rect', 0, 0, W, Ht, bg)] if bg else []) + [mark_item('a', P, P, h, pal)], W, Ht


def save_svg(scene, W, H, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(to_svg(scene, W, H))


def save_pdf(scene, W, H, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    c = rl_canvas.Canvas(path, pagesize=(W * MM, H * MM)); draw_pdf(c, scene, W, H); c.showPage(); c.save()
