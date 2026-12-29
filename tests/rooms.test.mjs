import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,copyFile,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {join,sep} from 'node:path';
import {installRooms,roomSize} from '../scripts/rooms.mjs';

test('custom room only replaces its own tier and must preserve the portrait canvas',async t=>{
 const root=await mkdtemp(join(tmpdir(),'studio-art-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const dist=pathToFileURL(root+sep),file=new URL('assets/rooms/studio.webp',dist),css=new URL('rooms.css',dist);
 await mkdir(new URL('assets/rooms/',dist),{recursive:true});
 await writeFile(css,'');
 await installRooms(dist);assert.equal(await readFile(css,'utf8'),'');
 await copyFile('web/assets/studio-home.webp',file);
 assert.deepEqual(roomSize(await readFile(file)),[1086,1448]);
 await installRooms(dist);
 const styles=await readFile(css,'utf8');
 assert.match(styles,/studio.webp/);assert.match(styles,/--trim:none/);assert.doesNotMatch(styles,/advanced.webp/);
 await copyFile('web/assets/perfumer-atlas.webp',file);
 await assert.rejects(installRooms(dist),/3:4/);
});

test('the four upgraded facilities ship distinct artwork in tier order',async t=>{
 const ids=['studio','workshop','modern','advanced'];
 const root=await mkdtemp(join(tmpdir(),'studio-collection-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const dist=pathToFileURL(root+sep),css=new URL('rooms.css',dist);
 await mkdir(new URL('assets/rooms/',dist),{recursive:true});
 await writeFile(css,'');
 const images=[];
 for(const id of ids){
  const path='assets/rooms/'+id+'.webp';
  const image=await readFile('web/'+path);
  assert.deepEqual(roomSize(image),[1536,2048]);
  assert.ok(!images.some(old=>old.equals(image)));
  images.push(image);
  await copyFile('web/'+path,new URL(path,dist));
 }
 await installRooms(dist);
 const rules=(await readFile(css,'utf8')).trim().split('\n');
 assert.equal(rules.length,ids.length);
 for(const [i,id] of ids.entries()){
  assert.ok(rules[i].includes('[data-room="'+id+'"]'));
  assert.ok(rules[i].includes('url("./assets/rooms/'+id+'.webp")'));
  assert.match(rules[i],/--finish:none;--surface:none;--trim:none/);
 }
});
