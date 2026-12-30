// Each portrait occupies a 627 × 627 cell. The lids stay inside the frames on Maya.
const eyes=[
 {x:[286,344],y:140,skin:'#f1b487',lash:'#472617'},
 {x:[286,342],y:151,skin:'#efae83',lash:'#361c1c'},
 {x:[286,343],y:127,skin:'#cb8757',lash:'#351e1a'},
 {x:[286,345],y:149,skin:'#e3a474',lash:'#432018'}
];

export function eyelids(index){
 const {x,y,skin,lash}=eyes[index]??eyes[0];
 return `<svg aria-hidden="true" class="eye-blink" viewBox="0 0 627 627" focusable="false">${x.map((cx,i)=>`
  <g transform="translate(${cx} ${y}) scale(${i?-1:1} 1)">
   <path d="M-20 -2 Q-15 -16 0 -15 Q15 -15 17 0 Q16 13 1 13 Q-14 13 -20 -2Z" fill="${skin}"/>
   <path d="M-16 0 Q-3 10 12 2 Q0 14 -16 0" fill="${lash}"/>
   <path d="M-14 2l-3 -1M-11 3l-3 1" fill="none" stroke="${lash}" stroke-width="1.6" stroke-linecap="round"/>
  </g>`).join('')}</svg>`;
}

// A suspended sprig at the edge of the frame. The stem and veins pivot together.
const leaves=[
 [19,12,-58,1.02],[22,13,36,.87],[30,29,-23,1.08],[32,30,61,.82],
 [33,48,16,.84],[29,60,59,.67],[28,63,-28,.81],[23,78,10,.63]
];
const sprig=`<svg viewBox="0 0 68 112" class="botanical" aria-hidden="true" focusable="false">
 <path d="M7 -8 Q42 24 30 59 Q21 82 22 92" fill="none" stroke="#57451c" stroke-width="2"/>
 ${leaves.map(([x,y,r,k],i)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">
 <path d="M0 0Q-18 13 0 34Q18 13 0 0Z" fill="var(--leaf)" stroke="#4e421f" stroke-width="1.1"/>
 <path d="M0 1Q-16 13 0 33Q-2 17 0 1" fill="var(--leaf-light)" opacity="${i%2?.68:.9}"/>
 <path d="M0 3L0 29M0 18l-5-6M0 22l5-6" stroke="#463c1b" stroke-width=".9" fill="none" opacity=".65"/>
 </g>`).join('')}
 <g fill="var(--blossom)" stroke="#805526" stroke-width=".8"><circle cx="28" cy="54" r="3.6"/><circle cx="35" cy="57" r="3.3"/><circle cx="30" cy="60" r="3"/></g>
</svg>`;
const dust=[[11,45,2,9],[19,32,1,12],[23,63,2,11],[29,28,2,13],[32,49,1,7],[38,41,2,10],[57,19,1,12],[70,51,2,15],[85,30,1,8],[76,69,1,11],[8,22,1,10],[64,41,1,9]];
export function atmosphere(){
 return `<div class="sunlight" aria-hidden="true"><div class="rays"></div>
 ${dust.map(([x,y,r,period],i)=>`<i style="left:${x}%;top:${y}%;width:${r}px;--period:${period}s;--offset:-${i*.79}s"></i>`).join('')}</div>
 <div class="near-foliage" aria-hidden="true">${sprig}</div>`;
}
export function lightPhase(week){
 const t=(week%13)/12;
 return {angle:23-17*t,origin:5+28*t};
}
export function parallaxPoint(rect,x,y){
 const axis=(p,start,size)=>size>0?Math.min(1,Math.max(-1,(p-start)*2/size-1)):0;
 return [axis(x,rect.left,rect.width),axis(y,rect.top,rect.height)];
}

// No idle JS loop. Pointer input only updates decorative layers, never tap targets.
export function studioMotion(host){
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 let current=null,frame=null,point=null;
 const clear=()=>{
  if(frame!==null)window.cancelAnimationFrame(frame);
  frame=null;point=null;
  current?.style.removeProperty('--pan-x');current?.style.removeProperty('--pan-y');
 };
 const disabled=()=>!current||document.hidden||media?.matches||current.dataset.motion!=='on'||current.hasAttribute('data-blocked');
 const move=e=>{
  if(disabled()||e.isPrimary===false)return;
  point=[e.clientX,e.clientY];
  if(frame!==null)return;
  frame=window.requestAnimationFrame(()=>{
   frame=null;
   if(disabled()||!point)return;
   const [x,y]=parallaxPoint(current.getBoundingClientRect(),...point);
   current.style.setProperty('--pan-x',x.toFixed(3));
   current.style.setProperty('--pan-y',y.toFixed(3));
  });
 };
 const leave=e=>{if(e.type!=='pointerup'||e.pointerType!=='mouse')clear();};
 const visibility=()=>{
  if(current)current.toggleAttribute('data-suspended',document.hidden);
  if(document.hidden||media?.matches)clear();
 };
 document.addEventListener?.('visibilitychange',visibility);
 media?.addEventListener?.('change',visibility);
 return function mount(cal,enabled,blocked,root=host){
  const scene=root.querySelector('.office-scene, .atelier');
  if(!scene){clear();current=null;return;}
  if(current===scene){clear();current=null;}
  const same=current&&current.className===scene.className&&current?.dataset.room===scene.dataset.room;
  const px=same?current.style.getPropertyValue('--pan-x'):'',py=same?current.style.getPropertyValue('--pan-y'):'';
  clear();current=scene;
  const sun=lightPhase(cal.weekOfSeason-1);
  scene.dataset.season=cal.season;
  scene.dataset.motion=enabled?'on':'off';
  scene.toggleAttribute('data-blocked',blocked);
  scene.style.setProperty('--sun-angle',sun.angle+'deg');
  scene.style.setProperty('--sun-x',sun.origin+'%');
  // Keep the same phase as the game rebuilds its view after a tap or weekly tick.
  scene.style.setProperty('--phase',-window.performance.now()+'ms');
  visibility();
  if(!enabled||blocked)return;
  if(px&&py&&!disabled()){scene.style.setProperty('--pan-x',px);scene.style.setProperty('--pan-y',py);}
  for(const type of ['pointerdown','pointermove'])scene.addEventListener(type,move,{passive:true});
  for(const type of ['pointerleave','pointercancel','pointerup'])scene.addEventListener(type,leave,{passive:true});
 };
}
