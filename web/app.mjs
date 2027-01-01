import {initJournal,journalEntries,journalEntry,recall} from './src/journal.mjs';
import {journalKey,journalPage,reveal,forecast} from './journal.mjs';
import {decodeSave,encodeSave} from './save.mjs';
import * as Private from './src/private.mjs';
import {envelope,inbox,receipt,privateHint,deskView,requestSheet} from './private.mjs';
import {feed,phoneKey,unread,liveTiles,liveSheet,liveHint,headline} from './buzz.mjs';
import * as Bespoke from './src/bespoke.mjs';
import {linePlayer} from './line.mjs';
import {categories as lookTabs,outfit,changeLook,dressingRoom,layers as outfitLayers,frames} from './wardrobe.mjs?v=0.19.0';
import {timeline,learningPanel,careerPage,careerKey,crisis,jobHint,jobSheet} from './career.mjs';
import {atmosphere,eyelids,studioMotion} from './ambience.mjs';
import {roomArt} from './rooms.mjs';
import {materialIcon,menuIcon} from './illustrations.mjs';
import {stirrer,moveMixer,solution} from './stirrer.mjs?v=0.16.0';
import {impression,expression,testScene,smell} from './blotter.mjs';
import * as E from './src/engine.mjs';
import {INGREDIENTS,PACKAGING,RULES} from './src/config.mjs';
import {INFLUENCERS} from './src/market-config.mjs';
import {LABS} from './src/progression-config.mjs';
import {PACKAGING_ART} from './src/packaging-art.mjs';

const line=linePlayer();
const KEY='perfume-tycoon-v06';
const tabs={journal:'Jurnal',letters:'Surat',private:'Private Bespoke',reply:'Balasan',buzz:'ScentBuzz',live:'Bespoke',jobs:'Karier',commission:'Kontrak',office:'Office',lab:'Laboratory',shop:'Material Shop',production:'Production',catalog:'Catalog',market:'Market',research:'R&D'};
const componentNames={plastic:'Plastic',metal:'Metal',none:'Tanpa',paper:'Paper',basic:'Basic',fine:'Fine'};
const categories={bottles:'Botol',caps:'Cap',labels:'Label',sprayers:'Sprayer',boxes:'Box'};
const layers={top:'Top notes',heart:'Heart notes',base:'Base notes'};
const defaults=()=>({name:'',volume:RULES.releaseSizes[0],quantity:RULES.minimumLaunchBottles,price:28,components:{bottles:'basic50',caps:'plastic',labels:'paper',sprayers:'basic',boxes:'none'}});
const avatarDefault=()=>outfit();
const fresh=()=>({avatar:avatarDefault(),game:E.createGame(Math.floor(Math.random()*2**32)),brand:'My Perfume House',draft:[],opts:defaults(),trialId:null,report:null,tab:'office'});
let data=fresh(),storageOK=true,notice='',error=false,activeLayer='top',avatarOpen=false,ingredientStep=1000,trayPage=0,trayFamily="all",showLocked=false,practiceResult=null,releaseReveal=null,activePack='bottles';
let lastSave=null,saveLock='',conflict=false;
try{
 lastSave=localStorage.getItem(KEY);
 if(lastSave!==null){
  const x=decodeSave(lastSave),g=x?.game;
  if(!g?.economy||!g.progression||!Array.isArray(g.trials)||!Array.isArray(g.products)||
     !Array.isArray(g.economy.ledger)||!Array.isArray(g.progression.completed)||!Number.isFinite(g.cash)||
     !Number.isSafeInteger(g.week)||!Array.isArray(x.draft)||!Object.hasOwn(tabs,x.tab))throw Error('Invalid save');
  E.materialCatalog(g);E.syncReleaseMonth(g);E.syncBusiness(g);initJournal(g);
  data=x;
 }
}catch{
 storageOK=false;saveLock='Save lama tidak bisa dibaca. Data asli tetap disimpan. Sesi sementara ini tidak akan tersimpan.';
}
// Merge optional fields from older saves without touching formulas, products, or progression.
const oldOpts=data.opts??{};
data.opts={...defaults(),...oldOpts,name:typeof oldOpts.name==='string'?oldOpts.name:'',components:{...defaults().components,...(oldOpts.components??{})}};
// Unsized releases used the same ingredient and solvent quantities as 50 ml.
if(!RULES.releaseSizes.includes(data.opts.volume))data.opts.volume=defaults().volume;
for(const product of data.game.products)product.volume??=RULES.releaseSizes[0];
for(const key of ['quantity','price'])if(!Number.isFinite(data.opts[key]))data.opts[key]=defaults()[key];
// Migrate only the editable quantity. Already launched stock stays untouched.
if(data.opts.quantity<RULES.minimumLaunchBottles)data.opts.quantity=RULES.minimumLaunchBottles;
data.brand=typeof data.brand==='string'?data.brand:'My Perfume House';
data.avatar=outfit(data.avatar);
const G=()=>data.game;
E.migrateClients(G());
E.jobBoard(G());
if(data.tab==='commission'&&!G().jobs.active)data.tab='jobs';
let journalFrom='office',journalFilter='all',journalFocus=null,discoveries=[];
let buzzIndex=0,buzzFrom='office',letterPreview=null;
if(data.tab==='live'&&!G().bespoke?.active)data.tab='buzz';
if(data.tab==='live')activeLayer='heart';
const live=()=>data.tab==='live'?G().bespoke?.active:null;
const personal=()=>data.tab==='private'?Private.current(G(),data.privateKind):null;
const reply=()=>Private.letters(G()).find(o=>o.kind===data.privateKind&&o.receipt);
if(data.tab==='private'&&!personal()||data.tab==='reply'&&!reply())data.tab='letters';
const client=()=>personal()??live()??(data.tab==='commission'?G().jobs.active:null);
const desk=()=>client()??data;
const rack=()=>data.tab==='commission'?E.jobMaterials(G()):E.availableMaterials(G());
const weekMs=12000;
let elapsed=0,lastTick=null,overrideTab=null;
let waiting=false,catalogPage=0;
const catalogSize=6;
// A temporary 4x run ends at the first available slot, including research
// finishing in the middle of a month. The player's usual speed is unchanged.
function weeksForSlot(){
 const job=G().progression.active;
 const reset=E.calendar(G()).weeksUntilReset;
 return job?.id==='production_management'?Math.min(reset,job.finishWeek-G().week):reset;
}
function waitButton(weeks){
 return btn(waiting?'Hentikan 4×':'Tunggu '+weeks+' minggu · 4×','wait-slot','','secondary');
}
function stopWait(){
 if(!waiting)return;
 waiting=false;overrideTab=null;lastTick=null;
}
function toggleWait(){
 if(waiting){stopWait();clockSettings().paused=true;}
 else{
  if(G().releases<E.career(G()).releases)return;
  waiting=true;overrideTab=data.tab;
 }
 lastTick=null;setNotice('');render();save();
}
function clockSettings(){
 if(!data.clock||typeof data.clock!=='object')data.clock={paused:false,speed:1};
 if(![1,2,4].includes(data.clock.speed))data.clock.speed=1;
 return data.clock;
}
function editing(){
 return !!client()||['journal','letters','reply','buzz'].includes(data.tab)||data.tab==='jobs'||(data.tab==='lab'||data.tab==='production')&&G().releases<E.career(G()).releases;
}
function isHeld(){
 return conflict||!storageOK&&!saveLock||line.active||!!roomPreview||!!labPanel||document.hidden||avatarOpen||releaseReveal||document.activeElement?.matches?.('input,select,textarea')||
  (editing()&&overrideTab!==data.tab);
}
function clockBar(cal){
 const clock=clockSettings(),held=editing()&&overrideTab!==data.tab;
 const stopped=(clock.paused&&!waiting)||held;
 return `<footer class="footer clock-bar">
 ${btn('Studio','nav','data-tab="office"','home-key')}
 <div class="clock-data"><b>Bulan ${cal.month} · Minggu ${cal.weekOfMonth}/${cal.weeksInMonth}</b><small>${G().releases}/${E.career(G()).releases} rilis · <span id="clock-state">${clock.paused&&!waiting?'Jeda':held?'Edit':'Auto'}</span></small><div class="week-track"><i id="week-progress" style="width:${100*elapsed/weekMs}%"></i></div></div>
 ${btn(stopped?'▶':'Ⅱ','clock-toggle',`aria-label="${stopped?'Jalankan waktu':'Jeda waktu'}"`,'time-key')}
 ${btn((waiting?4:clock.speed)+'×','clock-speed',`aria-label="Kecepatan waktu ${waiting?4:clock.speed} kali"`,'time-key')}
 </footer>`;
}
function monthLimit(){
 const limit=E.career(G()).releases;
 return 'Kuota rilis bulan ini habis ('+G().releases+'/'+limit+'). Slot baru dalam '+weeksForSlot()+' minggu.'+
  (limit===1&&G().progression.active?.id!=='production_management'?' Riset Manajemen Produksi di R&D untuk 2 rilis per bulan.':'');
}
const pendingSeasonEnd=()=>E.calendar(G()).weekOfSeason===RULES.weeksPerSeason&&candidates().length>0;
function nextWeek(manual=false){
 if(pendingSeasonEnd()){
  if(!manual){
   stopWait();clockSettings().paused=true;elapsed=0;
   setNotice('Musim segera berganti. Rilis trial yang tersisa atau tekan ▶ untuk mengarsipkannya.');
   render();save();return;
  }
  if(!confirm('Musim akan berganti dan trial yang belum dirilis akan diarsipkan. Lanjut?'))return;
 }
 elapsed=manual?0:Math.max(0,elapsed-weekMs);
 mutate(()=>{
  const prev=G().releaseMonth,from=G().events.length;
  data.report=E.advanceWeek(G());
  if(prev!==G().releaseMonth)letterPreview=null;
  if(data.tab==='private'&&!personal()||data.tab==='live'&&!live()){
   data.tab=data.tab==='private'?'letters':'buzz';labPanel='';overrideTab=null;
   trayFamily='all';trayPage=0;showLocked=false;practiceResult=null;
  }
  if(data.report.jobs.expired&&data.tab==='commission'){data.tab='jobs';labPanel='';overrideTab=null;}
  if(data.tab==='reply'&&!reply())data.tab='letters';
  if(prev!==G().releaseMonth||data.report.research?.id==='production_management')overrideTab=null;
  if(waiting&&editing())stopWait();
  if(!candidates().length)data.trialId=null;
  const breaking=G().events.slice(from).reverse().find(e=>headline(e)&&
    (G().products.some(p=>p.id===e.productId||p.id===e.sourceId)||e.type==='trend_emergence'));
  return {...data.report,breaking};
 },r=>{
  if(r.jobs.change==='bankrupt')return 'Brand bangkrut. Buka Studio → Karier untuk mengambil kontrak.';
  if(r.jobs.change==='reopened')return 'Modal pulih. Brand kembali beroperasi.';
  if(r.expiredClients.length){
   const lost=r.expiredClients.reduce((sum,x)=>sum-x.change,0);
   return r.expiredClients.length+' pesanan kedaluwarsa · '+(lost?'−'+lost+' reputasi':'Reputasi tetap')+'. Lihat Karier.';
  }
  const last=E.deadlines(G()).filter(d=>d.left===1);
  if(last.length)return 'Minggu terakhir · '+last.map(x=>x.house??'Bespoke').join(', ')+'. Lihat Studio.';
  if(r.jobs.expired)return 'Tenggat '+r.jobs.expired+' terlewat. Lihat Karier.';
  if(r.jobs.offer)return 'Surat dari '+r.jobs.offer+' · Buka Studio → Karier.';
  if(r.research?.id==='production_management')return 'Manajemen Produksi selesai. Kuota naik menjadi 2 rilis per bulan.';
  if(r.research)return 'Riset selesai · '+(E.researchCatalog(G()).find(x=>x.id===r.research.id)?.name??pretty(r.research.id));
  if(r.breaking)return 'ScentBuzz · '+headline(r.breaking)+' · Buka Pasar';
  if(r.calendar.weekOfMonth===1)return 'Bulan '+r.calendar.month+' dimulai · Kuota rilis tersedia lagi.';
  const sold=r.results.reduce((n,x)=>n+x.sold,0);
  return sold?sold+' botol terjual · '+money(r.results.reduce((n,x)=>n+x.revenue,0))+' kredit':'';
 });
}
function clockTick(){
 const clock=clockSettings(),now=window.performance.now();
 const delta=lastTick===null?0:Math.max(0,Math.min(1000,now-lastTick));lastTick=now;
 const state=app.querySelector('#clock-state');
 const held=isHeld();
 if(state){const label=clock.paused&&!waiting?'Jeda':held?(editing()?'Edit':'Jeda'):'Auto';if(state.textContent!==label)state.textContent=label;}
 if(clock.paused&&!waiting||held)return;
 elapsed+=delta*(waiting?4:clock.speed);
 if(elapsed>=weekMs){nextWeek();return;}
 const bar=app.querySelector('#week-progress');if(bar)bar.style.width=100*elapsed/weekMs+'%';
}

E.materialCatalog(G()); // migrate old raw inventory before autosave
const app=document.querySelector('#app');
const mountMotion=studioMotion(app);
const money=n=>Math.round(Number(n)).toLocaleString('id-ID');
const num=n=>Number(n).toLocaleString('id-ID',{maximumFractionDigits:2});
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const pretty=s=>String(s??'').replaceAll('_',' ').replace(/\b\w/g,x=>x.toUpperCase());
const name=id=>INGREDIENTS[id]?.name??pretty(id);
const disabled=b=>b?' disabled':'';
const metric=(label,value,loss=false)=>`<div class="metric">${esc(label)}<b class="${loss?'loss':''}">${esc(value)}</b></div>`;
const pill=(v,kind='')=>`<span class="pill ${kind}">${esc(v)}</span>`;
const btn=(label,action,attrs='',cls='',off=false)=>`<button type="button" class="${cls}" data-action="${action}" ${attrs}${disabled(off)}>${esc(label)}</button>`;
const select=(items,selected,attrs)=>`<select ${attrs}>${items.map(([v,l])=>`<option value="${esc(v)}"${String(v)===String(selected)?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
const head=(h,p)=>`<div class="pagehead"><div><h2>${h}</h2>${p?'<p>'+p+'</p>':''}</div></div>`;
const seasonKey=()=>Math.floor(G().week/RULES.weeksPerSeason);
const candidates=()=>G().trials.filter(t=>t.status==='candidate'&&t.season===seasonKey()&&t.project===G().releases);
const selectedTrial=()=>candidates().find(t=>t.id===data.trialId)??candidates().at(-1);
function storageWarning(){
 const warning=app.querySelector('#storage-warning');
 if(warning){
  warning.hidden=storageOK;
  warning.textContent=storageOK?'':saveLock||'Progres belum tersimpan. Waktu dijeda. Jangan tutup tab ini. ';
  if(!storageOK&&!saveLock)warning.insertAdjacentHTML?.('beforeend',btn('Coba simpan lagi','retry-save','','secondary small'));
 }
}
function currentSave(){
 if(conflict)return false;
 if(saveLock)return true;
 try{
  if(localStorage.getItem(KEY)!==lastSave){
   conflict=true;saveLock='Progres sudah berubah di tab lain. Muat ulang untuk mengambil save terbaru. Perubahan di tab ini tidak tersimpan.';
   storageOK=false;storageWarning();return false;
  }
 }catch{storageOK=false;storageWarning();return false;}
 return true;
}
window.addEventListener?.('storage',event=>{
 if((event.key===KEY||event.key===null)&&!currentSave()&&conflict)render();
});
function save(){
 if(saveLock||!currentSave())return;
 try{
  let next=encodeSave(data);
  if(next!==lastSave){
   try{localStorage.setItem(KEY,next);}
   catch(err){
    if(err.name!=='QuotaExceededError')throw err;
    const smaller=encodeSave(data,true);
    if(smaller.length>=next.length)throw err;
    localStorage.setItem(KEY,smaller);next=smaller;
   }
  }
  lastSave=next;storageOK=true;
 }catch{storageOK=false;}finally{storageWarning();}
}
function setNotice(t,isError=false){discoveries=[];notice=t;error=isError;}
function go(tab){
 letterPreview=null;
 if(client()&&tab!=='commission'){trayFamily='all';showLocked=false;trayPage=0;}
 stopWait();const prev=data.tab;labPanel='';if(tab==='production'&&prev!=='production')productionStep='design';overrideTab=null;lastTick=null;
 try{data.tab=tab;render({resetScroll:true});save();}
 catch(e){data.tab=prev;setNotice('Menu tidak dapat dibuka. '+e.message,true);render();}
}
function mutate(fn,msg){
 if(!currentSave()){setNotice('Periksa status penyimpanan.',true);render();return;}
 const before=structuredClone(data);
 try{
  const result=fn();
  setNotice(typeof msg==='function'?msg(result):msg);
  discoveries=journalEntries(data.game).filter(x=>x.learning&&!journalEntry(before.game,x.id)?.learning).map(x=>x.id);
  render({resetScroll:before.tab!==data.tab});save();
 }catch(e){data=before;releaseReveal=null;setNotice(e.message,true);render();}
}
function artSprite(asset,cls='',thumb=false){
 const a=PACKAGING_ART[asset];if(!a)return '';
 const [x,y,w,h]=a.bounds,scale=.86*800/Math.max(w-x,h-y);
 const tx=(400-(x+w)/2)/800*scale*100,ty=(400-(y+h)/2)/800*scale*100;
 return `<span class="art-sprite ${cls}" style="background-image:url('./assets/packaging/${a.atlas}.webp');background-size:${a.cols*100}% ${a.rows*100}%;background-position:${a.cols===1?0:a.col/(a.cols-1)*100}% ${a.rows===1?0:a.row/(a.rows-1)*100}%;${thumb?`transform:translate(${tx}%,${ty}%) scale(${scale});`:''}" aria-hidden="true"></span>`;
}
function bottle(p){
 const c=p.components??data.opts.components,isDraft=p===data.opts,uncapped=isDraft&&activePack==='sprayers';
 const body=PACKAGING.bottles[c.bottles]?.asset??'Bot50_01',cap=PACKAGING.caps[c.caps]?.asset??'Cap_01',label=PACKAGING.labels[c.labels]?.asset;
 return `<div class="layered-bottle ${uncapped?'uncapped':''}" aria-label="Pratinjau botol ${esc(p.name||'Untitled')}">
 ${artSprite(body,'body-layer')}<span class="sprayer-layer ${c.sprayers==='fine'?'fine':''}" aria-hidden="true"></span>
 ${uncapped?'':artSprite(cap,'cap-layer')}${label?artSprite(label,'label-layer'):''}
 <div class="printed-name ${['Label_003','Label_005'].includes(label)?'light-ink':''}" id="${isDraft?'bottle-preview-label':''}">${esc(data.brand.slice(0,35))}<br><b>${esc((p.name||'Untitled').slice(0,35))}</b></div></div>`;
}
const packTabs={bottles:'Botol',caps:'Cap',labels:'Label',sprayers:'Sprayer'};
function packagingPicker(o){
 const kind=activePack,items=PACKAGING[kind],chosen=o.components[kind];
 return `<section class="pack-picker"><div class="pack-tabs" role="group" aria-label="Komponen desain">${Object.entries(packTabs).map(([id,label])=>btn(label,'pack-tab',`data-kind="${id}" aria-pressed="${kind===id}"`,kind===id?'active':'secondary')).join('')}</div>
 <div class="between pack-heading"><h3>Pilih ${packTabs[kind]}</h3><span>${Object.keys(items).length} pilihan</span></div>
 <div class="pack-carousel" data-kind="${kind}" aria-label="Pilihan ${packTabs[kind]} yang dapat digeser">${Object.entries(items).map(([id,item])=>{
 const unlocked=E.packagingAccess(G(),kind,id),selected=chosen===id;
 const reason='Level '+(item.unlockLevel??1);
 const title=item.name??componentNames[id]??id;
 return `<button type="button" class="pack-tile ${selected?'selected':''} ${unlocked?'':'locked'}" data-action="pack-select" data-kind="${kind}" data-id="${id}" aria-pressed="${selected}" aria-label="${esc(title)}${unlocked?'':', terkunci '+reason}"${disabled(!unlocked)}><span class="art-thumb" aria-hidden="true">${item.asset?artSprite(item.asset,'',true):kind==='sprayers'?`<span class="sprayer-thumb ${id==='fine'?'fine':''}"></span>`:'<span class="no-label">—</span>'}</span><strong>${esc(title)}</strong><small>${!unlocked?'🔒 '+reason:kind==='bottles'?'Bebas pakai':money(item.cost*10)+' /10 pcs'}</small></button>`;
 }).join('')}</div>
 <div class="pack-arrows">${btn('‹','pack-scroll','data-dir="-1" aria-label="Pilihan sebelumnya"','secondary small')}<span>Geser untuk memilih</span>${btn('›','pack-scroll','data-dir="1" aria-label="Pilihan selanjutnya"','secondary small')}</div>
 ${kind==='sprayers'?'<p class="tray-hint">Sprayer sementara; ilustrasi asli menyusul.</p>':''}</section>`;
}
function eventText(e){const p=G().products.find(p=>p.id===e.productId)??G().market?.rivals?.find(p=>p.id===e.productId);const product=p?.name??e.productId??'';if(e.type==='bespoke_live')return '<div class="news"><strong>LIVE · '+esc(e.title)+'</strong><p>'+esc(e.customer)+' · '+e.fee+' kredit</p></div>';const labels={bankrupt:'Brand bangkrut',reopened:'Brand kembali beroperasi',trend_emergence:'Tren baru mulai muncul',viral_release:'Produk viral',viral_revival:'Comeback viral',rival_dupe:'Kompetitor membuat dupe',rival_launch:'Kompetitor merilis parfum',rival_release:'Kompetitor merilis parfum',career_level_up:'Karier naik level',research_completed:'Riset selesai',research_started:'Riset dimulai',lab_upgraded:'Fasilitas ditingkatkan',lab_downgraded:'Fasilitas diturunkan',launch_review:'Review organik saat rilis',influencer_review:'Ulasan influencer',pr_review:'Ulasan PR',campaign:'Kampanye marketing',joker:'Kejadian tak terduga'};return `<div class="news"><strong>${esc(labels[e.type]??pretty(e.type))}${product?' · '+esc(product):''}</strong><p>Minggu ${e.week}${e.topicId?' · '+esc(name(e.topicId)):''}${e.researchId?' · '+esc(pretty(e.researchId)):''}${e.reviewer?' · '+esc(pretty(e.reviewer)):''}${e.score!==undefined?' · Skor '+reviewScore(e.score)+'/10':''}${e.negative||e.sentiment<0?' · Sentimen negatif':''}</p></div>`;}
function report(){
 const r=data.report;if(!r)return '';
 const selling=r.results.filter(x=>x.sold>0||x.stock>0);
 return `<section class="card"><div class="between"><h3>Penjualan minggu ini</h3>${pill(r.calendar.month?'Bulan '+r.calendar.month+' · M'+r.calendar.weekOfMonth:r.calendar.season+' '+r.calendar.weekOfSeason)}</div><div class="metrics">${metric('Terjual',num(r.results.reduce((n,p)=>n+p.sold,0))+' botol')}${metric('Omzet',money(r.results.reduce((n,p)=>n+p.revenue,0)))}</div>${selling.length?`<table class="table"><thead><tr><th>Produk</th><th>Terjual</th><th>Sisa stok</th><th>Omzet</th></tr></thead><tbody>${selling.map(x=>`<tr><td>${esc(G().products.find(p=>p.id===x.productId)?.name??x.productId)}</td><td>${x.sold}</td><td>${x.stock}</td><td>${money(x.revenue)}</td></tr>`).join('')}</tbody></table>`:'<p>Tidak ada batch yang tersedia untuk dijual minggu ini.</p>'}${r.event?eventText(r.event):''}${r.research?`<p>Riset selesai: ${esc(pretty(r.research.id))}.</p>`:''}${r.jobs?.royalties?'<p>Royalti minggu ini +'+money(r.jobs.royalties)+' kredit.</p>':''}${r.upkeep.cashPaid?`<p>Biaya fasilitas dibayar: ${money(r.upkeep.cashPaid)} kredit.</p>`:''}</section>`;
}
function avatarSprite(look=data.avatar,extra='',mood=''){
 const index=look.preset,col=index%2,row=Math.floor(index/2),art=outfitLayers(look);
 return `<span class="avatar-sprite ${extra}" ${art?'data-tailored':''} style="--avatar-x:${col*100}%;--avatar-y:${row*100}%" aria-hidden="true">${art}${extra==='awake'?eyelids(index):''}${mood?expression(index,mood):''}${frames(look)}</span>`;
}
const families={citrus:'#d9b657',aromatic:'#789e72',floral:'#bd8fa2',tea:'#8caa75',woody:'#ad8052',gourmand:'#b6754f',musk:'#bbb9aa',amber:'#c28a44',aquatic:'#78aeb3',leather:'#866850',animalic:'#a68969',earthy:'#87936c'};
const typeLabels={natural:'Natural',accord:'Accord',molecule:'Molecule'};

let labPanel='',productionStep='design',draftLook,lookTab='preset';
const layerTotal=layer=>desk().draft.filter(x=>x.layer===layer).reduce((sum,x)=>sum+x.ul,0);
const shortNames={clary_sage:'Clary Sage',ambergris_molecule:'Ambergris',labdanum_resinoid:'Labdanum',osmanthus_absolute:'Osmanthus Abs.',ambrette_absolute:'Ambrette',tonka_absolute:'Tonka Bean',methyl_dihydrojasmonate:'Methyl DHJ',woody_amber_molecule:'Woody Amber'};
function ingredientTray(available,total,state){
 const unlocked=new Set(available.map(m=>m.id));
 const pool=(showLocked?Object.values(INGREDIENTS):available).filter(m=>trayFamily==='all'||m.family===trayFamily);
 const ideal={top:85,heart:50,base:15}[activeLayer];
 const pick=live()&&({heart:live().lead,base:live().base,top:total>=10000?live().vote:null})[activeLayer];
 const ideas=personal()?Private.suggest(personal(),activeLayer):[];
 const priority=id=>ideas.includes(id)&&unlocked.has(id)?3:id===pick?2:client()&&[client().lead,client().base].includes(id)?1:0;
 pool.sort((a,b)=>priority(b.id)-priority(a.id)||Number(unlocked.has(b.id))-Number(unlocked.has(a.id))||Math.abs(a.volatility-ideal)-Math.abs(b.volatility-ideal));
 const pages=Math.max(1,Math.ceil(pool.length/6));trayPage=Math.min(trayPage,pages-1);
 const trends=G().progression.completed.includes('market_observation')?new Set(E.marketResearchReport(G()).topNotes.filter(t=>t.direction==='Rising'||t.popularity==='High').map(t=>t.id)):new Set();
 const tile=m=>{
  const locked=!unlocked.has(m.id),qty=desk().draft.find(x=>x.id===m.id&&x.layer===activeLayer)?.ul??0;
  const off=locked||total+ingredientStep>20000;
  const title=shortNames[m.id]??m.name.replace(/ (Accord|Molecule|EO)$/,'');
  const info=m.name+' · '+typeLabels[m.type]+' · '+(client()?'Ditanggung klien':money(m.cost*10)+' kredit / 10 ml');
  return `<button type="button" class="ingredient-tile ${locked?'locked':''} ${qty?'in-formula':''}" style="--family:${families[m.family]??'#b4a17b'}" data-action="ingredient-add" data-id="${m.id}" title="${esc(info)}" aria-label="${locked?'Terkunci: '+esc(m.name):'Tambahkan '+esc(m.name)+' '+num(ingredientStep/1000)+' ml'}" ${disabled(off)}>
    <span class="tile-icon" aria-hidden="true">${materialIcon(m)}</span><strong>${esc(title)}</strong>
    ${locked?'<span class="corner">🔒</span>':qty?`<span class="corner">${num(qty/1000)} ml</span>`:trends.has(m.id)?'<span class="trend-flag">↗ Tren</span>':''}
  </button>`;
 };
 const hint=personal()?state.message:live()?liveHint(live()):client()?jobHint(client()):state.code==='volume'?(total+ingredientStep>20000?'Sisa '+num((20000-total)/1000)+' ml · Pilih takaran lebih kecil':total?'Sisa formula '+num((20000-total)/1000)+' ml · Ketuk Formula untuk mengedit':'Pilih takaran, lalu ketuk bahan hingga 20 ml.')
  :state.risk?state.message:state.code==='ready'?'Formula siap · Blend 1 trial · '+money(E.quoteTrial(desk().draft).cashCost)+' kredit'
  :state.code==='trial'?(candidates().length<E.career(G()).trials?state.message:'Trial sudah digunakan ('+candidates().length+'/'+E.career(G()).trials+'). Pilih hasilnya.')
  :state.code==='month'?'Kuota rilis bulan ini habis · Slot baru dalam '+weeksForSlot()+' minggu.'
  :state.code==='locked'?'Bahan terkunci · Cek Inventory':state.message;
 return `<section class="mix-rack" aria-label="Ingredient Tray">
 <div class="note-tabs" role="group" aria-label="Bagian formula">${Object.keys(layers).map(layer=>`<button data-action="layer" data-layer="${layer}" aria-pressed="${activeLayer===layer}">${pretty(layer)} <span>${num(layerTotal(layer)/1000)} ml</span></button>`).join('')}</div>
 <div class="rack-tools">
 ${btn('‹','tray-prev','aria-label="Bahan sebelumnya"','',trayPage===0)}
 <select data-tray-filter aria-label="Fragrance family"><option value="all">Semua aroma</option>${Object.keys(families).map(f=>`<option value="${f}" ${trayFamily===f?'selected':''}>${pretty(f)}</option>`).join('')}</select>
 ${btn(showLocked?'Semua':client()?'Proyek':'Milikku','tray-locked',`aria-pressed="${showLocked}" aria-label="Tampilkan bahan terkunci"`,'lock-key')}
 <span aria-live="polite">${trayPage+1}/${pages}<span class="sr-only"> · ${pool.length} bahan</span></span>
 ${btn('›','tray-next','aria-label="Bahan selanjutnya"','',trayPage>=pages-1)}</div>
 <div class="ingredient-grid">${pool.slice(trayPage*6,trayPage*6+6).map(tile).join('')||'<p class="tray-empty">Belum ada bahan dalam family ini. Pilih Semua aroma atau tampilkan semua bahan.</p>'}</div>
 <div class="dose" role="group" aria-label="Jumlah bahan per ketukan"><b>Takaran</b>${[500,1000,2000,5000].map(ul=>btn(num(ul/1000)+' ml','ingredient-step',`data-ul="${ul}" aria-pressed="${ingredientStep===ul}"`)).join('')}</div>
 <div class="mix-hint" role="status">${esc(hint)}</div>
 <div class="blend-actions">${client()?(personal()?btn('Kotak surat','nav','data-tab="letters"','secondary'):live()?btn('ScentBuzz','buzz-open','','secondary'):btn('Karier','nav','data-tab="jobs"','secondary'))+btn(total===20000?'Cek & kirim':personal()?'Petunjuk':'Lihat brief','trial-review','','gold-key'):state.code==='month'?waitButton(weeksForSlot()):btn('Test Blend','practice','aria-label="Uji formula tanpa biaya"','secondary',!canPractice())}${blendButton(state,'gold-key')}</div>
 </section>`;
}
function formulaTray(state,total){
 const items=desk().draft;
 return `<div class="tray-formula" aria-label="Komposisi formula"><div class="between"><strong>${layers[activeLayer]}</strong><small>Sisa formula ${num((20000-total)/1000)} ml</small></div>
 ${items.length?Object.entries(layers).map(([key,label])=>layerTotal(key)?`<h3>${label} · ${num(layerTotal(key)/1000)} ml</h3>${items.filter(x=>x.layer===key).map(x=>`<div class="draft-item"><span aria-hidden="true">${materialIcon(INGREDIENTS[x.id])}</span><strong>${esc(name(x.id))}</strong><b>${num(x.ul/1000)} ml</b>${btn('−','adjust',`data-id="${x.id}" data-layer="${x.layer}" data-delta="-500" aria-label="Kurangi ${esc(name(x.id))} 0,5 ml"`,'secondary small')}${btn('×','remove',`data-id="${x.id}" data-layer="${x.layer}" aria-label="Hapus ${esc(name(x.id))}"`,'ghost small')}</div>`).join('')}`:'').join(''):'<p>Ketuk bahan di rak atau gunakan contoh untuk memulai.</p>'}
 <div class="draft-tools">${btn('Reset formula','clear-draft','','ghost small',!items.length)}${client()?'':btn('Contoh formula','example','','secondary small')}</div>
 <p>${esc(state.message)}</p>${client()?'':'<p>Test Blend gratis dan tidak memakai kuota trial.</p>'}</div>`;
}

// One readiness check for both Blend controls. Do not spend a trial on an invalid draft.
function blendReadiness(){
 if(personal())return {code:'client',message:privateHint(G(),personal(),activeLayer)};
 if(live())return {code:'client',message:liveHint(live())};
 if(client())return {code:'client',message:'Bahan dari '+client().house+'. '+jobHint(client())};
 if(G().jobs.bankrupt)return {code:'bankrupt',message:'Brand bangkrut · Ambil kontrak di Karier.'};
 const g=G(),c=E.career(g),ts=candidates(),total=desk().draft.reduce((n,x)=>n+x.ul,0);
 if(g.releases>=c.releases)return {code:'month',message:monthLimit()};
 if(ts.length>=c.trials)return {code:'trial',message:'Trial sudah digunakan ('+ts.length+'/'+c.trials+'). Pilih hasil trial untuk produksi.',trial:ts.length===1?ts[0]:null};
 const same=matchingTrial();
 if(same)return {code:'trial',trial:same,message:'Formula ini sudah diuji · '+same.id+'. Ubah racikan untuk trial lain.'};
 if(total!==20000)return {code:'volume',message:'Isi formula sampai 20 ml. Sisa '+num((20000-total)/1000)+' ml.'};
 const available=new Set(E.availableMaterials(g).map(m=>m.id));
 const locked=desk().draft.find(x=>!available.has(x.id));
 if(locked)return {code:'locked',message:'Bahan '+name(locked.id)+' belum dimiliki. Beli di Inventory atau ganti bahan.'};
 const fee=E.quoteTrial(desk().draft).cashCost;
 if(g.cash<fee)return {code:'cash',message:'Kredit tidak cukup untuk trial. Perlu '+money(Math.ceil(fee))+' kredit.'};
 const minimum=E.quoteProduction(desk().draft,{quantity:RULES.minimumLaunchBottles,components:{...defaults().components,labels:'none'}},g);
 if(g.cash<fee+minimum.cost)return {code:'ready',risk:true,message:'Trial '+money(fee)+' kredit. Modal kurang untuk '+RULES.minimumLaunchBottles+' botol mulai '+money(minimum.cost)+' kredit.'};
 return {code:'ready',message:'Formula siap. Blend memakai 1 trial dan '+money(Math.ceil(fee))+' kredit.'};
}
// Ingredient tap order does not change a formula. The layer and dose do.
const draftSignature=(formula=desk().draft)=>JSON.stringify(formula.map(x=>[x.layer,x.id,x.ul]).sort());
function canPractice(){const available=new Set(rack().map(m=>m.id));try{E.validateFormula(desk().draft);return desk().draft.every(x=>available.has(x.id));}catch{return false;}}
const matchingTrial=()=>candidates().find(t=>draftSignature(t.formula)===draftSignature());
function currentPractice(){return practiceResult?.signature===draftSignature()&&practiceResult.week===G().week?practiceResult:null;}
function blendButton(state,cls){
 if(state.code==='client')return '';
 if(state.code==='bankrupt')return btn('Karier','nav','data-tab="jobs"',cls);
 if(state.code==='trial')return state.trial?btn('Pilih untuk produksi','choose',`data-id="${state.trial.id}"`,cls):btn('Lihat hasil trial','trial-review','',cls);
 if(state.code==='month')return btn('Test Blend','practice','aria-label="Test Blend tanpa biaya"',cls,!canPractice());
 if(state.code==='locked')return btn('Inventory','nav','data-tab="shop"',cls);
 return btn('Blend','trial','aria-label="Blend formula"',cls,state.code!=='ready');
}
function studioScene(lab){
 return `<div class="front-scene office-scene" data-room="${lab.id}" aria-label="Laboratorium parfum tampak depan">
 ${roomArt(lab.id)}${atmosphere()}
 <div class="scene-top">${careerKey(G())}${btn('Karakter','avatar-open','aria-label="Kustomisasi karakter"','character-key small')}</div>
 <div class="scene-hotspots left">${btn('Bahan','nav','data-tab="shop"','scene-key')}${btn('Pasar','nav','data-tab="market"','scene-key')}</div><div class="scene-hotspots right">${btn('Produksi','nav','data-tab="production"','scene-key')}${btn('Katalog','nav','data-tab="catalog"','scene-key')}</div>
 <div class="scene-character">${avatarSprite(data.avatar,'awake')}<span class="character-name">${esc(data.avatar.name)}</span></div>

 <div class="bench-items" aria-hidden="true">${stirrer("studio",desk().draft)}</div>${envelope()}${phoneKey(data)}
 <div class="bench-bottom office-bench">${btn('Mulai meracik','nav','data-tab="lab"','gold-key')}${btn('R&D','nav','data-tab="research"','scene-key')}</div>
 </div>`;
}
function avatarModal(){
 return avatarOpen?dressingRoom(draftLook,lookTab,esc(draftLook.name),avatarSprite):'';
}
function updateLook(action,button){
 if(!avatarOpen)return;
 const name=input('avatar-name');
 if(name!==undefined)draftLook.name=name;
 const {key}=button.dataset;
 if(action==='avatar-tab'){
  if(!Object.hasOwn(lookTabs,key))return;
  lookTab=key;
 }else draftLook=changeLook(draftLook,action,button.dataset,lookTab);
 const previous=app.querySelector('.dressing'),scroll=previous?.scrollTop??0;
 if(!previous){render();return;}
 const sameControl=el=>['action','key','index','dir','gender'].every(k=>button.dataset[k]===el.dataset[k]);
 previous.parentElement.outerHTML=avatarModal();
 const modal=app.querySelector('.dressing');
 modal.scrollTop=scroll;
 Array.from(modal.querySelectorAll('button')).find(sameControl)?.focus({preventScroll:true});
}
function office(){const v=E.financeView(G()),p=E.progressionView(G()),c=E.career(G());
return `<section class="studio"><div class="studio-header"><div><h2>${esc(p.lab.name)}</h2><p>${esc(data.brand)}</p></div>${journalKey(G())}</div>
${studioScene(p.lab)}</section>
${crisis(G(),true)}
${timeline(G())}

<div class="game-summary"><div><small>XP</small><strong>${num(p.xp+E.learningMonth(G()).carry/50)} / ${p.nextXP??'MAX'}</strong><div class="progress"><i style="width:${p.nextXP===null?100:Math.min(100,p.xp/p.nextXP*100)}%"></i></div></div><div><small>Research</small><strong>${p.rp} RP</strong></div><div><small>Rilis bulan ini</small><strong>${G().releases}/${c.releases}</strong></div></div>
${report()}
<details class="card drawer"><summary>Keuangan & stok</summary><div class="metrics">${metric('Kas',money(v.cash))}${metric('Laba operasional',money(v.netProfit),v.netProfit<0)}${metric('Penjualan',money(v.revenue))}${metric('HPP terjual',money(v.cogs))}${metric('Honor kontrak',money(v.categories.contract_fee?.income??0))}${metric('Honor bespoke',money(v.categories.bespoke_fee?.income??0))}${metric('Royalti',money(v.categories.royalty?.income??0))}${metric('Jenis bahan',E.availableMaterials(G()).length)}${metric('Stok produk',money(v.finishedInventory))}</div>${v.arrears?`<div class="status warning">Tunggakan fasilitas: ${money(v.arrears)} kredit.</div>`:''}</details>
<details class="card drawer"><summary>Aktivitas terkini</summary>${G().events.slice(-5).reverse().map(eventText).join('')||'<p>Belum ada aktivitas.</p>'}</details>
<details class="card drawer"><summary>Pengaturan</summary><button class="secondary motion-key" data-action="motion-toggle" aria-pressed="${data.motion!==false}">Gerak ruangan & karakter <b>${data.motion===false?'Nonaktif':'Aktif'}</b></button><div class="inline"><label>Nama brand<input id="brand" maxlength="50" value="${esc(data.brand)}"></label>${btn('Simpan','brand','','secondary')}</div><p class="save-note">${storageOK?'Progres tersimpan otomatis di browser ini.':'Penyimpanan lokal tidak tersedia; jangan tutup tab.'}</p>${btn('Mulai game baru','reset','','danger small')}</details>`;}
function tasting(room,mood){
 const index=data.avatar.preset,draft=desk().draft;
 return testScene({index,room,mood,portrait:avatarSprite(data.avatar,'awake',mood),color:solution(draft).color,
  mixer:stirrer('test',draft),motion:data.motion!==false});
}
function playTest(){
 const stage=app.querySelector('.nose-stage');
 if(!stage||stage.dataset.motion==='off')return;
 moveMixer(stage.querySelector('.stirrer'),'test');
 smell(stage);
}
function lab(){
 const room=E.progressionView(G()).lab.id;
 const total=desk().draft.reduce((n,x)=>n+x.ul,0),available=rack(),ts=candidates(),state=blendReadiness();
 const practice=client()?null:currentPractice(),same=client()?null:matchingTrial(),feedback=practice?.feedback??(same?E.trialFeedback(G(),same):null);
 const mood=practice?.mood??(same?impression(feedback,same.profile):'');
 const focus=labPanel==='formula',zoom=labPanel==='mixer';
 return `<section class="workbench" aria-label="Laboratory">
 ${personal()?deskView(personal(),data.motion!==false):`<div class="atelier" data-room="${room}" data-mood="${mood}" aria-label="Laboratorium parfum tampak depan">
 ${roomArt(room)}${atmosphere()}
 <div class="perfumer">${avatarSprite(data.avatar,'awake',mood)}<button type="button" class="face-key" data-action="avatar-open" aria-label="Kustomisasi karakter"></button></div>
 <div class="counter" aria-hidden="true"></div>${live()?liveTiles(G(),live()):''}
 <button type="button" class="bench-mixer" data-action="mixer-open" aria-label="Perbesar mixer magnetik" title="Lihat mixer magnetik">${stirrer('bench',desk().draft)}</button>
 <button class="ledger formula-key" data-action="formula-open" aria-label="Formula ${num(total/1000)} / 20 ml, edit komposisi"><span>Formula ✎</span><b>${num(total/1000)} / 20 ml</b><i style="--ratio:${total/200}%"></i></button>
 <button class="ledger trial-key" data-action="trial-review">${client()?'<span>Brief</span><b>'+client().house+'</b>':'<span>'+(feedback?'Lihat hasil':'Catatan')+'</span><b>Trial '+ts.length+'/'+E.career(G()).trials+'</b>'}</button>
 ${feedback?`<div class="reaction-bubble" role="status">${practice?'Test':'Trial'} · ${esc(feedback.reaction)}</div>`:''}
 </div>`}
 ${ingredientTray(available,total,state)}
 </section>
 <dialog id="lab-sheet" aria-labelledby="sheet-name"><div class="sheet-title"><h2 id="sheet-name">${zoom?'Mixer magnetik':focus?'Formula · '+num(total/1000)+' ml':personal()?'Private Bespoke':live()?'Bespoke':client()?'Brief klien':'Catatan racik'}</h2>${btn('×','sheet-close','aria-label="Tutup catatan"','secondary')}</div>
 <div class="sheet-body">
 <section ${focus?'':'hidden'}>${formulaTray(state,total)}</section>
 ${zoom?`<div class="mixer-view">
 ${stirrer('closeup',desk().draft)}
 <strong>${num(total/1000)} / 20 ml</strong>
 <p>${total?'Batang magnet di dasar gelas berputar untuk mengaduk racikan.':'Tambahkan bahan di rak untuk melihat cairan dan putaran mixer.'}</p>
 ${total&&data.motion!==false?btn('Ulangi animasi','mixer-replay','','gold-key block')+ '<small>Gratis · tanpa trial</small>':''}</div>`:''}
 <section ${focus||zoom?'hidden':''}>
 ${personal()?requestSheet(G(),personal()):live()?liveSheet(G()):client()?jobSheet(G()):`${practice?`<div class="practice-result" role="status">${labPanel==='notes'?tasting(room,mood):''}<strong>Hasil Test Blend · ${esc(practice.feedback.reaction)}</strong><p>Kualitas ${esc(practice.feedback.quality)} · Proyeksi ${esc(practice.feedback.projection)} · Ketahanan ${esc(practice.feedback.longevity)}</p><p>Simulasi gratis. ${esc(state.message)}</p>${forecast(G(),desk().draft)}${state.code==='ready'?btn('Blend resmi · '+money(E.quoteTrial(desk().draft).cashCost)+' kredit','trial','','gold-key block'):''}</div>`:''}
 
<details class="card drawer" id="trial-results" data-keep="trials" open><summary>Trial proyek ini (${ts.length})</summary>${ts.length?ts.map(t=>{const f=E.trialFeedback(G(),t);return `<div class="line"><div class="between"><strong>${t.id} · ${esc(f.reaction)}</strong>${pill(t.status)}</div><p>Quality: ${f.quality} · Projection: ${f.projection} · Longevity: ${f.longevity}</p>${f.accords?`<p>Accords: ${esc(f.accords.join(', '))||'—'} · Harmony: ${f.harmony}</p>`:''}${f.technicalQuality!==undefined?`<p>Quality ${f.technicalQuality} · Originality ${f.originality} · Harshness ${f.harshness}</p>`:''}<p>${t.formula.map(x=>esc(name(x.id))+' '+num(x.ul/1000)+' ml').join(' · ')}</p><p>Biaya total: ${money(t.cost)} kredit.</p>${btn('Pilih untuk produksi','choose',`data-id="${t.id}"`,'secondary block')}</div>`;}).join(''):'<p>Belum ada trial pada proyek ini.</p>'}</details>
${journalKey(G())}<details class="card drawer" data-keep="book"><summary>Formula Book</summary>${labPanel!=='notes'?'':G().trials.filter(t=>t.status!=='candidate').slice().reverse().map(t=>`<details><summary>${t.id} · ${esc(t.status)} · Musim ${t.season+1}</summary><p>${t.formula.map(x=>esc(name(x.id))+' '+num(x.ul/1000)+' ml').join(' · ')}</p>${btn('Salin ke draft','copy',`data-id="${t.id}"`,'secondary small')}</details>`).join('')||'<p>Formula lama akan muncul setelah rilis atau pergantian musim.</p>'}</details>`}</section></div></dialog>`;}
function shop(){
 const materials=E.materialCatalog(G()),owned=materials.filter(m=>m.owned),buyable=materials.filter(m=>!m.owned&&m.eligible),locked=materials.filter(m=>!m.owned&&!m.eligible);
 const researchFor=new Map(E.researchCatalog(G()).flatMap(r=>r.materials.map(id=>[id,r.name])));
 const info=m=>{
  if(!m.owned)return '';
  const i=E.materialInsight(G(),m.id);
  return i.facets?`<details><summary>Profil aroma</summary><p>${esc(i.facets.join(', '))}</p><p>Volatilitas ${i.volatility} · Ketahanan ${i.persistence}</p>${i.diffusion?'<p>Difusi '+i.diffusion+' · Kelangkaan '+i.rarity+'</p>':''}</details>`:'';
 };
 const tile=m=>`<div class="collection-tile ${m.owned?'owned':m.eligible?'':'locked'}"><span class="collection-icon" aria-hidden="true">${materialIcon(m)}</span><div><strong>${esc(m.name)}</strong><p>${esc(typeLabels[m.type]??m.type)} · ${esc(pretty(m.family))}</p><p>${m.owned?'Biaya racik '+money(m.cost*10)+' / 10 ml':m.eligible?(G().cash<m.accessPrice?'Kredit kurang':'Akses permanen'):'Level '+m.unlockLevel+' · '+esc(researchFor.get(m.id)??'R&D')}</p>${info(m)}</div>${m.owned?pill('Dimiliki'):m.eligible?btn('Beli '+money(m.accessPrice),'buy',`data-id="${m.id}"`,'secondary small',G().cash<m.accessPrice):pill('🔒','warn')}</div>`;
 return head('Inventory','Koleksi bahan · Beli jenis baru sekali, gunakan seterusnya.')+
 `<section class="card"><div class="between"><h3>Bahan baru</h3>${pill(buyable.length+' tersedia')}</div>${buyable.length?buyable.map(tile).join(''):'<p>Belum ada bahan baru yang tersedia. Naik level dan lakukan R&D untuk membuka jenis lain.</p>'}</section>
 <details class="card drawer" open><summary>Dimiliki (${owned.length}/${materials.length})</summary><div class="collection-grid">${owned.map(tile).join('')}</div></details>
 <details class="card drawer"><summary>Terkunci (${locked.length})</summary><div class="collection-grid">${locked.map(tile).join('')}</div></details>`;
}
function quoteMarkup(q){return `<div class="metrics">${metric('HPP rata-rata ≈',money(q.unitCost))}${metric('Total biaya batch',money(q.cost))}${metric('Laba kotor jika habis',q.grossProfitIfSoldOut===null?'—':money(q.grossProfitIfSoldOut),q.grossProfitIfSoldOut<0)}</div><p>Isi ${money(q.cost-Math.round(q.packaging))} · Aksesori ${money(q.packaging)}<br>${q.cost>G().cash?'Kurang '+money(q.cost-G().cash):'Sisa kas '+money(G().cash-q.cost)} kredit · Impas ${q.breakEvenUnits??'—'} botol.</p>`;}
// The release action uses the same readiness decision as its visible status.
function releaseReadiness(t,o,q){
 if(G().jobs.bankrupt)return {code:'bankrupt',message:'Brand bangkrut. Ambil kontrak lewat Studio → Karier.'};
 const g=G(),c=E.career(g);
 if(g.releases>=c.releases)return {code:'month',message:monthLimit()};
 if(!t)return {code:'trial',message:'Belum ada trial resmi. Lakukan Blend resmi untuk produksi.'};
 if(!Number.isSafeInteger(o.quantity)||o.quantity<RULES.minimumLaunchBottles)
  return {code:'quantity',message:'Minimal '+RULES.minimumLaunchBottles+' botol per parfum. Masukkan jumlah bulat.'};
 if(o.name.length>80)return {code:'name',message:'Nama parfum maksimal 80 karakter.'};
 if(!o.name.trim())return {code:'name',message:'Isi nama parfum terlebih dahulu.'};
 if(!Number.isSafeInteger(o.price)||o.price<1||o.price>10000)return {code:'price',message:'Harga harus berupa bilangan bulat 1–10.000 kredit.'};
 if(!q)return {code:'invalid',message:'Periksa kembali formula dan kemasan.'};
 if(g.cash<q.fundingNeeded)return {code:'cash',message:'Kredit tidak cukup. Dibutuhkan '+money(Math.ceil(q.fundingNeeded))+' kredit. '+(o.volume===100?'Coba 50 ml atau tunggu penjualan.':o.quantity>RULES.minimumLaunchBottles?'Kurangi hingga minimal '+RULES.minimumLaunchBottles+' botol atau pilih kemasan lain.':'Pilih kemasan lebih murah atau tunggu penjualan.')};
 if(q.missingMaterials.length)return {code:'material',message:'Bahan belum dimiliki: '+q.missingMaterials.map(name).join(', ')+'. Beli akses di Inventory.'};
 if(!q.canProduceNow)return {code:'invalid',message:'Produksi belum memenuhi syarat. Periksa kemasan dan bahan.'};
 if(q.grossProfitIfSoldOut<0)return {code:'loss',message:'Rugi '+money(-q.grossProfitIfSoldOut)+' kredit meski semua terjual. Harga impas minimal '+money(Math.ceil(q.unitCost))+' kredit per botol.',ready:true};
 return {code:'ready',message:'Siap rilis · '+money(o.quantity)+' botol × '+o.volume+' ml · '+money(o.price)+' kredit/botol.',ready:true};
}
function productionTrial(t){
 if(t){
  const changed=desk().draft.length&&draftSignature(t.formula)!==draftSignature();
  return '<details class="status ready"><summary>Formula siap produksi · '+esc(t.id)+' · '+esc(E.trialFeedback(G(),t).reaction)+
   '</summary><p>'+t.formula.map(x=>esc(name(x.id))+' '+num(x.ul/1000)+' ml').join(' · ')+'</p></details>'+
   (changed?'<div class="status warning">Draft berbeda. Rilis akan memakai trial '+esc(t.id)+'. Draft baru tetap disimpan.</div>':'');
 }
 const state=blendReadiness();
 if(state.code==='month')return '<div class="status warning">'+esc(state.message)+'</div>';
 return '<section class="card"><strong>Formula produksi</strong><p>Desain boleh dicoba sekarang. Test Blend tidak membuat trial resmi.</p><p>'+esc(state.message)+'</p>'+
 (state.code==='ready'?btn('Blend resmi (1 trial)','trial','','gold-key block'):btn(state.code==='locked'?'Bahan':'Ke Racik','nav','data-tab="'+(state.code==='locked'?'shop':'lab')+'"','secondary block'))+'</section>';
}
function machineShow(mode){
 if(line.active)return;
 const product=mode==='preview'?{...data.opts,formula:selectedTrial()?.formula??desk().draft}
  :G().products.find(p=>p.id===releaseReveal);
 line.open(product,{mode,tier:G().progression.labTier,brand:data.brand,motion:data.motion!==false,
  onClose:()=>{lastTick=null;if(releaseReveal)app.querySelector('[data-action="release-close"]')?.focus({preventScroll:true});}});
}
function production(){
 const t=selectedTrial(),o=data.opts;
 if(!E.packagingAccess(G(),'bottles',o.components.bottles))o.components.bottles='basic50';
 if(!E.packagingAccess(G(),'caps',o.components.caps))o.components.caps='plastic';
 if(!E.packagingAccess(G(),'labels',o.components.labels))o.components.labels='paper';
 for(const kind of ['sprayers','boxes'])if(!E.packagingAccess(G(),kind,o.components[kind]))o.components[kind]=defaults().components[kind];
 const design=productionStep==='design',multiple=candidates().length>1;
 const ready=blendReadiness(),trialAction=!t&&ready.code==='ready';
 const proceed=t?btn('Harga & rilis →','production-step','data-step="batch"','gold-key'):
  trialAction?btn('Blend resmi (1 trial)','trial','','gold-key'):btn(ready.code==='month'?'Ke R&D':'Ke Racik','nav',`data-tab="${ready.code==='month'?'research':'lab'}"`,'gold-key');
 const hint=t?'Trial '+t.id+' · '+E.trialFeedback(G(),t).reaction+' · EDP '+o.volume+' ml':
  ready.code==='month'?'Kuota habis · Slot baru dalam '+weeksForSlot()+' minggu':ready.message;
 return `<div class="pack-flow">
 <div class="pack-steps">${btn('1 · Desain','production-step',`data-step="design" aria-pressed="${design}"`)}${btn('2 · Harga & rilis','production-step',`data-step="batch" aria-pressed="${!design}"`)}</div>
 <section class="design-page" ${design?'':'hidden'}>
 <div class="showroom">${bottle(o)}<button type="button" class="machine-preview" data-action="line-preview" aria-label="Lihat mesin produksi" aria-haspopup="dialog"><svg viewBox="0 0 30 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="15" width="26" height="7" rx="3.5"/><path d="M6 18h2m6 0h2m6 0h2M7 15V8l2-2V2h5v4l2 2v7M21 3l7 4-7 4z"/></svg>Lihat mesin</button><strong>${esc(o.name||data.brand)}</strong></div>
 ${packagingPicker(o)}
 <div class="next-batch"><span>${esc(hint)}</span>${proceed}</div>
 </section>
 <section class="batch-page" ${design?'hidden':''}>
 <div class="batch-form">
 ${productionTrial(t)}
 <div class="grid identity-fields"><label>Nama parfum<input data-field="name" maxlength="80" value="${esc(o.name)}" placeholder="Nama parfum"></label>
 <label>Box${select(Object.entries(PACKAGING.boxes).map(([id,v])=>[id,(componentNames[id]??id)+' · '+money(v.cost*10)+'/10 pcs']),o.components.boxes,'data-component="boxes"')}</label></div>
 ${multiple?`<label>Trial${select(candidates().map(x=>[x.id,x.id+' · '+E.trialFeedback(G(),x).reaction]),t.id,'data-field="trialId"')}</label>`:''}
 <div class="fill-options" role="group" aria-label="Isi per botol"><span>Isi per botol</span>${RULES.releaseSizes.map(ml=>btn(ml+' ml','fill-size',`data-ml="${ml}" aria-pressed="${o.volume===ml}"`)).join('')}</div>
 <div class="grid"><label>Jumlah botol <small>(min. ${RULES.minimumLaunchBottles})</small><input aria-label="Jumlah botol" data-field="quantity" type="number" inputmode="numeric" min="${RULES.minimumLaunchBottles}" step="1" value="${o.quantity}"></label><label>Harga jual (kredit)<input data-field="price" type="number" min="1" max="10000" step="1" value="${o.price}"></label></div>
 </div>
 <section id="quote-panel" aria-live="polite">${releasePanel(t,o)}</section></section></div>`;
}

function releasePanel(t,o){
 let q;if(t&&Number.isSafeInteger(o.quantity)&&o.quantity>=RULES.minimumLaunchBottles)try{q=E.quoteProduction(t.formula,o,G());}catch{}
 const ready=releaseReadiness(t,o,q);
 return `<h3>Estimasi produksi</h3>${q?quoteMarkup(q):''}<div class="status ${ready.code==='ready'?'ready':'warning'}" role="status">${esc(ready.message)}</div>${ready.code==='month'?waitButton(weeksForSlot()):btn(ready.code==='loss'?'Tetap rilis dengan rugi':'Produksi & rilis','launch','','gold-key block',!ready.ready)}<p>Biaya bahan otomatis dihitung dari formula. Estimasi bukan jaminan penjualan.</p>`;
}
const reviewerName=id=>INFLUENCERS.find(i=>i.id===id)?.name??pretty(id);
const reviewScore=n=>num(n/10);
const reviewMean=reviews=>reviews.length?reviews.reduce((sum,r)=>sum+r.score,0)/reviews.length:null;
function reviewCards(reviews){return `<div class="review-grid">${reviews.map(r=>`<div class="review-tile"><strong class="review-score ${r.score>=75?'good':r.score<50?'low':''}">${reviewScore(r.score)}<small>/10</small></strong><b>${esc(reviewerName(r.reviewer))}</b><span>${esc(INFLUENCERS.find(i=>i.id===r.reviewer)?.persona??'Reviewer')}</span></div>`).join('')}</div>`;}
function releaseModal(){
 const p=G().products.find(x=>x.id===releaseReveal);if(!p)return '';
 const reviews=p.launchReviews??[];
 return `<div class="avatar-backdrop"><section class="avatar-modal release-modal" role="dialog" aria-modal="true" aria-label="Review rilis produk"><div class="release-banner">New Release</div><div class="designer-preview"><div class="bottle-stage">${bottle(p)}</div><div><h2>${esc(p.name)}</h2><p>EDP ${p.volume} ml · ${money(p.price)} kredit</p><p>${p.stock} botol siap dijual</p></div></div><h3>Review organik</h3>${reviewCards(reviews)}<p class="review-summary">Rata-rata ${reviewScore(reviewMean(reviews)??0)} / 10</p><p>Review memengaruhi respons pasar. Penjualan dimulai minggu depan.</p>${data.motion===false?'':btn('Putar ulang produksi','line-replay','','release-replay')}${btn('Lanjut ke Catalog','release-close','','gold-key block')}</section></div>`;
}
function catalog(){
 const products=G().products,pages=Math.ceil(products.length/catalogSize);
 catalogPage=Math.max(0,Math.min(catalogPage,pages-1));
 const end=products.length-catalogPage*catalogSize;
 const pager=pages<2?'':`<div class="between catalog-pages">${btn('‹ Baru','catalog-page','data-dir="-1"','secondary',catalogPage===0)}<strong>${catalogPage+1} / ${pages}</strong>${btn('Lama ›','catalog-page','data-dir="1"','secondary',catalogPage===pages-1)}</div>`;
 return head('Product Catalog','')+pager+(products.length?products.slice(Math.max(0,end-catalogSize),end).reverse().map(p=>{
 const batch=p.unitsProduced??p.stock+p.sold, reviews=p.launchReviews??[],history=p.salesHistory??[];
 const last=data.report?.results?.find(x=>x.productId===p.id);
 const soldOut=p.stock===0;
 const other=(p.reviewHistory??[]).filter(r=>r.type!=='launch_review');
 return `<section class="card catalog-product"><div class="product-top">${bottle(p)}<div class="titlegroup"><h3>${esc(p.name)}</h3><p>EDP ${p.volume} ml · ${money(p.price)} kredit</p>${pill(soldOut?'Sold Out':'On sale',soldOut?'':'warn')}</div></div>
 <div class="catalog-sales"><div class="between"><strong>${p.sold}/${batch} botol terjual</strong><span>${p.stock} tersisa</span></div><div class="progress"><i style="width:${batch?Math.min(100,p.sold/batch*100):0}%"></i></div><div class="catalog-metrics"><div><small>Terjual minggu ini</small><b>${last?.sold??0}</b></div><div><small>Total omzet</small><b>${money(p.revenue??0)}</b></div></div></div>
 ${reviews.length?`<div class="between"><h3>Review rilis</h3>${pill(reviewScore(reviewMean(reviews))+' /10')}</div>${reviewCards(reviews)}`:other.length?'':'<p>Belum ada review tercatat pada produk ini.</p>'}
 ${other.length?`<details data-keep="reviews-${esc(p.id)}"><summary>Review lanjutan (${other.length})</summary>${other.slice(-5).reverse().map(eventText).join('')}</details>`:''}
 ${history.length?`<details data-keep="sales-${esc(p.id)}"><summary>Riwayat penjualan mingguan</summary><table class="table"><thead><tr><th>Minggu</th><th>Terjual</th><th>Sisa</th><th>Omzet</th></tr></thead><tbody>${history.slice().reverse().map(x=>`<tr><td>Y${E.calendar(x).year} · B${E.calendar(x).month} M${E.calendar(x).weekOfMonth}</td><td>${x.sold}</td><td>${x.stock}</td><td>${money(x.revenue)}</td></tr>`).join('')}</tbody></table></details>`:''}
 </section>`;
 }).join(''):`<section class="card empty"><p>Belum ada produk. Rancang dan rilis parfum pertamamu.</p>${btn('Ke Racik','nav','data-tab="lab"')}</section>`);
}
function market(){const m=E.marketSnapshot(G()),unlocked=G().progression.completed.includes('market_observation');let trend='';if(unlocked){const r=E.marketResearchReport(G());const list=xs=>xs.map(t=>`<div class="between line"><div><strong>${esc(name(t.id))}</strong><p>${esc(t.phase)} · ${esc(t.direction)}</p></div>${pill(t.popularity)}</div>`).join('');trend=`<section class="card"><h3>Tren notes</h3>${list(r.topNotes)}</section><section class="card"><h3>Tren fragrance family</h3>${list(r.topFamilies)}</section>`;}else trend=`<section class="card"><h3>Market Intelligence</h3><p>Riset Market Observation untuk membuka data tren notes dan fragrance family. Berita pasar tetap bisa dibaca sejak awal.</p>${btn('Ke Research','nav','data-tab="research"','secondary')}</section>`;return head('Market','Berita industri, tren dan persaingan.')+phoneKey(data,true)+trend+`<section class="card"><h3>Market News</h3>${m.recentNews.slice().reverse().map(eventText).join('')||'<p>Belum ada berita. Jalankan beberapa minggu permainan.</p>'}</section><section class="card"><h3>Rival Catalog</h3>${m.rivals.slice(-15).reverse().map(p=>`<div class="line"><div class="between"><strong>${esc(p.name)}</strong>${pill(p.sourceId?'Dupe':p.status)}</div><p>${money(p.price)} kredit · Demand ${p.demand??0}</p></div>`).join('')||'<p>Kompetitor akan merilis parfum seiring waktu.</p>'}</section>`;}
// Inspect any facility without changing the purchased tier, draft or clock settings.
let roomPreview=null;
function previewRoom(index){
 const lab=LABS[index];
 if(!lab)return;
 if(!roomPreview){
  const dialog=document.createElement('dialog');
  dialog.className='room-gallery';
  dialog.setAttribute('aria-label','Pratinjau ruangan');
  dialog.innerHTML=`<header><div aria-live="polite"><small></small><h2></h2></div>
   <button type="button" aria-label="Tutup pratinjau" autofocus>×</button></header>
   <div class="front-scene office-scene">
    ${atmosphere()}<div class="scene-character">${avatarSprite(data.avatar,'awake')}</div>
    <div class="bench-items" aria-hidden="true">${stirrer('gallery',desk().draft)}</div>
   </div>
   <footer><button type="button" aria-label="Ruangan sebelumnya">‹</button>
    <span></span><button type="button" aria-label="Ruangan berikutnya">›</button></footer>`;
  const move=delta=>previewRoom((Number(dialog.dataset.index)+delta+LABS.length)%LABS.length);
  const [close,prev,next]=dialog.querySelectorAll('button');
  close.onclick=()=>dialog.close();
  prev.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  dialog.addEventListener('keydown',event=>{
   if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();move(event.key==='ArrowLeft'?-1:1);
   }
  });
  dialog.addEventListener('close',()=>{dialog.remove();roomPreview=null;lastTick=null;mountMotion(E.calendar(G()),data.motion!==false,false);});
  document.body.append(dialog);
  roomPreview=dialog;
 }
 const d=roomPreview,scene=d.querySelector('.front-scene');
 d.dataset.index=index;
 d.querySelector('small').textContent=`Pratinjau · Tier ${lab.tier} dari ${LABS.length}`;
 d.querySelector('h2').textContent=lab.name;
 d.querySelector('footer span').textContent=lab.tier===G().progression.labTier?'Sedang dipakai':`Level ${lab.level} · ${money(lab.cost)} kredit`;
 scene.dataset.room=lab.id;
 scene.querySelector('.room-art')?.remove();
 scene.insertAdjacentHTML('afterbegin',roomArt(lab.id));
 if(!d.open)d.showModal();
 mountMotion(E.calendar(G()),data.motion!==false,false,d);
}
function labTour(current,next){
 const preview=(lab,label)=>`<figure><div class="mini-room" data-room="${lab.id}">${roomArt(lab.id)}</div><figcaption><small>${label} · Tier ${lab.tier}</small>${esc(lab.name)}</figcaption></figure>`;
 return `<div class="lab-tour">${preview(current,'Sekarang')}${next?preview(next,'Setelah upgrade'):''}</div>`;
}
function research(){const p=E.progressionView(G()),v=E.facilityView(G()),next=LABS[p.lab.tier],blocks={first_release:'Rilis parfum pertama',career_level:'Level karier',lab_tier:'Fasilitas',prerequisite:'Riset prasyarat',research_points:'Research Points',cash:'Kas',research_slot:'Slot riset'};return head('Research & Development','Buka material, wawasan aroma dan kemampuan bisnis.')+`<section class="card"><div class="between"><h3>${esc(p.lab.name)}</h3>${pill('Tier '+p.lab.tier)}</div>${labTour(p.lab,next)}${btn('Lihat semua ruangan','room-preview','aria-haspopup="dialog"','room-browse')}<div class="metrics">${metric('XP',num(p.xp+E.learningMonth(G()).carry/50))}${metric('RP',p.rp)}${metric('Trial per produk',p.capabilities.trials)}${metric('Biaya mingguan',money(v.weeklyUpkeep)+' kredit')}</div>${next?`<p>Level ${next.level} · ${money(next.cost)} kredit · ${next.trials} trial per produk</p>${btn('Upgrade fasilitas','upgrade','','block',p.level<next.level||G().cash<next.cost||G().economy.arrears>0)}`:''}${p.lab.tier>1?btn('Downgrade fasilitas','downgrade','','ghost',!!p.research.active):''}${learningPanel(G())}<details><summary>Skill dari pengalaman</summary>${Object.entries(p.skills).map(([id,n])=>`<div class="between"><span>${esc(pretty(id))}</span><b>${num(n)}</b></div>`).join('')}</details></section>
<section class="card"><div class="between"><h3>Research Tree</h3>${pill(p.research.completed.length+'/'+E.researchCatalog(G()).length)}</div>${E.researchCatalog(G()).map(r=>`<div class="line menu-item"><div class="between"><strong>${esc(r.name)}</strong>${pill(({completed:'Selesai',in_progress:'Berjalan',locked:'Terkunci',available:'Tersedia'})[r.status],r.status==='locked'?'lock':'')}</div><p>${r.rp} RP · ${money(r.cost)} kredit · ${r.weeks} minggu</p>${r.materials.length?`<p>Tersedia untuk dibeli di Inventory · ${r.materials.map(id=>esc(name(id))).join(', ')}</p>`:r.effect?`<p>${r.id==='production_management'?'Kuota permanen 2 rilis per bulan. Berlaku segera setelah riset selesai.':esc(pretty(r.effect))}</p>`:''}${r.status==='in_progress'?`<p>Selesai dalam ${p.research.active.finishWeek-G().week} minggu.</p>`:r.status==='locked'?`<p>Butuh: ${r.blockers.map(b=>b==='career_level'?'Level '+r.level:b==='lab_tier'?LABS[r.lab-1].name:blocks[b]??b).join(', ')}${r.blockers.includes('prerequisite')?' · '+r.requires.filter(id=>!p.research.completed.includes(id)).map(pretty).join(', '):''}</p>`:r.status==='available'?btn('Mulai riset','research',`data-id="${r.id}"`,'secondary block'):''}</div>`).join('')}</section>`;}
const pages={journal:()=>journalPage(G(),journalFilter,journalFocus,esc),letters:()=>inbox(G(),letterPreview),private:lab,reply:()=>receipt(reply()),buzz:()=>feed(data,buzzIndex,{esc,bottle,avatarSprite,materialIcon}),live:lab,commission:lab,jobs:()=>careerPage(G(),avatarSprite(),esc(data.avatar.name),esc),office,lab,shop,production,catalog,market,research};
function render({resetScroll=false,anchor=null}={}){
 const sheetScroll=app.querySelector('.sheet-body')?.scrollTop??0,batchScroll=app.querySelector('.batch-page')?.scrollTop??0;
 const oldMain=app.querySelector('.main'),oldTop=oldMain?.scrollTop??0;
 const oldPack=app.querySelector('.pack-carousel'),packScroll=oldPack?.scrollLeft??0,oldPackKind=oldPack?.dataset?.kind;
 const oldDetails=oldMain?.querySelectorAll?.('details')??[];
 const expanded=Array.from(oldDetails).map(d=>d.open);
 const openByKey=new Map(Array.from(oldDetails).filter(d=>d.dataset.keep).map(d=>[d.dataset.keep,d.open]));
 const previousInputs=Array.from(oldMain?.querySelectorAll?.('input[id]:not([data-field]),select[id]:not([data-field]):not([data-component]):not([data-tray-filter])')??[]).map(el=>[el.id,el.value]);
 const s=G(),cal=E.calendar(s),p=E.progressionView(s);
 app.innerHTML=`<div class="shell" data-page="${client()?'lab':data.tab}"><header class="top"><div class="brandline"><div><h1>Perfume Tycoon</h1><small>${esc(data.brand)} · v0.22.0</small></div><div class="cash"><span>KREDIT</span><b data-testid="cash">${money(s.cash)}</b></div></div><div class="topstats"><div><span>Kalender</span><b data-testid="calendar">Y${cal.year} · ${cal.season}</b></div><div><span>Level</span><b>${s.level}</b></div><div><span>Riset</span><b>${p.rp} RP</b></div></div></header>
 <nav class="nav" aria-label="Menu permainan">${Object.entries(tabs).filter(([id])=>!['journal','office','jobs','commission','buzz','live','private','letters','reply'].includes(id)).map(([id,label])=>`<button type="button" data-action="nav" data-tab="${id}" class="nav-game ${data.tab===id?'active':''}" ${data.tab===id?'aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${menuIcon(id)}${id==='market'&&data.tab!=='buzz'&&unread(data)?'<i class="buzz-dot"></i>':''}</span><span>${({lab:'Racik',shop:'Bahan',production:'Produksi',catalog:'Katalog',market:'Pasar'})[id]??label}</span></button>`).join('')}</nav>
 <main class="main ${data.tab==='office'?'studio-main':'panel-main'}"><div id="storage-warning" role="alert" class="status warning" ${storageOK?'hidden':''}>${storageOK?'':esc(saveLock||'Autosave gagal. Jangan tutup tab ini.')}</div>${pages[data.tab]()}</main>
 ${notice||discoveries.length?`<div role="status" class="toast ${error?'error':''}">${discoveries.length?reveal(s,discoveries):esc(notice)} ${btn('×','dismiss','aria-label="Tutup pesan"','toast-close')}</div>`:''}
 ${clockBar(cal)}${avatarModal()}${releaseModal()}</div>`;
 mountMotion(cal,data.motion!==false,!!(labPanel||avatarOpen||releaseReveal));
 if(!storageOK)storageWarning();
 const main=app.querySelector('.main');
 if(avatarOpen||releaseReveal){
  for(const el of app.querySelectorAll?.('.shell > :not(.avatar-backdrop)')??[])el.inert=true;
  app.querySelector('.avatar-modal button')?.focus({preventScroll:true});
 }
 const sheet=app.querySelector('#lab-sheet');
 if(sheet&&labPanel){
  sheet.showModal();
  sheet.querySelector('.sheet-body').scrollTop=sheetScroll;
  sheet.addEventListener('cancel',e=>{e.preventDefault();closeSheet();});
 }
 if(!resetScroll){
  const batch=app.querySelector('.batch-page');if(batch)batch.scrollTop=batchScroll;
 }
 if(main&&!resetScroll){Array.from(main.querySelectorAll('details')).forEach((d,i)=>{if(d.dataset.keep){if(openByKey.has(d.dataset.keep))d.open=openByKey.get(d.dataset.keep);}else if(i<expanded.length)d.open=expanded[i];});for(const [id,value] of previousInputs){const el=document.getElementById(id);if(el)el.value=value;}main.scrollTop=oldTop;}
 const track=app.querySelector('.pack-carousel');if(track){if(!resetScroll&&oldPackKind===track.dataset.kind&&oldPack?.clientWidth)track.scrollLeft=packScroll;else{const selected=track.querySelector('.selected');if(selected)track.scrollLeft=Math.max(0,selected.offsetLeft-3);}}
}
const input=id=>document.getElementById(id)?.value;
function changeDraft(id,layer,delta){const total=desk().draft.reduce((n,x)=>n+x.ul,0),x=desk().draft.find(x=>x.id===id&&x.layer===layer);if(delta>0&&total+delta>20000)throw Error('Total formula maksimal 20 ml.');if(x){x.ul+=delta;if(x.ul<=0)desk().draft=desk().draft.filter(y=>y!==x);}else if(delta>0)desk().draft.push({id,layer,ul:delta});}
function currentQuote(){const t=selectedTrial();if(!t)throw Error('Pilih trial dahulu.');return E.quoteProduction(t.formula,data.opts,G());}
function updateField(el){if(conflict)return;const field=el.dataset.field,part=el.dataset.component;if(part){if(E.packagingAccess(G(),part,el.value))data.opts.components[part]=el.value;return;}if(field==='trialId')data.trialId=el.value;else if(field==='name')data.opts.name=el.value;else if(field==='quantity'||field==='price')data.opts[field]=Number(el.value);}
function refreshQuote(){
 const panel=document.querySelector('#quote-panel');
 if(!panel)return;
 panel.innerHTML=releasePanel(selectedTrial(),data.opts);
 const bottlePreview=app.querySelector('.layered-bottle');if(bottlePreview)bottlePreview.setAttribute('aria-label','Pratinjau botol '+(data.opts.name||'Untitled'));
 const caption=app.querySelector('.showroom strong');if(caption)caption.textContent=data.opts.name||data.brand;
 const preview=document.getElementById('preview-name');if(preview)preview.textContent=data.opts.name||'Parfum belum dinamai';const label=document.getElementById('bottle-preview-label');if(label)label.innerHTML=esc(data.brand.slice(0,35))+'<br><b>'+esc((data.opts.name||'Untitled').slice(0,35))+'</b>';
}
function closeSheet(){
 const key=labPanel==='mixer'?'mixer-open':labPanel==='formula'?'formula-open':'trial-review';
 labPanel='';render();app.querySelector('[data-action="'+key+'"]')?.focus({preventScroll:true});
}
function changePage(delta){
 const prev=trayPage;
 trayPage=Math.max(0,trayPage+delta);
 if(prev!==trayPage)render();
}
function openBuzz(){
 if(data.tab==='market'||data.tab==='office')buzzFrom=data.tab;
 buzzIndex=0;data.buzzSeen=G().events.length;setNotice('');go('buzz');
}
function stepBuzz(dir){
 if(data.tab!=='buzz')return;
 const target=Math.max(0,buzzIndex+dir);
 if(target===buzzIndex||app.querySelector('[data-action="buzz-step"][data-dir="'+dir+'"]')?.disabled)return;
 buzzIndex=target;render({resetScroll:true});
 const key=app.querySelector('[data-action="buzz-step"][data-dir="'+dir+'"]');
 (key?.disabled?app.querySelector('[data-action="buzz-step"]:not(:disabled)'):key)?.focus({preventScroll:true});
}
let swipeStart=null;
app.addEventListener('touchstart',e=>{
 const p=e.touches[0];
 const buzz=data.tab==='buzz'&&e.target.closest('.buzz-video');
 swipeStart=e.touches.length===1&&(buzz||e.target.closest('.ingredient-grid'))?{x:p.clientX,y:p.clientY,buzz:!!buzz}:null;
},{passive:true});
app.addEventListener('touchend',e=>{
 if(!swipeStart)return;
 const p=e.changedTouches[0],dx=p.clientX-swipeStart.x,dy=p.clientY-swipeStart.y;
 const {buzz}=swipeStart;swipeStart=null;
 if(buzz){
  if(Math.abs(dy)>35&&Math.abs(dy)>Math.abs(dx)*1.35)stepBuzz(dy<0?1:-1);
  return;
 }
 if(!client()&&data.tab!=='lab')return;
 if(Math.abs(dx)<35||Math.abs(dx)<Math.abs(dy)*1.35)return;
 if(e.cancelable)e.preventDefault();
 changePage(dx<0?1:-1);
},{passive:false});
app.addEventListener('touchcancel',()=>{swipeStart=null;});
app.addEventListener('change',e=>{const el=e.target;if(el.matches('[data-tray-filter]')){trayFamily=el.value;trayPage=0;render();return;}if(el.matches('select[data-field],select[data-component]')){updateField(el);save();render();}});
app.addEventListener('input',e=>{const el=e.target;
 if(data.tab==='journal'&&el.dataset.journalNote){
  const entry=journalEntry(G(),el.dataset.journalNote);
  if(entry&&currentSave()){entry.note=el.value.slice(0,120);save();}
  return;
 }
 if(el.matches('input[data-field]')){updateField(el);save();refreshQuote();}});
app.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const {action,id,layer,tab}=b.dataset;
if(conflict&&!['sheet-close','avatar-close','release-close','dismiss','nav'].includes(action)){storageWarning();return;}
switch(action){
case 'journal-open':
 journalFrom=data.tab;journalFocus=id??null;journalFilter='all';setNotice('');go('journal');break;
case 'journal-back':setNotice('');go(journalFrom==='reply'&&!reply()?'letters':journalFrom);break;
case 'journal-filter':journalFilter=id;journalFocus=null;render({resetScroll:true});break;
case 'journal-copy':{
 if(data.tab!=='journal')break;
 const row=journalEntry(G(),id);
 if(!row)break;
 if(data.draft.length&&draftSignature(data.draft)!==draftSignature(row.formula)&&!confirm('Ganti draft brand dengan racikan jurnal? Trial dan pesanan klien tetap tersimpan.'))break;
 mutate(()=>{
  data.draft=recall(G(),id);data.tab='lab';labPanel='';practiceResult=null;overrideTab=null;lastTick=null;
  activeLayer='top';trayFamily='all';trayPage=0;showLocked=false;
 },'Formula disalin. Trial dan kredit tetap utuh.');
 break;
}
case 'close-letter':letterPreview=null;render({resetScroll:true});break;
case 'read-letter':case 'accept-letter':if(data.tab==='letters')mutate(()=>{
 const o=Private.letters(G()).find(x=>x.id===id);
 if(!o||action==='accept-letter'&&id!==letterPreview)throw Error('Surat telah berganti.');
 if(action==='read-letter'&&!o.receipt&&!o.due){letterPreview=id;stopWait();overrideTab=null;return;}
 letterPreview=null;
 stopWait();overrideTab=null;data.privateKind=o.kind;
 if(o.receipt){data.tab='reply';return;}
 Private.begin(G(),id);data.tab='private';labPanel='notes';activeLayer='top';
 trayFamily='all';showLocked=false;trayPage=0;practiceResult=null;
 },'');break;
case 'private-send':if(personal()&&labPanel==='notes')mutate(()=>{
 Private.deliver(G(),data.privateKind);data.tab='reply';labPanel='';
 overrideTab=null;trayPage=0;trayFamily='all';showLocked=false;
 },'');break;
case 'buzz-open':openBuzz();break;
case 'buzz-back':setNotice('');go(buzzFrom);break;
case 'buzz-step':stepBuzz(Number(b.dataset.dir));break;
case 'live-start':if(data.tab==='buzz')mutate(()=>{
 if(id!==Bespoke.request(G())?.id)throw Error('Tawaran LIVE sudah berganti.');
 const o=Bespoke.start(G());stopWait();overrideTab=null;
 activeLayer='heart';trayPage=0;trayFamily='all';showLocked=false;
 data.tab='live';labPanel='notes';practiceResult=null;
 },'');break;
case 'live-send':if(live()&&labPanel==='notes')mutate(()=>{
 Bespoke.deliver(G());labPanel='';overrideTab=null;trayPage=0;trayFamily='all';showLocked=false;
 buzzIndex=0;data.buzzSeen=G().events.length;data.tab='buzz';
 },'');break;
case 'job-take':mutate(()=>{
 const job=E.takeJob(G(),id);
 if(job.status==='rejected')return job;
 overrideTab=null;trayFamily='all';trayPage=0;showLocked=false;activeLayer='top';
 data.tab='commission';labPanel='notes';practiceResult=null;return job;
 },job=>job.status==='rejected'?'Lamaran ditolak. Coba house lokal atau kompetisi.':'');break;
case 'job-decline':mutate(()=>E.takeJob(G(),id,true),'Tawaran ditolak.');break;
case 'job-cancel':if(confirm('Batalkan proyek tanpa honor? Reputasi berkurang 3.'))mutate(()=>E.cancelJob(G()),'Kontrak dibatalkan.');break;
case 'job-send':mutate(()=>{
 if(data.tab!=='commission'||!client())throw Error('Kontrak tidak aktif.');
 const entry=E.submitJob(G(),client().draft);
 labPanel='';overrideTab=null;data.tab='jobs';trayPage=0;trayFamily='all';
 return entry;
 },entry=>entry.change==='reopened'?'Modal pulih. Brand kembali beroperasi.':'');break;
case 'room-preview':previewRoom(G().progression.labTier-1);break;
case 'catalog-page':catalogPage+=Number(b.dataset.dir);render({resetScroll:true});break;
case 'nav':if(tab==='commission'){if(!G().jobs.active)break;trayFamily='all';trayPage=0;showLocked=false;}
 setNotice('');go(tab);break;
case 'production-step':stopWait();productionStep=b.dataset.step;setNotice('');render({resetScroll:true});break;
case 'mixer-open':labPanel='mixer';setNotice('');render();if(data.motion!==false)moveMixer(app.querySelector('.mixer-view .stirrer'));break;
case 'mixer-replay':if(data.motion!==false)moveMixer(app.querySelector('.mixer-view .stirrer'));break;
case 'formula-open':labPanel='formula';setNotice('');render();break;
case 'sheet-close':closeSheet();break;
case 'layer':activeLayer=layer;trayPage=0;setNotice('');render();break;
case 'tray-prev':changePage(-1);break;
case 'tray-next':changePage(1);break;
case 'tray-locked':showLocked=!showLocked;trayPage=0;render();break;
case 'ingredient-step':ingredientStep=Number(b.dataset.ul);render();break;
case 'ingredient-add':{
 const before=solution(desk().draft);
 mutate(()=>{if(!rack().some(m=>m.id===id))throw Error('Material belum tersedia.');const left=20000-desk().draft.reduce((n,x)=>n+x.ul,0);if(left<ingredientStep)throw Error('Sisa formula '+num(left/1000)+' ml. Pilih takaran lebih kecil.');changeDraft(id,activeLayer,ingredientStep);},'');
 if(!error&&!personal())moveMixer(app.querySelector('.bench-mixer .stirrer'),'pour',before.fraction,{id,before:before.color});
 break;
}
case 'pack-tab':if(Object.hasOwn(packTabs,b.dataset.kind)){activePack=b.dataset.kind;render();}break;
case 'pack-scroll':{const track=app.querySelector('.pack-carousel');if(track)track.scrollBy({left:Number(b.dataset.dir)*Math.max(120,track.clientWidth*.72),behavior:'smooth'});break;}
case 'fill-size':{
 const ml=Number(b.dataset.ml);
 if(!RULES.releaseSizes.includes(ml))break;
 mutate(()=>{data.opts.volume=ml;},'');
 app.querySelector('[data-action="fill-size"][data-ml="'+ml+'"]')?.focus({preventScroll:true});
 break;
}
case 'pack-select':mutate(()=>{const kind=b.dataset.kind;if(!Object.hasOwn(packTabs,kind)||!E.packagingAccess(G(),kind,id))throw Error('Kemasan belum terbuka.');data.opts.components[kind]=id;},'');break;
case 'avatar-open':draftLook={...data.avatar};lookTab='preset';avatarOpen=true;setNotice('');render();break;
case 'avatar-close':
 draftLook=null;avatarOpen=false;render();app.querySelector('[data-action="avatar-open"]')?.focus({preventScroll:true});break;
case 'avatar-gender':case 'avatar-tab':case 'avatar-cycle':case 'avatar-option':case 'avatar-reset':case 'avatar-shuffle':case 'avatar-preset':
 updateLook(action,b);break;
case 'avatar-save':
 if(avatarOpen)mutate(()=>{
  draftLook.name=(input('avatar-name')??draftLook.name).trim().slice(0,24)||'Perfumer';
  data.avatar=outfit(draftLook);avatarOpen=false;draftLook=null;
 },'Karakter disimpan.');
 app.querySelector('[data-action="avatar-open"]')?.focus({preventScroll:true});break;
case 'motion-toggle':mutate(()=>{data.motion=data.motion===false;},'');break;
case 'retry-save':lastTick=null;save();render();break;
case 'dismiss':setNotice('');render();break;
case 'brand':mutate(()=>{const val=input('brand').trim();if(!val)throw Error('Nama brand tidak boleh kosong.');data.brand=val;},'Nama brand disimpan.');break;
case 'reset':if(currentSave()&&confirm('Hapus save lokal dan mulai permainan baru? Tindakan ini tidak dapat dibatalkan.')){saveLock='';storageOK=true;data=fresh();catalogPage=0;elapsed=0;overrideTab=null;lastTick=null;practiceResult=null;releaseReveal=null;activePack='bottles';setNotice('Game baru dimulai.');save();render();}break;
case 'adjust':mutate(()=>{if(Number(b.dataset.delta)!==-500)throw Error('Tambahkan bahan dari tray.');changeDraft(id,layer,-500);},'');break;
case 'remove':mutate(()=>{desk().draft=desk().draft.filter(x=>x.id!==id||x.layer!==layer);},'');break;
case 'clear-draft':mutate(()=>{desk().draft=[];},'Draft dikosongkan.');break;
case 'example':if(!desk().draft.length||confirm('Ganti draft dengan formula contoh?'))mutate(()=>{labPanel='';desk().draft=[{id:'lemon',layer:'top',ul:5000},{id:'lavender',layer:'heart',ul:10000},{id:'cedarwood_accord',layer:'base',ul:5000}];},'');break;
case 'practice':{try{if(!canPractice())throw Error('Isi formula 20 ml dengan bahan yang sudah terbuka.');const profile=E.evaluate(desk().draft,E.career(G()).blending);const feedback=E.trialFeedback(G(),{id:'practice',profile});
 labPanel='notes';practiceResult={signature:draftSignature(),week:G().week,feedback,mood:impression(feedback,profile)};setNotice('');render();
 playTest();}catch(err){setNotice(err.message,true);render();}break;}
case 'nose-replay':playTest();break;
case 'trial-review':labPanel='notes';setNotice('');render();break;
case 'trial':{
 const check=blendReadiness();
 if(check.risk&&!confirm(check.message+' Tetap bayar trial ini?'))break;
}
mutate(()=>{const state=blendReadiness();if(state.code!=='ready')throw Error(state.message);const t=E.runTrial(G(),desk().draft);practiceResult=null;labPanel='';overrideTab=null;data.trialId=t.id;return t;},t=>data.tab==='lab'?'':'Trial '+t.id+' selesai.');
 if(!error){
  const lab=app.querySelector('.atelier');
  lab?.classList.add('mixing');
  lab?.addEventListener('animationend',event=>{if(event.animationName==='inspect-mix')lab.classList.remove('mixing');});
  moveMixer(app.querySelector('.bench-mixer .stirrer'));
 }
 break;
case 'copy':mutate(()=>{labPanel='';desk().draft=structuredClone(G().trials.find(t=>t.id===id).formula);},'Formula disalin.');break;
case 'choose':data.trialId=id;setNotice('');go('production');break;
case 'buy':mutate(()=>E.buyMaterial(G(),id),cost=>name(id)+' kini dimiliki permanen · '+money(cost)+' kredit.');break;
case 'line-preview':if(data.tab==='production')machineShow('preview');break;
case 'line-replay':if(releaseReveal)machineShow('replay');break;
case 'launch':if(releaseReveal||line.active)break;mutate(()=>{const t=selectedTrial();let q;if(t)try{q=currentQuote();}catch{}const ready=releaseReadiness(t,data.opts,q);if(!ready.ready)throw Error(ready.message);const p=E.launch(G(),t.id,data.opts);stopWait();releaseReveal=p.id;catalogPage=0;elapsed=0;overrideTab=null;lastTick=null;productionStep='design';data.opts=defaults();data.trialId=null;if(draftSignature()===draftSignature(t.formula))desk().draft=[];practiceResult=null;data.tab='catalog';return p;},'');
 if(!error&&releaseReveal&&storageOK)machineShow('launch');
 break;
case 'release-close':lastTick=null;releaseReveal=null;setNotice('');render();break;
case 'research':mutate(()=>E.startResearch(G(),id),'Riset dimulai. Kemajuan dihitung setiap minggu.');break;
case 'upgrade':mutate(()=>E.upgradeLab(G()),'Fasilitas berhasil ditingkatkan.');break;
case 'downgrade':if(confirm('Turunkan fasilitas tanpa pengembalian biaya?'))mutate(()=>E.downgradeLab(G()),'Fasilitas diturunkan.');break;
case 'wait-slot':toggleWait();break;
case 'clock-toggle':{
 if(waiting){toggleWait();break;}
 const clock=clockSettings();
 if(clock.paused||editing()&&overrideTab!==data.tab){
  if(pendingSeasonEnd()){
   const before=G().week;nextWeek(true);if(G().week===before)break;
  }
  clock.paused=false;overrideTab=editing()?data.tab:null;
 }else clock.paused=true;
 lastTick=null;setNotice('');render();save();break;
}
case 'clock-speed':{if(waiting){stopWait();render();break;}const clock=clockSettings();clock.speed=clock.speed===4?1:clock.speed*2;lastTick=null;render();save();break;}

}});
try{render();save();}catch(e){
 if(!lastSave)throw e;
 saveLock='Save tidak dapat ditampilkan. Data asli tetap disimpan. Sesi sementara ini tidak akan tersimpan.';
 storageOK=false;data=fresh();render();
}

document.addEventListener?.('keydown',event=>{
 if(data.tab==='buzz'&&!conflict&&!roomPreview){
  if(event.key==='Escape'){go(buzzFrom);return;}
  if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();stepBuzz(event.key==='ArrowDown'?1:-1);return;}
 }
 if(event.key!=='Escape'||line.active||roomPreview||labPanel)return;
 const action=avatarOpen?'avatar-close':releaseReveal?'release-close':null;
 if(action)app.querySelector('[data-action="'+action+'"]')?.click();
});
document.addEventListener?.('visibilitychange',()=>{lastTick=null;});
window.setInterval?.(clockTick,200);

// A shareable R&D preview opens with time suspended, even on a fresh save.
const previewId=new URLSearchParams(window.location?.search).get('room');
if(previewId)previewRoom(LABS.findIndex(lab=>lab.id===previewId));
