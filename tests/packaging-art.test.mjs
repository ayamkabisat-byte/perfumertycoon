import test from 'node:test';
import assert from 'node:assert/strict';
import {PACKAGING} from '../src/config.mjs';
import {PACKAGING_ART} from '../src/packaging-art.mjs';
import {createGame,packagingAccess} from '../src/engine.mjs';
import {statSync} from 'node:fs';
test('all 50 user-designed assets have unique registered atlas cells and valid packaging mappings',()=>{
 const expected={bottles:30,caps:15,labels:6};
 const mapped=Object.entries(expected).flatMap(([kind,n])=>{assert.equal(Object.keys(PACKAGING[kind]).length,n);return Object.values(PACKAGING[kind]).filter(i=>i.asset).map(i=>i.asset);});
 assert.equal(mapped.length,50);assert.equal(new Set(mapped).size,50);assert.equal(Object.keys(PACKAGING_ART).length,50);
 const cells=new Set();for(const asset of mapped){const a=PACKAGING_ART[asset];assert.ok(a);const key=[a.atlas,a.row,a.col].join(':');assert.ok(!cells.has(key));cells.add(key);assert.ok(a.row<a.rows&&a.col<a.cols);assert.ok(a.bounds.every(n=>n>=0&&n<=800));}
 for(const name of ['Bot50','Bot100','Cap','Label'])assert.ok(statSync(new URL('../web/assets/packaging/'+name+'.webp',import.meta.url)).size>0);
 const g=createGame();assert.ok(packagingAccess(g,'bottles','bot50_03'));assert.ok(!packagingAccess(g,'bottles','bot100_10'));assert.ok(!packagingAccess(g,'caps','cap_15'));
});
