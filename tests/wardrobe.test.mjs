import test from 'node:test';
import assert from 'node:assert/strict';
import {outfit,changeLook,layers,frames,categories,dressingRoom,limits} from '../web/wardrobe.mjs';

test('all four old avatars retain their name, style and original art after migration',()=>{
 for(let preset=0;preset<4;preset++){
  const a=outfit({preset,name:'Nose'});
  assert.equal(a.name,'Nose');assert.equal(a.hair,preset);
  assert.equal(layers(a)+frames(a),'');
  assert.deepEqual(outfit(a),a);
 }
 const a=outfit({preset:2,hair:12,name:4,neck:-1,dye:1.3,shirt:'hello',fabric:null,glasses:99});
 assert.deepEqual(a,outfit({preset:2}));
 assert.deepEqual(outfit(null),outfit());
});
test('face, hair, fabrics and accessories are independent and reset retains the face and name',()=>{
 const draft=Object.freeze(outfit({preset:1,name:'Nose'}));
 let next=changeLook(draft,'avatar-preset',{index:'3'});
 assert.equal(next.hair,1);
 for(const [key,count] of Object.entries(limits)){
  if(key==='preset')continue;
  next=changeLook(next,'avatar-option',{key,index:String(count-1)});
  assert.equal(next[key],count-1);
 }
 assert.equal(changeLook(next,'avatar-cycle',{dir:'1'},'apron').apron,0);
 assert.equal(changeLook(next,'avatar-shuffle',{}).preset,3);
 assert.deepEqual(changeLook(next,'avatar-reset',{}),outfit({preset:3,name:'Nose'}));
 assert.deepEqual(changeLook(next,'avatar-option',{key:'__proto__',index:1}),next);
 assert.deepEqual(changeLook(next,'avatar-option',{key:'shirt',index:10}),next);
 assert.equal(draft.preset,1);
});
test('every hair and face pairing keeps unique SVG references and valid swatches',()=>{
 const ids=new Set();
 for(let preset=0;preset<4;preset++)for(let hair=0;hair<4;hair++)for(let n=0;n<6;n++){
  const a=outfit({preset,hair,dye:n,shirt:n%4,apron:(n+1)%4,neck:n%4,cloth:n,fabric:5-n,glasses:n%4});
  const art=layers(a)+frames(a);
  assert.doesNotMatch(art,/undefined|NaN|Infinity|<script/);
  const refs=new Set();
  for(const [,id] of art.matchAll(/ id="([^"]+)"/g)){assert.ok(!ids.has(id));ids.add(id);refs.add(id);}
  for(const [,ref] of art.matchAll(/(?:url\(#|href="#)([\w-]+)/g))assert.ok(refs.has(ref));
 }
});
test('every editor section has one preview, selection, cancel and explicit save',()=>{
 for(const key of Object.keys(categories)){
  const ui=dressingRoom(outfit(),key,'Test',()=>'<span/>');
  assert.match(ui,/aria-modal="true"/);assert.match(ui,/class="portrait-stage"/);
  for(const action of ['avatar-close','avatar-reset','avatar-save','avatar-shuffle'])assert.equal(ui.split('data-action="'+action+'"').length,2);
  assert.doesNotMatch(ui,/undefined|NaN/);
 }
});

// Sample the SVG clipping paths as polygons, including the quadratic arcs.
// A path that crosses back over the brow can look valid in a markup-only test.
function contour(path){
 const points=[];
 for(const [,op,values] of path.matchAll(/([MLQHVZ])([0-9. ]*)/g)){
  const [x,y,u,v]=values.trim().split(/ +/).map(Number);
  const [a,b]=points.at(-1)??[0,0];
  if(op==='Q'){
   for(let n=1;n<=16;n++){
    const t=n/16,s=1-t;
    points.push([a*s*s+2*x*t*s+u*t*t,b*s*s+2*y*t*s+v*t*t]);
   }
  }else if(op==='H')points.push([x,b]);
  else if(op==='V')points.push([a,x]);
  else if(op!=='Z')points.push([x,y]);
 }
 return points;
}
function inside(points,x,y){
 let winding=0;
 for(let j=0;j<points.length;j++){
  const [a,b]=points[j],[u,v]=points[(j+1)%points.length];
  if((b>y)!==(v>y)&&x<a+(y-b)*(u-a)/(v-b))winding+=v>b?1:-1;
 }
 return winding!==0;
}
test('face cuts leave a continuous forehead, eyebrow and eye region for all swaps',()=>{
 for(const [preset,eye] of [140,151,127,149].entries())for(let hair=0;hair<4;hair++){
  if(preset===hair)continue;
  const art=layers(outfit({preset,hair}));
  const path=art.match(/-portrait"><path d="([^"]+)"/)[1];
  const shape=contour(path);
  for(let x=268;x<=360;x+=2)for(let y=eye-40;y<=eye+11;y++){
   assert.ok(inside(shape,x,y),'hole in face '+preset+' at '+x+','+y);
  }
  if(hair===1){
   const ends=art.indexOf('-ends)">'),portrait=art.indexOf('-portrait)">');
   assert.ok(ends>=0&&ends<portrait,'long hair should be behind the jaw');
  }
 }
});
test('hair fits stay over the temples, above the eyes and inside the portrait',()=>{
 const eyes=[140,151,127,149],crown=[27,43,23,20],part=[83,89,70,87];
 const transforms=new Set();
 for(let preset=0;preset<4;preset++)for(let hair=0;hair<4;hair++){
  const art=layers(outfit({preset,hair,dye:2}));
  const m=art.match(/transform="matrix\(([^)]+)\)"><g clip-path="url\(#[^-]+-fringe\)/);
  assert.ok(m);
  transforms.add(m[1]);
  const [w,,,h,dx,dy]=m[1].split(' ').map(Number);
  const gap=eyes[preset]-(h*part[hair]+dy);
  assert.ok(gap>46&&gap<68&&crown[hair]*h+dy>=5);
  assert.ok(Math.abs(315*w+dx-315)<=1);
  const shape=contour(art.match(/-fringe"><path d="([^"]+)"/)[1]);
  const covered=(x,y)=>inside(shape,(x-dx)/w,(y-dy)/h);
  for(const x of [251,379])assert.ok(covered(x,eyes[preset]-20),'temple '+preset+' '+hair);
  for(const x of [286,344])assert.ok(!covered(x,eyes[preset]),'hair over eye');
 }
 assert.equal(transforms.size,13);
});
