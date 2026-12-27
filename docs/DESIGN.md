# Game design — draft v0.1

## Visi
Management tycoon 2D portrait, berbasis browser terlebih dahulu. Original art stylized 2D. Player agency, Market Dynamics, The Joker Factor menjadi fondasi. Pengetahuan parfum memberi keuntungan tanpa menjamin sukses. Tidak ada satu skor sempurna untuk semua konsumen.

## Core loop
1. Pilih/riset bahan, target pasar dan jenis parfum.
2. Rancang Top/Heart/Base; bebas memilih posisi, namun sifat bahan tetap berbeda.
3. Blending trial berbiaya dan memakai stok. Pemula 1 trial, kemudian 2, 3 dan bertambah seiring skill/fasilitas. Draft dapat diedit bebas sebelum trial; trial selesai tidak bisa diedit.
4. Pilih satu trial sebagai produk, simpan yang lain di Formula Book. Boleh batal dengan kehilangan biaya trial.
5. Pilih volume, bottle, cap, label opsional, sprayer, box opsional. Nama brand dan produk dinamis. HPP, jumlah produksi, harga jual, launch.
6. Marketing, feedback, penjualan dan persediaan, lalu rilis berikutnya.
7. Katalog lama tetap disimulasikan; kemungkinan cult classic, flop, revival, viral, kejenuhan, dupe.

## Batas dan UX
- Referensi konsentrat 20 ml per 100 ml produk pada EDP awal 20%; pelarut otomatis. Salah satu keputusan balancing: trial fisik 5 ml (konsumsi 1/20 dari kuantitas referensi).
- UI menampilkan ml; engine memakai bilangan bulat mikroliter untuk menghindari pembulatan formula. Langkah UI awal 0,5 ml. Rasio lapisan ditampilkan tanpa wajib Top:Heart:Base tertentu.
- MVP 50 ml (20 desain aset yang tersedia); 100 ml dibuka kemudian (10 desain); 35 ml ditunda hingga aset siap. Cap 15, label 5 + tanpa label; teks di atas label/cap/bottle. Kanvas sumber 800x800, anchor leher kira-kira (400,200), verifikasi per aset. Sprayer dan box hanya metadata dulu. PNG belum dimasukkan.
- Awal bahan ekonomis dan accords; natural oud, orris, ambergris langka bukan starter. Unlock riset/supplier nanti.
- Kalender Spring, Summer, Fall, Winter; 13 minggu/musim; 1 rilis/musim awal, 2 setelah progression. Waktu hanya maju atas aksi, tidak saat aplikasi ditutup.
- Retain archived formula history; tidak ada reroll ketika reload (seed RNG tersimpan).

## Roadmap
P0: formulasi, trial, skor multidimensi, harga, produksi, segmen pasar, waktu dan event; balancing.
P1: progression XP, market research, purchase/replenishment bahan, marketing, restock, formula book UI, katalog & layer designer.
P2: NPC rival, dupe activity, influencer dengan persona/network, tren emergent, award/forum, branch artisan vs mass production, discontinued/reformulation/relaunch.
P3: visual/workspace upgrade, animasi, audio, PWA, cloud save.

v0.1 hanya subset P0. Tidak ada simulasi rival penuh, live trend dari internet, multiwilayah, awards, unlock otomatis, marketing UI atau browser build. Nama/produk rekaan yang original; tidak memakai aset atau tampilan game lain. Seluruh harga dan nilai harus ditinjau bersama sebelum dikunci.

## v0.2 update
Scoring now uses 44 material entries and odor facets with progression gating and resource purchase. The trial limit and EDP reference remain unchanged. Formula scores and labels are illustrative models; no physical chemistry or safety guarantees. Genuine ambergris is not currently an inventory item. See MATERIAL_RESEARCH.md for details.

## v0.3 update
Dynamic market, six consumer segments, seasonal material/family trend shocks, six influencer personas, four marketing channels, three rival houses with dupe behavior, and cascading Joker/viral/legacy effects implemented. Player can reprice, restock and discontinue. Still headless; full XP, facility research, supplier systems, NPC financial simulation, forum/awards and visual prototype remain future work. See MARKET_DESIGN.md.

## v0.4 update
Added cumulative XP-based career, RP and cash/time/prerequisite research tree, sequential facility upgrades, mastery and skill progression, material/market/trial feedback selectors. Level/finance/research are independent gates. Historical formula profiles remain unchanged. Branch-specific facilities, production batch capacity, full economy balancing and playable browser UI remain pending. See PROGRESSION_DESIGN.md.

## v0.5 update
Production capacity, raw/finished inventory valuation, cash vs HPP vs gross/net operating profit, ledger, business skill/bulk packaging discounts, facility upkeep/arrears, material liquidation and downgrade implemented. Price sensitivity now accounts for bottle volume and segment affordability. See ECONOMY_DESIGN.md. Next: playable browser prototype using these engines; branch-specific facilities and further balancing remain pending.

## v0.6 update
Playable, dependency-free browser frontend using the existing engine. Portrait-first mobile layout with seven tabs, trial/production flow, weekly report, product actions, market news and gated research, local autosave. Bottle preview is a CSS placeholder, not the private PNG set. Player's brand is persisted; no Supabase or cloud saves yet. Production estimate recomputes before release; restock confirmation includes shortages purchase. New-game reset requires confirmation.
