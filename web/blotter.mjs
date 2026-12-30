// Portrait coordinates use the same 627 px grid as the perfumer atlas.
// These gestures describe the nose's impression. They never feed into demand.
const portraits=[
 ['#f2b689','#c87951',187,140,170],
 ['#f6b48a','#ce7954',195,151,181],
 ['#ca8354','#955133',178,127,157],
 ['#e9a576','#b76543',195,149,178]
];
const descriptions={
 recoil:'Terlalu menusuk!',puzzled:'Ada yang kurang serasi…',think:'Hmm… masih bisa dipoles.',
 smile:'Saya suka aromanya!',delight:'Wah, istimewa!',curious:'Unik… menarik juga!'
};
export function impression(feedback,profile){
 if(feedback.reaction==='Unpleasant')return 'recoil';
 if(feedback.reaction==='Heavenly')return 'delight';
 if(feedback.reaction==='Meh'&&profile.harmony<50)return 'puzzled';
 if(profile.originality>=60)return 'curious';
 return feedback.reaction==='Satisfied'?'smile':'think';
}
const star='<path d="M0-22Q2-3 18 0Q2 3 0 22Q-3 3-18 0Q-3-3 0-22Z" fill="#ffdf5d" stroke="#fff8cf" stroke-width="3"/>';
function symbol(mood){
 if(mood==='smile'||mood==='delight')return star+'<g transform="translate(29 22) scale(.55)">'+star+'</g>'+(mood==='delight'?'<g transform="translate(-247 -11)">'+star+'</g>':'');
 if(mood==='think')return [0,19,38].map((x,i)=>`<circle cx="${x}" cy="${-i*4}" r="${5+i}" fill="#fff6cc" stroke="#654325" stroke-width="2"/>`).join('');
 if(mood==='recoil')return '<path d="M0 0l18-25M12 11l28-7M14 27l23 7" fill="none" stroke="#ffedb0" stroke-width="8"/>';
 return `<text font-family="Georgia,serif" font-size="68" font-weight="bold" stroke="#684123" stroke-width="5" paint-order="stroke" fill="#fff2b1">${mood==='curious'?'!?':'?'}</text>`;
}
export function expression(index,mood){
 const [skin,,mouth,eye,nose]=portraits[index];
 const happy=mood==='smile'||mood==='delight',tense=mood==='recoil'||mood==='puzzled';
 const lips=happy?'M-23-3Q-3 5 23-3Q2 23-23-3Z':mood==='curious'?'M-7 2a7 8 0 1 0 14 0a7 8 0 1 0-14 0':tense?'M-17 6Q-5-6 15 2':'M-12 3Q-3 2 11-1';
 return `<svg class="expression" viewBox="0 0 627 627" aria-hidden="true" stroke-linecap="round">
 <g transform="translate(315 ${mouth}) scale(${index===2 ? .76 : 1})">
 <ellipse rx="${index===2?32:30}" ry="${index===2?7:10}" fill="${skin}"/>
 <path d="${lips}" stroke="#562719" stroke-width="3.2" fill="${happy||mood==='curious'?'#8b3c30':'none'}"/>
 ${happy?'<path d="M-14 0Q0 3 15 0Q0 9-14 0" fill="#fffadc"/>':''}</g>
 ${tense?`<path d="M306 ${eye-19}l5 6m12-8l-5 7M302 ${nose-5}l-5 3m30-3l5 3" stroke="#8a462a" stroke-width="3"/>`:''}
 ${happy?`<g fill="#ff785c" opacity=".33"><ellipse cx="279" cy="${eye+22}" rx="13" ry="6"/><ellipse cx="351" cy="${eye+22}" rx="13" ry="6"/></g>`:''}
 <g transform="translate(423 115) rotate(10)">${symbol(mood)}</g></svg>`;
}

// Grip point, paper angle and time in milliseconds. The tip enters the glass
// at (411, 311) only after the stir bar has stopped.
const poses=[
 [0,191,276,-12],[940,191,276,-12],[1160,302,212,14],[1330,348,153,60],
 [1610,348,202,60],[1760,348,202,60],[2040,348,151,60],
 [2180,301,213,13],
 [2340,184,237,4],[2470,175,235,-17],[2620,177,233,6],
 [2770,169,230,-16],[2900,165,234,-4],[3210,143,224,-19],
 [3920,143,224,-19],[4370,179,279,-12]
];
export const duration=poses.at(-1)[0];
export function gesture(ms,index){
 const t=Math.max(0,Math.min(ms,duration));
 const i=poses.findIndex((p,k)=>k>0&&p[0]>=t),a=poses[i-1],b=poses[i];
 const ease=(1-Math.cos(Math.PI*(t-a[0])/(b[0]-a[0])))/2;
 const lerp=k=>a[k]+(b[k]-a[k])*ease;
 const near=Math.min(1,Math.max(0,(t-2900)/310),Math.max(0,(4370-t)/450));
 return {x:lerp(1),y:lerp(2)+(portraits[index][4]-170)*near,angle:lerp(3),near,
  wet:t>=1570,reveal:Math.max(0,Math.min(1,(t-3920)/280))};
}
function forearm(x,y){
 // Bring the elbow up and inward when reaching across the bench.
 const reach=Math.max(0,(x-191)/157);
 const elbowX=122+45*reach,elbowY=384-35*reach;
 const dx=x-32-elbowX,dy=y+43-elbowY;
 return `translate(${elbowX} ${elbowY}) rotate(${Math.atan2(dy,dx)*180/Math.PI+90}) scale(1 ${Math.hypot(dx,dy)/128})`;
}
function armArt(index,color){
 const [skin,shade]=portraits[index],pose=gesture(duration,index);
 return `<svg viewBox="0 0 627 448" class="gesture" fill="${skin}" stroke="#64321d" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
 <g data-pose="arm" transform="${forearm(pose.x,pose.y)}">
 <path d="M-30 0Q-32 25-1 26Q29 26 29 0L17-137H-17Z"/>
 <path d="M-28 1Q-29 21-6 23L-11-131H-16Z" fill="${shade}" stroke="none" opacity=".56"/>
 <path d="M-33-9Q0-1 33-9L35 15Q0 38-36 12Z" fill="#f6e4c4" stroke="#573520"/>
 <path d="M-29 7Q-6 17 20 10" stroke="#c29870" fill="none"/></g>
 <g data-pose="grip" transform="translate(${pose.x} ${pose.y})">
 <path d="M-48 45Q-58 26-43 7L-20-12Q-9-24 4-12Q14-1 4 9L-13 44Q-34 56-48 45Z"/>
 <g data-pose="paper" transform="rotate(${pose.angle})">
 <path d="M-27-11H67L91-7H126V7H91L67 11H-27Z" fill="#fffbe3" stroke="#81572e" stroke-width="2.8"/>
 <path d="M103-5H124V5H105Q99 0 103-5" fill="${color}" data-pose="wet"/>
 <path d="M54-9V9M60-9V9" stroke="#b7873c" stroke-width="2"/></g>
 <path d="M-41 26Q-44 6-29 3L-4-5Q8-6 6 4Q4 11-10 14L-21 19"/>
 <path d="M-12-1Q1-7 2 2Q2 6-9 8Z" fill="#fff0d6" opacity=".56" stroke-width="1.6"/>
 <path d="M-17 16L1 12Q13 14 6 24L-11 30Q-22 30-17 16Z"/>
 <path d="M-19 30L-2 25Q8 25 2 36L-13 41Q-24 40-19 30Z"/>
 <path d="M-22 40L-9 37Q1 39-5 46Q-15 54-22 49Z"/>
 </g>
 <g data-pose="scent" opacity="0" fill="none" stroke="#fffbd8" stroke-width="4">
 <path d="M287 203q26-12 12-28t7-27M305 215q36-16 22-33t4-26"/></g>
 </svg>`;
}
export function testScene({index,portrait,mood,color,room,mixer,motion}){
 return `<div class="nose-stage" data-room="${room}" data-motion="${motion?'on':'off'}" data-index="${index}" data-mood="${mood}">
 <div class="nose-art" aria-hidden="true">${portrait}${armArt(index,color)}${mixer}</div>
 ${motion?'<button type="button" class="nose-replay" data-action="nose-replay" aria-label="Ulangi animasi uji aroma tanpa biaya"><svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M4 4v6h6M4 10a8.4 8.4 0 1 1 1 7"/></svg></button>':''}
 </div><div class="nose-caption">${descriptions[mood]}</div>`;
}
const active=new WeakMap();
export function smell(stage){
 if(!stage||stage.dataset.motion!=='on')return;
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 if(media?.matches)return;
 const node=key=>stage.querySelector('[data-pose="'+key+'"]');
 const arm=node('arm'),grip=node('grip'),paper=node('paper'),wet=node('wet'),scent=node('scent');
 const portrait=stage.querySelector('.avatar-sprite'),face=stage.querySelector('.expression'),lids=stage.querySelector('.eye-blink');
 const start=performance.now(),index=Number(stage.dataset.index);
 active.set(stage,draw);
 function draw(now){
  if(!stage.isConnected||active.get(stage)!==draw)return;
  const ms=media?.matches?duration:now-start;
  const {x,y,angle,near,wet:stained,reveal}=gesture(ms,index);
  arm.setAttribute('transform',forearm(x,y));
  grip.setAttribute('transform',`translate(${x} ${y})`);
  paper.setAttribute('transform',`rotate(${angle})`);
  wet.setAttribute('opacity',stained?1:0);
  scent.setAttribute('opacity',near*.82);
  scent.setAttribute('transform',`translate(0 ${-24*((ms%800)/800)})`);
  portrait.style.transform=`translateY(${near*.9}%) rotate(${near*-1.3}deg)`;
  lids.style.opacity=near>.6||ms>650&&ms<790||stage.dataset.mood==='recoil'&&reveal>.3?'1':'0';
  face.style.opacity=reveal;
  if(ms<duration)requestAnimationFrame(draw);else active.delete(stage);
 }
 draw(start);
}
