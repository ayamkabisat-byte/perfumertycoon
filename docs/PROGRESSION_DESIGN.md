# Experience, Research & Facilities — v0.4

Three distinct progression resources: experience (XP), research points (RP) and cash. No real-world credential or course claims; all values are gameplay balancing assumptions.

## Experience
| Career | Cumulative XP | Potential trials per project | Releases per season with suitable lab |
|---|---:|---:|---:|
| Beginner | 0 | 1 | 1 |
| Apprentice | 100 | 2 | 1 |
| Independent Perfumer | 300 | 3 | 2 |
| Professional Perfumer | 820 | 4 | 2 |
| Master Perfumer | 1750 | 5 | 2 |

XP is earned even if an evaluated formula is never launched. Novelty reward is comparing normalized physical material amounts with prior trials (not layer placement or naming): novel 28 XP / 10 RP, similar 14 / 5, repeat 8 / 2. Formula edits whose total variation distance is <=2.5% count as repeat; <16% similar. A failed launch attempt does not grant XP; successful launch gives 24 XP/6 RP. One-off sales milestones at 1/10/50/100 units give experience and RP; first use of each marketing channel for a product gives 4 XP/1 RP. Completed research gives 12 XP, no refund of RP. No passive XP from waiting or automatic viral bonus. These are initial rates; repeated trials remain limited by lab and season.

## Skill and material mastery
Separate practice counters for blending, olfactory, material knowledge and business. Blending experience plus equipment bonus affects evaluation of future trials (bounded); olfactory/knowledge unlock additional descriptive insights. Business practice is recorded now, while its deeper impact on economics/marketing is deferred. Mastery accumulates from one use per distinct material per trial (not per layer or volume), capped at 20; three uses expose basic descriptors, eight expose more detailed qualitative properties. Old product quality is immutable. Research and practice do not guarantee public praise.

## Lab facilities
| Lab | Minimum career level | Upgrade credits | Trial cap | Season release cap |
|---|---:|---:|---:|---:|
| Home Industry | 1 | 0 | 1 | 1 |
| Artisan Studio | 2 | 250 | 2 | 1 |
| Commercial Workshop | 3 | 650 | 3 | 2 |
| Modern Laboratory | 4 | 1400 | 4 | 2 |
| Advanced Atelier | 5 | 2600 | 5 | 2 |

Only sequential upgrades. Effective trial/release limit is the minimum of career and lab capacity. 100 ml available from career and lab tier 3; only EDP 20% remains in current engine. Facilities affect trial/release and volume, not yet production batch capacity or upkeep. Tier 5 currently generic; Artisan vs Mass Production branch is planned.

## Research tree
13 research projects; starter palette 16. Remaining 28 materials have exactly one research unlock. Each project requires level, lab, prior research, RP, credits and elapsed weeks; one active lab research slot; there is no reroll, duplicate reward, acceleration or automatic unlock by money. No cancellation/refund yet.
- Beginner: Olfactory Foundations (6 RP, 18 credits, 1 week).
- Apprentice: Blending Methods, Market Observation, four palette projects (Fresh & Aquatic, Tea & Woods, Floral/Mossy, Modern Aroma Molecules).
- Independent: Dark Woods & Leather, Avant-Garde, Natural Resins & Gourmands, Advanced Olfactory Analysis.
- Professional: Premium Floral Absolutes.
- Master: Rare Materials & Specialties.
See progression-config.mjs for prerequisites, material IDs and costs/durations (1–5 weeks). Completing research makes a material available for purchase, not free inventory; RP and cash must be available at start. Study is simultaneous with ordinary game time, not wall-clock time.

## Player-facing selectors
- progressionView: XP to next level, RP, title, facility, current capabilities, current project, completed research, number of materials.
- researchCatalog: statuses, blockers, project cost/duration, unlocked material IDs.
- materialInsight: simple material identity at start, facets and categorical character with research/mastery, further metrics later.
- trialFeedback: beginner reaction and qualitative projection/longevity; research reveals accords and harmony; advanced analysis diagnoses phases, quality and originality.
- marketResearchReport: after Market Observation, top note/family trends with phase and direction; no hidden Joker probabilities.
The raw scoring/market APIs remain developer-accessible. These selectors are meant for future UI, not a security boundary.

## Test and demo
npm run demo:progression starts a real new game, without preset XP or new cash; conservative policy launches at most one 15-bottle release per season, tries different formulas, researches as budget allows, and reserves cash before upgrades. At seed 2027 after 104 weeks: 984 XP, career level 4, lab tier 3, 11 research nodes complete, 38 of 44 materials unlocked, 8 launches and 518.81 credits remaining. Not an optimized business trajectory; research cost creates tradeoff with operating funds. XP thresholds tuned after early trial showed Master could arrive by year 2. Additional balancing needed across playstyles.

Previously v0.3 version-2 state migrates when initialized; retains legacy manually assigned career, lab access and research through that level. New game state version 3 starts at level 1; headless fixtures in dev-scenarios.mjs only serve tests/demos and are not used for natural progression. UI saves/Supabase are not implemented. Regression tests cover research tree coverage/acyclicity, gates, resource atomicity, duration and save replay, experience novelty, mastery, organic advancement, research insight and historic formula integrity.
