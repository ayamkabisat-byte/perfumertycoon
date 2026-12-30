import * as E from './src/engine.mjs';
import {INGREDIENTS} from './src/config.mjs';
import {materialIcon} from './illustrations.mjs';

const kind={local:'House lokal',select:'Seleksi portofolio',offer:'Tawaran langsung',contest:'Kompetisi terbuka'};
const status={paid:'Dibayar',lost:'Belum menang',cancelled:'Dibatalkan',expired:'Lewat tenggat',rejected:'Lamaran ditolak',declined:'Tawaran ditolak'};
const short=id=>INGREDIENTS[id].name.replace(/ (EO|Accord)$/,'');
const money=n=>Math.round(n).toLocaleString('id-ID');
const terms=j=>j.royalty?' + royalti '+j.royalty+'% selama 8 minggu':'';
const fee=j=>money(j.fee)+' kredit'+terms(j);
const nav='<button class="gold-key" data-action="nav" data-tab="jobs">Buka Karier</button>';
const dose=(draft,id)=>draft.filter(x=>x.id===id).reduce((sum,x)=>sum+x.ul,0)/1000;
const ml=n=>n.toLocaleString('id-ID')+' ml';

export function careerKey(s){
 const offer=E.jobBoard(s).some(b=>b.kind==='offer'&&b.status==='open');
 const text=s.jobs.active?'Kontrak · '+(s.jobs.active.due-s.week)+' mgg':s.jobs.bankrupt?'Karier · Pulih':offer?'Karier · Surat':'Karier';
 return `<button class="career-key" data-action="nav" data-tab="jobs"><svg viewBox="0 0 32 28" aria-hidden="true"><rect x="1" y="3" width="30" height="22" rx="3" fill="#fff0bc" stroke="#5b3417" stroke-width="2"/><path d="M2 5l14 12L30 5M2 24l10-10m8 0 10 10" fill="none" stroke="#976231" stroke-width="2"/><circle cx="16" cy="16" r="5" fill="#ab4631" stroke="#f5c671"/></svg>${text}</button>`;
}
export function crisis(s,office=false){
 const v=E.businessView(s);
 if(!v.atRisk){
  // Products may still exist even if no buyer will pay the fixed launch price.
  if(!v.deficit||s.products.some(p=>p.stock>0&&(s.week-p.launchWeek<4||p.salesHistory?.slice(-4).some(w=>w.sold))))return '';
  return `<aside class="crisis"><b>Modal menipis · Stok belum bergerak</b>
   <p>Produk yang tersisa belum terjual dalam 4 minggu terakhir. Kurang ${money(v.deficit)} kredit untuk modal minimum dan tunggakan. Ambil kontrak di Karier atau pesanan Private dan LIVE dari Studio.</p>${office?nav:''}</aside>`;
 }
 return `<aside class="crisis"><b>${v.bankrupt?'Brand bangkrut · Fasilitas dijeda':'Modal menipis · '+v.badWeeks+'/'+v.grace+' minggu'}</b>
 <p>Stok habis. Kurang ${money(v.deficit)} kredit untuk modal minimum ${money(v.minimum)}${v.arrears?' dan tunggakan '+money(v.arrears):''}.</p>
 <p>${v.bankrupt?'Biaya fasilitas berhenti. Brand buka otomatis saat modal pulih.':'Jika kondisi ini bertahan '+(v.grace-v.badWeeks)+' minggu lagi, brand bangkrut.'} Ambil kontrak atau pesanan bespoke tanpa modal. Honor membayar tunggakan dahulu.</p>${office?nav:''}</aside>`;
}
function brief(j,draft=[]){
 return `<p>${j.story}</p><div class="brief-notes">${[j.lead,j.base].map((id,i)=>{
  const n=dose(draft,id),[min,max]=j.targets[i],ok=n>=min&&n<=max;
  return `<div>${materialIcon(INGREDIENTS[id])}<span><b>${short(id)}</b><small>${ok?'✓ ':''}${draft.length?ml(n)+' / ':''}${min}–${max} ml</small></span></div>`;
 }).join('')}</div><p>Skor minimal ${j.threshold}/100${j.kind==='contest'?' · Samai atau kalahkan finalis lain. Hanya pemenang dibayar.':''}.</p>`;
}
export function jobHint(j){
 return [j.lead,j.base].map((id,i)=>short(id)+' '+dose(j.draft,id).toLocaleString('id-ID')+'/'+j.targets[i].join('–')).join(' · ')+' ml';
}
export function jobSheet(s){
 const a=s.jobs.active,draft=a.draft;
 const total=draft.reduce((n,x)=>n+x.ul,0)/1000;
 const r=total===20?E.previewJob(s,draft):null;
 return `<article class="job-letter">
 <small>${a.house} · Sisa ${a.due-s.week} minggu</small><h3>${a.title}</h3>
 ${brief(a,draft)}
 <strong>${fee(a)}</strong>
 ${r?`<div class="job-score"><b>Skor ${r.score}/100 · Kualitas ${r.quality}</b><p>${r.ready?'Sesuai brief. Formula yang dikirim sudah final.':'Sesuaikan kedua takaran di atas, lalu cek kualitas racikan.'}</p></div>`:`<p>Tambahkan ${ml(20-total)} lagi. Pilih bahan lain untuk melengkapi. Semua biaya ditanggung klien.</p>`}
 ${r?.ready?'<button data-action="job-send" class="block gold-key">Kirim ke '+a.house+'</button>':''}
 <button data-action="sheet-close" class="secondary block">${total?'Kembali meracik':'Mulai meracik'}</button>
 <button data-action="nav" data-tab="jobs" class="ghost block">Simpan dan kembali ke Karier</button></article>`;
}
function listing(b){
 const offer=b.kind==='offer';
 return `<article class="job-letter ${offer?'offer':''}">
 <div class="job-line"><small>${kind[b.kind]}</small><b>${b.duration} minggu</b></div>
 <h3>${b.house}</h3><strong>${b.title}</strong>
 ${brief(b)}<strong class="job-pay">${fee(b)}</strong>
 ${b.kind==='select'?'<p>Peluang diterima '+b.chance+'% berdasarkan reputasi.</p>':b.kind==='local'?'<p>Pemula langsung diterima.</p>':''}
 <div class="job-line">${offer?'<button class="secondary" data-action="job-decline" data-id="'+b.id+'">Tolak</button>':''}
 <button class="${offer||b.kind==='local'?'gold-key':'secondary'}" data-action="job-take" data-id="${b.id}">${offer?'Terima tawaran':b.kind==='contest'?'Ikut kompetisi':'Lamar'} · ${b.house}</button></div></article>`;
}
function result(h){
 return `<div class="job-entry"><b>${h.house} · ${status[h.result]}</b>
 <p>${h.title}${h.score?' · Skor '+h.score:''}${h.rival?' · Lawan '+h.rival:''}</p>
 ${h.result==='paid'?'<strong>+'+money(h.fee)+' kredit · +16 XP</strong>'+(h.settled?'<p>Tunggakan dibayar '+money(h.settled)+' kredit.</p>':'')+(h.royalty?'<p>Royalti terkumpul '+money(h.earned)+' kredit.</p>':''):h.result==='lost'?'Tanpa honor. Reputasi tetap.':'Reputasi −3 (minimal 0).'}
 ${h.formula?`<details data-keep="job-${h.id}"><summary>Lihat formula</summary><p>${h.formula.map(x=>short(x.id)+' '+ml(x.ul/1000)).join(' · ')}</p></details>`:''}</div>`;
}
export function careerPage(s,avatar,escapedName,esc){
 const board=E.jobBoard(s),j=s.jobs,a=j.active,p=E.perfumerProfile(s),v=E.progressionView(s);
 const open=board.filter(b=>b.status==='open');
 const last=j.history.at(-1);
 const rows=board.filter(b=>['rejected','declined'].includes(b.status));
 return `<section class="career">
 <div class="job-id">${avatar}<div><small>KARIER PERFUMER</small><h2>${escapedName}</h2><span>${v.title} · Reputasi ${p.reputation}/100</span></div></div>
 ${crisis(s)}
 ${a?`<article class="job-letter offer"><div class="job-line"><small>Kontrak aktif</small><b>Sisa ${a.due-s.week} minggu</b></div><h3>${a.house}</h3>
 <strong>${a.title}</strong>${brief(a,a.draft)}<strong class="job-pay">${fee(a)}</strong>
 <button class="gold-key block" data-action="nav" data-tab="commission">${a.draft.length?'Lanjutkan racikan':'Racik untuk '+a.house}</button>
 <button class="ghost block" data-action="job-cancel">Batalkan kontrak</button></article>`:last&&last.week===s.week?result(last):''}
 <details class="job-file" data-keep="portfolio"><summary>Portofolio · ${p.completed} kontrak · ${s.products.length} rilis</summary>
 <p>Honor ${money(p.fees)} · Royalti ${money(p.royalties)} kredit</p><p>${money(p.units)} botol terjual · ${p.diversity} keluarga aroma dominan</p>
 <p>Ciri khas · ${p.signature?esc(p.signature):'Belum terbentuk'}</p>
 <p>Ulasan, penjualan dan hasil kontrak membangun reputasi. Tawaran bulanan mulai 8 poin, house internasional mulai 20 poin.</p>
 ${j.history.slice().reverse().filter(h=>a||h!==last||last.week!==s.week).map(result).join('')}
 ${s.products.slice().reverse().map(x=>'<p><b>'+esc(x.name)+'</b> · '+money(x.sold)+' terjual</p>').join('')}</details>
 ${a?'<p>Satu proyek klien aktif. Racikan brand tersimpan terpisah. Membatalkan atau melewati tenggat mengurangi 3 reputasi.</p>':
 `<header><h2>Lowongan & tawaran</h2><p>Daftar baru dalam ${E.calendar(s).weeksUntilReset} minggu. Klien menanggung biaya. Kuota rilis tetap utuh. Batal atau terlambat mengurangi 3 reputasi. Waktu dijeda saat memilih dan meracik. Tekan ▶ untuk menjalankannya.</p></header>
 ${rows.map(b=>'<p>'+b.house+' · '+status[b.status]+'</p>').join('')}
 ${open.map(listing).join('')||'<p>Tidak ada lowongan tersisa. Jalankan waktu untuk menunggu bulan depan.</p>'}`}
 </section>`;
}
