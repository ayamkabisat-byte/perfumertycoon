// Only for headless demos/tests. Bypasses play to construct advanced scenario fixtures.
import {CAREER_TIERS,RESEARCH} from "./progression-config.mjs";
export function setupCareerFixture(s,level){
 const tier=CAREER_TIERS.find(t=>t.level===level);
 if(!tier)throw Error("Invalid fixture tier");
 s.level=level;s.progression.xp=tier.xp;s.progression.labTier=level;
 s.progression.completed=RESEARCH.filter(n=>n.level<=level&&n.lab<=level&&(n.id!=="production_management"||level>=3)).map(n=>n.id);
 return s;
}
