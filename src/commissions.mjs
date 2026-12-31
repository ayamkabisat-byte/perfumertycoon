import {calendar} from './calendar.mjs';
import {INGREDIENTS} from './config.mjs';
import {transact} from './economy.mjs';
import {learnClient} from './progression.mjs';

// All houses, budgets and probabilities are fictional game parameters.
// Lead and supporting note ranges in ml per 20 ml, narrower for prestige work.
const targets=[
 [[5,9],[3,6]], [[6,10],[3,5]], [[4,7],[5,8]],
 [[6,8],[2,4]], [[5,8],[4,7]], [[4,7],[5,7]],
 [[7,9],[3,4]], [[5,7],[6,8]], [[3,5],[5,7]]
];
const briefs=[
 ['Rintik Studio','Kebun selepas hujan','Teh hijau di antara pepohonan basah. Beri sedikit aroma tanah di akhir.','green_tea_accord','patchouli',520],
 ['Oase','Pagi di beranda','Jeruk yang cerah, lalu musk bersih seperti kemeja baru.','orange','clean_musk_accord',490],
 ['Rumah Sela','Lemari kayu','Lavender lembut di atas hangatnya kayu cedar.','lavender','cedarwood_accord',510],
 ['Sniff & Co.','Malam pertama','Mawar segar yang perlahan berubah manis seperti vanila.','rose_accord','vanillin',760],
 ['Nusa Atelier','Senja di pesisir','Bergamot berkilau di atas musk yang tertinggal di kulit.','bergamot_accord','clean_musk_accord',800],
 ['Embun Pagi','Hari libur','Bunga melati bertemu secangkir teh hangat.','jasmine_accord','black_tea_accord',820],
 ['Doir','Setelan malam','Lavender yang tegas, dengan jejak patchouli menyerupai tanah basah.','lavender','patchouli',1150],
 ['Lewis Vitas','Hutan berkabut','Perjalanan ke Jepang. Padukan teh hijau dengan kayu hinoki.','green_tea_accord','hinoki_accord',1200],
 ['Tom Fjord','Beludru','Iris yang terasa seperti bedak, di atas cedar kering.','orris_butter','cedarwood_accord',1300]
].map(([house,title,story,lead,base,fee],i)=>({house,title,story,lead,base,fee,targets:targets[i]}));
const assert=(ok,m)=>{if(!ok)throw Error(m)};
const sum=(items,key)=>items.reduce((n,x)=>n+(x[key]??0),0);
const dominant=values=>Object.entries(values??{}).sort((a,b)=>b[1]-a[1])[0]?.[0];
export function initJobs(s){
 return s.jobs??={seed:s.rng,month:-1,board:[],active:null,history:[],badWeeks:0,bankrupt:false};
}
// Keep hiring rolls independent of market RNG. Reloading a listing cannot reroll it.
function roll(j,offset){
 let x=(j.seed+Math.imul(j.month+1,2654435761)+offset)>>>0;
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)%100;
}
export function perfumerProfile(s){
 const j=initJobs(s),done=j.history.filter(h=>h.result==='paid');
 const families={};
 let reputation=0;
 for(const p of s.products){
  const reviews=p.launchReviews??[];
  const mean=reviews.length?sum(reviews,'score')/reviews.length:0;
  reputation+=2+Math.min(6,Math.floor(p.sold/30))+(mean>=75?14:mean>=60?4:0);
 }
 // Interleave private outcomes with House work in completion order.
 const clients=s.clientHistory??[];
 let index=0;
 const apply=delta=>{reputation=Math.min(100,Math.max(0,reputation+delta));};
 reputation=Math.min(100,reputation);
 for(const [i,h] of j.history.entries()){
  while(clients[index]?.afterJobs<=i)apply(clients[index++].change);
  const change=h.result==='paid'?(h.score>=85?12:8):h.result==='lost'?0:-3;
  apply(change);
 }
 while(index<clients.length)apply(clients[index++].change);
 for(const family of [...s.products.map(p=>dominant(p.profile?.families)),...done.map(h=>h.family)]){
  if(family)families[family]=(families[family]??0)+1;
 }
 const favorite=dominant(families);
 return {reputation:Math.min(100,Math.max(0,reputation)),completed:done.length,fees:sum(done,'fee'),royalties:sum(done,'earned'),
  signature:families[favorite]>=2?favorite:null,diversity:Object.keys(families).length,units:sum(s.products,'sold')};
}
export function jobBoard(s){
 const j=initJobs(s);
 const cal=calendar(s);
 if(j.month===cal.monthKey)return j.board;
 const previous=j.board.find(x=>x.kind==='offer')?.house;
 j.month=cal.monthKey;
 const p=perfumerProfile(s);
 const make=(index,kind,threshold,chance=100)=>({
  ...briefs[index],id:j.month+'-'+kind,kind,threshold,chance,status:'open',duration:4,
  royalty:kind==='offer'&&index>=6?3:0
 });
 j.board=[make(j.month%3,'local',65),make(3+j.month%3,'select',74,Math.min(95,48+p.reputation)),
  make(3+(j.month+1)%3,'contest',72)];
 if(p.reputation>=8){
  const pool=p.reputation>=20?briefs.slice(6):briefs.slice(3,6).filter(b=>!j.board.some(job=>job.house===b.house));
  const available=pool.length>1?pool.filter(b=>b.house!==previous):pool;
  const match=available.filter(b=>[b.lead,b.base].some(id=>INGREDIENTS[id].family===p.signature));
  const options=match.length&&roll(j,9)<65?match:available;
  const brief=options[(j.month+roll(j,3))%options.length];
  j.board.unshift(make(briefs.indexOf(brief),'offer',p.reputation>=20?80:74));
 }
 return j.board;
}
export function takeJob(s,id,decline=false){
 const j=initJobs(s),job=jobBoard(s).find(b=>b.id===id);
 assert(job?.status==='open','Lowongan sudah ditutup.');
 if(decline){
  assert(job.kind==='offer','Tawaran tidak tersedia.');
  job.status='declined';return job;
 }
 assert(!j.active,'Selesaikan kontrak aktif dulu.');
 if(job.kind==='select'&&roll(j,1)>=job.chance){job.status='rejected';return job;}
 job.status='taken';
 j.active={...job,start:s.week,due:s.week+job.duration,draft:[]};
 return job;
}
export function jobMaterials(s){
 const a=s.jobs?.active;
 return [...new Set([...(a?[a.lead,a.base]:[]),...s.materialCollection])].map(id=>INGREDIENTS[id]);
}
export function assessJob(s,formula,profile){
 const job=s.jobs?.active;
 assert(job&&s.week<job.due,'Kontrak sudah berakhir.');
 const allowed=new Set(jobMaterials(s).map(i=>i.id));
 assert(formula.every(x=>allowed.has(x.id)),'Bahan di luar kontrak.');
 const amount=id=>formula.filter(x=>x.id===id).reduce((n,x)=>n+x.ul,0)/1000;
 const lead=amount(job.lead),base=amount(job.base);
 const fit=(value,[min,max])=>Math.max(0,1-Math.max(min-value,value-max,0)/min);
 const main=fit(lead,job.targets[0]),support=fit(base,job.targets[1]);
 const score=Math.round(.4*profile.quality+35*main+25*support);
 const ready=score>=job.threshold&&main===1&&support===1;
 return {leadMl:lead,baseMl:base,score,ready,quality:Math.round(profile.quality),family:dominant(profile.families)};
}
function close(s,result,details={}){
 const j=s.jobs,{draft,...job}=j.active;
 const entry={...job,status:result,week:s.week,result,earned:0,...details};
 j.history.push(entry);j.active=null;
 const listing=j.board.find(x=>x.id===job.id);
 if(listing)listing.status=result;
 return entry;
}
export function cancelJob(s){assert(s.jobs?.active,'Tidak ada pekerjaan aktif.');return close(s,'cancelled');}
export function deliverJob(s,formula,assessment){
 const j=s.jobs,a=j.active;
 assert(assessment.ready,'Periksa lagi takaran dan skor brief.');
 const rival=a.kind==='contest'?76+roll({...j,month:Number(a.id.split('-')[0])},7)%20:null;
 const won=!rival||assessment.score>=rival;
 const entry=close(s,won?'paid':'lost',{...assessment,rival,formula:structuredClone(formula)});
 if(won){
  const amount=entry.fee*100;
  transact(s,'contract_fee',{cash:amount,income:amount,details:{jobId:a.id}});
  entry.learning=learnClient(s,entry);
 }
 return entry;
}
export function tickJobs(s){
 const j=initJobs(s),expired=j.active&&s.week>=j.active.due?close(s,'expired'):null;
 const newMonth=j.month!==s.releaseMonth;
 const board=jobBoard(s);
 let royalties=0;
 for(const h of j.history){
  const age=s.week-h.week;
  if(!h.royalty||h.result!=='paid'||age<1||age>8)continue;
  const demand=Math.round((h.score-50)*(1.35-age*.09)*(s.trend[h.lead].popularity+50)/100);
  const amount=Math.round(demand*50*h.royalty/100);
  transact(s,'royalty',{cash:amount*100,income:amount*100,details:{jobId:h.id,units:demand}});
  h.earned+=amount;royalties+=amount;
 }
 return {royalties,expired:expired?.house,offer:newMonth?board.find(b=>b.kind==='offer')?.house:null};
}
