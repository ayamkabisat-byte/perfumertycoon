# Perfume Tycoon — Simulation Foundation v0.1

Game simulasi bisnis parfum portrait untuk browser. Pemain berkembang dari perfumer rumahan menjadi master perfumer, dengan jalur artisan niche atau mass production.

**Status:** prototype headless, belum game browser. Fokus gameplay dahulu; artwork, Phaser, database dan deployment menyusul.

## Menjalankan
Butuh Node.js 20+; tidak ada dependency eksternal.
```sh
npm test
npm run demo
```
- `docs/DESIGN.md`: visi, keputusan desain dan roadmap.
- `docs/PARAMETERS.md`: kamus parameter, aliran simulasi dan batas.
- `src/config.mjs`: bahan, segmen pasar, progression, packaging, ekonomi, tren dan Joker.
- `src/engine.mjs`: formulasi, evaluasi, trial, produksi, pasar mingguan.
- `tests/engine.test.mjs`: regresi.
- `src/demo.mjs`: demonstrasi simulasi.

Seluruh angka merupakan asumsi balancing game, bukan data industri atau formula parfum dunia nyata. Tidak ada LLM atau panggilan API saat simulasi berjalan. Semua desain visual asli tetap di luar repo publik sampai ada persetujuan untuk memasukkannya.
