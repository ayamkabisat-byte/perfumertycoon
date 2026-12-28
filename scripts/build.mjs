import {mkdir,rm,cp,copyFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const dist=new URL('dist/',root);
await rm(dist,{recursive:true,force:true});
await mkdir(new URL('src/',dist),{recursive:true});
await cp(new URL('web/',root),dist,{recursive:true});
for(const file of ['engine','config','materials','scoring','market','market-config','progression','progression-config','economy','economy-config','packaging-art'])await copyFile(new URL('src/'+file+'.mjs',root),new URL('src/'+file+'.mjs',dist));
console.log('Static game built in dist/');
