// All rooms share the 1086 × 1448 reference grid. Only the set dressing changes.
// A dedicated WebP, when available at build time, replaces these interim finishes.
const series=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const mirror=half=>half+'<g transform="translate(1086 0) scale(-1 1)">'+half+'</g>';
const litShelves=(led,shine)=>mirror([294,425,561,672].map((y,i)=>`
 <g transform="translate(${i===3?44:54} ${y})">
 <path d="M0 0H286L310 79H-20Z" fill="${shine}" opacity=".13"/>
 <rect width="286" height="9" rx="4" fill="${led}"/>
 <path d="M8 5h270" stroke="#fffde0" stroke-width="3"/></g>`).join(''));
function pendant(x,y){
 return `<g transform="translate(${x} ${y})" stroke="#614028" stroke-width="4">
 <path d="M0 -135V-44"/><rect x="-10" y="-48" width="20" height="19" rx="5" fill="#cb913b"/>
 <circle r="39" cy="10" fill="#ffdc75" stroke="none" opacity=".22"/>
 <circle r="17" cy="1" fill="#fff2b2"/>
 <path d="M-42 0Q-19-9-15-33H15Q19-9 42 0Z" fill="#356255"/>
 <path d="M-41 1H41" stroke="#ffd586" stroke-width="7"/></g>`;
}
const wood='M375 294H711V832H375Z';
const upgrades={
 studio:()=>`<path d="${wood}" fill="#663019" opacity=".25"/>
 ${mirror('<path d="M368 333v460M384 331v470" stroke="#f6cb77" stroke-width="5"/><path d="M381 353l38-38H503" fill="none" stroke="#ffe299" stroke-width="4"/>'+pendant(419,398))}
 ${litShelves('#deb363','#ffe6a3')}`,
 workshop:()=>`<path d="${wood}" fill="#344744"/>
 ${series(8,i=>`<path d="M${389+i*44} 303v526" stroke="#1f3434" stroke-width="6"/>`)}
 ${mirror(`<path d="M362 332V794M28 305V793" stroke="#91603c" stroke-width="19"/>
 <path d="M359 332V794M25 305V793" stroke="#f6ba7a" stroke-width="5"/>
 ${[352,518,691,783].map(y=>`<rect x="344" y="${y}" width="34" height="15" rx="4" fill="#d2975d" stroke="#64402b" stroke-width="4"/>`).join('')}
 ${[343,592].map(y=>series(7,i=>`<rect x="${83+i*34.6}" y="${y+32}" width="25" height="17" rx="2" fill="#ead5ac" stroke="#735338" stroke-width="2"/>`)).join('')}`)}
 ${litShelves('#e79f62','#ffdf8a')}`,
 modern:()=>`<path d="${wood}" fill="#d4e5e5"/>
 <path d="M543 300V831M388 315H696M386 809H698" stroke="#95adad" stroke-width="5"/>
 ${mirror(`<path d="M360 333V802M26 303V793" stroke="#688887" stroke-width="24"/>
 <path d="M364 333V802M28 303V793" stroke="#e2fffd" stroke-width="9"/>
 <path d="M397 365v405" stroke="#fff" stroke-width="13"/>
 <rect x="76" y="855" width="258" height="57" rx="8" fill="#345654"/>
 <path d="M92 887h73l12-12 16 14 8-23 14 30 12-10h73" fill="none" stroke="#8ceee5" stroke-width="5"/>`)}
 ${litShelves('#c2ffff','#a0fff4')}`,
 advanced:()=>`<path d="${wood}" fill="#133e38"/>
 ${series(20,i=>`<path d="M${380+i*17} 298v535" stroke="#22594e" stroke-width="5"/>`)}
 ${mirror(`<path d="M364 338V800M27 312V798" stroke="#163f3b" stroke-width="22"/>
 <path d="M355 338V800M373 338V800M33 312V798" stroke="#fac777" stroke-width="5"/>
 <path d="M397 799V378Q404 316 543 307M411 799V389Q417 332 543 323" fill="none" stroke="#e8b267" stroke-width="4"/>
 <path d="M429 375L441 414 429 452 417 414Z" fill="#ffdc8e" stroke="#926331" stroke-width="3"/>
 <path d="M429 452V710" stroke="#e8b267" stroke-width="3"/>
 ${[406,541,654,799].map(y=>`<path d="M45 ${y}h295" stroke="#f5ce86" stroke-width="6"/>`).join('')}`)}
 ${litShelves('#ffdc87','#ffd687')}`
};
export function roomArt(id){
 const draw=upgrades[id];
 return `<div class="room-art" aria-hidden="true">${draw?`<svg class="room-trim" viewBox="0 0 1086 1448" preserveAspectRatio="none" focusable="false">${draw()}</svg>`:''}</div>`;
}

