# Audit Perfume Tycoon v0.20.0

Versi acuan 555bf48. Perbaikan diuji di ed9c3c9 melalui cabang fix/audit-0201 (v0.20.1). Hasil berikut berlaku untuk versi uji dan tidak menyatakan perubahan sudah masuk produksi.

## Ringkasan

Semua 116 tes awal lolos sebelum perbaikan. Audit menambahkan pemeriksaan pada pembayaran saat bangkrut, validasi rilis, akses riset, penyimpanan jangka panjang, dan pemulihan progres. Hasil akhir 121 tes lulus, build berhasil dan lima demo berjalan. Semua 18 simulasi menghasilkan angka akhir yang sama dengan versi acuan untuk metrik yang dibandingkan, termasuk saldo, penjualan, stok, level dan jumlah kontrak. Skenario tunggakan diuji terpisah karena hasil pembayarannya sengaja diperbaiki.

## Temuan dan penanganan

| Risiko | Reproduksi dan dampak | Perbaikan dan verifikasi |
| --- | --- | --- |
| Tinggi · Progres panjang | Dalam sampel terberat, JSON mencapai 6.801.764 karakter. Kuota penyimpanan tiap browser dapat berbeda. | Format ringkas memakai kembali nama kolom dan profil aroma yang identik. Puncak sampel turun menjadi 1.986.285 karakter (70,8% lebih kecil). Semua 180 salinan tahunan muat kembali identik dengan JSON sebelum pengemasan. |
| Tinggi · Kegagalan simpan | Saat penyimpanan penuh, waktu bisa terus berjalan meski progres berikutnya hilang ketika tab ditutup. Tab lain juga bisa memuat data lama. | Coba format ringkas, lalu jeda waktu dan tawarkan penyimpanan ulang bila tetap gagal. Periksa perubahan data sebelum transaksi dan beri peringatan konflik. Uji otomatis mencakup kegagalan tulis, pemulihan, tab lama, dan data rusak. |
| Tinggi · Honor saat bangkrut | Dalam uji dengan tunggakan 140 kredit, honor LIVE 120 kredit sebelumnya dapat dibelanjakan seluruhnya. | Kontrak, Private, dan LIVE memakai penyelesaian tunggakan yang sama. Kas tetap 0, tunggakan tersisa 20. Pesanan berikutnya membayar sisanya. Tes memeriksa pembayaran ganda, laba bersih, arus kas dan pembukaan kembali brand. |
| Sedang · Kesiapan rilis | Estimasi bisa menyatakan siap setelah slot bulanan habis atau saat harga tidak valid, padahal rilis ditolak. | Periksa harga yang diisi dan sisa slot di estimasi. Uji kuota awal, riset Manajemen Produksi, dan bulan berikutnya. Tampilkan laba kotor saat semua produk terjual. |
| Sedang · Modal terjebak | Sisa produk dengan harga terlalu tinggi dapat mencegah status bangkrut walaupun tidak ada penjualan. | Studio dan Karier memberi peringatan setelah empat minggu tanpa penjualan jika modal kurang. Uji membedakan minggu ketiga dan keempat. Aturan kebangkrutan tetap sama. |
| Sedang · Pengiriman LIVE | Aksi kirim perlu memastikan pemain masih berada pada tahap peninjauan. | Periksa panel catatan sebelum mengirim. Tes memastikan ketukan ulang tidak membayar dua kali. |

Simpanan lama berbentuk JSON biasa tetap dapat dibaca oleh v0.20.1. Versi lama tidak memahami format ringkas baru. Bila perlu membatalkan rilis di kemudian hari, pertahankan pembaca format baru. Penyimpanan masih lokal di browser. Deteksi konflik tab tidak menjamin dua penulisan serentak selalu terpisah. Uji kuota memakai simulasi gagal tulis, belum mengukur batas ruang perangkat fisik.

## Simulasi sepuluh tahun

Jalankan dari akar proyek dengan Node.js 20 atau lebih baru.

```sh
npm test
npm run build
npm run audit:game
```

Enam strategi memakai seed 7, 53 dan 2026. Setiap lintasan berjalan 520 minggu, total 9.360 minggu per versi. Mesin memeriksa kas, kuota rilis, pendapatan, jumlah produk terjual ditambah sisa, dan nilai persediaan tiap minggu. Setiap 52 minggu, skrip merekonsiliasi kas dan memuat ulang data. Ukuran dilaporkan dalam karakter JSON pada sampel tahunan, bukan byte disk.

| Strategi otomatis | Saldo akhir dalam kredit | Minggu pertama teramati di level 5 | Catatan |
| --- | ---: | ---: | --- |
| Brand sendiri | 46.689–46.745 | 156 | 120 rilis, 30 botol 50 ml per rilis, harga 28, formula berulang tanpa upgrade |
| Kontrak house lokal | 64.300 | 472 | 120 kontrak |
| Private dan LIVE saja | 74.700 | Belum tercapai | Empat surat dan satu LIVE per bulan. Pemain tetap level 1 |
| Harga ekstrem | 135 | Belum tercapai | Harga 10.000. Tujuh rilis, 210 botol tersisa, nol penjualan, level 2 |
| Gabungan aktif | 608.613–609.879 | 40 | 239 rilis, 30 botol per rilis, kontrak, bespoke, riset dan upgrade |
| Beban tinggi | 803.737–808.864 | 26 | Gabungan dengan 100 botol per rilis dan semua trial tersedia dipakai |

Saldo mencakup modal awal. Strategi otomatis mengetahui target pesanan dan mengejar sebanyak mungkin aktivitas pada awal bulan. Angka ini mengungkap perilaku aturan game, tanpa memperkirakan pendapatan rata-rata pemain.

## Uji antarmuka dan batas pemeriksaan

- Pada viewport 320 × 640 dan 360 × 740, diperiksa Studio, lapisan, pergantian rak, label pendek Methyl DHJ, takaran 5 ml dan koreksi hingga 4,5 ml. Dialog konfirmasi penggantian isi formula sempat membuat sesi alat uji macet. Penyebab belum terisolasi. Di tab baru draft 4,5 ml tetap tersedia. Uji dilanjutkan dengan menghapus bahan lama terlebih dahulu.
- Pada layar yang lebih besar, Test Blend mempertahankan 3.500 kredit dan trial 0/1. Blend resmi memotong 9 kredit. Botol 03 bisa dipilih, 29 botol ditolak, dan 30 botol ukuran 100 ml seharga 55 kredit berhasil dirilis. Review organik tampil. Muat ulang Katalog mempertahankan harga dan jumlah. Pemberitahuan minggu kedua mencatat 18 botol terjual dan 990 kredit.
- Pemeriksaan browser lanjutan atas angka Katalog setelah penjualan, Private dan LIVE terhenti oleh batas penggunaan alat. Alur tersebut tercakup dalam pengujian otomatis. Uji layar kecil memakai viewport browser, tanpa pengukuran di HP fisik.
- Tes akses bahan menggunakan karakter level 5 dengan lab lengkap dan dana riset memadai. Semua 14 riset dapat diselesaikan dan 44 bahan dapat diakses. Pembelian akses berulang ditolak. Uji ini memeriksa prasyarat dan akses, bukan durasi bermain alami.

## Keputusan desain yang tetap terbuka

1. Bespoke menghasilkan uang tanpa XP. Uji XP untuk pemenuhan brief baru dan pengurangan hadiah untuk pengulangan sebelum mengubah laju perkembangan.
2. Jalur gabungan mencapai Master jauh lebih cepat daripada kontrak house lokal. Ukur waktu pemain sesungguhnya, pengulangan brief, dan kemudahan naik level sebelum menyesuaikan hadiah.
3. Produk berharga ekstrem melindungi brand dari bangkrut selama stok masih ada. Pertimbangkan opsi menghentikan produk setelah periode tanpa penjualan, dengan konsekuensi yang terlihat sebelum konfirmasi.

Belum ada perubahan hadiah, XP, tingkat kesulitan, atau harga terkunci setelah rilis. Formula tetap 20 ml. Rilis minimal 30 botol dengan pilihan 50 dan 100 ml. Bahan dan desain botol yang sudah terbuka tetap dapat dipakai berulang tanpa pembelian stok. Tidak ada batas produksi mingguan baru.
