# Master Parameter Dictionary (draft)

Nilai statistik 0–100 kecuali disebutkan lain. Parameter input berbeda dari hasil turunan; jangan menghitung faktor sama dua kali. Harga dalam unit mata uang fiktif (credit), bukan rupiah. Takaran bahan adalah penyederhanaan game, bukan petunjuk produksi parfum nyata.

| Kelompok | Parameter | Jenis / update | Dampak | Visibilitas / fase |
|---|---|---|---|---|
| Internal - perfumer | XP, level, blending, creativity, material knowledge, business acumen, reputation | setelah trial/season | kemampuan, batas trial, unlock | terlihat; blending/level v0.1, lainnya P1 |
| Internal - ingredient | family, volatility, intensity, persistence, mass/niche preference, rarity, cost per ml | konfigurasi; harga eksternal nanti | komposisi aroma, biaya, performa, appeal | sebagian; v0.1 |
| Internal - relationship | pair affinity/clash, dominance, dosage | formula | harmony, harshness | sebagian; affinity v0.1, lainnya P1 |
| Internal - formulation | proportions, layers, concentration, technical quality, originality, longevity, projection, polarization | saat trial | profil produk | input terlihat; nilai evaluasi terbatas; v0.1 |
| Internal - production | volume, batch, bottle, cap, label, sprayer, box, defects, QC, capacity | launch / batch | HPP, stok, persepsi | biaya & stok terlihat; HPP v0.1, QC P1 |
| Internal - brand | cash, trust, prestige, awareness, loyalty, identity, marketing | transaksi/minggu | akses pasar, konversi | cash/awareness v0.1; lainnya P1 |
| External - consumers | segment size, note preferences, price sensitivity, novelty, quality, hype, seasonal preference | season | penilaian per segmen, demand | sebagian; v0.1 |
| External - trends | popularity, momentum, saturation, phase, duration, revival | season / week | market fit, fatigue | ringkasan; v0.1 note popularity |
| External - rivals | prestige, release cadence, DNA, price, market share, dupe activity | season | competition/trend pressure | P2 |
| External - media | reach, credibility, audience fit, sentiment, engagement, awareness decay | week | awareness & conversion terpisah | awareness v0.1; influencer network P2 |
| External - economy | season/weather, buying power, supply, inflation | season | demand, HPP | season v0.1; ekonomi P2 |
| Joker | base chance, trigger, weight, severity, duration, cooldown, cascade, persistent effects | week | discovery, viral, backlash, revival | event terlihat; peluang tersembunyi; discovery/controversy/revival v0.1 |
| Output | sales, revenue, margin, audience rating, stock, product status | week | feedback & next decision | sales/stock/status v0.1; awards P2 |

## Pemisahan hasil
Technical quality tetap setelah trial; consumer fit berubah dengan segmen. Awareness bukan sentiment. Sales dibatasi stok; demand tidak dibatasi stok. Originality dan polarization tidak otomatis buruk. Nilai marketing tidak mengubah kualitas blending.

## Update order
1. Validasi input dan stok; simpan formula serta biaya aktual trial.
2. Evaluasi dengan profil bahan dan interaksi, bukan sekadar banyaknya note.
3. Pada launch, kurangi biaya batch dan bahan secara atomik, buat record katalog.
4. Per minggu: awareness decay, tren saat pergantian musim, Joker berbobot dan cooldown, hitung demand per segmen dari kualitas + preferensi + situasi pasar, penjualan dibatasi stok, catat revenue dan event.
5. Simpan state, seed dan counter agar bisa direplay. No real-time timer.

## Joker
Discovery, controversial review, nostalgia revival. Hanya produk dengan kondisi yang sesuai eligible. Maksimum satu kejadian per minggu di seluruh katalog, cooldown empat minggu per produk, peluang per minggu rendah. Efek awareness dan sentiment terpisah; review negatif bisa meningkatkan perhatian. Produk stok nol tetap diperhitungkan sehingga demand yang tidak terpenuhi terlihat. v0.1 belum mengubah tren secara kausal dari event; itu milestone berikutnya.

## v0.2: additional implemented parameters
| Parameter | Definition | Scope |
|---|---|---|
| Material type / facets / unlockLevel | natural, molecule or fictional accord; multidimensional descriptors; access level | data |
| Diffusion vs intensity | projected reach vs relative odor strength | material |
| Perceived shares / phase facets | normalized effect by opening, heart and drydown | derived |
| Harmony, harshness, development, linearity | distinct qualitative gameplay metrics | derived |
| Dominance, originality, polarization | relative odor contribution and audience divergence | derived |
| Predicted accords | heuristic facet signatures, not recipes | derived |
| Material purchase | consumes credits; validates access and quantity | player economy |

See MATERIAL_RESEARCH.md for research limitations. XP unlock automation is still pending.

## v0.3: market model additions
- Each topic: popularity, momentum, saturation, peak, phase, impulse, shockWeeks, shockStrength.
- Each consumer segment: taste by fragrance family; per-product audience awareness, sentiment, fit, lastDemand. Segment weights and thresholds in config.
- Each product: hype, lastMedia, lastViral, lastJoker, peakDemand, recent demand/review history, unitsProduced, missed demand, availability, lifecycle, recognition status.
- Influencers: persona, reach, credibility, audience IDs, quality/novelty/performance preference; reviewed product can receive negative sentiment and positive awareness.
- Rivals: house style, reputation, price, skill, trend-follow, dupe propensity, fictional catalog and origin ID.
- Independent weekly market demand and fulfilled sales; stockout/discontinued discount. No phantom sales.
See MARKET_DESIGN.md for update order, caveats and scope.

## v0.4: progression
Career XP (cumulative threshold), RP (earned/spent), labTier (sequential paid unlock), skill practice counters, per-material mastery (0–20), completed research IDs and active research finishWeek. Trial novelty determines reward with diminishing returns; material availability requires level and nonstarter material's research node. Sales milestone and first-time per-product marketing logs prevent repeat reward. Research feedback selectors reveal more detail over time while simulation retains full hidden values. See PROGRESSION_DESIGN.md.

## v0.5: economy
- Raw carrying value, finished inventory value, ledger cash/income/expense (integer cents), opening baseline for legacy saves; sales COGS weighted on remaining stock.
- Cash required for production excludes previously purchased raw stock; full HPP includes it. Quotes include stock shortages, funding estimate, theoretical gross profit and shared weekly capacity.
- Facility capacity, upkeep, arrears, bulk and business-skill packaging discounts, liquidation rate; volume-adjusted price targets and segment-specific affordability conversion.
- Net operating profit excludes capital investment; no depreciation or taxes modeled. See ECONOMY_DESIGN.md.
