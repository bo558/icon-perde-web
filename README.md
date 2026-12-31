# ICON Perde web sitesi prototipi

ICON Perde & Tasarım için tanıtım ve dijital katalog prototipi. E-ticaret, fiyat ve sepet yoktur.
Canlı web sitesinden bağımsızdır; arama motorlarına kapalıdır (`noindex`).

## Yerelde çalıştırma

    npm install
    npm run dev      # http://localhost:4321

## İçerik

- Metin ve ürün listesi: `index.html`, `src/data.js`
- Fotoğraflar ve logo: `public/img`, `public/marka` (tüm hakları marka sahibine aittir)
- Pencere manzaraları: `public/img/gun-*.webp`, `aksam-*.webp` (yapay zekâ ile üretildi; temsilîdir)
- Açılış perdesi: `blender/perde.py` (Blender ile render edilir), `blender/uret.sh`

Yayınlamak için: `bash yayinla.sh` (derler ve `gh-pages` dalına gönderir).
