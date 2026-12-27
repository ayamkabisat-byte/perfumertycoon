# v0.5 Business Economy & Production
All amounts are fictional credits and tuning assumptions, not industry data or actual perfumery prices. The UI can show a few simple numbers while preserving the detailed accounting in the simulation.

## Core loop
Trial -> choose formula -> quote HPP and cash required -> choose quantity, packaging and price -> produce -> advance week -> sell from stock -> review demand and profit -> choose restock/reprice/research/upgrade. Old products may revive when sold out; demand is not revenue until stock is sold.

## Economy
- Starting cash is 3,500 credits; the 16 starter material stocks are granted assets valued at catalog cost.
- Purchasing materials transfers cash to raw inventory value; consuming existing materials does **not** charge cash again.
- Trial expense = consumed raw inventory value + cash solvent and lab fee. Even rejected trials cost resources.
- Manufacture transfers raw material cost to finished inventory and spends cash for solvent and packaging. Packaging is acquired just in time; individual component stocks are not simulated.
- Quote: full HPP vs additional cash, raw shortages, buying cost, capacity, break-even units on batch manufacturing only and potential profit if all sold. Missing materials use nominal valuation as an estimate; quote again after buying. Quote does not guarantee demand.
- Sale: recognize revenue and weighted-average COGS from the **remaining** inventory, not historically produced units. Final unit clears rounding remainder. A zero-stock product retains the last informational unit cost.
- Gross profit = sales revenue - COGS. Net operating profit includes trial, research, promotion, facility upkeep and material liquidation gain/loss. Facility purchase is capital outflow, not an immediate P&L expense (no asset book/depreciation simulation yet). Ledger stores integer cents, inventory uses integer microliters. Public selectors return credits.
- Initial inventory and newly purchased materials have costs; raw stock liquidation returns 50% of carrying value, allowing players to free cash with a loss.
- No automatic borrowing, no negative cash. Unpaid weekly upkeep becomes arrears; cash is used to settle arrears on subsequent weekly ticks after sales. Lab upgrades blocked while overdue; downgrade one tier at a time to lower upkeep without a refund, after active research completes. Research unlocks and XP survive downgrades; production volumes and trial/release capabilities follow the current lab.
- Complete cash ledger and lifetime-since-opening profit; per-product profit is likewise since opening. Optional financeView(state, {fromWeek}) period filters apply to ledger-derived totals, not current inventory or lifetime product summaries. Legacy saves open a new accounting period with approximate existing inventory value; previously mischarged cash is not retroactively corrected.

## Capacity and discount
| Lab | Weekly capacity (50ml equivalents) | Upkeep/week |
|---|---:|---:|
| Home Industry | 40 | 0 |
| Artisan Studio | 80 | 4 |
| Commercial Workshop | 160 | 9 |
| Modern Laboratory | 320 | 18 |
| Advanced Atelier | 640 | 35 |

100ml uses two capacity units; launch and restock share the same facility quota; unused capacity does not roll forward. Production is immediate within the weekly quota (no aging or work-in-progress yet). One release per season at beginner remains independent of production volume. Small batch can conserve liquidity, large batches lower packaging cost (discount starts above 20, grows .1 percentage point per unit, max 10%). Business skill gives additional bounded packaging discount max 6%; combine multiplicatively. Neither discount modifies perfume quality.

## Pricing and markets
Price ceiling 10,000 credits is a guardrail, not a suggested selling price. Price targets anchored at 50ml; 100ml target is multiplied by 2^0.75 (~1.68). Segment-specific affordability conversion adds a quadratic premium penalty on top of perceived value; budget buyers penalize overprice more than artistic and collectors. No guaranteed best price: formula, target audience, trends, positioning, supply and hype all influence sales. Existing NPC bottles default to 50ml. No global inflation or supply shocks yet. Market, Joker and progression remain linked but independently scored.

## Engine interface
- quoteProduction(formula, options, state): HPP + funding, required stock, capacity and theoretical quote. Without state, nominal estimate only.
- financeView(state, {fromWeek}): cash, operating net profit, revenue, COGS, gross profit, raw and finished stock value, arrears, categories, product gross margins.
- facilityView(state): capacity used and remaining, upkeep.
- liquidateMaterial(state, id, ul); downgradeLab(state).
- Existing buyMaterial, runTrial, launch, restock, promote, startResearch, upgradeLab and advanceWeek post the accounting ledger. advanceWeek reports sale COGS/gross profit plus upkeep paid, expense and arrears.
- No cloud persistence, taxes, loans, payroll, supplier variability, or real inventory aging. Distinct artisan vs mass facility paths and real UI are future work. Recovery available with material liquidation and downgrade, but if cash and stock are exhausted the game can still become a failed business; no free money reset.

## Validation
npm test; npm run demo:economy (same seed and formula, 10 vs 40-unit batches, regular vs high price; rule-based replenishment); npm run demo:progression (104 weeks from fresh state; cautious upgrade reserve); npm run demo:sweep (20 seeds). The simulation scenarios are diagnostics, not predictions.
