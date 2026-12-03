"""Branş deneme kitapları: kitap adından deneme ve soru sayısı çıkarılıp sources_all.json'a eklenir
(betiğin eklediği brd- kitapları her çalışmada baştan yazılır). Adlar kullanıcının StudyTracker'daki kitap aramasından kopyaladığı listeden.

Ad içinde "10 x 40" → 10 deneme, 40 soru; "15 li" → 15 deneme, soru sayısı dersin olağan sayısı.
Uygulamada karşılığı olmayan dersler (Fen/Sosyal Bilimler karması, AYT Edebiyat, AYT Coğrafya) ve
deneme sayısı adında yazmayan kitaplar atlanır.

Kullanım:  cd kaynak && python3 yeni-kaynaklar/brans_denemeleri.py
"""
import json, re, os

KITAPLAR = [
    "Aktif Öğrenme Yayınları TYT Fen Bilimleri PROAKTİF 16 lı Branş Denemeleri",
    "Alan Yayınları AYT Fen Bilimleri Konu Özetli 10 x 40 Branş Denemeleri",
    "Alan Yayınları AYT Matematik Konu Özetli 10 x 40 Branş Denemeleri",
    "Alan Yayınları AYT Türk Dili ve Edebiyatı ve Sosyal Bilimler 1 10 x 40 Branş Denemeleri",
    "Alan Yayınları TYT Fen Bilimleri Konu Özetli 20 x 20 Branş Denemeleri",
    "Alan Yayınları TYT Matematik Konu Özetli 10 x 40 Branş Denemeleri",
    "Alan Yayınları TYT Sosyal Bilimler Konu Özetli 20 x 25 Branş Denemeleri",
    "Alan Yayınları TYT Türkçe Konu Özetli 10 x 40 Branş Denemeleri",
    "Alternatif Yayınları TYT Biyoloji 30 x 6 Branş Denemeleri",
    "Alternatif Yayınları TYT Fizik 30 x 7 Branş Denemeleri",
    "Alternatif Yayınları TYT Kimya 30 x 7 Branş Denemeleri",
    "Alternatif Yayınları TYT Matematik 10 x 40 Branş Denemeleri",
    "Alternatif Yayınları TYT Tarih 30 x 5 Branş Denemeleri",
    "Alternatif Yayınları TYT Türkçe 10 x 40 Branş Denemeleri",
    "Altın Karma TYT Matematik 10 x 40 Branş Deneme",
    "Benim Hocam AYT Türk Dili ve Edebiyatı Sosyal Bilimler - 1 Çek Kopar 10 lu Branş Denemesi",
    "Benim Hocam TYT Fen Bilimleri 15 li Branş Deneme",
    "Benim Hocam TYT Sosyal Bilimler 15 li Branş Denemesi",
    "Benim Hocam TYT Türkçe Çek Kopar 10 lu Branş Denemesi",
    "Bilgi Sarmal AYT Biyoloji 25 x 13 Branş Denemeleri",
    "Bilgi Sarmal AYT Fen Bilimleri 10 x 40 Branş Denemeleri",
    "Bilgi Sarmal AYT Fizik 25 x 14 Branş Denemeleri",
    "Bilgi Sarmal AYT Kimya 25 x 13 Branş Denemeleri",
    "Bilgi Sarmal AYT Sosyal Bilimler 1 30 x 16 Branş Denemeleri",
    "Bilgi Sarmal AYT Türk Dili ve Edebiyatı 25 x 24 Branş Denemeleri",
    "Bilgi Sarmal Yayınları AYT Matematik 15 x 40 Branş Denemeleri",
    "Bilgi Sarmal Yayınları TYT AYT Geometri 12 x 14 Branş Denemeleri",
    "Bilgi Sarmal Yayınları TYT Biyoloji 40 x 6 Branş Denemeleri",
    "Bilgi Sarmal Yayınları TYT Fen Bilimleri 25 x 20 Branş Denemeleri",
    "Bilgi Sarmal Yayınları TYT Fizik 40 x 7 Branş Denemeleri",
    "Bilgi Sarmal Yayınları TYT Kimya 40 x 7 Branş Denemeleri",
    "Bilgi Sarmal Yayınları TYT Matematik 15 x 40 Branş Denemeleri",
    "Bilgi Sarmal Yayınları TYT Sosyal Bilimler 30 x 20 Branş Denemeleri",
    "Bilgi Sarmal Yayınları TYT Türkçe 20 x 40 Branş Denemeleri",
    "Birey PLE TYT Matematik Geometri 12 li Branş Denemeleri",
    "Coğrafya Gurmesi Yayınları AYT Coğrafya Konu Özetli Branş Denemeleri",
    "Coğrafya Gurmesi Yayınları TYT Coğrafya 45 x 5 Branş Denemeleri",
    "Çap TYT Paragraf 15 x 24 Branş Denemesi",
    "Dersia Yayınları AYT XXL Edebiyat Branş Denemeleri Güncel Baskı",
    "Dersia Yayınları XXL TYT Türkçe Branş Denemeleri Güncel Baskı",
    # adında deneme sayısı yazmayanlar: (ad, sayfa sayısı) -> sayı sayfadan tahmin edilir
    ("Apotemi Yayınları AYT Biyoloji Branş Denemeleri", 120),
    ("Apotemi Yayınları AYT Fizik Branş Denemeleri", 120),
    ("Apotemi Yayınları AYT Kimya Branş Denemeleri", 128),
    ("Apotemi Yayınları AYT Matematik Branş Denemeleri", 160),
    ("Apotemi Yayınları TYT Fen Bilimleri Branş Denemeleri", 136),
    ("Apotemi Yayınları TYT Matematik Branş Denemeleri", 144),
    ("Apotemi Yayınları TYT Sosyal Bilimler Branş Denemeleri", 112),
    ("Apotemi Yayınları TYT Türkçe Branş Denemeleri", 152),
    ("3D Yayınları AYT Biyoloji Simülasyon Denemeleri", 96),
    ("3D Yayınları AYT Fizik Simülasyon Denemeleri", 96),
    ("3D Yayınları AYT Kimya Simülasyon 24 Deneme", 96),
    ("3D Yayınları AYT Matematik Simülasyon 10 lu Denemeleri", 160),
    ("3D Yayınları TYT Biyoloji Simülasyon 48 Deneme", 96),
    # yayın yayın arama (konsoldan toplu); yalnız popüler yayınların tek ders denemeleri
    "3D Yayınları TYT Fizik Simülasyon 48 Deneme",
    "3D Yayınları TYT Kimya Simülasyon 48 Deneme",
    "3D Yayınları TYT Matematik Simülasyon 10 Deneme",
    "3D Yayınları TYT Türkçe Simülasyon 10 Deneme",
    "3D Yayınları TYT Paragraf Simülasyon 20 li Deneme",
    ("Endemik Yayınları AYT Biyoloji Branş Denemeleri", 120),
    ("Endemik Yayınları AYT Fizik Branş Denemeleri", 128),
    ("Endemik Yayınları AYT Kimya Branş Denemeleri", 120),
    ("Endemik Yayınları AYT Matematik Branş Denemeleri", 160),
    ("Endemik Yayınları TYT Matematik Branş Denemeleri", 144),
    ("Endemik Yayınları TYT Türkçe Branş Denemeleri", 136),
    "Paraf Yayınları AYT Biyoloji IQ Video Çözümlü 25 Branş Deneme",
    "Paraf Yayınları AYT Fizik IQ Video Çözümlü 25 Branş Deneme",
    "Paraf Yayınları AYT İşlemsiz Fizik 15 Branş Denemesi",
    "Paraf Yayınları AYT Kimya IQ Video Çözümlü 25 Branş Deneme",
    "Paraf Yayınları TYT Fizik IQ Video Çözümlü 45 Branş Deneme",
    "Paraf Yayınları TYT Kimya IQ Video Çözümlü 45 Branş Deneme",
    "Paraf Yayınları AYT IQ Matematik 15 Branş Denemesi",
    "Paraf Yayınları TYT IQ Biyoloji 45 Branş Denemesi",
    "Paraf Yayınları TYT IQ Matematik Video Çözümlü 15 Branş Deneme",
    "Paraf Yayınları TYT IQ Türkçe Video Çözümlü 15 Branş Deneme",
    "Yayın Denizi TYT Türkçe 16 x 40 Branş Denemeleri",
    ("Karekök Yayınları AYT Fizik Branş Denemeleri", 128),
    ("Karekök Yayınları AYT Matematik Branş Denemeleri", 160),
    ("Karekök Yayınları TYT Matematik Branş Denemeleri", 152),
    ("Karekök Yayınları TYT Türkçe Branş Denemeleri", 144),
    "Orbital Yayınları AYT Kimya 25 x 13 Branş Denemeleri",
    "Orbital Yayınları AYT Kimya Ferrum 21 x 13 Branş Denemeleri",
    "Orbital Yayınları TYT Kimya 40 x 7 Branş Denemeleri",
    "Orbital Yayınları TYT Kimya Ferrum 30 x 7 Branş Denemeleri",
    "Biyotik Yayınları AYT Biyoloji Biyotik 30 x 13 Denemeleri",
    "Biyotik Yayınları TYT Biyoloji Biyotik 60 x 6 Denemeleri",
    ("Miray Yayınları AYT Matematik Branş Denemeleri", 144),
    ("Miray Yayınları TYT Biyoloji Branş Denemeleri", 96),
    ("Miray Yayınları TYT Fizik Branş Denemeleri", 96),
    ("Miray Yayınları TYT Kimya Branş Denemeleri", 96),
    ("Miray Yayınları TYT Matematik Branş Denemeleri", 128),
    ("Miray Yayınları TYT Türkçe Branş Denemeleri", 112),
    "Hız ve Renk Yayınları AYT Biyoloji 24 x 13 Denemeleri",
    "Hız ve Renk Yayınları AYT Fizik 24 x 14 Denemeleri",
    "Hız ve Renk Yayınları AYT Kimya 24 x 13 Denemeleri",
    "Hız ve Renk Yayınları AYT Matematik 15 x 40 Denemeleri",
    "Hız ve Renk Yayınları TYT Biyoloji 40 x 6 Denemeleri",
    "Hız ve Renk Yayınları TYT Coğrafya 45 x 5 Denemeleri",
    "Hız ve Renk Yayınları TYT Matematik 15 x 40 Denemeleri",
    "Hız ve Renk Yayınları TYT Tarih 45 x 5 Denemeleri",
    "Hız ve Renk Yayınları TYT Türkçe 15 x 40 Denemeleri",
    "Kafa Dengi Yayınları TYT Kimya 40 lı Branş Denemesi",
    "Kafa Dengi Yayınları TYT Biyoloji 40 lı Branş Denemesi",
    "Kafa Dengi Yayınları TYT Fizik 40 lı Branş Denemesi",
    "Kafa Dengi Yayınları TYT Matematik 12 li Branş Denemesi",
    "Kafa Dengi Yayınları TYT Türkçe 12 li Branş Denemesi",
    "Kafa Dengi Yayınları AYT Biyoloji 30 lu Deneme",
    "Kafa Dengi Yayınları AYT Fizik 30 lu Deneme",
    "Kafa Dengi Yayınları AYT Kimya 30 lu Deneme",
    "Kafa Dengi Yayınları AYT Matematik 12 li Deneme",
    ("Tonguç Akademi AYT Fizik Branş Denemeleri", 112),
    ("Tonguç Akademi AYT Matematik Branş Denemeleri", 160),
    ("Tonguç Akademi TYT Matematik Branş Denemeleri", 152),
    ("Tonguç Akademi TYT Türkçe Branş Denemeleri", 144),
    "ÜçDörtBeş Yayınları AYT Biyoloji 20 Deneme",
    "ÜçDörtBeş Yayınları AYT Fizik 20 Deneme",
    "ÜçDörtBeş Yayınları AYT Kimya 20 Deneme",
    "ÜçDörtBeş Yayınları AYT Matematik 10 lu Deneme",
    "ÜçDörtBeş Yayınları TYT Biyoloji 30 Deneme",
    "ÜçDörtBeş Yayınları TYT Fizik 30 Deneme",
    "ÜçDörtBeş Yayınları TYT Kimya 30 Deneme",
    "ÜçDörtBeş Yayınları TYT Matematik 10 lu Deneme",
    "ÜçDörtBeş Yayınları TYT Türkçe 12 Deneme",
    "ÜçDörtBeş Yayınları Paragraf 20 Adet Denemesi",
    "A Yayınları AYT Matematik BekoSistem Matmaster 10 lu Deneme",
    "A Yayınları TYT Matematik Matmaster 10 Deneme",
    "A Yayınları TYT Türkçe Bekosistem 10x40 Deneme",
    "Alan Yayınları TYT Paragraf Konu Özetli 20 x 20 Deneme Kampı",
]

# (sınav, ders anahtar sözcüğü) -> uygulamadaki grup. Sıra önemli: önce özel olanlar.
DERS = [
    (r'fen bilimleri|sosyal bilimler|edebiyat|coğrafya', None, ('AYT',)),   # AYT'de karşılığı yok
    (r'fen bilimleri|sosyal bilimler', None, ('TYT',)),                    # TYT karma: grup yok
    (r'matematik.*geometri', 'Matematik', ('TYT', 'AYT')),             # karma: matematik denemesi sayılır
    (r'geometri', 'TYT-AYT Geometri', ('TYT', 'AYT')),
    (r'matematik', 'Matematik', ('TYT', 'AYT')),
    (r'türkçe|paragraf|dil bilgisi', 'Türkçe', ('TYT',)),
    (r'fizik', 'Fizik', ('TYT', 'AYT')),
    (r'kimya', 'Kimya', ('TYT', 'AYT')),
    (r'biyoloji', 'Biyoloji', ('TYT', 'AYT')),
    (r'tarih', 'Tarih', ('TYT',)),
    (r'coğrafya', 'Coğrafya', ('TYT',)),
    (r'felsefe', 'Felsefe', ('TYT',)),
    (r'din kültürü', 'Din Kültürü', ('TYT',)),
]
# "12 li" gibi soru sayısı yazmayan kitaplarda bir denemedeki soru
SORU = {'TYT Türkçe': 40, 'TYT Matematik': 40, 'TYT-AYT Geometri': 10, 'TYT Fizik': 7, 'TYT Kimya': 7, 'TYT Biyoloji': 6,
        'TYT Tarih': 5, 'TYT Coğrafya': 5, 'TYT Felsefe': 5, 'TYT Din Kültürü': 5,
        'AYT Matematik': 40, 'AYT Fizik': 14, 'AYT Kimya': 13, 'AYT Biyoloji': 13}
# soru başına dakika (görev süresi)
DKQ = {'TYT Türkçe': 1.0, 'TYT Matematik': 1.5, 'TYT-AYT Geometri': 1.5, 'TYT Fizik': 1.5, 'TYT Kimya': 1.5, 'TYT Biyoloji': 1.5,
       'TYT Tarih': 1.0, 'TYT Coğrafya': 1.0, 'TYT Felsefe': 1.0, 'TYT Din Kültürü': 1.0,
       'AYT Matematik': 1.875, 'AYT Fizik': 1.5, 'AYT Kimya': 1.5, 'AYT Biyoloji': 1.5}

# Yalnız popüler yayınlar ve sevilen öğretmen markaları: bunlarla başlayan kitaplar eklenmez
ISTEMEZ = ('Birey', 'Altın Karma', 'Alternatif')

# sayfa sayısından deneme sayısı tahmini: bir denemenin kaç sayfa tuttuğu (Bilgi Sarmal kitaplarından:
# ör. TYT Matematik 15 x 40 = 240 sayfa -> 16 sayfa). Sonuç yaygın sayılara yuvarlanır.
SAYFA = {'TYT Türkçe': 16, 'TYT Matematik': 16, 'TYT-AYT Geometri': 12, 'TYT Fizik': 3, 'TYT Kimya': 3, 'TYT Biyoloji': 3,
         'TYT Tarih': 3, 'TYT Coğrafya': 2, 'AYT Matematik': 16, 'AYT Fizik': 5, 'AYT Kimya': 5, 'AYT Biyoloji': 4.5}
YAYGIN = [5, 6, 8, 10, 12, 15, 20, 24, 25, 30, 40, 45, 48, 50]

TRMAP = str.maketrans('çğıöşüÇĞİÖŞÜ', 'cgiosuCGIOSU')


def grup(ad):
    low = ad.lower()
    m = re.search(r'\b(TYT|AYT)\b', ad)
    if not m and 'paragraf' not in low:
        return None
    exam = m.group(1) if m else 'TYT'
    if re.search(r'soru bankası|genel deneme|ders platosu', low):
        return None
    for rx, g, exams in DERS:
        if exam in exams and re.search(rx, low):
            if g is None:
                return None
            return g if g.startswith('TYT-AYT') else exam + ' ' + g
    return None


def sayilar(ad, g, sayfa=None):
    m = re.search(r'(\d+)\s*[xX×]\s*(\d+)', ad)
    if m:
        return int(m.group(1)), int(m.group(2))
    m = (re.search(r'(\d+)\s*[\'’]?\s*(l[ıiuü])\b', ad) or re.search(r'\b(\d+)\s+(Adet\s+|Branş\s+)?Deneme', ad))
    if m:
        return int(m.group(1)), 20 if 'paragraf' in ad.lower() else SORU[g]
    if sayfa and g in SAYFA:
        n = sayfa / SAYFA[g]
        return min(YAYGIN, key=lambda y: (abs(y - n), -y)), SORU[g]
    return None


def kisa(ad):
    ad = re.sub(r'(?<=..)\s+Yayınları\b', '', ad).replace('ÜçDörtBeş', '345')
    ad = re.sub(r'\s+Güncel Baskı$|\s+Video Çözümlü\b', '', ad)
    ad = re.sub(r'\s+', ' ', ad).strip()
    return ad[:80]


def slug(s):
    s = s.translate(TRMAP).lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:60]


def kaynaklar():
    out, atla = [], []
    for ad in KITAPLAR:
        ad, sayfa = ad if isinstance(ad, tuple) else (ad, None)
        if ad.startswith(ISTEMEZ):
            atla.append((ad, 'popüler değil'))
            continue
        g = grup(ad)
        n = g and sayilar(ad, g, sayfa)
        if not g or not n:
            atla.append((ad, 'ders uygulamada yok' if not g else 'deneme sayısı adında yok'))
            continue
        dn, q = n
        dk = max(5, int(round(q * DKQ[g] / 5.0)) * 5)
        sp = g.index(' ')
        out.append({'id': 'brd-' + slug(kisa(ad)), 'type': 'den', 'exam': g[:sp], 'ders': g[sp + 1:], 'name': kisa(ad),
                    'items': [['Denemeler', 'Deneme %d' % (i + 1), '', q, 'Branş Deneme', '', {'dk': dk}] for i in range(dn)]})
    return out, atla


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, '..', 'sources_all.json')
    src = json.load(open(path))
    yeni, atla = kaynaklar()
    src = [s for s in src if not s['id'].startswith('brd-')] + yeni   # bu betiğin kitapları baştan yazılır
    json.dump(src, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    for x in yeni:
        print('+', x['exam'], x['ders'], '|', x['name'], '|', len(x['items']), 'x', x['items'][0][3], '|', x['items'][0][6]['dk'], 'dk')
    for ad, why in atla:
        print('-', ad, '|', why)
    print(len(yeni), 'eklendi,', len(atla), 'atlandı')
