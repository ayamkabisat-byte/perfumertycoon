// Each cut uses the original atlas coordinates. A saved look only stores option indices.
export const faces=['Ari','Nara','Rafi','Maya'];
const hair=['Belah','Ombak','Keriting','Cepol'];
const dyes=[
 ['Alami','#65402e'],['Hitam','#292532'],['Tembaga','#ab512c'],
 ['Madu','#c79751'],['Anggur','#863b57'],['Perak','#aaa8a7']
];
const shirts=[
 ['Gading','#f2e3c6'],['Langit','#90bfda'],['Mawar','#e3a195'],
 ['Sage','#9bb59d'],['Nila','#686e92'],['Arang','#585561']
];
const aprons=[
 ['Zaitun','#63734d'],['Laut','#245671'],['Merlot','#984157'],
 ['Karamel','#b6743c'],['Giok','#227765'],['Hitam','#35313d']
];
export const categories={
 preset:['Wajah',faces],hair:['Rambut',hair],shirt:['Baju',['Polos','Salur','Kotak','Bunga']],
 apron:['Apron',['Klasik','Garis','Bordir','Kulit']],glasses:['Aksesori',['Tanpa','Bulat','Kotak','Emas']]
};
const secondary={hair:['Warna rambut',dyes,'dye'],shirt:['Warna baju',shirts,'cloth'],apron:['Warna apron',aprons,'fabric'],
 glasses:['Leher',['Tanpa','Pita','Syal','Liontin'],'neck']};
export const limits=Object.fromEntries([...Object.entries(categories).map(([key,[,options]])=>[key,options.length]),
 ...Object.values(secondary).map(([,options,key])=>[key,options.length])]);
export function outfit(a={}){
 const look={name:typeof a?.name==='string'?a.name.slice(0,24):'Perfumer'};
 for(const [key,max] of Object.entries(limits)){
  const n=a?.[key];
  const fallback=key==='hair'?look.preset:key==='glasses'&&look.preset===3?1:0;
  look[key]=Number.isInteger(n)&&n>=0&&n<max?n:fallback;
 }
 return look;
}
export function changeLook(look,action,{index,key,dir},tab){
 const next={...look};
 if(action==='avatar-reset')return outfit({preset:look.preset,name:look.name});
 if(action==='avatar-shuffle'){
  // Cosmetic randomness is deliberately separate from the simulation seed.
  for(const [k,max] of Object.entries(limits))if(k!=='preset')next[k]=Math.floor(Math.random()*max);
 }else if(action==='avatar-cycle'&&Object.hasOwn(categories,tab)){
  next[tab]=(look[tab]+(dir==='-1'?-1:1)+limits[tab])%limits[tab];
 }else{
  if(action==='avatar-preset')key='preset';
  if(Object.hasOwn(limits,key)&&Number.isInteger(+index)&&+index>=0&&+index<limits[key])next[key]=+index;
 }
 return next;
}

// The first cut follows the jaw and neck, the second follows the hairline.
// Eyes register at different heights so a hair swap also shifts its origin.
const cuts=[
 {eye:140,skin:'#f5bd91',face:'M258 112Q267 68 315 70Q360 69 371 110L371 130H231V173L261 178L266 198L282 212V218L248 236L128 270V627H505V263L350 217L347 211L366 190L369 177L398 171V130H371Z',
  hair:'M205 0H410V134H375L370 149L366 102Q357 74 328 83Q301 76 290 86L275 101L279 88L264 98L258 143L250 134H205Z',
  apron:'M262 235Q248 250 242 333L232 425L198 610H430L395 420L385 333Q380 247 362 234L364 317Q316 321 265 317L268 232Z',
  shirt:'M284 213L285 238L315 288L344 237V212L500 273V449Q436 426 398 462L393 410H232L229 462Q186 426 144 450V266Z',collar:282,pocket:390},
 {eye:151,skin:'#f6b58d',face:'M261 119Q269 74 314 76Q358 76 367 121L369 147Q383 143 381 168L368 184L361 185L354 202L338 219L339 230L358 244L372 250L493 285V627H131V281L267 248L289 229V216L268 197L264 184Q247 181 247 153L260 145Z',
  hair:'M169 0H463V248H365L337 225V217Q357 199 364 181Q377 181 380 160Q378 142 366 149L363 131Q353 92 317 89Q299 86 285 119L263 139L264 151Q247 137 247 161Q246 182 266 184Q272 205 291 215V228L267 248H169Z',
  apron:'M273 240Q252 264 247 334L240 430L195 611H436L391 421L383 332Q374 253 359 242L363 318Q314 325 267 318L271 242Z',
  shirt:'M290 226L290 247L315 293L338 247V226L498 278V446Q446 423 399 463L395 404H232L232 462Q180 422 134 447V278Z',collar:288,pocket:390},
 {eye:127,skin:'#ce8858',face:'M255 98Q264 62 312 59Q362 62 371 99L373 124H223V166L259 173L266 192L278 205L269 221L126 271V627H510V273L365 221L353 205L369 173L405 165V120H373Z',
  hair:'M213 0H406V124L375 126L369 144L364 93Q357 66 328 70L291 69Q263 70 260 107L258 137L251 127L213 123Z',
  apron:'M273 221Q245 230 240 332L230 433L193 615H438L399 443L390 330Q382 240 360 220L371 312Q311 319 261 312L264 227Z',
  shirt:'M281 202L280 224L316 278L352 224V202L511 266V454Q443 431 400 471L398 415H225L221 470Q171 434 126 454V260Z',collar:273,pocket:389},
 {eye:149,skin:'#ecaa7a',face:'M259 128Q264 78 314 74Q364 75 369 128L369 148L365 175L361 190L354 206L342 222L343 231L367 247L501 282V627H123V280L259 250L288 231L288 220L269 198L266 185L261 146Z',
  hair:'M202 0H430V239H356L367 198L374 191Q383 139 365 148L360 124Q346 85 315 87Q292 83 264 129L262 152L248 146Q238 172 256 196L254 240H202Z',
  apron:'M268 241Q252 260 247 333L238 428L192 615H434L392 428L384 332Q376 257 358 244L364 322Q316 328 268 322L268 241Z',
  shirt:'M290 227L289 248L315 295L341 247V227L508 275V451Q442 427 393 466L391 417H233L230 466Q179 427 122 449V273Z',collar:290,pocket:396}
];
let serial=0;
const channels=hex=>hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255);
// Map the source luminance to the selected swatch, keeping folds and ink outlines.
function dye(id,hex,mid){
 const table=channels(hex).map((v,i)=>{
  const slope=(v-.055)/(mid-.075);
  return `<feFunc${'RGB'[i]} type="linear" slope="${slope}" intercept="${.055-.075*slope}"/>`;
 }).join('');
 return `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
 <feColorMatrix type="saturate" values="0"/><feComponentTransfer>${table}</feComponentTransfer></filter>`;
}
function print(id,style){
 const pattern=[
  '', '<path d="M7 0V30M12 0V30" stroke="#203936" stroke-width="3" opacity=".42"/>',
  '<path d="M8 0V30M0 8H30" stroke="#45271d" stroke-width="8" opacity=".34"/><path d="M18 0V30M0 18H30" stroke="#fff7bd" stroke-width="2"/>',
  '<path d="M15 15q-15 5-10-8q10-1 10 8t9 9q5-10-9-9" fill="#284d42"/><circle cx="15" cy="15" r="4" fill="#ffdf84"/><circle cx="18" cy="8" r="3" fill="#fff9ed"/>'
 ];
 return `<pattern id="${id}" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">${pattern[style]}</pattern>`;
}
function bib(style,y){
 if(!style)return '';
 const patch=style===1?'<path d="M160 0H480M160 13H480" stroke="#ffefcc" stroke-width="7"/><path d="M160 25H480" stroke="#ffefcc" stroke-width="3"/>':
 style===2?`<g stroke="#ffdf89" stroke-width="4.6" fill="none"><path d="M310 32Q295-5 339-32M319-6Q347-1 348-23Q328-25 319-6M307 19Q283 14 284-8Q307-5 307 19"/>
 <path d="M306-6Q279-16 296-32Q310-29 306-6M315 22Q318 3 341 7Q344 26 315 22" fill="#ffe8a9"/></g>`:
 `<path d="M268-34H360V19L314 40L268 19Z" fill="#92512e" stroke="#482b18" stroke-width="4"/><path d="M275-26H352V13L314 32L275 13Z" fill="none" stroke="#ebb571" stroke-dasharray="6 4" stroke-width="3"/>
 <path d="M314-17Q281 17 314 19Q347 17 314-17" fill="#ffe19a"/>`;
 return `<g transform="translate(0 ${y})">${patch}</g>`;
}
function neckwear(n,y){
 const pieces=['',
 '<path d="M0 0Q-45-32-49-13L-46 17Q-40 31 0 6Q42 31 46 17L49-13Q43-32 0 0Z" fill="#234236"/><path d="M-25-5L0 4L25-5M-24 10L0 2L24 10" stroke="#578169"/><rect x="-10" y="-9" width="20" height="21" rx="5" fill="#e2b259"/>',
 '<path d="M-42-40L0 1L43-40Q37-5 13 8L43 52L7 43L-1 22L-19 56L-38 45L-14 9Q-40-13-42-40Z" fill="#a2323b"/><path d="M-34-22L-3 8L34-20M-25 40L0 11L27 42" stroke="#f9be74" fill="none"/><path d="M-13 1L0-6L14 3L1 19Z" fill="#d35745"/>',
 '<path d="M-37-39Q-16 15 0 19Q20 11 36-39" fill="none" stroke-width="6"/><path d="M-37-39Q-16 15 0 19Q20 11 36-39" fill="none" stroke="#ffda7b"/><path d="M0 10L14 26L0 41L-14 26Z" fill="#f5c575"/><path d="M0 17L7 26L0 34L-7 26Z" stroke="none" fill="#287265"/>'];
 return n?`<g transform="translate(315 ${y})" stroke="#502c1b" stroke-width="3" stroke-linejoin="round">${pieces[n]}</g>`:'';
}

// Glasses sit above the eyelids and the animated reaction layer.
export function frames(a){
 if(!a.glasses||(a.preset===3&&a.glasses===1))return '';
 const eye=cuts[a.preset].eye,metal=a.glasses===3;
 const rim=a.glasses===2?'<rect x="-24" y="-17" width="48" height="35" rx="9"/>':'<circle r="22"/>';
 const frame=`<path d="M-66-4H-52M-6-4Q0-10 6-4M52-4H66"/><g transform="translate(-29 0)">${rim}</g><g transform="translate(29 0)">${rim}</g>`;
 return `<svg class="eye-frame" viewBox="0 0 627 627" aria-hidden="true"><g transform="translate(315 ${eye})" stroke-linecap="round" stroke="#39231a" fill="none" stroke-width="${metal?6:5}">${frame}
 ${metal?`<g stroke="#ffd68c" stroke-width="3">${frame}</g>`:''}
 <path d="M-45-3l10-9M13-3l10-9" stroke="#fffded" stroke-width="3" opacity=".6"/></g></svg>`;
}
export function layers(a){
 const {preset:i,hair:h,dye:t,cloth,fabric,shirt,apron,neck}=a;
 const replaceFrame=i===3&&a.glasses!==1;
 if(!replaceFrame&&i===h&&!t&&!cloth&&!fabric&&!shirt&&!apron&&!neck)return '';
 const c=cuts[i],locks=cuts[h],prefix='look'+(++serial)+'-';
 const url=k=>'url(#'+prefix+k+')';
 const defs=[],add=(k,body)=>defs.push(`<clipPath id="${prefix+k}">${body}</clipPath>`);
 const cut=(k,d)=>add(k,`<path d="${d}"/>`);
 function photo(k,source){
  defs.push(`<image id="${prefix+k}" href="./assets/perfumer-atlas.webp" width="1254" height="1254" x="${-(source%2)*627}" y="${-Math.floor(source/2)*627}"/>`);
 }
 const use=(k='body')=>`<use href="#${prefix+k}"/>`;
 const tinted=(k,ref,hex,mid)=>{
  if(!hex)return use(ref);
  defs.push(dye(prefix+k,hex,mid));
  return `<g filter="${url(k)}">${use(ref)}</g>`;
 };
 const clip=(k,art)=>`<g clip-path="${url(k)}">${art}</g>`;
 photo('body',i);
 let base=use(),top='';
 if(i!==h||t){
  if(i!==h){
   cut('portrait',c.face);
   // Extend the forehead under a different parting while retaining the original brows.
   const fade=prefix+'brow';
   defs.push(`<linearGradient id="${fade}" x2="0" y2="1"><stop stop-color="${c.skin}" offset=".74"/><stop stop-color="${c.skin}" stop-opacity="0" offset="1"/></linearGradient>`);
   const forehead=`<path transform="translate(0 ${c.eye})" d="M257-87H371V-8L364-14Q356-34 334-30Q315-27 295-30Q274-35 265-11L258-6Z" fill="url(#${fade})"/>`;
   base=clip('portrait',base+forehead);
   if(i===3){
    const ear='<path d="M263 157Q244 140 246 163Q248 182 266 184Z" fill="#dd905f" stroke="#63301b" stroke-width="3"/><path d="M261 165Q252 153 253 167" stroke="#98482d" fill="none" stroke-width="3"/>';
    base=ear+'<g transform="translate(629 0) scale(-1 1)">'+ear+'</g>'+base;
   }
   photo('locks',h);
  }
  cut('fringe',locks.hair);
  const color=t?dyes[t][1]:null,shift=c.eye-locks.eye;
  top=`<g transform="translate(0 ${shift})">${clip('fringe',tinted('strand',i===h?'body':'locks',color,[.27,.26,.19,.22][h]))}</g>`;
 }
 // Maya's original circular frames are painted onto the atlas. Clear just the
 // rims and bridge when wearing another frame, keeping her original eyes.
 if(replaceFrame){
  base+=`<g fill="none" stroke="#edaa79" stroke-width="7" stroke-linecap="round">
   <circle cx="287" cy="152" r="21.8"/><circle cx="343" cy="152" r="21.8"/>
   <path d="M263 147h4M309 148q6-6 12 0M365 147h3"/>
  </g>`;
 }
 let textiles='';
 if(cloth||shirt||fabric||apron){
  cut('bib',c.apron);cut('top',c.shirt);
  const alpha=prefix+'alpha';
  defs.push(`<mask id="${alpha}" style="mask-type:alpha">${use()}</mask>`);
  if(shirt)defs.push(print(prefix+'pattern',shirt));
  const pattern=shirt?`<rect y="200" width="627" height="280" fill="${url('pattern')}" opacity=".78"/>`:'';
  const blouse=clip('top',tinted('weave','body',cloth?shirts[cloth][1]:null,.88)+pattern);
  const apronLayer=clip('bib',tinted('canvas','body',fabric?aprons[fabric][1]:null,.4)+bib(apron,c.pocket));
  textiles=`<g mask="url(#${alpha})">${blouse}${apronLayer}</g>`;
  if(i!==h)textiles=clip('portrait',textiles);
 }
 return `<svg class="look-art" viewBox="0 0 627 627" aria-hidden="true" focusable="false"><defs>${defs.join('')}</defs>${base}${textiles}${top}${neckwear(neck,c.collar)}</svg>`;
}

const icons={
 preset:'<circle cx="12" cy="8" r="4.6"/><path d="M3 21q1-8 9-8t9 8"/>',
 hair:'<path d="M4 18Q0 4 11 4q8-4 10 7l-1 7-4-10Q12 14 5 13ZM8 13q6-1 8-5"/>',
 shirt:'<path d="M8 3 2 6l2 6 3-1v10h10V11l3 1 2-6-6-3q-4 6-8 0Z"/>',
 apron:'<path d="M8 8V5q0-3 4-3t4 3v3l4 13H4ZM8 8h8M9 13v3h6v-3Z"/>',
 glasses:'<circle cx="6.5" cy="14" r="4.5"/><circle cx="17.5" cy="14" r="4.5"/><path d="M2 14 4 6l2-1m16 9-2-8-2-1M11 14h2"/>'
};
const icon=k=>`<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`;
export function dressingRoom(look,tab,escapedName,portrait){
 const [title,styles]=categories[tab];
 const choice=(key,label,i,body,cls='')=>`<button type="button" data-action="${key==='preset'?'avatar-preset':'avatar-option'}" data-key="${key}" data-index="${i}" class="look-option ${cls}" aria-label="${label}" aria-pressed="${look[key]===i}">${body}</button>`;
 const row=(key,options)=>`<div class="look-choices">${options.map((label,i)=>choice(key,label,i,label)).join('')}</div>`;
 function options(){
  if(tab==='preset')return `<div class="look-choices">${faces.map((label,i)=>choice('preset',label,i,`<span class="head-crop">${portrait(outfit({preset:i}))}</span>${label}`,'head-choice')).join('')}</div>
   <label class="look-name">Nama perfumer<input id="avatar-name" maxlength="24" autocomplete="off" value="${escapedName}"></label>`;
  const [desc,items,key]=secondary[tab];
  return `<div class="look-line">${tab==='glasses'?'Bingkai':tab==='hair'?'Gaya rambut':'Motif'}</div>${row(tab,styles)}
   <div class="look-line">${desc}${key==='neck'?'':' · '+items[look[key]][0]}</div>
   ${key==='neck'?row(key,items):`<div class="look-choices">${items.map(([label,color],i)=>choice(key,label,i,`<i style="--swatch:${color}"></i>`,'dye-choice')).join('')}</div>`}`;
 }
 return `<div class="avatar-backdrop dressing-backdrop"><section class="avatar-modal dressing" role="dialog" aria-modal="true" aria-label="Kustomisasi karakter">
 <header><h2>Karakter</h2><button type="button" data-action="avatar-close" aria-label="Tutup kustomisasi karakter">×</button></header>
 <div class="portrait-stage">
 <div class="look-model">${portrait(look)}</div>
 <button type="button" data-action="avatar-cycle" data-dir="-1" aria-label="${title} sebelumnya">‹</button>
 <button type="button" data-action="avatar-cycle" data-dir="1" aria-label="${title} berikutnya">›</button>
 <strong class="sr-only" aria-live="polite">${styles[look[tab]]}</strong>
 </div>
 <div class="look-tabs" role="group" aria-label="Bagian karakter">${Object.entries(categories).map(([k,[label]])=>`<button type="button" data-action="avatar-tab" data-key="${k}" aria-pressed="${k===tab}">${icon(k)}${label}</button>`).join('')}</div>
 <div class="look-options">${options()}</div>
 <div class="look-actions"><button type="button" class="look-secondary" data-action="avatar-shuffle">Acak</button><button type="button" class="look-secondary" data-action="avatar-reset">Asli</button><button type="button" class="gold-key" data-action="avatar-save">Simpan karakter</button></div>
 </section></div>`;
}
