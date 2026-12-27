# Dynamic Fragrance Market & Consumer Behavior — v0.3

All settings are fictional and subject to balancing. No live social media, external API, AI text generation, actual perfume/brand copies, or real-world demand forecasting.

## External factors
Six consumer segments: casual 30%, enthusiast 21%, collector 13%, hype 15%, budget 13%, artistic 8%. Each has purchasing sensitivity, novelty, mass/niche weighting, quality, hype and seasonal preference; each product tracks per-segment awareness, sentiment, rating fit and demand. Preferences shift seasonally in response to family trends and bounded random variation. Percentage shares and price targets are game assumptions.

Each of the 44 materials and 12 fragrance families maintains popularity, momentum, saturation, historical peak, bounded impulse, trend phase and temporary shock. Seasonal trend emergence is stochastic (one topic can gain multi-week momentum); release, social exposure, reviews, viral cascades and dupe launches can also push trends. Saturation reduces desirability; drift and decay prevent an endless exponential trend. Phases: Emerging, Rising, Peak, Saturation, Decline, Revival. Topic labels are heuristic, not mandatory state transitions.

## Influencer and media
Six original fictional personas: technical, hype, niche, budget, lifestyle, contrarian. Reviews use audience fit, quality, originality, performance and persona-specific modifiers; targeted segment exposure and credibility determine effects. Negative review can raise awareness while lowering sentiment. Paid PR does NOT guarantee a favorable review. Marketing actions deduct cash, limit the same channel per product per week, and target audiences. Community forum, social campaign, PR review and local bazaar are implemented; channel availability and costs need balancing.

## Rival and dupe system
Three original houses: Studio Meridian (designer), Atelier Noctilune (niche), Common Air (value). Seasonal release decisions use house style and market trend weights. Value house may create a modified formula inspired by a high-hype or high-demand original release (player or rival). The simulated dupe changes a material and checks facet similarity; a failed similarity gate becomes an original release. Similar lower-priced dupes apply bounded additional demand pressure to their source, especially budget segment. Rival sales are virtual, never credited to player. Full rival cash, inventory, adaptive release pricing and brand reputation progression are deferred.

## Joker and cascading effects
Existing rare discovery, controversial review and nostalgia revival continue. A review/Joker that creates enough attention opens a limited window for a probabilistic viral cascade; product-specific cooldowns, caps, one automatic media/Joker event per week prevent constant virality. A cascade can raise hype, push topic popularity, increase saturation and create opportunities for dupe launches. Seasonal rival and trend news are independent from the weekly media event cap. Awareness and sentiment are stored separately. No event changes original technical quality. Old releases remain eligible even without stock.

## Demand and fulfillment
Finite shared weekly audience budget, segmented by preferences. Products compete for demand intent based on price, segment fit, awareness, hype and substitutes. Fictional rival products share this pool. Out-of-stock or discontinued products retain discounted latent demand: unmet demand is not revenue or a count of unique consumers. Actual player sales are limited by stock. Unfulfilled demand is not reallocated to alternatives in v0.3. Player can reprice, discontinue while remaining stock sells, and restock/relaunch if money and ingredient stocks suffice; restock retains historical formula, does not consume a new release slot and updates cumulative average manufacturing unit cost.

Product recognition labels (Commercial Flop, Forgotten Release, Sleeper Hit, Cult Classic, Viral Sensation, Active) are dynamic; separate availability field indicates stock. These labels are initial heuristics, not definitive classifications.

## Sequence
1. Advance weekly clock and archive unused trials at season change.
2. Decay existing product awareness/hype/sentiment.
3. Seasonal rival releases, dupe choice and emerging topic shock.
4. At most one automatic Joker, viral cascade or organic review.
5. Apply trend momentum, decay and seasonal audience shifts.
6. Compute bounded demand by segment across products.
7. Update recognition labels, sell available player stock, log revenue and latent demand.
8. Save plain serializable state including RNG. JSON round-trip determinism tested. No Supabase or persistence UI yet.

## Testing and balancing
Run npm test, npm run demo:market and npm run demo:sweep. Tests include 10-year seeded simulation, negative review versus awareness, controlled causal revival and dupe, trend emergence, cost and stock, bounded total demand, JSON replay, and 1,000 scoring variants. The 20-seed five-year sweep is a diagnostic, not statistically calibrated odds. NPC catalog and event log currently grow over time; very long games need profiling, archival and log retention policy. Next: adjust prices/demand and introduce genuine experience progression, research and unlocks, then a playable browser interface.
