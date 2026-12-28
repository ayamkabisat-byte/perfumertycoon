import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,cp,symlink,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
test('UI shell drives real engine through trial, launch, sale, reviews, research and reload data',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'perfume-ui-'));
 const state=new Map(),handlers={},inputs={};
 let html='';
 const app={set innerHTML(s){html=s;},get innerHTML(){return html;},querySelector(){return null;},addEventListener(k,fn){handlers[k]=fn;}};
 const old={document:globalThis.document,window:globalThis.window,localStorage:globalThis.localStorage,confirm:globalThis.confirm};
 Object.assign(globalThis,{document:{querySelector:sel=>sel==='#app'?app:null,getElementById:id=>inputs[id]?{value:inputs[id]}:null},window:{scrollTo(){}},localStorage:{getItem:k=>state.get(k)??null,setItem:(k,v)=>state.set(k,v)},confirm:()=>true});
 try{
  await cp(resolve('web/app.mjs'),join(dir,'app.mjs'));await symlink(resolve('src'),join(dir,'src'),'dir');
  await import(pathToFileURL(join(dir,'app.mjs')));
  const click=(action,extra={})=>handlers.click({target:{closest:()=>({dataset:{action,...extra},disabled:false})}});
  const get=()=>JSON.parse(state.get('perfume-tycoon-v06'));
  const field=(f,value)=>handlers.input({target:{dataset:{field:f},value,matches:()=>true}});
  assert.match(html,/Home Industry/);assert.match(html,/data-testid="cash">3\.500</);assert.doesNotMatch(html,/data-testid="cash">3\.500,/);
  click('avatar-open');inputs['avatar-name']='Nose';click('avatar-preset',{index:'2'});click('avatar-save');assert.equal(get().avatar.name,'Nose');assert.equal(get().avatar.preset,2);assert.equal(get().game.cash,3500);
  click('nav',{tab:'production'});assert.match(html,/Pilih Bottle/);assert.match(html,/30 pilihan/);assert.match(html,/Bottle 50 · 02, terkunci Level 2/);assert.match(html,/Desain boleh dicoba sekarang/);assert.match(html,/Bot50.webp/);
  click('pack-select',{kind:'bottles',id:'bot50_03'});assert.equal(get().opts.components.bottles,'bot50_03');assert.match(html,/body-layer[^>]*background-position:50% 0%/);
  click('pack-tab',{kind:'caps'});assert.match(html,/15 pilihan/);assert.match(html,/Cap 02, terkunci Level 2/);click('pack-select',{kind:'caps',id:'metal'});assert.equal(get().opts.components.caps,'plastic');click('pack-select',{kind:'caps',id:'cap_03'});assert.equal(get().opts.components.caps,'cap_03');
  click('pack-tab',{kind:'labels'});assert.match(html,/6 pilihan/);click('pack-select',{kind:'labels',id:'none'});assert.equal(get().opts.components.labels,'none');assert.doesNotMatch(html,/art-sprite label-layer/);
  click('pack-tab',{kind:'sprayers'});assert.match(html,/layered-bottle uncapped/);assert.match(html,/Sprayer sementara/);assert.doesNotMatch(html,/art-sprite cap-layer/);click('pack-select',{kind:'sprayers',id:'fine'});assert.equal(get().opts.components.sprayers,'fine');click('pack-tab',{kind:'bottles'});assert.match(html,/art-sprite cap-layer/);click('nav',{tab:'lab'});
  assert.match(html,/v0.10.2/);assert.match(html,/data-tab="production"[^>]*>Production →/);assert.equal((html.match(/aria-label="Ingredient Tray"/g)||[]).length,1);assert.equal((html.match(/aria-label="Blend formula"/g)||[]).length,1);assert.equal((html.match(/data-action="practice"/g)||[]).length,1);assert.doesNotMatch(html,/data-action="add"|id="material-/);assert.equal((html.match(/class="ingredient-tile /g)||[]).length,6);assert.doesNotMatch(html,/class="ingredient-prop"/);assert.doesNotMatch(html,/class="trend-flag"/);
  click('tray-next');assert.match(html,/2\/3 · 16 bahan/);click('tray-prev');
  click('tray-locked');assert.match(html,/1\/8 · 44 bahan/);
  handlers.change({target:{value:'leather',matches:s=>s==='[data-tray-filter]'}});
  assert.match(html,/Terkunci: Leather Accord/);assert.match(html,/class="ingredient-tile locked/);
  click('ingredient-add',{id:'leather_accord'});assert.deepEqual(get().draft,[]);
  click('tray-locked');assert.match(html,/Belum ada bahan dalam family ini/);
  handlers.change({target:{value:'all',matches:s=>s==='[data-tray-filter]'}});
  click('ingredient-step',{ul:'2000'});click('ingredient-add',{id:'lemon'});assert.deepEqual(get().draft,[{id:'lemon',layer:'top',ul:2000}]);assert.match(html,/in-formula/);assert.match(html,/Kurangi Lemon EO 0,5 ml/);click('adjust',{id:'lemon',layer:'top',delta:'-500'});assert.equal(get().draft[0].ul,1500);click('ingredient-step',{ul:'500'});click('ingredient-add',{id:'lemon'});assert.equal(get().draft[0].ul,2000);
  click('ingredient-step',{ul:'5000'});click('ingredient-add',{id:'orange'});click('ingredient-add',{id:'orange'});click('ingredient-add',{id:'orange'});click('ingredient-add',{id:'orange'});
  assert.equal(get().draft.reduce((n,x)=>n+x.ul,0),17000);assert.match(html,/Sisa formula 3 ml/);
  click('clear-draft');click('layer',{layer:'base'});assert.match(html,/Komposisi formula.*Base notes/);assert.doesNotMatch(html,/id="material-/);click('layer',{layer:'top'});click('example');assert.match(html,/Formula siap/);assert.match(html,/aria-label="Blend formula">Blend</);const beforePractice=get().game;click('practice');assert.match(html,/Hasil Test Blend/);click('nav',{tab:'lab'});assert.deepEqual(get().game,beforePractice);click('trial');assert.equal(get().game.trials.length,1);assert.match(html,/reaction-bubble/);assert.match(html,/Trial sudah digunakan \(1\/1\)/);assert.match(html,/Pilih untuk produksi/);click('trial');assert.equal(get().game.trials.length,1);
  click('choose',{id:'T1'});field('name','First Light');field('quantity','12');field('price','30');click('launch');assert.match(html,/Review rilis produk/);assert.equal(get().game.products[0].launchReviews.length,3);click('release-close');assert.doesNotMatch(html,/role="dialog"/);
  assert.equal(get().game.products[0].stock,12);assert.equal(get().game.products[0].name,'First Light');assert.equal(get().game.products[0].components.bottles,'bot50_03');assert.equal(get().game.products[0].components.caps,'cap_03');click('nav',{tab:'lab'});click('example');assert.match(html,/Kuota rilis musim ini sudah habis/);assert.match(html,/aria-label="Test Blend tanpa biaya">Test Blend</);assert.equal((html.match(/data-action="practice"/g)||[]).length,1);const fullSeason=get().game;click('practice');assert.match(html,/Hasil Test Blend/);click('nav',{tab:'production'});assert.deepEqual(get().game,fullSeason);assert.match(html,/Pilih Bottle/);assert.match(html,/Kuota rilis musim ini habis/);click('nav',{tab:'lab'});click('trial');assert.equal(get().game.trials.length,1);
  click('week');assert.equal(get().game.week,1);assert.equal(get().game.products[0].sold+get().game.products[0].stock,12);
  click('nav',{tab:'catalog'});assert.match(html,/Riwayat penjualan mingguan/);assert.match(html,/Review rilis/);assert.doesNotMatch(html,/Ubah harga|Cek & restock|Promosikan|Discontinue/);
  const released=get().game;click('restock',{id:'P1'});click('reprice',{id:'P1'});click('promote',{id:'P1'});assert.deepEqual(get().game,released);
  assert.equal(get().game.products[0].price,30);assert.equal(get().game.products[0].unitsProduced,12);
  click('nav',{tab:'shop'});inputs['buy-lemon']='10';const before=get().game.inventory.lemon;click('buy',{id:'lemon'});assert.equal(get().game.inventory.lemon,before+10000);
  click('nav',{tab:'research'});click('research',{id:'olfactory_basics'});click('week');assert.ok(get().game.progression.completed.includes('olfactory_basics'));
  for(const tab of ['office','lab','shop','production','catalog','market','research']){click('nav',{tab});assert.equal(get().tab,tab);assert.ok(!html.includes('undefined ml'));}
  const snapshot=get();await import(pathToFileURL(join(dir,'app.mjs')).href+'?reload');assert.deepEqual(get().game,snapshot.game);assert.deepEqual(get().avatar,snapshot.avatar);
  const older={...snapshot,tab:'production',opts:{name:'Legacy design',quantity:10,price:30}};state.set('perfume-tycoon-v06',JSON.stringify(older));await import(pathToFileURL(join(dir,'app.mjs')).href+'?legacy');assert.match(html,/Pilih Bottle/);assert.match(html,/Legacy design/);assert.deepEqual(get().game,snapshot.game);assert.equal(get().opts.components.bottles,'basic50');
  const E=await import(pathToFileURL(resolve('src/engine.mjs')));
  const game=E.createGame(987);const legacy={...snapshot,game,tab:'production',draft:[{id:'lemon',layer:'top',ul:20000}],trialId:null,opts:{name:'Lemon Launch',quantity:20,price:30}};
  state.set('perfume-tycoon-v06',JSON.stringify(legacy));await import(pathToFileURL(join(dir,'app.mjs')).href+'?direct-release');
  assert.match(html,/Blend resmi \(1 trial\)/);assert.match(html,/Belum ada trial resmi/);
  click('trial');assert.equal(get().game.trials.length,1);assert.match(html,/Formula siap produksi/);assert.match(html,/Beli bahan &amp; rilis/);assert.doesNotMatch(html,/data-action="launch"[^>]*disabled/);
  const beforeRelease=get();click('launch');assert.equal(get().game.products.length,1);assert.equal(get().game.products[0].stock,20);assert.equal(get().game.inventory.lemon,0);assert.ok(get().game.cash<beforeRelease.game.cash);assert.match(html,/Review rilis produk/);

 }finally{Object.assign(globalThis,old);await rm(dir,{recursive:true,force:true});}
});
