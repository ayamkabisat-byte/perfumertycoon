// Original inline vector for the bench and close-up. All measurements use the same 20 ml scale.
import {INGREDIENTS} from './src/config.mjs';

// An illustrative tint for the UI, independent of chemistry and scoring.
const tint={
 citrus:[249,178,31],aromatic:[155,117,217],floral:[234,99,135],tea:[102,165,61],
 woody:[186,106,50],gourmand:[240,156,64],musk:[116,184,187],aquatic:[45,177,206],
 amber:[212,98,33],leather:[145,84,52],earthy:[126,145,66],animalic:[149,94,78]
};
export function solution(draft){
 const sum=[0,0,0];
 let ul=0;
 for(const part of draft){
  const rgb=tint[INGREDIENTS[part.id]?.family]??tint.amber;
  ul+=part.ul;
  for(let i=0;i<3;i++)sum[i]+=rgb[i]*part.ul;
 }
 return {fraction:Math.min(1,ul/20000),color:ul?'rgb('+sum.map(x=>Math.round(x/ul)).join(',')+')':'transparent'};
}
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const grad=(id,stops)=>`<linearGradient id="${id}">${stops.map(([p,c])=>`<stop offset="${p}%" stop-color="${c}"/>`).join('')}</linearGradient>`;

// The rim rises a little as the center falls. Keep the vortex above the base even at low volumes.
export function surface(fraction,power=0){
 const depth=78*fraction,y=111-depth;
 const dip=depth*.48*power,edge=y-dip*.18;
 const bowl=`M48 ${edge} C72 ${edge} 78 ${y+dip} 90 ${y+dip} S108 ${edge} 132 ${edge}`;
 return {edge,bowl,body:bowl+' V122 H48Z',dip};
}
export function stirrer(id,draft,preview=false){
 const {fraction,color}=solution(draft),s=surface(fraction,preview?1:0);
 const paint=k=>'url(#'+id+'-'+k+')';
 return `<svg xmlns="http://www.w3.org/2000/svg" class="stirrer" data-fill="${fraction}" viewBox="0 0 180 180" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">
 <defs>
 ${grad(id+'-case',[[0,'#9c734f'],[8,'#efd19c'],[22,'#fff2ce'],[75,'#f4d8a6'],[96,'#c49462'],[100,'#856143']])}
 ${grad(id+'-gold',[[0,'#9d6727'],[28,'#fff2ae'],[60,'#f1b84c'],[100,'#aa6421']])}
 ${grad(id+'-plate',[[0,'#213337'],[30,'#53746b'],[72,'#314c45'],[100,'#182f2c']])}
 ${grad(id+'-glass',[[0,'#9cc8c6'],[14,'#f2ffff'],[38,'#d2eeed'],[77,'#afd1d4'],[95,'#dffdf7'],[100,'#8ab3b6']])}
 <clipPath id="${id}-inside"><path d="M51 15H129L127 102Q127 115 90 115T53 102Z"/></clipPath>
 <linearGradient id="${id}-depth" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".28"/><stop offset=".65" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#80301c" stop-opacity=".35"/></linearGradient>
 </defs>
 <ellipse cx="90" cy="170" rx="84" ry="8" fill="#562d19" opacity=".32"/>
 <g stroke="#4f3523" stroke-width="3">
 <rect x="25" y="163" width="22" height="10" rx="3" fill="#423e36"/><rect x="134" y="163" width="22" height="10" rx="3" fill="#423e36"/>
 <path fill="${paint('case')}" d="M23 108Q25 102 33 102H147Q155 102 157 108L170 134V157Q170 167 160 168H20Q10 167 10 157V134Z"/>
 <path fill="${paint('plate')}" d="M27 107H153L164 128Q166 132 156 132H24Q14 132 16 128Z"/>
 </g>
 <ellipse cx="90" cy="116" rx="58" ry="10" stroke="#e5c890" stroke-width="1.5" opacity=".7" fill="#192827"/>
 <path d="M17 136H163" stroke="#ffefcb" stroke-width="3"/>
 <rect x="21" y="140" width="138" height="22" rx="6" fill="#23463f" stroke="#6f4d33" stroke-width="2"/>
 <circle cx="34" cy="151" r="6" fill="#142d27"/><circle data-part="lamp" cx="34" cy="151" r="4.6" fill="${preview?'#a2ff6c':'#9dbaa1'}"/>
 <path stroke="#f2d698" stroke-width="2.3" fill="none" d="M50 147q6-5 12 0t12 0m-24 7q6-5 12 0t12 0M91 151h6m44 0h7m-3.5-3.5v7"/>
 <circle cx="119" cy="150" r="16" stroke="#3e291f" stroke-width="2.8" fill="${paint('gold')}"/>
 <g data-part="dial" transform="rotate(${preview?190:0} 119 150)"><circle cx="119" cy="150" r="10.5" fill="#344340" stroke="#5d411e" stroke-width="2"/><path d="M114 156l5-6" stroke="#fff3c3" stroke-width="3.6"/></g>
 <path d="M47 17Q34 15 34 11Q39 7 60 9C92 2 137 7 134 14L131 103Q131 119 90 119T49 103Z" fill="${paint('glass')}" fill-opacity=".71" stroke="#425856" stroke-width="3.3"/>
 <g clip-path="${paint('inside')}">
 <g data-part="juice" fill="${color}" opacity="${fraction?1:0}">
 <path data-part="fluid" d="${s.body}"/>
 <path data-part="shade" d="${s.body}" fill="${paint('depth')}"/>
 <path data-part="surface" d="${s.bowl}" stroke="#fff6c3" stroke-width="2.6" fill="none"/>
 <g data-part="eddy" transform="translate(0 ${s.edge}) scale(1 ${s.dip/36})" opacity="${preview ? .72 : 0}" fill="none" stroke="#fff9de" stroke-width="2.4">
 <path d="M55 0Q85-7 123 0M61 7C77 0 111 4 115 11S100 13 93 15M75 16C90 12 107 16 103 21Q101 23 87 25M84 28Q88 31 95 29"/>
 </g>
 <path data-part="glint" d="M0 0q6 3 13 0" stroke="#fff9e9" fill="none" stroke-width="2.6" opacity="0"/>
 </g>
 <g data-part="bar" transform="translate(90 108)">
 <rect x="-21" y="-5" width="42" height="10" rx="5" stroke="#4b635e" stroke-width="2" fill="#fdfcef"/>
 <path d="M0-5V5" stroke="#aac1b7" stroke-width="3"/></g>
 <path d="M59 26L61 98" stroke="white" opacity=".72" stroke-width="6"/><path d="M124 28L122 97" opacity=".5" stroke="white" stroke-width="3"/>
 </g>
 <path d="M37 11Q52 11 61 9C91 4 145 8 130 15Q112 23 54 17L46 15" stroke="#547272" stroke-width="2.5" fill="#d4efe9" fill-opacity=".55"/>
 <path d="M48 12Q91 5 126 12M54 105Q60 116 97 115" fill="none" stroke="#fffef8" stroke-width="2.5"/>
 ${repeat(8,i=>`<path d="M118 ${33+i*9.75}h-${i%2?8:15}" stroke="#355053" stroke-width="2.4"/>`)}
 <text x="98" y="37" font-size="12" font-family="sans-serif" font-weight="700" fill="#244148" text-anchor="end">20</text>
 <path data-part="drop" opacity="0" d="M0-10Q-11 4 0 6Q11 4 0-10" stroke="#fff4cf" stroke-width="1.2" fill="${color}"/>
 </svg>`;
}

// Animation never commits transactions. A re-render restores the final level from the draft.
const playing=new WeakMap();
export function moveMixer(svg,mode='mix',from=0){
 if(!svg||!svg.isConnected||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const level=Number(svg.dataset.fill);
 if(!level)return;
 const pouring=mode==='pour',duration=pouring?460:3400;
 const parts=Object.fromEntries([...svg.querySelectorAll('[data-part]')].map(el=>[el.dataset.part,el]));
 const set=(part,attr,v)=>parts[part].setAttribute(attr,v);
 const start=performance.now();
 playing.set(svg,frame);
 function frame(now){
  if(!svg.isConnected||playing.get(svg)!==frame)return;
  const t=Math.max(0,Math.min(1,(now-start)/duration));
  const speed=pouring?0:Math.min(1,t*5,(1-t)*4);
  const phase=2*Math.PI*11*(t<.2?2.5*t*t:t<=.75?t-.1:.775-2*(1-t)**2);
  const fill=pouring?from+(level-from)*Math.min(1,Math.max(0,(t-.32)/.62)):level;
  const s=surface(fill,speed);
  set('fluid','d',s.body);set('shade','d',s.body);set('surface','d',s.bowl);
  set('juice','opacity',Math.min(1,fill*60));
  set('eddy','opacity',.72*speed);
  set('eddy','transform',`translate(0 ${s.edge}) scale(1 ${s.dip/36})`);
  set('glint','opacity',speed*.88);
  set('glint','transform',`translate(${84+Math.cos(phase)*24} ${s.edge+s.dip*(.9+.23*Math.sin(phase))})`);
  set('bar','transform',`translate(90 108) rotate(${10*speed*Math.sin(phase*2)}) scale(${1-speed*(1-Math.hypot(Math.cos(phase),.18))} 1)`);
  set('dial','transform',`rotate(${speed*190} 119 150)`);
  set('lamp','fill',speed>0?'#a2ff6c':'#9dbaa1');
  if(pouring){
   set('drop','opacity',t<.34?1:0);
   set('drop','transform',`translate(80 ${8+(s.edge-8)*(t/.34)**2})`);
  }
  if(t<1)requestAnimationFrame(frame);
  else playing.delete(svg);
 }
 requestAnimationFrame(frame);
}
