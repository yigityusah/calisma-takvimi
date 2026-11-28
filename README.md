# Çalışma Takvimi

YKS çalışma takvimi: görevler, soru bankası/video verileri, ilerleme, tekrar bildirimleri ve deneme analizi.
Telefona uygulama gibi kurulur (Chrome → "Uygulamayı yükle"), internetsiz de açılır.

- Yayındaki uygulama: kök dizindeki `index.html` (GitHub Pages).
- Kaynak: `kaynak/` klasörü. `cal.html` uygulamanın kendisi, `sources_all.json` kitap/video verisi, `shim.js` Firebase + yapay zekâ bağlantısı.
- Yeniden derlemek için: `cd kaynak && python3 build.py fbconfig.json`, sonra `kaynak/dist/` içeriğini köke kopyala.
- Firestore kuralları: `kaynak/firestore.rules`.
