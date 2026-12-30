import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {calendar} from '../src/engine.mjs';
import {eyelids,atmosphere,lightPhase,parallaxPoint,studioMotion} from '../web/ambience.mjs';

test('each portrait has two fitted lids and the room adds no interactive surfaces',()=>{
 const variants=[0,1,2,3].map(eyelids);
 assert.equal(new Set(variants).size,4);
 for(const svg of variants){
  assert.equal((svg.match(/<g transform/g)??[]).length,2);
  assert.match(svg,/viewBox="0 0 627 627"/);
 }
 const art=atmosphere();
 assert.equal((art.match(/<i style=/g)??[]).length,12);
 assert.doesNotMatch(art,/NaN|undefined|data-action|<button|tabindex/);
});
test('lighting follows all seasons without affecting simulation time',async()=>{
 const css=await readFile('web/ambience.css','utf8');
 for(const week of [0,13,26,39]){
  const cal=calendar({week});
  if(week)assert.ok(css.includes('data-season="'+cal.season+'"'));
  assert.deepEqual(lightPhase(cal.weekOfSeason-1),{angle:23,origin:5});
 }
 assert.deepEqual(lightPhase(12),{angle:6,origin:33});
 assert.match(css,/prefers-reduced-motion:no-preference/);
});
test('parallax is bounded, center-neutral and safe for a collapsed scene',()=>{
 const rect={left:10,top:20,width:300,height:180};
 assert.deepEqual(parallaxPoint(rect,160,110),[0,0]);
 assert.deepEqual(parallaxPoint(rect,420,-20),[1,-1]);
 assert.deepEqual(parallaxPoint({...rect,width:0,height:0},5,200),[0,0]);
});
test('pointer motion is passive and coalesced, and stops on hide, reduced motion or disabled setting',t=>{
 const original={window:globalThis.window,document:globalThis.document};
 t.after(()=>Object.assign(globalThis,original));
 const events={},values=new Map(),attrs=new Set(),media={matches:false,addEventListener:(key,fn)=>events[key]=fn};
 let callback=null,frames=0;
 globalThis.window={matchMedia:()=>media,performance:{now:()=>1400},requestAnimationFrame(fn){callback=fn;return ++frames},cancelAnimationFrame(){callback=null}};
 globalThis.document={hidden:false,addEventListener:(key,fn)=>events[key]=fn};
 const scene={dataset:{room:'home'},className:'atelier',
  hasAttribute:k=>attrs.has(k),toggleAttribute:(k,v)=>v?attrs.add(k):attrs.delete(k),
  getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),
  style:{setProperty:(k,v)=>values.set(k,v),removeProperty:k=>values.delete(k),getPropertyValue:k=>values.get(k)},
  addEventListener(k,fn,options){assert.equal(options.passive,true);events[k]=fn}};
 const mount=studioMotion({querySelector:()=>scene}),cal=calendar({week:27});
 mount(cal,true,false);assert.equal(scene.dataset.season,'Fall');
 const move=()=>events.pointermove({clientX:100,clientY:0});
 move();move();assert.equal(frames,1);callback();assert.equal(values.get('--pan-x'),'1.000');
 events.pointerup({pointerType:'touch',type:'pointerup'});assert.ok(!values.has('--pan-x'));
 move();document.hidden=true;events.visibilitychange();assert.equal(callback,null);
 move();assert.equal(frames,2);
 document.hidden=false;media.matches=true;events.change();move();assert.equal(frames,2);
 media.matches=false;mount(cal,false,false);move();assert.equal(frames,2);
 mount(cal,true,true);move();assert.equal(frames,2);
});
