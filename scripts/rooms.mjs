import {readFile,appendFile} from 'node:fs/promises';
import {LABS} from '../src/progression-config.mjs';

// Check the canvas before swapping in art. A landscape or square export would shift the bench.
export function roomSize(b){
 if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')return null;
 switch(b.toString('ascii',12,16)){
  case 'VP8X':return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];
  case 'VP8 ':return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
  case 'VP8L':return [1+(b.readUInt16LE(21)&16383),1+((b.readUInt32LE(21)>>>14)&16383)];
  default:return null;
 }
}

export async function installRooms(dist){
 const css=[];
 for(const {id} of LABS.slice(1)){
  const path=`assets/rooms/${id}.webp`;
  let bytes;
  try{bytes=await readFile(new URL(path,dist));}
  catch(e){if(e.code==='ENOENT')continue;throw e;}
  const [w,h]=roomSize(bytes)??[];
  if(!w||w*4!==h*3)throw Error(`${path} must be a 3:4 portrait WebP`);
  css.push(`[data-room="${id}"]{--backdrop:url("./${path}");--finish:none;--surface:none;--trim:none}`);
 }
 if(css.length)await appendFile(new URL('rooms.css',dist),'\n'+css.join('\n')+'\n');
}
