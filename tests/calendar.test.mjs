import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.mjs';
const recipe=[{id:'lemon',ul:20000,layer:'top'}];
const options={name:'Printemps',volume:50,price:28,quantity:30,components:{bottles:'basic50',caps:'plastic',labels:'paper',sprayers:'basic',boxes:'none'}};
function ship(s){return E.launch(s,E.runTrial(s,recipe).id,options);}
function weeks(s,n){for(let i=0;i<n;i++)E.advanceWeek(s);}
test('52 weeks give 12 release months, four seasonal trend cycles, then January of the next game year',()=>{
 const s=E.createGame(2);
 for(let i=0;i<12;i++){
  const c=E.calendar(s);assert.equal(c.month,i+1);assert.equal(c.weekOfMonth,1);assert.equal(c.weeksInMonth,[4,4,5][i%3]);
  assert.equal(c.season,['Spring','Summer','Fall','Winter'][Math.floor(i/3)]);
  assert.equal(E.career(s).releases,1);ship(s);weeks(s,c.weeksInMonth-1);
  assert.equal(E.calendar(s).weeksUntilReset,1);assert.throws(()=>E.runTrial(s,recipe),/limit/);
  E.advanceWeek(s);assert.equal(s.releases,0);
 }
 assert.equal(s.week,52);assert.equal(s.products.length,12);assert.equal(E.calendar(s).year,2);assert.equal(E.calendar(s).month,1);
});
test('research opens a second release immediately and the next month receives exactly two slots',()=>{
 const s=E.createGame(),id='production_management';
 assert.ok(E.researchCatalog(s).find(n=>n.id===id).blockers.includes('first_release'));
 ship(s);const cash=s.cash,rp=s.progression.rp;E.startResearch(s,id);
 assert.equal(s.cash,cash-65);assert.equal(s.progression.rp,rp-12);
 weeks(s,1);assert.throws(()=>ship(s),/limit/);weeks(s,1);
 assert.equal(E.career(s).releases,2);ship(s);assert.throws(()=>ship(s),/limit/);
 weeks(s,2);assert.equal(s.releases,0);ship(s);weeks(s,1);ship(s);assert.equal(s.releases,2);assert.throws(()=>ship(s),/limit/);
});
test('monthly reset preserves the paid trial for the next project within the same season',()=>{
 const s=E.createGame();ship(s);E.startResearch(s,'production_management');weeks(s,3);
 const t=E.runTrial(s,recipe);weeks(s,1);assert.equal(t.status,'candidate');assert.equal(s.releases,0);
 assert.throws(()=>E.runTrial(s,recipe),/budget/);E.launch(s,t.id,options);weeks(s,1);ship(s);assert.equal(s.releases,2);
});
test('old seasonal saves only count the current month and preserve previously earned 2-release access',()=>{
 const s=E.createGame();ship(s);weeks(s,5);s.releases=1;delete s.releaseMonth;s.level=3;s.progression.labTier=3;
 E.syncReleaseMonth(s);assert.equal(s.releases,0);assert.equal(E.career(s).releases,2);
 ship(s);delete s.releaseMonth;E.syncReleaseMonth(s);assert.equal(s.releases,1);
 assert.equal(s.progression.completed.filter(k=>k==='production_management').length,1);
});

test('two home releases use separate weeks when only 10 units of capacity remain',()=>{
 const s=E.createGame();s.progression.completed.push('production_management');
 ship(s);
 const second=E.runTrial(s,recipe),before=structuredClone(s);
 assert.equal(E.facilityView(s).remaining,10);
 assert.throws(()=>E.launch(s,second.id,options),/capacity/);
 assert.deepEqual(s,before);
 weeks(s,1);E.launch(s,second.id,options);
 assert.equal(s.releases,2);assert.equal(s.products.length,2);
});
