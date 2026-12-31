import {gains} from './career.mjs';
import {calendar,previewLearning,clientWeeks} from './src/engine.mjs';
import {INGREDIENTS} from './src/config.mjs';
import {labels,letters,review,suggest} from './src/private.mjs';

const ml=n=>n.toLocaleString('id-ID');
const layerName={top:'Top',heart:'Heart',base:'Base'};
const name=id=>({methyl_dihydrojasmonate:'Methyl DHJ',woody_amber_molecule:'Woody Amber'}[id]??INGREDIENTS[id].name.replace(/ (Accord|EO|Molecule)$/,''));
const sep=ids=>ids.map(name).join(' · ');
const inks={memory:'#286261',twist:'#92412c',duo:'#65436d',notes:'#4b672e'};
const bottle=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M-6 0h12v6H-6zM-4 6h8v4l7 4v23h-22V14l7-4z"/><path fill="${c}" fill-opacity=".5" d="M-9 19h18v16H-9z"/><path d="M-6 12l-3 3v11M-4 24h8v6h-8z"/></g>`;
function sketch(o){
 const art={
  memory:`<path fill="#85acc0" fill-opacity=".32" d="M7 20Q1 11 14 10Q18-1 30 6Q45 0 46 12Q55 13 52 20Z"/>
  <path d="M9 24l-3 6m12-6-6 10m12-9-4 7m25-8-4 7m11-8-3 5M4 45q14-5 27-1t25 0M32 50q10 3 25-1t35-2M9 51l14-1M56 43q16-9 35 1M75 40Q70 29 76 17M78 40Q73 27 76 17"/>
  <path fill="#80aa79" d="M76 17Q62 9 57 21L76 17Q62 18 62 28L76 17Q80 24 89 26Q86 17 76 17Q85 11 93 16Q86 5 76 17Q75 6 67 5Z"/>
  <path fill="#e7b746" d="M32 16h9L31 28l7-1-15 15 6-11h-6z"/>`,
  twist:bottle(28,11,'#59948c')+`<path d="M41 37Q51 46 72 31Q81 24 76 12M63 15q-10 12-6 24M53 18Q40 21 51 32Q64 21 53 18ZM57 39q6-15 14-12-1 12-14 12M70 8l6 4 6-5M84 19v11m-5-5h10M8 9v8m-4-4h9"/>`,
  duo:bottle(22,10,'#6a9caa')+bottle(74,10,'#d48b50')+`<path d="M41 27h14m-7-7v14M28 7Q46-3 67 7M26 50q21 8 43 0M4 42h9m70 0h9"/>`,
  notes:`<path d="M18 47l47-30M35 36Q33 15 19 13Q17 28 35 36M47 29Q48 8 62 7Q61 19 47 29M39 34Q55 46 65 35Q50 30 39 34M24 43q10 10 25 5-14-8-25-5"/>
  <path fill="#db9e88" fill-opacity=".5" d="M71 17Q60 10 67 5Q73 2 75 11Q78 1 84 7Q89 13 81 16Q93 17 88 24Q81 30 77 21Q75 33 68 28Q61 24 71 17Z"/><circle cx="76" cy="17" r="4"/><path d="M7 33h13m-6-6v12m66-4v13m-6-6h12"/>`
 };
 if(o.kind==='memory'&&o.month%3===1)art.memory='<path d="M18 6h58v40H18zM46 6v40M23 10h18v31H23zM51 10h19v31H51ZM37 24v5m18-5v5M20 46v5h6v-5m44 0v5h5v-5M9 52h78M3 12h9M8 7v10M81 27h11m-6-6v12"/>';
 if(o.kind==='memory'&&o.month%3===2)art.memory='<path d="M7 9h58q7 0 13 9l9 18q1 6-6 6H7zM61 15h10l8 13H61zM14 16h12v11H14zM33 16h12v11H33zM8 33h75M2 51h90"/><circle cx="21" cy="46" r="4"/><circle cx="70" cy="46" r="4"/>';
 return `<svg class="sketch" viewBox="0 0 96 56" aria-hidden="true" stroke="${inks[o.kind]}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round">${art[o.kind]}</svg>`;
}
export function envelope(){
 return `<button class="correspondence" data-action="nav" data-tab="letters" aria-label="Private Bespoke">
 <svg viewBox="0 0 70 50" aria-hidden="true" stroke="#74411d" stroke-width="1.8" stroke-linejoin="round"><path fill="#dfb573" d="M4 4h62v42H4Z"/><path fill="#f9e3ac" d="M4 46l31-26 31 26z"/><path fill="#fff2cd" d="M4 4l31 25L66 4Z"/><circle cx="35" cy="26" r="10" fill="#983829"/><circle cx="35" cy="26" r="7" fill="none" stroke="#e59b61"/><path d="M35 20q-8 9 0 10 8-1 0-10" fill="#f6d793"/></svg>
 <b>Private</b></button>`;
}
export function inbox(s,selected){
 const orders=letters(s),count=orders.filter(o=>o.receipt).length;
 const cal=calendar(s),picked=orders.find(o=>o.id===selected&&!o.receipt&&!o.due);
 if(picked)return `<section class="pb-box"><header><h2>Surat pribadi</h2><button data-action="close-letter">Tutup</button></header>
 ${letterView(picked)}<article class="pb-request pb-reply">
 <strong>Honor ${picked.fee} kredit + tip</strong>
 <p>${gains(previewLearning(s,picked))} jika dikirim sekarang. Nilai 90+ memberi tambahan 2 XP dasar.</p>
 <p>Terima dalam ${cal.weeksUntilReset} minggu. Setelah menerima, selesaikan dalam ${clientWeeks} minggu. Tepat waktu +1 reputasi, terlambat −2.</p>
 <button class="gold-key block" data-action="accept-letter" data-id="${picked.id}">Terima & racik</button>
 <button class="secondary block" data-action="close-letter">Kembali tanpa menerima</button></article></section>`;
 return `<section class="pb-box">
 <header><div><small>STUDIO · BULAN ${cal.month}</small><h2>Private Bespoke</h2></div><button data-action="nav" data-tab="office">Studio</button></header>
 <p>Pilih surat untuk meracik secara pribadi. Klien membayar bahan. Trial dan kuota rilis tetap utuh.</p>
 ${orders.map(o=>`<button data-action="read-letter" data-id="${o.id}" class="pb-letter" style="--ink:${inks[o.kind]}">
 ${sketch(o)}<span><small>${labels[o.kind]} · ${o.house}</small><strong>${o.title}</strong>
 <em>${o.receipt?'✓ Terkirim · +'+ml(o.receipt.amount-(o.receipt.settled??0))+' kredit':(o.due?'Sisa '+(o.due-s.week)+' minggu · '+ml(o.draft.reduce((n,x)=>n+x.ul,0)/1000)+' ml':'Honor '+o.fee+' kredit · Baca surat')}</em></span><b>›</b></button>`).join('')}
 <footer>${count}/4 selesai · Surat baru dalam ${cal.weeksUntilReset} minggu. Surat yang belum diterima berganti tanpa penalti.</footer></section>`;
}
export function letterView(o){
 return `<div class="pb-paper" style="--ink:${inks[o.kind]}"><small>${labels[o.kind]} · Dari ${o.house}</small><h3>${o.title}</h3><p>“${o.story}”</p></div>`;
}
export function receipt(o){
 return `<section class="pb-box"><header><h2>Surat balasan</h2><button data-action="nav" data-tab="letters">Semua surat</button></header>
 <article class="pb-reply">${sketch(o)}<h3>${o.title}</h3><p>“${o.reply}”</p><em>— ${o.house}</em>
 <b>Nilai ${o.receipt.score}/100</b><span>Honor ${o.fee} + tip ${o.receipt.tip}</span>
 ${o.receipt.settled?`<span>Tunggakan dibayar ${ml(o.receipt.settled)} kredit</span>`:''}
 <strong>+${ml(o.receipt.amount-(o.receipt.settled??0))} kredit</strong>${o.receipt.learning?`<span>${gains(o.receipt.learning)} · +1 reputasi</span>`:''}<div class="pb-stamp">TERKIRIM</div></article></section>`;
}
export function privateHint(s,o,layer){
 const r=review(s,o),failed=r.checks.find(t=>t.over);
 if(failed)return 'Kurangi '+failed.label+' di catatan formula.';
 if(r.ready)return 'Sesuai surat · Cek honor sebelum kirim.';
 const next=r.checks.find(t=>!t.ok&&t.layer===layer)??r.checks.find(t=>!t.ok);
 if(next)return `${layerName[next.layer]} · ${next.label} · ${ml(next.ml)} dari ${next.min}–${next.max} ml`;
 if(r.total===20)return 'Perkuat '+r.refs.find(t=>!t.ok).name+' · Lihat surat';
 const ids=suggest(o,layer).filter(id=>s.materialCollection.includes(id));
 return ids.length&&r.refs.length?layerName[layer]+' · '+sep(ids):'Sisa '+ml(20-r.total)+' ml · Bebas berkreasi';
}
export function deskView(o,motion){
 const entries=o.draft,total=entries.reduce((n,x)=>n+x.ul,0)/1000;
 const lines=entries.slice(-3);
 return `<section class="pb-board" aria-label="Meja Private Bespoke" data-motion="${motion}">
 <button data-action="trial-review" class="pb-card" aria-label="Baca surat dari ${o.house}">
 <small>${o.house} · Surat</small>${sketch(o)}<strong>${o.title}</strong><em>“${o.story}”</em></button>
 <button class="pb-pad" data-action="formula-open" aria-label="Formula ${ml(total)} / 20 ml, edit komposisi">
 <b>Formula <i>✎</i></b>
 <span class="pb-lines">${entries.length?lines.map(x=>`<span><i>${name(x.id)}</i> ${ml(x.ul/1000)} ml</span>`).join(''):'<i>Top → Heart → Base</i><i>Ide awal…</i>'}</span>
 <strong>${entries.length>3?'+'+(entries.length-3)+' · ':''}${ml(total)} / 20 ml</strong>
 <svg class="pb-pencil" viewBox="0 0 16 133" aria-hidden="true" stroke="#533718" stroke-width="1"><path fill="#e3a33a" d="M2 5h12v108l-6 17-6-17z"/><path fill="#ffe0a3" d="M2 113l6 17 6-17-6 2z"/><path d="M8 115V13M6 124h4l-2 6z" fill="#3e372e"/><path fill="#e88c7b" d="M2 12V3Q8 0 14 3v9z"/><path fill="#c3ba9c" d="M2 12h12v9H2z"/></svg></button>
 </section>`;
}
export function requestSheet(s,o){
 const r=review(s,o);
 return `<article class="pb-request">${letterView(o)}
 <p>Sisa ${o.due-s.week} minggu · Terlambat −2 reputasi</p><h4>Catatan perfumer</h4>
 ${r.refs.map(ref=>`<div class="pb-goal"><strong>${ref.ok?'✓ ':''}${ref.name} · ${ref.match===null?'min. '+ref.min+'%':ref.match+'% / min. '+ref.min+'%'}</strong>
 <span>${ref.ids.map(name).join(' → ')}</span></div>`).join('')}
 ${r.refs.length?'<p>Kemiripan dinilai saat 20 ml dari profil aroma, pembuka, dan aroma akhir.'+(r.refs.length===2?' Seimbangkan keduanya untuk nilai lebih tinggi.':'')+'</p>':''}
 ${r.checks.map(t=>`<div class="pb-goal"><strong>${t.ok?'✓ ':''}${layerName[t.layer]} · ${t.label}</strong><b>${ml(t.ml)} / ${t.min}–${t.max} ml</b>
 ${t.ids.length>1?'<span>'+sep(t.ids.filter(id=>s.materialCollection.includes(id)))+'</span>':''}</div>`).join('')}
 ${r.checks.some(t=>t.ids.length>1)?'<p>Boleh padukan bahan dalam satu kelompok. Takarannya dijumlahkan.</p>':''}
 <strong>${ml(r.total)}/20 ml · Honor ${o.fee} kredit${r.ready?' + tip '+r.tip:' + tip'}</strong>
 ${r.ready?`<p>${gains(previewLearning(s,{kind:o.kind,score:r.score}))}</p>`:''}
 ${r.ready&&s.economy.arrears?`<p>Potongan tunggakan ${ml(Math.min(r.amount,s.economy.arrears/100))} kredit.</p>`:''}
 ${r.ready?`<button class="gold-key" data-action="private-send">Kirim ke ${o.house} · +${ml(Math.max(0,r.amount-s.economy.arrears/100))} kredit</button>`:r.total===20?`<p class="pb-warning">${privateHint(s,o,'top')}</p>`:'<p>Lengkapi hingga 20 ml dengan bahan pilihanmu.</p>'}
 <button data-action="sheet-close" class="pb-continue">${r.total?'Kembali meracik':'Mulai meracik'}</button>
 <button class="secondary" data-action="nav" data-tab="letters">Kembali ke surat</button></article>`;
}
