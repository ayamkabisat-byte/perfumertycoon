import {discover} from './journal.mjs';
import {calendar,evaluate,settleFee} from './engine.mjs';
import {INGREDIENTS} from './config.mjs';
import {clientResult,clientWeeks} from './clients.mjs';
import {capability,learnClient} from './progression.mjs';
import {scoreFormula} from './scoring.mjs';
import {transact} from './economy.mjs';

// Private references are imaginary scents. Their profiles use the same model as a retail release.
const layers=['top','heart','base'];
function perfume(name,...ids){
 const formula=ids.map((id,i)=>({id,layer:layers[i],ul:[6000,8000,6000][i]}));
 return {name,ids,profile:scoreFormula(formula)};
}
const coast=perfume('Selat Biru','bergamot_accord','green_tea_accord','clean_musk_accord');
const ember=perfume('Bara 07','orange','lavender','cedarwood_accord');
const silk=perfume('Sutra Pagi','lemon','rose_accord','clean_musk_accord');
const dusk=perfume('Jam Ungu','bergamot_accord','jasmine_accord','vanillin');
const group=(label,layer,min,max,...ids)=>({label,layer,min,max,ids});
const lightning=group('Kilat citrus','top',3,8,'lemon','bergamot_accord','grapefruit_accord','orange');
const leaves=group('Daun tersapu hujan','heart',4,10,'green_tea_accord','geranium','aquatic_accord','mint_accord');
const soil=group('Tanah basah','base',3,8,'patchouli','petrichor_accord','vetiver_accord','oakmoss_accord');
const wood=group('Kayu tua','base',4,9,'cedarwood_accord','woody_amber_molecule','sandalwood_accord','hinoki_accord');
const flower=group('Kelopak putih','heart',4,9,'jasmine_accord','methyl_dihydrojasmonate','jasmine_absolute');
const lemon=group('Lemon','top',3,7,'lemon');
const rose=group('Rose','heart',5,9,'rose_accord');
const musk=group('Clean Musk','base',4,8,'clean_musk_accord');
const tea=group('Green Tea','heart',4,9,'green_tea_accord');
const cedar=group('Cedarwood','base',4,8,'cedarwood_accord');
const orange=group('Sweet Orange','top',4,7,'orange');
const lavender=group('Lavender','heart',4,9,'lavender');
const vanilla=group('Vanillin','base',3,6,'vanillin');
export const kinds=['memory','twist','duo','notes'];
export const labels={memory:'Cerita aroma',twist:'Parfum + twist',duo:'Dua parfum',notes:'Pilihan note'};
const book={
 memory:[
  ['Lintang','Petir di Pulau Kecil','Di pulau itu, langit mendadak putih tersambar petir. Daun-daun bergetar diterpa hujan. Saat berteduh, aku mencium tanah basah. Bisa kamu botolkan sore itu?',[lightning,leaves,soil],'Aku seperti berdiri lagi di bawah atap dermaga.'],
  ['Gita','Lemari Nenek','Setiap kubuka lemari jati itu, tercium wangi kain bersih, bunga melati yang terselip di lipatan, dan kayu tua.',[group('Kain segar','top',3,7,'linalool','lavender','bergamot_accord'),flower,wood],'Aku jadi ingat kebaya yang biasa dipakai Nenek.'],
  ['Seno','Tiket Terakhir','Menjelang kereta berangkat, ada kulit jeruk di tanganku, teh yang masih mengepul, dan tanah basah di luar jendela.',[group('Kulit jeruk','top',3,7,'orange','lemon','grapefruit_accord'),group('Uap teh','heart',4,9,'green_tea_accord','black_tea_accord'),soil],'Rasanya seperti duduk lagi di gerbong dekat jendela.']
 ],
 twist:[
  ['Reza','Selat Biru, setelah gelap','Aku suka kesegaran Selat Biru. Bisa dibuat lebih berkayu untuk malam hari, tapi tetap tercium parfum yang sama?',[wood],'Segarnya masih ada. Kayunya enak sekali di akhir.',[coast]],
  ['Nala','Bara di kebun teh','Bara 07 selalu kupakai ke kantor. Tambahkan nuansa teh di tengahnya, seperti waktu aku mampir ke kebun teh.',[group('Sentuhan teh','heart',3,7,'green_tea_accord','black_tea_accord')],'Tehnya menyatu, tapi aku masih mengenali Bara. ',[ember]],
  ['Ayu','Sutra yang hangat','Sutra Pagi itu favoritku. Kali ini tambahkan manis yang hangat di akhir untuk musim hujan.',[group('Manis hangat','base',3,6,'vanillin','coumarin','tonka_absolute')],'Akhirnya hangat, tepat seperti yang kubayangkan.',[silk]]
 ],
 duo:[
  ['Damar','Dua sisi senja','Aku sering memakai Selat Biru bersama Bara 07. Buat satu parfum yang menangkap kesegaran teh dan hangatnya kayu sekaligus.',[],'Akhirnya cukup bawa satu botol.',[coast,ember]],
  ['Laras','Surat berdua','Aku memakai Sutra Pagi, pasanganku memakai Bara 07. Untuk hari jadi kami, aku ingin kedua aroma itu bertemu.',[],'Ada kenangan kami berdua di dalamnya.',[silk,ember]],
  ['Bagas','Pukul enam','Aku suka memakai Jam Ungu dan Selat Biru bergantian. Aku ingin teh segarnya masih terasa di balik melati dan vanila.',[],'Melati dan tehnya seperti bergantian muncul.',[dusk,coast]]
 ],
 notes:[
  ['Mira','Mawar di Hari Minggu','Aku ingin pembuka lemon yang cerah, mawar sebagai pusatnya, dan musk bersih yang tertinggal di baju.',[lemon,rose,musk],'Mawarnya lembut sekali. Cocok untuk hari Minggu.'],
  ['Niko','Pagi di studio','Tolong pakai Sweet Orange, Green Tea, dan Cedarwood. Selebihnya aku percayakan padamu.',[orange,tea,cedar],'Ini akan jadi aroma pagi di studioku.'],
  ['Rani','Sebelum lampu padam','Lemon, lavender, lalu vanila di akhir. Aku ingin memakainya selepas pulang kerja.',[lemon,lavender,vanilla],'Aku akan memakainya malam ini.']
 ]
};
function spec(kind,month){
 const options=book[kind];
 const [house,title,story,targets,reply,refs=[]]=options[month%options.length];
 const fee={memory:105,twist:115,duo:125,notes:85}[kind];
 return {id:kind+'-'+month,kind,month,house,title,story,targets,refs,reply,fee};
}
// Only identifiers and player edits are saved, never the model or reference profiles.
export function letters(s){
 const month=calendar(s).monthKey;
 return kinds.filter(k=>s.privateOrders?.[k]?.closedMonth!==month).map(kind=>{
  const slot=s.privateOrders?.[kind],paid=slot?.paidMonth===month;
  const active=slot&&slot.paidMonth==null&&slot.closedMonth==null&&(slot.due!=null?s.week<slot.due:slot.draft?.length);
  const brief=spec(kind,active||paid?slot.month:month);
  return {...brief,due:active?slot.due:null,receipt:paid?slot.receipt:null,draft:active?slot.draft:[]};
 });
}
export function begin(s,id){
 const o=letters(s).find(a=>a.id===id);
 if(!o||o.receipt)throw Error('Surat ini sudah selesai atau diganti.');
 s.privateOrders??={};
 s.privateOrders[o.kind]={month:o.month,draft:o.draft,house:o.house,due:o.due??s.week+clientWeeks};
 return o.kind;
}
export function current(s,kind){
 if(!kinds.includes(kind))return null;
 const slot=s.privateOrders?.[kind];
 if(!slot||slot.paidMonth!=null||slot.closedMonth!=null||s.week>=slot.due)return null;
 return {...spec(kind,slot.month),due:slot.due,get draft(){return slot.draft;},set draft(value){slot.draft=value;}};
}
export function suggest(o,layer){
 return [...new Set([...o.targets.filter(t=>t.layer===layer).flatMap(t=>t.ids),...o.refs.map(r=>r.ids[layers.indexOf(layer)])])];
}
function likeness(a,b){
 const overlap=(x,y)=>Object.keys(y).reduce((n,k)=>n+Math.min(x[k]??0,y[k]),0);
 return Math.round(100*(.5*overlap(a.facets,b.facets)+.25*overlap(a.phases.opening.facets,b.phases.opening.facets)+.25*overlap(a.phases.drydown.facets,b.phases.drydown.facets)));
}
export function review(s,o){
 const draft=o.draft,total=draft.reduce((n,x)=>n+x.ul,0)/1000;
 const profile=total===20?evaluate(draft,capability(s).blending):null;
 const checks=o.targets.map(t=>{
  const ml=draft.reduce((n,x)=>n+(t.layer===x.layer&&t.ids.includes(x.id)?x.ul:0),0)/1000;
  return {...t,ml,ok:ml>=t.min&&ml<=t.max,over:ml>t.max};
 });
 const min=o.kind==='twist'?52:38;
 const refs=o.refs.map(r=>{
  const match=profile?likeness(profile,r.profile):null;
  return {...r,min,match,ok:match!==null&&match>=min};
 });
 const ready=!!profile&&[...checks,...refs].every(x=>x.ok);
 const fit=refs.length?refs.reduce((n,r)=>n+(r.match??0),0)/refs.length:100;
 const balance=refs.length===2?Math.abs(refs[0].match-refs[1].match):0;
 const score=ready?Math.max(0,Math.min(100,Math.round(profile.quality*.55+fit*.25+20-balance*.35))):null;
 const tip=ready?(score>=90?25:score>=80?15:5):0;
 return {total,checks,refs,ready,score,tip,amount:o.fee+tip};
}
export function deliver(s,kind){
 const o=current(s,kind);
 if(!o)throw Error('Tidak ada surat aktif.');
 if(o.draft.some(x=>!s.materialCollection.includes(x.id)))throw Error('Bahan belum terbuka.');
 const result=review(s,o);
 if(!result.ready)throw Error('Lengkapi 20 ml sesuai permintaan klien.');
 const {score,tip,amount}=result;
 const receipt={score,tip,amount};
 transact(s,'bespoke_fee',{cash:amount*100,income:amount*100,details:{orderId:'private-'+o.id}});
 s.privateOrders[kind]={month:o.month,paidMonth:calendar(s).monthKey,receipt};
 receipt.learning=learnClient(s,{kind,score,id:o.id});
 discover(s,o.draft,'private',o.house);
 receipt.reputation=clientResult(s,kind,o,true).change;
 const {settled}=settleFee(s,amount,{orderId:'private-'+o.id});
 if(settled)receipt.settled=settled;
 return receipt;
}
