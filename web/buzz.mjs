import {gains} from './career.mjs';
import {calendar,previewLearning,clientWeeks} from './src/engine.mjs';
import {INGREDIENTS} from './src/config.mjs';
import {INFLUENCERS,RIVALS} from './src/market-config.mjs';
import {request,progress,estimate,audience} from './src/bespoke.mjs';
import {outfit} from './wardrobe.mjs?v=0.19.0';

const notes=id=>INGREDIENTS[id]?.name.replace(/ (Accord|EO)$/,'')??id;
const fmt=n=>n.toLocaleString('id-ID');
const voices={
 nose_notes:['Aku masih mencari keseimbangan antara pembuka dan akhirnya.','Perubahan aromanya menarik untuk disimak sampai akhir.','Perpindahan dari pembuka ke aroma akhir terasa mulus.'],
 odd_bloom:['Aku ingin racikan yang lebih berani.','Ada sisi unik yang bikin aku ingin coba lagi.','Ini tipe racikan yang bikin kolektor penasaran!'],
 budget_nose:['Dengan harga segini, aku masih akan cari pilihan lain.','Masuk daftar coba. Aku mau tes dulu sebelum beli.','Sepadan banget untuk harganya. Masuk daftar belanja!'],
 scent_signal:['Belum masuk daftar rekomendasiku.','Penasaran bagaimana reaksi kalian setelah mencobanya.','Aku bakal pakai ini lagi di video berikutnya!'],
 bottle_diary:['Belum cocok untuk meja riasku.','Coba bayangkan parfum ini di rak kalian.','Langsung masuk daftar favoritku minggu ini.'],
 counter_note:['Aku belum ikut yakin dengan pujiannya.','Ada yang aku suka, ada juga yang masih mengganjal.','Kali ini aku paham kenapa orang menyukainya.']
};
const topics={
 trend_emergence:'Tren baru',rival_dupe:'Dupe terdeteksi',rival_launch:'Rilis baru',
 viral_release:'Sedang viral',viral_revival:'Viral lagi',hidden_gem:'Permata tersembunyi',
 controversial_review:'Ulasan kontroversial',nostalgia_revival:'Gelombang nostalgia',
 launch_review:'Ulasan rilis',influencer_review:'Ulasan kreator',pr_review:'Sampel PR',bespoke_live:'Hasil LIVE'
};
const intro={type:'welcome',week:0};
export function posts(s){
 const list=[];
 for(let i=s.events.length-1;i>=0&&list.length<24;i--){
  const e=s.events[i];
  if(Object.hasOwn(topics,e.type))list.push({e,index:i});
 }
 return list.length?list:[{e:intro,index:-1}];
}
export function unread(data){
 return posts(data.game).filter(x=>x.index>=(data.buzzSeen??0)).length;
}
export function headline(e){return topics[e.type];}
const hearts='<span class="buzz-likes" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span>';
export function phoneKey(data,wide=false){
 const count=unread(data);
 return `<button class="buzz-phone ${wide?'wide':''}" data-action="buzz-open" aria-label="Buka ScentBuzz" data-motion="${data.motion!==false}">
 <svg viewBox="0 0 42 60" aria-hidden="true"><rect x="3" y="1" width="36" height="57" rx="8" fill="#162d2a" stroke="#f2c579" stroke-width="2"/>
 <rect x="7" y="5" width="28" height="49" rx="5" fill="#397466"/><path d="M16 7h10" stroke="#132d26" stroke-width="4" stroke-linecap="round"/>
 <circle cx="21" cy="29" r="12" fill="#eeae58"/><path d="M18 23v12l9-6Z" fill="#183c32"/><circle cx="21" cy="49" r="2" fill="#eace95"/></svg>
 <strong>${wide?'ScentBuzz · Berita & live mixing':'Buzz'}</strong>${count?`<b>${count}</b>`:''}</button>`;
}
function story(s,e){
 const product=s.products.find(p=>p.id===e.productId),rival=s.market?.rivals?.find(p=>p.id===e.productId);
 const source=s.products.find(p=>p.id===e.sourceId)??s.market?.rivals?.find(p=>p.id===e.sourceId);
 const title=product?.name??rival?.name??'Parfum '+e.productId;
 const host=INFLUENCERS.find(x=>x.id===e.reviewer);
 const house=RIVALS.find(x=>x.id===e.houseId)?.name??'House lain';
 const text={
  welcome:'Di sini kamu bisa melihat ulasan kreator dan tren parfum. Mau tampil sendiri? Racik satu parfum khusus untuk pelanggan sambil membaca komentar penonton.',
  trend_emergence:notes(e.topicId)+' mulai ramai dibicarakan. Kalau jadi pembuka parfum baru, kamu akan padukan dengan apa?',
  rival_dupe:house+' merilis versi yang terinspirasi dari '+(source?.name??'parfum populer')+'. Mana yang akan kamu pilih?',
  rival_launch:house+' baru meluncurkan koleksi berikutnya.'+(rival?' Harganya '+fmt(rival.price)+' kredit.':''),
  viral_release:e.negative?'Viral karena kritik! Banyak yang penasaran, tapi komentarnya pedas.':'Parfum ini ramai dibagikan. Apakah rasa penasaran akan berubah jadi penjualan?',
  viral_revival:e.negative?'Parfum lama kembali dibahas. Kali ini kritiknya ramai.':'Lama tak terdengar, parfum ini kembali ramai di linimasa!',
  hidden_gem:'Sempat terlewat saat rilis. Kini komunitas mulai menemukan keunikan aromanya.',
  controversial_review:'Satu ulasan memicu perdebatan. Makin banyak yang kenal, tapi sentimen ikut turun.',
  nostalgia_revival:'Para kolektor berbagi kenangan tentang parfum ini. Siapa yang masih menyimpannya?',
  bespoke_live:`“${e.bonus?'Pilihan penonton ternyata pas banget!':'Ini aroma yang aku bayangkan!'}” · ${e.customer} memberi nilai ${e.score}/100. Honor 80 + tip ${e.tip} = ${e.fee} kredit. ${e.learning?gains(e.learning)+(e.reputation===0?' · Reputasi penuh.':' · +1 reputasi.'):''}${e.settled?' Tunggakan dibayar '+fmt(e.settled)+' kredit.':''}`
 };
 return {host,product,tag:headline(e)??'Selamat datang',
  title:e.type==='welcome'?'Studio kamu bisa siaran!':e.type==='bespoke_live'?e.title:e.type==='trend_emergence'?notes(e.topicId):title,
  body:host?voices[host.id][e.score<50?0:e.score<75?1:2]:text[e.type]};
}
export function feed(data,pos,{esc,bottle,avatarSprite,materialIcon}){
 const s=data.game,list=posts(s),i=Math.min(Math.max(0,pos),list.length-1),{e}=list[i],post=story(s,e);
 const {host,product}=post,idx=INFLUENCERS.indexOf(host);
 const author=host?.name??(e.type==='bespoke_live'?data.avatar.name:'ScentBuzz');
 const look=host?outfit({preset:[2,0,1,3,1,2][idx],dye:idx,glasses:idx%3,cloth:idx%3,fabric:idx}):data.avatar;
 const order=request(s),cal=calendar(e);
 const item=product?bottle(product):INGREDIENTS[e.topicId]?materialIcon(INGREDIENTS[e.topicId]):'';
 const next=order?(s.bespoke?.active?'Lanjutkan LIVE':'Terima LIVE')+' · '+order.house:'Pesanan selesai · Lihat pasar';
 return `<section class="buzz" data-motion="${data.motion!==false}" aria-label="ScentBuzz">
 <header><button data-action="buzz-back" aria-label="Tutup ScentBuzz">‹</button><h2>Scent<span>Buzz</span></h2><small>${i+1} / ${list.length}</small></header>
 <article class="buzz-post" aria-live="polite">
 <div class="buzz-video">${avatarSprite(look)}${item?'<div class="buzz-prop">'+item+'</div>':''}${hearts}
 <strong>${post.tag}</strong>${host?'<b>'+fmt(e.score/10)+'/10</b>':e.type==='bespoke_live'?'<b>'+e.viewers+' penonton</b>':''}
 <div class="buzz-author">${esc(author)}<small>${host?.persona??(e===intro?'Komunitas parfum':'Tahun '+cal.year+' · Bulan '+cal.month+' · M'+cal.weekOfMonth)}</small></div></div>
 <div class="buzz-copy"><h3>${esc(post.title)}</h3><p>${esc(post.body)}</p></div></article>
 <div class="buzz-step"><button data-action="buzz-step" data-dir="-1" aria-label="Kabar lebih baru" ${!i?'disabled':''}>↑</button>
 <span>${list.length>1?'Geser gambar ke atas / bawah':'Kabar baru mengikuti pasar'}</span>
 <button data-action="buzz-step" data-dir="1" aria-label="Kabar lebih lama" ${i===list.length-1?'disabled':''}>↓</button></div>
 <button class="gold-key" data-action="${order?'live-start':'nav'}" data-id="${order?.id??''}" data-tab="market">${next}</button>
 <small>${order?'80 kredit + tip · '+(order.due?'Sisa '+(order.due-s.week)+' minggu':'Tawaran '+calendar(s).weeksUntilReset+' minggu · Kerja '+clientWeeks+' minggu')+' · Telat −2 reputasi':'Pelanggan baru dalam '+calendar(s).weeksUntilReset+' minggu'}</small>
 </section>`;
}
export function liveTiles(s,order){
 const x=progress(order);
 const [who,line]=x.banned?[order.house,'Tanpa '+notes(order.avoid)+', ya.']:
  x.bonus?['Penonton','Pilihan kami masuk! +15 tip']:
  x.poll?['Hasil voting',notes(order.vote)+' · Top ≥2 ml']:
  x.heart>=5&&x.heart<=10?[order.house,'Pas wanginya!']:
  x.total?['@ara','Aku tunggu hasilnya!']:[order.house,'Hai, Kak!'];
 return `<div class="live-counter"><b>● LIVE</b><span>${audience(s,order)} nonton</span></div>
 <span class="live-comment" role="status"><b>${who}</b>${line}</span>${hearts}`;
}
export function liveHint(o){
 const x=progress(o),lead=notes(o.lead),base=notes(o.base);
 if(x.banned)return `${o.house} · Tolong hapus ${notes(o.avoid)} di Formula.`;
 if(x.heart>10||x.end>6)return `${o.house} · Kurangi ${x.heart>10?lead:base} di Formula.`;
 if(x.heart<5)return `${o.house} · ${lead} di Heart, ya! ${fmt(x.heart)}/5 ml`;
 if(x.end<3)return `${o.house} · Tambah ${base} di Base. ${fmt(x.end)}/3 ml`;
 if(!x.bonus&&x.poll&&x.total<=18)return `Penonton · Coba ${notes(o.vote)} di Top (2 ml) +15 tip`;
 if(x.total===20)return `${o.house} · Pas! Cek hasil sebelum kirim.`;
 return `${o.house} · Aku suka! Sisa ${fmt(20-x.total)} ml bebas.`;
}
export function liveSheet(s){
 const o=s.bespoke.active,x=progress(o),r=x.total===20&&x.fits?estimate(s):null;
 const step=(n,min,max)=>n>=min&&n<=max?'✓ ':'';
 return `<article class="live-sheet"><small>● LIVE · ${o.house} · Pesanan pribadi · Sisa ${o.due-s.week} minggu</small>
 <h3>${o.title}</h3><p>“${o.story}”</p>
 <div class="live-list">
 <strong>${step(x.heart,5,10)}Heart · ${notes(o.lead)}</strong><span>${fmt(x.heart)} / 5–10 ml</span>
 <strong>${step(x.end,3,6)}Base · ${notes(o.base)}</strong><span>${fmt(x.end)} / 3–6 ml</span>
 <strong>${!x.banned?'✓ ':''}Tanpa ${notes(o.avoid)}</strong><span>${fmt(x.banned)} ml</span>
 </div>
 <p>${x.poll?`Penonton memilih ${notes(o.vote)}. Tambahkan minimal 2 ml di Top untuk tip 15 kredit. ${x.bonus?'✓ Terpenuhi':'Opsional.'}`:'Saat racikan mencapai 10 ml, penonton akan memilih satu bahan untuk bonus tip.'}</p>
 ${r?`<strong>Nilai ${r.score}/100 · Honor 80 + tip ${r.tip}</strong><p>${gains(previewLearning(s,{kind:'live',score:r.score}))}</p>
 ${s.economy.arrears?`<p>Potongan tunggakan ${fmt(Math.min(r.fee,s.economy.arrears/100))} kredit.</p>`:''}
 <button data-action="live-send" class="gold-key block">Kirim ke ${o.house} · +${fmt(Math.max(0,r.fee-s.economy.arrears/100))} kredit</button>`:
 `<strong>${fmt(x.total)}/20 ml · Honor 80 kredit + tip</strong><p>${x.total===20?liveHint(o):'Lengkapi dengan bahan pilihanmu. Biaya ditanggung pelanggan. Kuota trial dan rilis tetap utuh.'}</p>`}
 <button data-action="sheet-close" class="secondary block">${x.total?'Kembali meracik':'Mulai meracik'}</button>
 <button data-action="buzz-open" class="ghost block">Simpan dan kembali ke ScentBuzz</button></article>`;
}
