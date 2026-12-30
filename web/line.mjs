// A visual replay of a batch. No engine commands, timers that transact, or saved state.
import {PACKAGING} from './src/config.mjs';
import {PACKAGING_ART} from './src/packaging-art.mjs';
import {LABS} from './src/progression-config.mjs';
import {solution} from './stirrer.mjs?v=0.16.0';

const machine=['Meja pengisian manual','Pompa tuas kuningan','Konveyor semiotomatis','Pengisi presisi digital','Lini robotik'];
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const escapeText=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
export function batchPlan(product,tier,brand){
 const c=product.components,body=PACKAGING.bottles[c.bottles]?.asset??'Bot50_01';
 const cap=PACKAGING.caps[c.caps]?.asset??'Cap_01',label=PACKAGING.labels[c.labels]?.asset;
 const [,mouth,,bottom]=PACKAGING_ART[body].bounds;
 // Keep the bottom on the bench, the neck under the nozzle and the cap above the glass.
 const scale=146/(bottom-mouth);
 const capY=310+(PACKAGING_ART[cap].bounds[1]-bottom)*scale;
 const lab=LABS[tier-1]??LABS[0],boxed=c.boxes==='paper';
 const volume=product.volume===100?100:50;
 const stages=[
  [0,'Menyiapkan botol'],[490,`Mengisi ${volume} ml`],[1640,'Memasang sprayer'],
  [2310,'Memasang tutup'],[2960,label?'Menempelkan label':'Mencetak nama']
 ];
 if(boxed)stages.push([3620,'Mengemas parfum']);
 stages.push([boxed?4340:3710,'Siap dijual']);
 return {lab,tier:lab.tier,body,cap,label,scale,mouth,bottom,capY,boxed,fine:c.sprayers==='fine',
  title:product.name?.trim()||'Sampel',brand,volume,quantity:product.unitsProduced??product.stock??product.quantity,
  tint:product.formula?.length?solution(product.formula).color:'#dd9231',
  stages,duration:stages.at(-1)[0]+760};
}
export function pose(plan,ms){
 const move=(a,b)=>ease((ms-a)/(b-a));
 const enter=move(0,470),fill=move(645,1470);
 const pump=move(410,625)-move(1500,1750);
 const spray=move(1720,2080),cap=move(2330,2760),label=move(2960,3470);
 const clampSpray=move(1760,2090)-move(2110,2290);
 const clampCap=move(2340,2760)-move(2780,2990);
 const pack=plan.boxed?move(3620,4290):0;
 const finish=move(plan.duration-920,plan.duration-510);
 return {
  stage:Math.max(0,plan.stages.findLastIndex(([at])=>ms>=at)),progress:clamp(ms/plan.duration),
  x:300-(1-enter)*(plan.tier>=3?420:110)-pack*58,enter,fill,pump,
  stream:move(630,690)-move(1450,1500),spray,cap,label,pack,finish,
  ram:clampSpray*123+clampCap*(plan.capY-8),
  shine:move(plan.duration-780,plan.duration-65)
 };
}
function gradient(name,colors){
 return `<linearGradient id="pt-${name}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}
// One atlas cell, at its original 800×800 registration, for each piece.
function asset(key){
 const a=PACKAGING_ART[key];
 return `<svg width="800" height="800" overflow="hidden"><image href="./assets/packaging/${a.atlas}.webp" x="${-800*a.col}" y="${-800*a.row}" width="${800*a.cols}" height="${800*a.rows}"/></svg>`;
}
function roller(x,y,r){
 return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#pt-steel)" stroke="#342719" stroke-width="3"/><circle r="${r*.63}" fill="#34433b"/><path d="M-6 0H6M0-6V6" stroke="#f6cc7e" stroke-width="4"/></g>`;
}
function bench(tier){
 if(tier<3)return `<path d="M0 281H600V398H0Z" fill="url(#pt-wood)"/>
 <path d="M0 283H600M0 327H600M0 378H600" stroke="#754225" stroke-width="4"/>
 <path d="M0 287H600M0 331H600M0 382H600" stroke="#ffdc9e" stroke-width="3"/>
 <path d="M12 315q39-9 89-4t99 0M371 305q45 7 101 2t114 0M29 355q38-7 79-5t99 3M440 361q55 5 115-3" stroke="#895129" stroke-width="2" fill="none" opacity=".7"/>
 <g stroke="#533320" stroke-width="3">
 <rect x="175" y="305" width="250" height="37" rx="9" fill="url(#pt-metal)"/>
 <rect x="173" y="300" width="254" height="17" rx="7" fill="#39574b"/>
 <path d="M190 308H408" stroke="#8aa488" stroke-width="3"/>
 <rect x="249" y="319" width="102" height="18" rx="4" fill="#49311e"/>
 </g><path d="M266 328H334" stroke="#ffdb87" stroke-dasharray="3 4" stroke-width="7"/>`;
 return `<path d="M0 274H600V398H0Z" fill="url(#pt-metal)"/>
 <path d="M0 292H600V374H0Z" stroke="#182820" stroke-width="5" fill="#283b37"/>
 <g data-part="belt">${repeat(12,i=>roller(i*62-60,339,23))}</g>
 <path d="M0 308H600M0 367H600" stroke="#d6caa8" stroke-width="5"/>
 <path d="M0 383H600" stroke="#354842" stroke-width="4" stroke-dasharray="32 10"/>`;
}
function consoleArt(tier){
 if(tier===1)return `<g stroke="#4a2b17" stroke-width="4" fill="url(#pt-wood)">
 <rect x="440" y="281" width="132" height="26" rx="4"/><rect x="444" y="267" width="124" height="19" rx="4"/>
 <path d="M490 281h30v14h-30Z" fill="url(#pt-metal)"/>
 <g fill="url(#pt-steel)">${repeat(3,i=>`<g transform="translate(${457+36*i} 241)"><rect x="5" width="15" height="17" rx="3"/><rect y="13" width="25" height="14" rx="3"/></g>`)}</g></g>`;
 if(tier===2)return `<path d="M504 180V293" stroke="#533324" stroke-width="29"/><path d="M504 180V293" stroke="#e5af5a" stroke-width="17"/>
 <g transform="translate(505 198)"><g data-part="wheel" stroke="#492812" stroke-width="4">
 <circle r="52" fill="url(#pt-metal)"/><circle r="40" fill="#563422"/>
 <path d="M-40 0H40M0-40V40M-28-28L28 28M28-28L-28 28" stroke="#dda354" stroke-width="9"/>
 <circle r="13" fill="#ffda7b"/><circle cy="-40" r="9" fill="#be5531"/></g></g>`;
 return `<g stroke="#3a3528" stroke-width="4">
 <rect x="438" y="80" width="146" height="197" rx="18" fill="url(#pt-metal)"/>
 <rect x="451" y="96" width="120" height="90" rx="8" fill="#122f32"/>
 <path d="M463 159h16l11-21 15 30 13-17h14l7-13 17 22" stroke="#8ccab7" fill="none" stroke-width="3"/>
 <text x="511" y="131" data-part="meter" fill="#cbffe2" stroke="none" text-anchor="middle" font-size="25" font-family="monospace">0 ml</text>
 <circle cx="477" cy="215" r="15" fill="#b3462c"/><circle data-part="lamp" cx="544" cy="215" r="15" fill="#32513c"/>
 <path d="M470 251H550" stroke-width="7" stroke-dasharray="5 5"/>
 </g>`;
}
function hardware(plan){
 const {tier,tint}=plan,auto=tier>=3,digital=tier>=4;
 return `<g stroke="#44321e" stroke-width="4" stroke-linejoin="round">
 <path d="M76 120V54Q76 28 105 28H231Q300 28 300 68" stroke="#493522" stroke-width="17" fill="none"/>
 <path d="M76 120V54Q76 28 105 28H231Q300 28 300 68" stroke="${digital?'#a6ddd9':'#ebb665'}" stroke-width="10" fill="none"/>
 <path d="M74 98V58Q74 33 105 33H223" stroke="#fff8c8" stroke-width="3" fill="none"/>
 <rect x="24" y="111" width="126" height="174" rx="18" fill="url(#pt-metal)"/>
 <rect x="35" y="113" width="104" height="131" rx="12" fill="#f9f7db"/>
 <rect x="40" y="117" width="94" height="122" rx="9" fill="#cdc6a5" stroke="none"/>
 <rect data-part="tank" x="40" y="135" width="94" height="104" rx="6" stroke="none" fill="${tint}"/>
 <path d="M53 131V224" stroke="white" stroke-width="8" opacity=".57"/>
 <path d="${repeat(7,i=>`M125 ${135+i*14}h-${i%2?13:23}`)}" stroke-width="3"/>
 <rect x="48" y="84" width="78" height="28" rx="8" fill="url(#pt-steel)"/>
 <rect x="21" y="98" width="132" height="22" rx="8" fill="url(#pt-metal)"/>
 <rect x="20" y="254" width="134" height="33" rx="7" fill="url(#pt-metal)"/>
 <circle cx="85" cy="271" r="9" fill="#395747"/>
 ${auto?`<rect x="169" y="12" width="30" height="271" rx="5" fill="url(#pt-steel)"/>
 <rect x="399" y="12" width="30" height="271" rx="5" fill="url(#pt-steel)"/>
 <rect x="148" y="3" width="302" height="48" rx="12" fill="url(#pt-metal)"/>
 <rect x="181" y="17" width="236" height="17" rx="6" fill="#223d38"/>
 <path d="M194 25H410" stroke="#ffdd82" stroke-width="5" stroke-dasharray="11 7"/>`:''}
 ${tier===5?`<path d="M184 90L251 53H349L414 90M184 109L260 63H340L414 109" stroke="#ffda84" fill="none"/>
 <path d="M469 75L509 25L549 75" fill="#254940" stroke="#eaba62"/><path d="M509 39l10 16-10 14-10-14Z" fill="#ffdf8d"/>`:''}
 </g>
 ${consoleArt(tier)}
 <g data-part="press" stroke="#3a2e20" stroke-width="3">
 <rect x="287" y="-134" width="26" height="116" fill="url(#pt-steel)"/>
 <rect x="258" y="-35" width="84" height="37" rx="6" fill="url(#pt-metal)"/>
 <path d="M269 3H331" stroke="#2c3735" stroke-width="10"/>
 ${digital?'<path d="M270-17H330" stroke="#88ffe4" stroke-width="5"/>':''}
 ${tier===5?'<path d="M258-18l-13 21 9 17M342-18l13 21-9 17" fill="none" stroke="#bc872f" stroke-width="8"/>':''}
 </g>
 <g data-part="nozzle" stroke="#493120" stroke-width="3">
 <rect x="288" y="-178" width="24" height="121" fill="url(#pt-steel)"/>
 <rect x="262" y="-100" width="76" height="43" rx="8" fill="url(#pt-metal)"/>
 <rect x="277" y="-59" width="46" height="28" rx="3" fill="url(#pt-steel)"/>
 <path d="M286-31H314L306-18V0H294V-18Z" fill="url(#pt-metal)"/>
 ${!auto?`<g data-part="lever"><path d="M318-77L426-115" stroke-width="11"/><path d="M318-77L426-115" stroke="#e3ac60" stroke-width="6"/><circle cx="433" cy="-118" r="16" fill="#93412b"/><circle cx="429" cy="-124" r="4" fill="#ffce88" stroke="none"/></g>`:''}
 <circle cx="300" cy="-77" r="12" fill="#214637"/><path d="M300-84V-70M293-77H307" stroke="#f2c276"/>
 </g>`;
}

export function lineArt(plan){
 const {body,cap,label,scale,bottom,mouth,tint,brand,title,tier}=plan;
 const trim=tier===4?['#457582','#ebffff','#89c1bd','#d6f2f4','#305960']:tier===3?['#4a524c','#96ac9c','#598477','#426358','#2d4040']:['#704322','#ffd786','#c38338','#ffdf88','#815327'];
 const dark=['Label_003','Label_005'].includes(label);
 const gold=plan.fine?'url(#pt-metal)':'url(#pt-steel)';
 const short=s=>escapeText(Array.from(s).slice(0,15).join(''));
 return `<svg viewBox="0 0 600 398" class="line-art" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
 <defs>
 ${gradient('metal',trim)}
 ${gradient('steel',['#566264','#e4eae1','#abbcb9','#fffbe5','#5c726f'])}
 ${gradient('wood',['#965529','#d19858','#edbe7c','#bc7b46','#9b5e36'])}
 ${gradient('foil',['#12392f','#34624d','#1e483e','#10312f'])}
 <radialGradient id="pt-glow"><stop stop-color="#fffad6" stop-opacity=".95"/><stop offset="1" stop-color="#ffe8b1" stop-opacity="0"/></radialGradient>
 <g id="pt-glass">${asset(body)}</g>
 <mask id="pt-water" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="800" style="mask-type:alpha"><use href="#pt-glass"/></mask>
 </defs>
 <rect width="600" height="398" fill="url(#pt-glow)"/>
 ${bench(tier)}
 ${hardware(plan)}
 <g data-part="carton" opacity="0">
 <ellipse cx="0" cy="311" rx="89" ry="10" fill="#42281366"/>
 <g stroke="#4e3820" stroke-width="3">
 <rect x="-66" y="96" width="132" height="214" rx="3" fill="url(#pt-foil)"/>
 <path d="M-66 96l15-12H78L66 96Z" fill="#d6ac6a"/><path d="M66 96l12-12v213l-12 13Z" fill="#102e28"/>
 <path d="M-55 109H55V297H-55Z" stroke="#ecc674" fill="none"/>
 <path d="M-47 115H47V290H-47Z" stroke-width="1" stroke="#c5995a" fill="none"/>
 <path d="M0 127Q-32 163 0 167Q32 163 0 127" fill="#f4ca74"/>
 </g><g text-anchor="middle" fill="#f9e1ad" font-family="Georgia,serif">
 <text y="203" font-size="16" textLength="93" lengthAdjust="spacingAndGlyphs">${short(title)}</text>
 <text y="231" font-size="12">PARFUM</text><text y="275" font-size="17">${plan.volume} ml</text></g>
 </g>
 <g data-part="carrier">
 <ellipse cy="311" rx="74" ry="9" fill="#221206" opacity=".4"/>
 <g transform="scale(${scale}) translate(-400 -${bottom})">
 <use href="#pt-glass"/>
 <g mask="url(#pt-water)">
 <g data-part="liquid">
 <rect x="0" width="800" height="480" fill="${tint}" opacity=".49"/>
 <path d="M200 0Q400 13 600 0" fill="none" stroke="#fff6c3" stroke-width="5" opacity=".8"/>
 </g>
 <g data-part="shine"><path d="M0 160L-130 635M50 160L-80 635" stroke="white" opacity=".47" stroke-width="25"/></g>
 </g>
 <g data-part="sprayer" stroke="#503a24" stroke-width="4" fill="${gold}">
 <path d="M400 ${mouth}V${bottom-88}l-32 61" stroke="#fff9d8" stroke-width="5" fill="none" opacity=".8"/>
 <rect x="372" y="${mouth-71}" width="56" height="42" rx="5"/>
 <circle cx="400" cy="${mouth-51}" r="7" fill="#3c392e"/>
 <rect x="355" y="${mouth-32}" width="90" height="44" rx="5"/>
 </g>
 <g data-part="cap">${asset(cap)}</g>
 <g data-part="label">
 ${label?asset(label):''}
 <g text-anchor="middle" font-family="Georgia,serif" fill="${dark?'#fff5cf':'#231b12'}" stroke="${dark?'#231b12':'#fffcdf'}" stroke-width="1.6" paint-order="stroke">
 <text x="400" y="321" font-size="17" textLength="112" lengthAdjust="spacingAndGlyphs">${short(brand)}</text>
 <text x="400" y="355" font-size="22" font-weight="bold" textLength="125" lengthAdjust="spacingAndGlyphs">${short(title)}</text></g></g>
 </g></g>
 <path data-part="jet" d="M300 147V182" stroke="${tint}" stroke-width="8"/>
 <g data-part="stamp" transform="translate(514 322)">
 <circle r="34" stroke="#6a481c" stroke-width="4" fill="#ffda76"/>
 <circle r="27" stroke="#ffefaf" stroke-width="3" fill="#1d5844"/>
 <path d="M-13 0l10 10 18-21" stroke="#fff4cf" stroke-width="7" fill="none"/>
 </g></svg>`;
}
function painter(root,plan){
 const parts=Object.fromEntries(Array.from(root.querySelectorAll('[data-part]'),node=>[node.dataset.part,node]));
 const step=root.querySelector('.line-step'),progress=root.querySelector('.line-progress i');
 const set=(key,name,value)=>parts[key]?.setAttribute(name,value);
 const move=(k,x,y)=>set(k,'transform',`translate(${x} ${y})`);
 let last=-1;
 return ms=>{
  const p=pose(plan,ms);
  if(p.stage!==last){
   last=p.stage;
   step.textContent=plan.stages[last][1];
   root.querySelector('.line-count').textContent=`${last+1} / ${plan.stages.length}`;
  }
  progress.style.transform=`scaleX(${p.progress})`;
  move('carrier',p.x,310);
  set('carrier','opacity',clamp(p.enter*3));
  move('belt',62*(p.enter-p.pack),0);
  move('nozzle',0,151*p.pump);
  set('nozzle','opacity',clamp(p.pump*5));
  move('press',0,p.ram);
  set('press','opacity',clamp(p.ram/26));
  set('lever','transform',`rotate(${30*p.stream} 318 -77)`);
  set('wheel','transform',`rotate(${p.fill*340+p.spray*135+p.cap*140})`);
  set('jet','opacity',p.stream);
  set('jet','d',`M300 150V${304-p.fill*116}`);
  set('tank','y',135+58*p.fill);set('tank','height',104-58*p.fill);
  if(parts.meter)parts.meter.textContent=`${Math.round(plan.volume*p.fill)} ml`;
  set('lamp','fill',p.fill===1?'#87ec99':'#274639');
  move('liquid',0,plan.bottom-(plan.bottom-plan.mouth-33)*p.fill);
  set('liquid','opacity',clamp(p.fill*8));
  const offset=(key,value,distance)=>{
   move(key,0,-distance*(1-value)/plan.scale);
   set(key,'opacity',clamp(value*4));
  };
  offset('sprayer',p.spray,115);
  set('sprayer','opacity',clamp(p.spray*4)*(1-p.cap));
  offset('cap',p.cap,plan.capY+8);
  set('label','transform',`translate(${(1-p.label)*250/plan.scale} 0) rotate(${(1-p.label)*11} 400 332)`);
  set('label','opacity',clamp(4*p.label));
  move('carton',670-268*p.pack,0);
  set('carton','opacity',p.pack);
  move('shine',100+650*p.shine,0);
  set('stamp','transform',`translate(514 321) scale(${p.finish})`);
 };
}

export function linePlayer(){
 let dialog=null,frame=null;
 function stop(){
  if(frame!==null)window.cancelAnimationFrame(frame);
  frame=null;
 }
 function open(product,{tier,brand,motion,mode,onClose}){
  if(dialog||!product||!document.createElement)return;
  const preview=mode==='preview',auto=mode==='launch';
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const reduced=()=>!motion||media?.matches;
  if(auto&&reduced())return;
  const d=document.createElement('dialog');
  if(!d.showModal)return;
  d.className='line-dialog';
  d.setAttribute('aria-labelledby','line-title');
  d.innerHTML=`<header><div><small>${preview?'Pratinjau gratis':'Produksi parfum'}</small><h2 id="line-title"></h2></div>
   <button type="button" class="line-close" aria-label="${preview?'Tutup pratinjau mesin':'Lihat review rilis'}">×</button></header>
   <div class="machine-label">${preview?'<button type="button" data-shift="-1" aria-label="Mesin sebelumnya">‹</button>':''}
   <div><strong></strong><small></small></div>
   ${preview?'<button type="button" data-shift="1" aria-label="Mesin berikutnya">›</button>':''}</div>
   <div class="line-stage"></div>
   <div class="line-status"><strong class="line-step"></strong><span class="line-count"></span></div>
   <div class="line-progress"><i></i></div>
   <p class="line-info"></p>
   <div class="line-actions"><button type="button" class="line-repeat">Putar ulang</button>
   <button type="button" class="line-done gold-key">${preview?'Selesai':auto?'Lewati ke review':'Kembali ke review'}</button></div>`;
  const get=sel=>d.querySelector(sel),again=get('.line-repeat'),stage=get('.line-stage');
  let current=tier;
  function show(){
   stop();
   const plan=batchPlan(product,current,brand);
   get('#line-title').textContent=plan.title;
   get('.machine-label strong').textContent=plan.lab.name;
   get('.machine-label small').textContent=machine[plan.tier-1];
   get('.line-info').textContent=preview
    ?`EDP ${plan.volume} ml · ${current===tier?'Fasilitas saat ini':'Pratinjau tingkat '+current}`
    :`${plan.quantity.toLocaleString('id-ID')} botol × ${plan.volume} ml · ${plan.boxed?'Dengan box':'Tanpa box'}`;
   stage.dataset.room=plan.lab.id;
   stage.innerHTML=lineArt(plan);
   const paint=painter(d,plan);
   again.hidden=auto||reduced();
   if(reduced()){paint(plan.duration);return;}
   let elapsed=0,previous=null;
   function animate(now){
    if(dialog!==d||!d.open)return;
    if(previous!==null&&!document.hidden)elapsed+=Math.min(100,Math.max(0,now-previous));
    previous=now;
    if(reduced()){elapsed=plan.duration;again.hidden=true;}
    paint(elapsed);
    if(elapsed<plan.duration)frame=window.requestAnimationFrame(animate);
    else{frame=null;if(auto)d.close();}
   }
   paint(0);
   frame=window.requestAnimationFrame(animate);
  }
  d.addEventListener('close',()=>{stop();d.remove();dialog=null;onClose?.();},{once:true});
  get('.line-close').onclick=get('.line-done').onclick=()=>d.close();
  again.onclick=show;
  for(const b of d.querySelectorAll('[data-shift]'))b.onclick=()=>{
   current=(current-1+Number(b.dataset.shift)+LABS.length)%LABS.length+1;show();
  };
  document.body.append(d);
  dialog=d;
  d.showModal();
  show();
 }
 return {open,get active(){return !!dialog;}};
}
