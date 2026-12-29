# Business Economy & Production · v0.15.1

## Release rules

Each release requires a paid trial, an available monthly slot, an unlocked bottle and components, and enough cash to manufacture the batch. A player starts with one monthly slot. Manajemen Produksi opens a second slot, usable immediately in the same week. The old production counters are discarded when loading an earlier save.

- Each new batch contains at least 30 whole bottles of a single design. The player can produce any affordable quantity above that minimum. All 30 bottle designs unlock permanently by career level. Players can reuse them freely across products and batches without buying or managing empty bottles.
- New games start with 3,500 credits and access to 16 materials. Additional materials are unlocked and purchased once. Ingredients and solvent use one common production scale. Caps, sprayers, labels and boxes contribute to production cost. Bottle design retains its prestige effect and carries no charge.
- A trial is expensed immediately. Manufacturing transfers cash to the value of finished inventory. The player sets the price and quantity once. The market sells from available stock each week.
- The quote reports the batch cost, cash required, potential gross profit and break-even quantity. The player retains the risk of unsold stock.

- Sale: recognize revenue and weighted-average COGS from the **remaining** inventory, not historically produced units. Final unit clears rounding remainder. A zero-stock product retains the last informational unit cost.
- Gross profit = sales revenue - COGS. Net operating profit includes trial, research, promotion and facility upkeep. Facility purchase is capital outflow, not an immediate P&L expense (no asset book/depreciation simulation yet). Ledger stores integer cents, inventory uses integer microliters. Public selectors return credits.
- No automatic borrowing, no negative cash. Unpaid weekly upkeep becomes arrears; cash is used to settle arrears on subsequent weekly ticks after sales. Lab upgrades blocked while overdue; downgrade one tier at a time to lower upkeep without a refund, after active research completes. Research unlocks and XP survive downgrades; only trial limits follow the current lab.
- Complete cash ledger and lifetime-since-opening profit; per-product profit is likewise since opening. Optional financeView(state, {fromWeek}) period filters apply to ledger-derived totals, not current inventory or lifetime product summaries. Legacy saves open a new accounting period with approximate existing inventory value; previously mischarged cash is not retroactively corrected.

## Facility upkeep and discounts

| Lab | Upkeep per week |
|---|---:|
| Home Industry | 0 |
| Artisan Studio | 4 |
| Commercial Workshop | 9 |
| Modern Laboratory | 18 |
| Advanced Atelier | 35 |

Small batches can conserve liquidity, large batches lower packaging cost (discount starts above 20, grows .1 percentage point per unit, max 10%). Business skill gives additional bounded packaging discount max 6%; combine multiplicatively. Neither discount modifies perfume quality.

## Pricing and markets
Price ceiling 10,000 credits is a guardrail, not a suggested selling price. New designs share the same price targets. Previously released large products retain their legacy price multiplier to protect locked prices. Segment-specific affordability conversion adds a quadratic premium penalty on top of perceived value; budget buyers penalize overprice more than artistic and collectors. No guaranteed best price: formula, target audience, trends, positioning, supply and hype all influence sales. No global inflation or supply shocks yet. Market, Joker and progression remain linked but independently scored.

## Validation

Run `npm test`, `npm run build` and `npm run demo:progression`. The demo exercises 104 weeks of upgrades and releases. The economy demo also exercises the internal restock function, which is unavailable in the playable catalog.
