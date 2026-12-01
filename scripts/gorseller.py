"""Favicon (ico/png/apple-touch) ve OG görselini (1200x630) üretir.
Kullanım: python scripts/gorseller.py <profil_resmi.png yolu>
Logo: '>_ bugralogs' (marka kiti). Font: Archivo Black (public/fonts kaynağının TTF hâli gerekir) + Consolas Bold (Windows)."""
import sys, os
from PIL import Image, ImageDraw, ImageFont

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(KOK, 'public')
ZEMIN, YUZEY, CIZGI = (13, 17, 23), (22, 27, 34), (48, 54, 61)
METIN, SOLUK, YESIL, SARI = (240, 243, 246), (139, 148, 158), (57, 229, 140), (255, 216, 77)
MONO = r'C:\Windows\Fonts\consolab.ttf'
ARCHIVO = sys.argv[2] if len(sys.argv) > 2 else r'C:\Users\mehme\OneDrive\Masaüstü\claude_sosyal_medya\kaynaklar\fontlar\ArchivoBlack-Regular.ttf'
INTER = sys.argv[3] if len(sys.argv) > 3 else r'C:\Users\mehme\OneDrive\Masaüstü\claude_sosyal_medya\kaynaklar\fontlar\Inter.ttf'

def isaret(boyut):
    s = 4 * boyut
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill=ZEMIN)
    f = ImageFont.truetype(MONO, int(s * 0.56))
    d.text((s * 0.12, s * 0.47), '>', font=f, fill=YESIL, anchor='lm')
    # imleç bloğu (logodaki yanıp sönen kutu)
    d.rectangle([s * 0.52, s * 0.66, s * 0.86, s * 0.76], fill=YESIL)
    return im.resize((boyut, boyut), Image.LANCZOS)

def main():
    profil = sys.argv[1]
    isaret(512).save(os.path.join(PUB, 'icon-512.png'))
    isaret(192).save(os.path.join(PUB, 'icon-192.png'))
    isaret(48).save(os.path.join(PUB, 'favicon-48.png'))
    a = isaret(180).convert('RGB')
    a.save(os.path.join(PUB, 'apple-touch-icon.png'))
    isaret(256).save(os.path.join(PUB, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])

    W, H = 1200, 630
    og = Image.new('RGB', (W, H), ZEMIN)
    d = ImageDraw.Draw(og)
    for x in range(0, W, 40):
        d.line([(x, 0), (x, H)], fill=(18, 23, 30))
    for y in range(0, H, 40):
        d.line([(0, y), (W, y)], fill=(18, 23, 30))
    av = Image.open(profil).convert('RGB').resize((470, 470), Image.LANCZOS)
    m = Image.new('L', av.size, 0)
    ImageDraw.Draw(m).ellipse([0, 0, 469, 469], fill=255)
    og.paste(av, (680, 80), m)
    d.ellipse([678, 78, 1152, 552], outline=YESIL, width=4)
    mono = ImageFont.truetype(MONO, 56)
    d.text((70, 110), '>_', font=mono, fill=YESIL)
    d.text((160, 110), 'bugra', font=mono, fill=METIN)
    w = d.textlength('bugra', font=mono)
    d.text((160 + w, 110), 'logs', font=mono, fill=SARI)
    bas = ImageFont.truetype(ARCHIVO, 62)
    for i, satir in enumerate(['Videolardaki', 'araçlar, tek', 'adreste.']):
        d.text((70, 215 + i * 78), satir, font=bas, fill=METIN if i < 2 else SARI)
    g = ImageFont.truetype(INTER, 28)
    d.text((70, 470), "Skill'ler, ücretsiz siteler,", font=g, fill=SOLUK)
    d.text((70, 508), 'açık kaynak altyapılar.', font=g, fill=SOLUK)
    d.text((70, 568), 'bugra.site', font=ImageFont.truetype(MONO, 30), fill=YESIL)
    og.save(os.path.join(PUB, 'og.png'), optimize=True)

if __name__ == '__main__':
    main()
