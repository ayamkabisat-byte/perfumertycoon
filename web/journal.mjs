import {journalList,journalEntries,journalEntry,getAccord,detect,previewDiscoveries} from './src/journal.mjs';
import {calendar} from './src/calendar.mjs';
import {INGREDIENTS} from './src/config.mjs';
import {materialIcon} from './illustrations.mjs';

const book=`<svg aria-hidden="true" viewBox="0 0 48 44" fill="#ffedbb" stroke="#6f451e" stroke-width="1.7" stroke-linejoin="round"><path fill="#b98342" d="M2 8h44v32H28l-4 2-4-2H2Z"/><path d="M24 8C17 3 10 3 4 4v31q12-2 20 3 8-5 20-3V4Q32 2 24 8Z"/><path d="M24 8v30M8 12l11 2M8 18l11 2M8 24l8 1" fill="none"/><path d="M30 6v17l4-4 4 3V4Z" fill="#b75537"/><path d="m33 26 1.5 3 3 .7-3 1-1.5 3-1-3-3-1 3-.7z" fill="#efae31"/></svg>`;
const label={trial:'Blend',archive:'Arsip trial',private:'Private',live:'LIVE',offer:'Undangan',contest:'Kompetisi'};
const layers={top:'Top',heart:'Heart',base:'Base'};
const fmt=n=>n.toLocaleString('id-ID',{maximumFractionDigits:2});
const short=id=>INGREDIENTS[id].name.replace(/ (EO|Accord)$/,'');
const tiers=['Common','Uncommon','Rare','Experimental','Signature'];
export function journalKey(s){
 return `<button class="journal-key" data-action="journal-open" aria-label="Perfumer Journal">${book}<span>Jurnal <b>${journalEntries(s).length}/${journalList.length}</b></span></button>`;
}
export function trialAccords(trial,feedback){
 const matched=detect(trial.formula,trial.profile).map(a=>a.name);
 const profile=feedback.accords?.filter(name=>!matched.includes(name));
 const journal=matched.length?'<p>Accord jurnal · '+matched.join(', ')+'</p>':'';
 const details=profile?.length?'Profil aroma · '+profile.join(', ')+' · ':'';
 return journal+(profile?'<p>'+details+'Harmony · '+feedback.harmony+'</p>':'');
}
export function forecast(s,formula,profile){
 const results=previewDiscoveries(s,formula,profile);
 return results.length?`<p class="accord-hint">✦ Ada jejak accord baru. Blend resmi untuk mencatatnya di jurnal.</p>`:'';
}
export function reveal(s,ids){
 const entries=ids.map(id=>journalEntry(s,id)),first=getAccord(ids[0]);
 const units=entries.reduce((v,a)=>v+Math.round(a.learning.effective*50),0);
 return `<button class="accord-reveal" data-action="journal-open" data-id="${first.id}">${book}<span><b>${first.name}${ids.length>1?' +'+(ids.length-1):''}</b><small>Accord ditemukan · +${fmt(units/50)} XP · +${entries.reduce((v,a)=>v+a.learning.rp,0)} RP</small></span><i>›</i></button>`;
}
function card(s,a,index,selected,esc){
 const e=journalEntry(s,a.id),owned=e?.learning,cal=e?.week==null?null:calendar(e);
 const missing=e?[...new Set(e.formula.map(x=>x.id))].filter(id=>!s.materialCollection.includes(id)):[];
 const parts=e?.formula.slice().sort((a,b)=>b.ul-a.ul);
 const icon=e?materialIcon(INGREDIENTS[parts[0].id]):'<span aria-hidden="true">?</span>';
 const text=!e?'Petunjuk '+String(index+1).padStart(2,'0'):a.name;
 return `<details class="accord-card rank-${tiers.indexOf(a.tier)}" data-keep="accord-${a.id}" ${selected===a.id?'open':''}>
 <summary><span class="accord-mark">${icon}</span><span><small>${a.tier} · ${owned?'Tercatat':e?'Arsip':a.xp+' XP dasar'}</small><strong>${text}</strong></span><i aria-hidden="true">+</i></summary>
 <div class="accord-body">
 ${!e?`<p>${a.hint}</p><small>${a.ranges?'Bahan kunci harus mengisi setidaknya 16 ml.':'Gunakan setidaknya dua bahan pendukung, masing-masing minimal 2 ml. Cari keseimbangan aromanya.'}</small>`:`<p>${a.story}</p>
 <small>${cal?'Tahun '+cal.year+' · Bulan '+cal.month+' · Minggu '+cal.weekOfMonth+'<br>':''}${label[e.source]} · ${esc(e.ref)}</small>
 <div class="accord-formula">${Object.keys(layers).map(layer=>parts.filter(x=>x.layer===layer).map(x=>`<div><span>${layers[layer]}</span><b>${short(x.id)}</b><strong>${fmt(x.ul/1000)} ml</strong></div>`).join('')).join('')}</div>
 ${owned?`<small>Bonus diterima · +${fmt(owned.effective)} XP · +${owned.rp} RP</small>`:'<small>Arsip lama. Temukan lagi untuk memperoleh bonus satu kali.</small>'}
 <label>Catatan saya<input type="text" maxlength="120" data-journal-note="${a.id}" aria-label="Catatan ${a.name}" placeholder="Kesan, ide atau nama parfum…" value="${esc(e.note??'')}"></label>
 ${missing.length?`<p>Buka akses ${missing.map(short).join(', ')} untuk memakai formula ini.</p>`:`<button class="gold-key block" data-action="journal-copy" data-id="${a.id}">Salin ke Racik · 20 ml</button>`}`}
 </div></details>`;
}
export function journalPage(s,filter,selected,esc){
 const entries=journalEntries(s),total=journalList.length;
 const rank=id=>id===selected?1000:entries.findIndex(e=>e.id===id);
 const sorted=journalList.map((a,i)=>({a,i})).filter(({a})=>filter==='all'||(filter==='found')===!!journalEntry(s,a.id)).sort((x,y)=>rank(y.a.id)-rank(x.a.id));
 return `<section class="scent-book"><header>${book}<div><small>BUKU RACIKAN</small><h2>Perfumer Journal</h2></div><button data-action="journal-back">Kembali</button></header>
 <div class="journal-count"><b>${entries.length} / ${total} accord</b><progress value="${entries.length}" max="${total}" aria-label="Koleksi accord"></progress></div>
 <div class="journal-filters">${Object.entries({all:'Semua',found:'Koleksi',hidden:'Petunjuk'}).map(([id,t])=>`<button data-action="journal-filter" data-id="${id}" aria-pressed="${id===filter}">${t}</button>`).join('')}</div>
 ${entries.length?'':'<p class="journal-start">Mulai dari lemon, lavender dan cedar. Coba gratis di Test Blend, lalu lakukan Blend resmi.</p>'}
 ${sorted.map(({a,i})=>card(s,a,i,selected,esc)).join('')||`<p class="journal-start">${filter==='hidden'?'Semua accord sudah tercatat.':'Koleksi masih kosong. Buka Petunjuk untuk ide racikan.'}</p>`}
 <details class="journal-guide"><summary>Cara menemukan accord</summary><p>Campur beberapa bahan menjadi kesan aroma baru. Uji gratis untuk mencari jejaknya. Temuan dicatat saat Blend resmi, pengiriman Private atau LIVE, undangan House yang dibayar, atau kemenangan kompetisi.</p><p>Bonus per accord hanya sekali. XP mengikuti pengali bulanan dan RP diterima penuh. Melamar sendiri tetap menghasilkan honor dan portofolio.</p><p>Accord di sini adalah interpretasi dalam game. Nama bahan yang sudah mengandung kata Accord belum tentu membuka entri jurnal.</p></details></section>`;
}
