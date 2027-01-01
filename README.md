# Perfume Tycoon — v0.22.0

Game simulasi bisnis parfum portrait untuk browser. Pemain berkembang dari perfumer rumahan menjadi master perfumer, dengan jalur artisan niche atau mass production.

Prototipe browser. Progres tersimpan secara lokal di browser pemain.

## Menjalankan
Butuh Node.js 20+; tidak ada dependency eksternal.
```sh
npm test
npm run audit:game
npm run demo
npm run demo:market
npm run demo:sweep
npm run demo:progression
npm run demo:economy
```
- `docs/DESIGN.md`: visi, keputusan desain dan roadmap.
- `docs/PARAMETERS.md`: kamus parameter, aliran simulasi dan batas.
- `docs/MATERIAL_RESEARCH.md`: riset, sumber dan metode adaptasi.
- `src/materials.mjs`: 44 bahan dan accords dengan facet, rarity dan unlock.
- `docs/MARKET_DESIGN.md`: mekanisme pasar, media, rival dan Joker.
- `src/market-config.mjs`: parameter pasar, persona, kanal, rival.
- `docs/PROGRESSION_DESIGN.md`: XP, RP, research tree dan fasilitas.
- `src/progression-config.mjs`: parameter karier, lab dan research.
- `src/progression.mjs`: experience, research, material mastery, UI-ready insight selectors.
- `docs/ECONOMY_DESIGN.md`: HPP, cash flow, batch sizes, pricing, stock and business recovery.
- `src/economy-config.mjs` and `src/economy.mjs`: economic parameters, valuation and ledger.
- `src/market.mjs`: simulation engine pasar mingguan, tren, persaingan dan media.
- `src/scoring.mjs`: profil aroma, fase persepsi dan pengenalan accord.
- `src/config.mjs`: bahan, segmen pasar, progression, packaging, ekonomi, tren dan Joker.
- `src/engine.mjs`: formulasi, evaluasi, trial, produksi, pasar mingguan.
- `tests/engine.test.mjs`: regresi.
- `src/demo.mjs`: demonstrasi simulasi.

Seluruh angka merupakan asumsi balancing game, bukan data industri atau formula parfum dunia nyata. Tidak ada LLM atau panggilan API saat simulasi berjalan. Semua desain visual asli tetap di luar repo publik sampai ada persetujuan untuk memasukkannya.

## v0.6 Playable Browser Prototype
`npm run build` produces a no-dependency static browser game in `dist/`. For local play use `npm start` then open http://localhost:8080. Vercel uses the build/output settings in vercel.json. The UI is responsive portrait-first; connects directly to the existing simulation engine. Includes office, formula lab, material shop, production and bottle placeholder, catalogue, news, research, weekly reports and automatic localStorage save. No backend or AI calls. Save is browser/origin-local and not cloud synchronized. Use Next Week to progress; time never runs in background. Private PNG artwork remains outside the repository.

## v0.6.1 Studio interface
The main screen is an original interactive perfume workshop, with four stations and quick Market/R&D access. Financial detail is collapsible; the compact HUD and week control stay on screen. Formula layers are switched independently. The workspace scroll position, visible inputs and open details persist when changing values within the same screen. Currency displays use whole credits, while accounting keeps internal cent precision; material quantities still support decimals. Save key remains unchanged so v0.6 progress is retained.

## v0.6.2 Front-facing visual prototype
Original front-view illustrated workshop background and separate transparent 4-cell avatar atlas, optimized WebP assets (~336 KB together). A fixed bottom navigation, tappable ingredient bottles (selectable dosage), paginated layer shelves, animated beaker fill, and reaction bubble linked to trial evaluation. Existing exact formula editor remains below the scene. Cosmetic preset/name customization persists under the existing save key and does not affect the simulation. Full modular hair/clothes/expression sprites and tier-specific backgrounds are future work. No private bottle PNG assets have been uploaded. Illustrations were newly generated for the project.

## v0.7.0 Ingredient Tray
Laboratory artwork and avatar stay independent of the ingredient controls. Six icon-based tiles per page, family filtering, unlocked/all toggle, dosage selector, recipe-layer ordering without restricting combinations, draft amounts, actual inventory, material type, mastery and integer price per 10 ml. Locked ingredients are silhouettes; trend indicators require Market Observation. Stock checking on the tray uses the 5 ml trial scaling, not the normalized 20 ml concentrate recipe. Emoji are temporary placeholders for a future consistent illustrated icon pack; per-stock quality is not simulated. All engine and save formats remain unchanged.

## v0.7.1 Blend feedback hotfix
Both blend controls share preflight readiness checks for seasonal releases, trial budget, formula volume, material access, stock and cash. The scene shows the reason directly above the workbench, provides a production shortcut after the trial budget is used, and explains the next season wait. Simulation limits and saves remain unchanged.

## v0.8.0 Practice Blend & Packaging Designer
Test Blend evaluates unlocked-material 20 ml formulas without stock, cash, XP, RP, time, candidate or release changes, even after the seasonal release limit. It is a temporary preview, not a sellable trial. Official trial/launch limits still apply. Production now opens as a design workspace before a trial is available. Bottle and cap cards show black silhouettes for locked options; Level 1 basic 50 ml/plastic, Level 2 premium 50 ml/metal, Level 3 plus Workshop 100 ml. New releases enforce packaging access in the engine; existing products keep their packaging. The preview and individual cards are lightweight CSS placeholders, ready for later modular PNG replacement. The existing save key is unchanged.

## v0.9.0 Release & Read-only Catalog
A launch commits the chosen price and batch once. The playable Catalog no longer exposes repricing, restock, campaigns or discontinue; those engine methods remain internal for existing regression tests/possible future designs. Three fictional organic first-impression reviewers (technical, niche, value) use the existing review/market simulation with limited launch reach, and their scores are revealed immediately after launch. Review scores and bounded weekly sales history persist; existing older products keep recorded reviews without inventing missing history. Next Week sells only the finite batch stock. Catalog shows remaining units, sold progress, weekly sales, total revenue and optional review/sales history. No new assets or network calls.

## v0.9.1 Unified Mixing Tray
One ingredient tray owns note tabs, dosage, ingredient selection, active-layer recipe, subtract/remove, reset and Blend/Test Blend actions. The old dropdown formula editor and duplicate blend controls are removed. The laboratory scene shows the beaker and volume only; trial history is collapsible. Drafts can use unlocked ingredients even when low on stock for free practice, but official trials still check stock and budget. No engine or save format change.

## v0.10.0 Modular Packaging Artwork
50 original user-provided, transparent 800×800 PNG designs have been integrated with permission to publish resized WebP copies only: 20 50ml bottles, 10 100ml bottles, 15 caps and 5 optional labels. Four 400px-cell transparent atlases preserve the shared canvas registration; the source PNGs remain in Drive. The designer uses large horizontal scroll-snap cards, arrows and separate Bottle/Cap/Label/Sprayer tabs. The assembled preview uses independent bottle, cap, label and printed text layers; sprayer art is a temporary CSS placeholder shown when inspecting the sprayer tab. Existing packaging IDs and costs are preserved for legacy saves; new item costs and unlock levels follow provisional file-order tiers. Catalog and release review use the same layered artwork. No external image requests.

## v0.10.1 Production navigation fix
All six primary navigation tabs fit without horizontal scrolling. Laboratory has a direct Production shortcut; older save files with incomplete packaging fields are migrated without resetting progress. Versioned stylesheet and app URLs force a fresh UI load.

## v0.10.2 Production release flow
Production explains each lock (trial, seasonal limit, product name, quantity, price, capacity and cash). A valid draft can be officially blended directly in Production. If materials are missing but the full batch is affordable, an explicit Buy & Release action purchases exactly the shortage and launches atomically. The launch button commits the fixed batch without a browser confirmation popup; organic review and weekly sales are unchanged.

## v0.11.0 Permanent material collection
Raw ingredient quantities, purchases by volume, liquidation and shortage gates are removed. Sixteen starter materials are granted. Level and research make new types purchasable once, with provisional access prices (20 × per-ml cost + 15 × level above one, minimum 15 credits). Owned types never run out; trial fees and actual ingredient/solvent/packaging costs are paid automatically, with finished stock and COGS preserved. Legacy remaining raw book value converts once to cash and previously acquired or used materials stay owned. Existing save key, products, progress and seasonal caps are retained.

## v0.11.1 Gameplay fixes
Round trial and batch charges once to whole credits, with the same totals used in the quote and ledger. Disallow fractional launch prices. Retain an edited draft when releasing a different trial. Restore ingredient insights and show research requirements. Preserve unreadable saves and detect conflicting writes from other tabs. Keep notices clear of controls on small screens.

## v0.12.0 Monthly launches and automatic time

Each 13-week season has three months of 4, 4 and 5 weeks. Launch one new product per month. After the first launch, Manajemen Produksi costs 12 RP and 65 credits and takes two weeks. Completion permanently raises the monthly limit to two, including the current month. Legacy saves retain earned two-slot access. Pending trials carry over between months in a season. The clock stops for confirmation before archiving pending trials at season end.

Time advances automatically at 12, 6 or 3 seconds per week. The footer has pause, resume and speed controls. Time stops while the page is hidden, when editing a field or viewing a review or avatar dialog, and by default in Laboratory and Production when a launch slot is available. Press play to run time while working. No offline progress is applied.

## v0.13.0 Mobile workbench

The Racik screen keeps the perfumer, beaker, volume and dose controls in view. Tap Formula to adjust any layer or use a sample. Swipe the ingredient shelf or use the arrow buttons. The notebook holds trial results and the formula archive. Production separates packaging design from pricing and batch release. Existing saves, simulation rules and registered packaging artwork are unchanged. Run npm test and npm run build. Check the workspace at 320 × 640, 360 × 740 and desktop widths. Short windows allow scrolling to preserve access to controls.

## v0.13.1 Compact batch form

Show the trial selector only when there are multiple candidates. Expand the selected trial summary to read the formula. Keep the release action visible while entering a price. Added regression coverage for swipe direction and changing trial selection.

## v0.14.0 Magnetic stirrer and illustrated shelf

Tap the mixer in Racik to inspect the beaker and replay the motion without spending a trial. Ingredient additions animate the dose. Test Blend shows the magnetic stirrer in the result sheet and official Blend animates the workbench. Liquid level follows the draft in microliters. Aroma-family tint is illustrative and does not affect scoring. All 44 ingredient icons, six navigation icons and the mixer are original inline SVG. The build also generates a standalone animated sample at /assets/magnetic-stirrer.svg. Motion respects prefers-reduced-motion.

## v0.14.1 Bench spacing

Move the nameplate above the mixer on the Studio screen. Leave more room for the perfumer on short portrait screens.

## v0.14.2 Small Studio controls

Keep the Studio launch controls on one line below the equipment on 320px phones.

## v0.14.3 Studio environments

The Studio worktop keeps only the magnetic mixer. Studio and Racik share the facility tier. R&D previews the current and next rooms. Levels 2–5 use temporary shelf lighting, trim and color treatments on the original background. Add approved 3:4 WebP artwork to web/assets/rooms/ as studio.webp, workshop.webp, modern.webp or advanced.webp. On build, each matching asset replaces its own temporary treatment, including the countertop crop. Match the 1086 × 1448 studio-home.webp reference, with the back edge of the empty counter at 69% of the height and the front lip at 84%. Keep the character, mixer, UI and their shadows out of the art.

## v0.14.4 Illustrated rooms

Home Industry retains the original scene. Artisan Studio, Commercial Workshop, Modern Laboratory and Advanced Atelier each use a dedicated 1536 × 2048 WebP from web/assets/rooms. Studio, Racik and the facility previews use the same artwork. In R&D, choose “Lihat semua ruangan” to preview all five rooms with your character and mixer. Use the arrow buttons or Left/Right keys. Close with × or Escape. The game clock pauses while the gallery is open. Previewing a locked room does not purchase it. Add ?room=studio, ?room=workshop, ?room=modern or ?room=advanced to the game URL to open the gallery directly.

## v0.14.5 Gameplay fixes

Market demand now rounds once per audience segment and distributes orders across the weighted catalog using a seeded cumulative offset. The existing weekly audience, price response and stock limits still apply. Past sales are kept. Future results can differ from 0.14.4.

Racik and Produksi offer a temporary 4× wait for monthly release slots. The clock stops editing time at the next opportunity, including early unlock through Manajemen Produksi. A projected loss displays the minimum whole-credit price for the batch. Identical pending formulas reuse the existing trial in the interface.

Production uses one scroll area for the batch form and quote. Catalog pages show up to six releases and preserve the open sales history by product when reviews arrive. The save key and facility artwork are unchanged.

## v0.14.6 Minimum launch batch

A new perfume release requires at least 30 whole bottles, for both 50 ml and 100 ml. Previously released stock and sales are unaffected. Test Blend and paid sample volumes are unchanged.

## v0.14.7 Production by budget

The quantity field starts at 30 and has no weekly or facility maximum. The player chooses a batch size they can afford. The production quote shows cash left or the funding shortfall. Researching Manajemen Produksi allows both monthly releases in the same week. Weekly sales, facility costs, monthly resets, lab trial counts and 100 ml unlocks remain unchanged. Old saves discard only the obsolete production counters.

## v0.15.0 · Karier perfumer
Buka **Studio → Karier** untuk melihat portofolio dan pekerjaan. Pemain bisa melamar ke house lokal, mengikuti seleksi atau kompetisi, dan menerima atau menolak surat langsung. Lowongan berganti pada awal bulan game. Waktu berhenti saat memilih atau meracik untuk klien, kecuali pemain menjalankannya. Proyek aktif bertahan lintas bulan hingga tenggat empat minggu.

- Satu proyek klien aktif. Klien menyediakan bahan khusus dan biaya formulasi. Draft 20 ml terpisah dari trial, slot rilis, stok dan koleksi pribadi. Periksa dua rentang takaran serta skor sebelum menyerahkan formula. Kompetisi membandingkan skor akhir dengan pesaing.
- Reputasi berasal dari ulasan, penjualan dan hasil proyek. Surat mulai 8 poin dan house internasional mulai 20 poin. Kontrak berhasil memberi 16 XP dan honor, dengan royalti 3% selama delapan minggu pada tawaran internasional. Penjualan klien disimulasikan dari skor, tren dan usia produk. Royalti dan honor dicatat terpisah dari omzet produk.
- Tanpa stok dan dengan modal kurang dari biaya minimum selama empat penutupan minggu berturut-turut, brand bangkrut. Perhitungan memakai kemasan dasar, formula termurah dan trial, atau kandidat valid yang lebih murah. Biaya fasilitas berhenti sementara. Honor membayar tunggakan dahulu. Brand kembali otomatis saat modal memadai. Save, fasilitas dan portofolio tetap utuh.
- Semua angka dan nama klien merupakan rancangan untuk pengujian. Seleksi memakai seed terpisah dari simulasi pasar. Data karier ditambahkan pada save lokal yang sama.

## v0.15.1 · Koleksi botol permanen
- Botol 01–30 terbuka sesuai level dan bisa dipakai berkali-kali tanpa biaya atau stok botol kosong. Penurunan fasilitas tidak mengunci desain.
- Ukuran botol dihapus dari rilis baru. Semua desain menggunakan dasar biaya bahan dan pelarut yang sama. Desain masih memengaruhi prestise. Cap, sprayer, label dan box tetap masuk biaya produksi.
- Racikan tetap 20 ml. Setiap rilis minimal 30 botol jadi, dengan jumlah sesuai modal. Produk lama mempertahankan desain, biaya historis, harga, stok dan penjualan.

## v0.15.2 · Pilihan isi per rilis
Di Produksi → Harga & rilis, pilih isi 50 ml atau 100 ml. Kedua pilihan tersedia sejak awal untuk setiap desain botol yang sudah terbuka. Ukuran mengubah biaya isi dan persepsi harga di pasar. Pilihan desain, harga jual yang diketik, biaya aksesori, dan racikan 20 ml tetap sama. Produk v0.15.1 tanpa ukuran dicatat sebagai 50 ml sesuai biaya awalnya.

## v0.15.3 · Suasana laboratorium
Studio, Racik, dan pratinjau fasilitas menampilkan parallax, cahaya musiman, debu, daun, dan animasi napas serta kedipan untuk empat karakter. Gerakkan pointer atau sentuh area ruangan. Meja, mixer, rak bahan, dan kontrol tetap di tempat. Semua ruangan menggunakan aset WebP yang sama seperti sebelumnya, dengan ilustrasi daun dan kelopak mata dari SVG.

Matikan gerakan melalui Studio → Pengaturan → Gerak ruangan & karakter. Preferensi pengurangan gerak pada perangkat juga dihormati. Pencahayaan statis mengikuti kalender permainan. Animasi visual tidak menggunakan pengacak simulasi atau memajukan minggu.

## v0.16.0 · Uji aroma
- Di Racik, pipet meneteskan warna keluarga bahan ke dalam gelas. Volume dan warna akhir mengikuti komposisi. Warna hanya ilustrasi.
- Test Blend gratis memperlihatkan perfumer mengaduk, mencelupkan kertas uji, mengibas dan mencium aroma. Tombol putar ulang tidak menghabiskan kredit atau trial.
- Enam ekspresi berasal dari reaksi simulasi serta harmoni dan orisinalitas. Ekspresi tidak mengubah nilai racikan, harga atau peluang laku. Blend resmi tetap memakai biaya dan kuota trial yang berlaku.
- Pengaturan gerak dan preferensi pengurangan gerak perangkat juga berlaku pada adegan uji. Hasil tersedia langsung, tanpa menunggu animasi.

## v0.17.0 · Karakter modular
Buka Karakter di Studio atau ketuk wajah perfumer di Racik. Pilih wajah dan nama, rambut, kemeja, apron, bingkai kacamata dan aksesori leher. Warna rambut, kemeja dan apron terpisah. Bingkai Bulat memakai kacamata bawaan Maya. Pilih Tanpa untuk melepasnya.

Acak mengganti gaya tanpa mengganti wajah atau nama. Asli mengembalikan penampilan bawaan wajah terpilih. Simpan karakter menerapkan perubahan di semua ruangan, Karier dan Test Blend. Tutup atau Escape membatalkan pratinjau. Pilihan tersimpan di browser yang sama, gratis dan tidak memengaruhi simulasi. Karakter lama tetap memakai tampilan aslinya.

## v0.17.1 · Penyesuaian rambut
Lebar, tinggi dan posisi rambut disesuaikan untuk setiap pasangan wajah dan gaya. Garis potong wajah tetap utuh di sekitar alis dan mata. Rambut Ombak melintas di belakang telinga dan rahang. Gaya Cepol memiliki helaian samping yang terpisah dari kacamata dan telinga. Pilihan karakter yang tersimpan tetap berlaku.

## v0.17.2 · Filter karakter dan pakaian
Di Karakter, pilih Laki-laki, Perempuan atau Semua. Laki-laki mencakup Ari dan Rafi, Belah dan Keriting, baju Kotak dan apron Kulit. Perempuan mencakup Nara dan Maya, Ombak dan Cepol, baju Bunga dan apron Bordir. Kedua kelompok mendapat baju Polos dan Salur, apron Klasik dan Garis, serta seluruh warna dan aksesori.

Panah dan Acak mengikuti filter. Semua membuka setiap pilihan. Ganti kelompok untuk mencoba pasangan yang sesuai, lalu Simpan karakter untuk menerapkan atau tutup untuk membatalkan. Kombinasi lama yang mencampur kelompok muncul di Semua. Filter tidak berpengaruh pada simulasi.

## v0.18.0 · Mesin produksi
Produksi → Desain → Lihat mesin memperagakan kemasan pilihan di lima tingkat fasilitas. Panah hanya mengubah mesin pratinjau. Tanpa formula, warna cairan memakai warna contoh. Pratinjau tidak membutuhkan trial atau kredit.

Sesudah rilis berhasil, satu botol memperagakan proses untuk seluruh batch. Nama tetap dicetak jika tidak memakai label. Tahap pengemasan box hanya muncul untuk box kertas. Lewati ke review atau putar ulang dari layar review. Gerakan mengikuti pengaturan game dan perangkat. Waktu permainan berhenti selama pratinjau dan review. Animasi tidak memproses transaksi atau membatasi produksi.

## v0.19.0 · ScentBuzz dan Live Bespoke

Ketuk ponsel Buzz di Studio atau buka Pasar → ScentBuzz. Geser ilustrasi ke atas atau bawah untuk melihat hingga 24 kabar dari simulasi, termasuk review kreator, tren, dupe, comeback dan hasil siaran pribadi. Tombol panah tersedia. Notifikasi hanya di dalam game. Nama kreator, komentar dan penonton bersifat fiktif.

Racik LIVE membuka satu pesanan pribadi per bulan permainan. Penuhi takaran Heart dan Base, hindari bahan yang tidak disukai pelanggan dan lengkapi hingga 20 ml. Pada 10 ml penonton memilih satu bahan Top opsional untuk bonus 15 kredit. Honor 80 kredit ditambah tip sesuai hasil. Angka ini untuk uji keseimbangan. Draf disimpan terpisah dan bisa dilanjutkan bulan berikutnya. Kuota pesanan mengikuti bulan saat dikirim. Tidak memakai trial, kuota rilis, atau persediaan. Tidak ada produk retail baru.

## v0.20.0 · Private Bespoke

Studio → amplop Private. Empat surat per bulan permainan, dengan 12 cerita yang bergiliran selama tiga bulan. Satu pesanan per jenis dapat dibayar setiap bulan. Sejak v0.21.0 draf yang sudah diterima hanya bertahan sampai tenggat. Ketuk kartu gambar untuk membaca surat atau buku formula untuk mengurangi dan menghapus takaran. Setiap pesanan memakai draf 20 ml terpisah. Klien menanggung bahan. Tidak ada stok, trial, siaran, perubahan kuota rilis, atau berita publik.

Cerita aroma menerima alternatif dan kombinasi bahan dalam tiap kelompok. Pilihan note memakai bahan spesifik. Parfum + twist menilai kemiripan aroma dengan satu referensi fiktif (minimal 52%) serta sentuhan baru. Dua parfum memeriksa masing-masing referensi (minimal 38%) dan memberi nilai lebih untuk keseimbangan. Kemiripan dihitung dari profil aroma keseluruhan, pembuka, dan aroma akhir. Honor awal 85–125 kredit dengan tip 5–25. Semua angka adalah parameter permainan.

## v0.20.1 · Perbaikan hasil audit

[Laporan audit v0.20.0](docs/audit-v0.20.0.md) memuat hasil simulasi sepuluh tahun, detail perbaikan dan batas pengujian. Jalankan `npm run audit:game` untuk mengulang enam strategi dengan tiga seed.

## v0.21.0 · Karier, XP dan tenggat pesanan

- Lowongan, kompetisi, undangan dan permintaan bespoke yang belum diambil berganti setiap bulan permainan (4/4/5 minggu). Membaca surat tidak memulai pekerjaan. Di Private, pilih **Terima & racik** untuk memulai. Di ScentBuzz, pilih **Terima LIVE**.
- Setelah diterima, setiap klien memberi empat minggu penuh meski bulan berganti. Studio menampilkan tenggat dan pengingat minggu terakhir. Waktu dijeda saat membaca dan meracik kecuali pemain menjalankannya. Saat kedaluwarsa, hanya draf pesanan itu yang hilang. Di bulan lima minggu, pesanan yang baru kedaluwarsa tidak muncul lagi dengan ID yang sama.
- Melewatkan lowongan atau permintaan yang belum diterima tidak mengurangi reputasi. Bespoke selesai mendapat +1 dan terlambat −2 per pesanan. Pembatalan dan keterlambatan kontrak House tetap −3. Reputasi dibatasi 0–100. Draf lama berisi racikan mendapatkan empat minggu sejak pertama dimuat di versi baru.
- Melamar sendiri memberi honor dan rekam kerja tanpa XP atau RP. Undangan lokal memberi 12 XP dasar, undangan internasional 20 XP dasar dan masing-masing 3 RP. Menang kompetisi memberi 25 XP dasar dan 2 RP.
- Private memberi 4 XP dasar untuk pilihan note, 6 untuk cerita, 5 untuk twist, 6 untuk dua parfum. LIVE memberi 5 XP dasar. Semua pesanan bespoke yang selesai memberi 1 RP dan tambahan 2 XP dasar untuk skor minimal 90. Bonus 12 XP dasar dan 1 RP dibagi oleh undangan, Private dan LIVE satu kali per bulan, dihitung ketika pekerjaan pertama dibayar.
- XP bulanan dihitung penuh sampai 30, lalu 10% untuk 100 berikutnya, kemudian 2%. Pecahan tersimpan dalam satuan 1/50 dan tetap dibawa lintas bulan. Hanya XP yang terkena pengurangan. Ambang level tetap 0/100/300/820/1.750 dan XP lama tidak dihitung ulang.
- Jalankan `npm run audit:career -- 7 60` untuk 13 strategi dengan seed 7 selama 60 bulan. Contoh uji lanjutan `npm run audit:career -- 53 120 live casual contest`. Skrip memakai mesin permainan yang sama dan memeriksa level, saldo, kuota, riwayat XP dan muat ulang tahunan.


## v0.22.0 · Accord Discovery dan Perfumer Journal

Buka Jurnal di Studio atau Catatan Trial. Koleksi berisi delapan accord berdasarkan profil aroma dan delapan komposisi khas permainan. Coba **Racik → Formula → Contoh formula → Test Blend**. Uji gratis memberi petunjuk. Blend resmi akan mencatat Citrus Barbershop untuk kombinasi 5 ml lemon, 10 ml lavender dan 5 ml cedar.

- Profil klasik perlu skor minimal 28 dan setidaknya dua bahan yang menyumbang sisi aroma terkait, masing-masing minimal 2 ml. Komposisi khas punya rentang takaran per bahan yang dihitung lintas lapisan dan mencakup minimal 16 dari 20 ml.
- Penemuan tercatat saat trial resmi, Private dan LIVE yang selesai, undangan yang dibayar, atau kompetisi yang dimenangi. Kontrak hasil melamar tetap hanya memberi honor dan rekam kerja. Bahan pinjaman tetap memerlukan akses sebelum resep bisa disalin ke brand.
- Setiap ID accord memberi satu bonus. Common 3 XP dasar + 1 RP, Uncommon 6 + 1, Rare 12 + 2, Experimental 18 + 3, Signature 25 + 4. XP efektif mengikuti pengali bulanan. Penemuan tidak memakai bonus klien pertama.
- Jurnal menyimpan formula pertama, sumber, waktu, bonus dan catatan pribadi maksimal 120 karakter secara lokal. Menyalin hanya mengisi draft brand. Trial lama yang memenuhi syarat masuk sebagai arsip tanpa menghitung ulang XP. Temukan ulang untuk memperoleh bonus sekali. Riwayat lama yang tidak menyimpan formula klien tidak direkonstruksi.
- Uji dengan `npm test`, `npm run audit:career -- 7 60`, `npm run audit:game` dan `npm run build`.

