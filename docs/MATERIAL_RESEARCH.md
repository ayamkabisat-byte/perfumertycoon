# Raw Material Database & Fragrance Scoring — v0.2

## Research and abstraction
Perfumery references inform qualitative odor families, relative evaporation/persistence, multiple facets and projection/diffusion. Numeric scores, price, availability, unlock levels, phase curves and affinities are fictional balancing settings, not supplier measurements or recommended concentrations. No real-world formulation, IFRA compliance or dermal-safety model is implied. A material unit is a virtual pre-prepared stock solution, not necessarily pure raw material.

- [IFF ingredient compendium methodology](https://www.iff.com/scent/fragrance-ingredients/compendium-about/) presents note impact in multiple phases. [NCBI perfumery overview](https://www.ncbi.nlm.nih.gov/books/NBK92802/) describes volatility and the overlapping development of notes. Model: phase-dependent weights; layer selection cannot physically rewrite a material.
- [dsm-firmenich Hedione](https://studio.dsm-firmenich.com/product/hedioner-pe-964898) distinguishes diffusion from perceived strength. [IFF Iso E Super](https://www.iff.com/scent/ingredients-compendium/iso-e-super/) supports woody/amber and multi-phase effects. Model: separate odor impact, diffusion and persistence.
- [IFF Galaxolide](https://www.iff.com/scent/ingredients-compendium/galaxolide-50-dpg/) describes clean, persistent musk; [Ambrox DL](https://studio.dsm-firmenich.com/product/ambroxr-dl-pe-909120) and [Cashmeran](https://www.iff.com/scent/ingredients-compendium/cashmeran/) illustrate different ambery/woody effects. Supplier names are references, not in-game brands.
- [Osmanthus absolute](https://studio.dsm-firmenich.com/product/osmanthus-abs-pe-969340) includes floral, fruit and leather facets. [Orris concrete](https://studio.dsm-firmenich.com/product/orris-cte-nat-15-irone-pe-950121) and [alpha irone](https://studio.dsm-firmenich.com/product/irone-alpha-pe-950324) illustrate why natural and synthetic interpretations can be distinct items.
- [Patchouli Indonesia](https://studio.dsm-firmenich.com/product/patchouli-indonesia-eo-cert-pe-970920), [labdanum](https://studio.dsm-firmenich.com/product/labdanum-res-pe-953642), [tonka](https://studio.dsm-firmenich.com/product/tonka-bean-abs-pe-988195) and [The Perfume Society oakmoss](https://perfumesociety.org/discover-perfume/an-introduction/ingredients/?letter=o) inform classic chypre/fougère-inspired profiles.
- [Smithsonian ambergris](https://ocean.si.edu/ocean-life/marine-mammals/mystery-ambergris) discusses the rare animal-derived ingredient and its perfumery history. The game currently uses fictional ambergris-style alternatives instead of encouraging real sourcing. Natural ambergris is not implemented. The rare oud item has a generic profile; regional differences are deferred.
- Additional per-material links in MATERIAL_SOURCES. An accord with a reference is an interpretation of a profile, NOT a reproduction of the supplier's blend; note profiles with null source are creative game design. General sources do not verify all species/extraction details or values.

## Catalog
44 material entries: 16 starting materials, 12 newly available at level 2, 10 at level 3, 3 at level 4, 3 at level 5. Natural materials, synthetic molecules and fictional accords are distinguished. Purchase is implemented at currently unlocked levels; XP-driven promotion and supplier reputation are deferred. Starter inventory has 0 stock for locked materials. Rare accords unlock earlier than genuine extracts. Hinoki and tea are fictional prepared accords.

## Scoring
- The formula input remains 20 ml reference concentrate in 0.5 ml increments, not a real recipe. Virtual ml and price are game units; trial consumption scales as before.
- Aggregate duplicate material across all declared layers before calculating odor; relative perception weights use sublinear dose and intensity. Splitting across layers does not change DNA.
- Blend facets with overlapping opening/heart/drydown weights using relative volatility and tenacity; normalize each phase. This is not headspace measurement or elapsed-hour prediction.
- Technical quality uses skill, gently weighted layer suitability, soft pair affinity and harshness. No fixed pyramid ratio, no compulsory number of ingredients, no rarity quality bonus. High impact and dominance can contribute harshness; several contrasting profiles remain valid.
- Originality is an initial heuristic based on novelty/rarity, facet contrast and diversity; matching against historical rival catalog is future work. High rarity alone is not enough to guarantee quality.
- Projection uses diffusion plus strength; longevity uses persistence; development measures facet changes and linearity is its complement.
- Profiles classify possible family/accord labels using facet signatures; they do not unlock or require preset formulas. Chypre-inspired uses citrus, moss and balsamic; fougère-inspired uses aromatic, gourmand/hay and wood. Classifier is approximate and does not define the historical accord precisely.
- Consumer fit stays in the market module, using the different segment preferences and seasonal fit. Polarization increases especially when niche acceptance greatly exceeds mass appeal; an unpopular-with-collectors safe scent does not automatically create controversy.
- No final balancing yet. Next steps: controlled scenario calibration, all-segment review simulation, trend causal feedback and NPC rivals.

## Regression coverage
Catalog integrity and source keys, locked materials, purchasing, phase change/normalization, splitting invariance, diffusion vs intensity, linear minimalism, segment divergence, accord detection and 1,000 generated formula score bounds. Existing economy, calendar and seeded event tests retained.
