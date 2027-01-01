import {discover} from './journal.mjs';
import {clientResult,clientWeeks} from './clients.mjs';
import {capability,learnClient} from './progression.mjs';
import {calendar, evaluate, perfumerProfile, settleFee} from './engine.mjs';
import {transact} from './economy.mjs';

// Personal orders are separate from house contracts and retail production.
// All requested notes are in the starter collection. Audience picks are optional.
const briefs=[
 ['Nara','Teh di teras','Aku ingin wangi teh dingin sepulang kerja. Akhirnya bersih seperti seprai baru, jangan terlalu manis.','green_tea_accord','clean_musk_accord','vanillin','lemon'],
 ['Ardi','Vinil tengah malam','Aku main musik di kedai kecil. Mau lavender yang tenang, lalu kayu cedar. Hindari nilam, ya.','lavender','cedarwood_accord','patchouli','bergamot_accord'],
 ['Sela','Surat merah muda','Untuk ulang tahun pernikahan kami. Mawar dan sedikit vanila mengingatkanku pada kue di pesta dulu. Tanpa lemon, ya.','rose_accord','vanillin','lemon','orange'],
 ['Bimo','Setelah hujan','Aku suka geranium di kebun ayah dan aroma tanah basah. Jangan sampai ada manis vanila.','geranium','patchouli','vanillin','bergamot_accord'],
 ['Tara','Kebaya putih','Besok aku wisuda! Mau melati dengan musk yang bersih. Aku kurang suka aroma nilam.','jasmine_accord','clean_musk_accord','patchouli','orange'],
 ['Raka','Rak buku tua','Aku baru buka toko buku. Ingin teh hangat dan aroma rak kayu. Tolong tanpa mawar.','green_tea_accord','cedarwood_accord','rose_accord','bergamot_accord']
];
export function request(s){
 if(s.bespoke?.active)return s.week>=s.bespoke.active.due?null:s.bespoke.active;
 const month=calendar(s).monthKey;
 if(s.bespoke?.paidMonth===month||s.bespoke?.closedMonth===month)return null;
 const [house,title,story,lead,base,avoid,vote]=briefs[month%briefs.length];
 return {id:'live-'+month,month,house,title,story,lead,base,avoid,vote,draft:[]};
}
export function start(s){
 const order=request(s);
 if(!order)throw Error('Pesanan selesai. Pelanggan berikutnya datang bulan depan.');
 s.bespoke??={completed:0};
 order.due??=s.week+clientWeeks;
 return s.bespoke.active=order;
}
export function progress(order){
 const {lead,base,avoid,vote,draft}=order;
 const dose=(id,layer)=>draft.reduce((n,x)=>n+((!id||id===x.id)&&(!layer||layer===x.layer)?x.ul:0),0)/1000;
 const total=dose(),heart=dose(lead,'heart'),end=dose(base,'base'),banned=dose(avoid);
 const poll=total>=10,bonus=poll&&dose(vote,'top')>=2;
 const fits=heart>=5&&heart<=10&&end>=3&&end<=6&&!banned;
 return {total,heart,end,banned,poll,bonus,fits};
}
export function audience(s,order){
 const x=progress(order);
 return 8+perfumerProfile(s).reputation*2+Math.min(100,s.bespoke?.completed??0)*4+
  Math.floor(x.total*1.5)+(x.fits?15:0)+(x.bonus?12:0);
}
export function estimate(s){
 const order=s.bespoke?.active;
 if(!order||s.week>=order.due||s.bespoke.paidMonth===calendar(s).monthKey)throw Error('Sesi sudah selesai.');
 const {draft}=order;
 const profile=evaluate(draft,capability(s).blending);
 if(draft.some(x=>!s.materialCollection.includes(x.id)))throw Error('Bahan belum terbuka.');
 const x=progress(order);
 if(!x.fits)throw Error('Sesuaikan racikan dengan permintaan pelanggan.');
 const score=Math.min(100,Math.round(45+profile.quality*.55+(x.bonus?4:0)));
 const tip=(score>=85?25:score>=75?10:0)+(x.bonus?15:0);
 return {score,tip,fee:80+tip,viewers:audience(s,order),bonus:x.bonus};
}
export function deliver(s){
 const result=estimate(s),order=s.bespoke.active,month=calendar(s).monthKey;
 const entry={week:s.week,type:'bespoke_live',customer:order.house,title:order.title,...result};
 const amount=result.fee*100;
 transact(s,'bespoke_fee',{cash:amount,income:amount,details:{orderId:order.id}});
 s.bespoke={completed:s.bespoke.completed+1,paidMonth:month,active:null};
 entry.learning=learnClient(s,{kind:'live',id:order.id,score:result.score});
 discover(s,order.draft,'live',order.house);
 entry.reputation=clientResult(s,'live',order,true).change;
 s.events.push(entry);
 const {settled}=settleFee(s,result.fee,{orderId:order.id});
 if(settled)entry.settled=settled;
 return entry;
}
