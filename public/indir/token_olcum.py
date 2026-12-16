# -*- coding: utf-8 -*-
"""Claude Code token ölçümü: harcama nereye gidiyor?

Claude Code'un kendi kayıt dosyalarını (~/.claude/projects/**/*.jsonl) okur, hiçbir şeyi değiştirmez,
internete bağlanmaz. Yalnız Python standart kütüphanesi (3.8+).

Kullanım:
  python token_olcum.py                 # son 7 gün, tüm projeler
  python token_olcum.py --gun 30        # son 30 gün
  python token_olcum.py --proje benim   # klasör adında "benim" geçen projeler
  python token_olcum.py --csv sonuc.csv # oturum tablosunu CSV'ye de yaz

Ne yazar:
  - Oturum başına istek sayısı, ilk ve son bağlam boyutu, ağırlık payı
  - Ağırlığın ne kadarının bağlamı 200 bin token'ı geçmiş isteklerden geldiği
  - Modele göre istek ve ağırlık payı

Ağırlık, faturayı değil kabaca maliyeti gösterir:
  girdi + 2 x önbelleğe yazma + 0,1 x önbellekten okuma + 5 x çıktı
(Oranlar Claude API fiyat yapısına göre yaklaşıktır; kesin tutar için Anthropic konsoluna bak.)

Lisans: MIT. bugra.site/token
"""
import argparse
import csv
import glob
import json
import os
import sys
import time
from collections import defaultdict
from datetime import datetime

KOK = os.path.join(os.path.expanduser('~'), '.claude', 'projects')
ESIK = 200_000


def zaman(t):
    try:
        return datetime.fromisoformat(str(t).replace('Z', '+00:00')).timestamp()
    except Exception:
        return None


def agirlik(g, y, o, c):
    return g + 2 * y + 0.1 * o + 5 * c


def dosya_olc(yol, bas, goruldu):
    istekler = []
    with open(yol, 'r', encoding='utf-8', errors='replace') as f:
        for satir in f:
            if '"usage"' not in satir:
                continue
            try:
                d = json.loads(satir)
            except Exception:
                continue
            if d.get('type') != 'assistant':
                continue
            m = d.get('message') or {}
            u = m.get('usage')
            if not u:
                continue
            ts = zaman(d.get('timestamp'))
            if ts is None or ts < bas:
                continue
            # Aynı istek birden çok satıra yazılabilir; bir kez say.
            anahtar = (m.get('id'), d.get('requestId')) if m.get('id') else d.get('uuid')
            if anahtar in goruldu:
                continue
            goruldu.add(anahtar)
            g = u.get('input_tokens', 0) or 0
            y = u.get('cache_creation_input_tokens', 0) or 0
            o = u.get('cache_read_input_tokens', 0) or 0
            c = u.get('output_tokens', 0) or 0
            istekler.append({'ts': ts, 'model': (m.get('model') or '?').replace('claude-', ''),
                             'g': g, 'y': y, 'o': o, 'c': c, 'baglam': g + y + o,
                             'agirlik': agirlik(g, y, o, c)})
    istekler.sort(key=lambda r: r['ts'])
    return istekler


def sayi(n):
    return f'{int(n):,}'.replace(',', '.')


def main():
    ap = argparse.ArgumentParser(description='Claude Code token ölçümü (yalnız okur).')
    ap.add_argument('--gun', type=float, default=7, help='kaç gün geriye bakılsın (varsayılan 7)')
    ap.add_argument('--proje', default='', help='yalnız klasör adında bu metin geçen projeler')
    ap.add_argument('--kok', default=KOK, help='kayıt klasörü (varsayılan ~/.claude/projects)')
    ap.add_argument('--csv', default=None, help='oturum tablosunu bu CSV dosyasına da yaz')
    ap.add_argument('--ilk', type=int, default=15, help='en pahalı kaç oturum listelensin')
    a = ap.parse_args()

    if not os.path.isdir(a.kok):
        sys.exit(f'Kayıt klasörü bulunamadı: {a.kok}')
    bas = time.time() - a.gun * 86400
    yollar = [p for p in glob.glob(os.path.join(a.kok, '*', '**', '*.jsonl'), recursive=True)
              if os.path.getmtime(p) >= bas and a.proje.lower() in os.path.relpath(p, a.kok).split(os.sep)[0].lower()]
    if not yollar:
        sys.exit('Bu aralıkta kayıt yok.')

    goruldu = set()
    oturumlar = []
    tum = []
    for p in sorted(yollar, key=os.path.getmtime):
        try:
            ist = dosya_olc(p, bas, goruldu)
        except Exception as e:
            print('okunamadı:', os.path.basename(p), e, file=sys.stderr)
            continue
        if not ist:
            continue
        tum.extend(ist)
        modeller = defaultdict(int)
        for r in ist:
            modeller[r['model']] += 1
        alt = os.sep + 'subagents' + os.sep in p
        oturumlar.append({
            'oturum': os.path.splitext(os.path.basename(p))[0][:12],
            'tur': 'alt_ajan' if alt else 'oturum',
            'model': max(modeller, key=modeller.get),
            'istek': len(ist),
            'ilk_baglam': ist[0]['baglam'],
            'son_baglam': ist[-1]['baglam'],
            'en_buyuk_baglam': max(r['baglam'] for r in ist),
            'agirlik': int(sum(r['agirlik'] for r in ist)),
            'agirlik_200k_ustu': int(sum(r['agirlik'] for r in ist if r['baglam'] > ESIK)),
            'baslangic': datetime.fromtimestamp(ist[0]['ts']).strftime('%Y-%m-%d %H:%M'),
        })

    if not tum:
        sys.exit('Bu aralıkta kullanım satırı yok.')
    top = sum(r['agirlik'] for r in tum) or 1
    ustu = sum(r['agirlik'] for r in tum if r['baglam'] > ESIK)
    ustu_n = sum(1 for r in tum if r['baglam'] > ESIK)
    oturumlar.sort(key=lambda r: -r['agirlik'])

    print(f'Son {a.gun:g} gün · {len(oturumlar)} kayıt · {sayi(len(tum))} istek · toplam ağırlık {sayi(top)}')
    print(f'\nBağlamı 200 bini geçmiş istekler: {sayi(ustu_n)} istek (%{100 * ustu_n / len(tum):.1f}) '
          f'· ağırlığın %{100 * ustu / top:.1f}\'i')
    ilkler = sorted(r['ilk_baglam'] for r in oturumlar)
    print(f'Oturum açılış bağlamı (ortanca): {sayi(ilkler[len(ilkler) // 2])} token')

    print('\nTüre göre:')
    for tur in ('oturum', 'alt_ajan'):
        s = [r for r in oturumlar if r['tur'] == tur]
        if s:
            print(f'  {tur:9s} {len(s):4d} kayıt · ağırlık payı %{100 * sum(r["agirlik"] for r in s) / top:.1f}')

    print('\nModele göre (istek / ağırlık payı):')
    mm = defaultdict(lambda: [0, 0.0])
    for r in tum:
        mm[r['model']][0] += 1
        mm[r['model']][1] += r['agirlik']
    for k, v in sorted(mm.items(), key=lambda kv: -kv[1][1]):
        print(f'  {k:24s} {v[0]:7d} istek · %{100 * v[1] / top:.1f}')

    print(f'\nEn pahalı {a.ilk} kayıt:')
    print('   pay%  200k+%  tür        istek  ilk_bağlam  en_büyük  başlangıç         oturum')
    for r in oturumlar[:a.ilk]:
        ic = 100 * r['agirlik_200k_ustu'] / r['agirlik'] if r['agirlik'] else 0
        print(f'  {100 * r["agirlik"] / top:5.1f}  {ic:5.0f}   {r["tur"]:9s} {r["istek"]:6d} '
              f'{r["ilk_baglam"]:11d} {r["en_buyuk_baglam"]:9d}  {r["baslangic"]}  {r["oturum"]}')

    if a.csv:
        with open(a.csv, 'w', newline='', encoding='utf-8-sig') as f:
            w = csv.DictWriter(f, fieldnames=list(oturumlar[0].keys()))
            w.writeheader()
            w.writerows(oturumlar)
        print(f'\nCSV yazıldı: {a.csv}')


if __name__ == '__main__':
    main()
