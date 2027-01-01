import {installRooms} from "./rooms.mjs";
import {mkdir,rm,cp,copyFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const dist=new URL('dist/',root);
await rm(dist,{recursive:true,force:true});
await mkdir(new URL('src/',dist),{recursive:true});
await cp(new URL('web/',root),dist,{recursive:true});
await installRooms(dist);
for(const file of ['calendar','journal','clients','engine','private','bespoke','commissions','config','materials','scoring','market','market-config','progression','progression-config','economy','economy-config','packaging-art'])await copyFile(new URL('src/'+file+'.mjs',root),new URL('src/'+file+'.mjs',dist));
// Export the same registered SVG for reviewing the device outside the game.
const {stirrer}=await import(new URL('stirrer.mjs',dist));
const preview=stirrer('preview',[{id:'lemon',ul:18000}],true)
 .replace('aria-hidden="true"', 'role="img" aria-label="Perfume Tycoon · Mixer magnetik"')
 .replace('<defs>',`<style>
 @media (prefers-reduced-motion: no-preference){
  [data-part="bar"]{transform-origin:0 0;animation:spin .35s linear infinite}
  [data-part="eddy"]{animation:ripple .85s ease-in-out infinite alternate}
  @keyframes spin{
   0%,100%{transform:translate(90px,108px) scaleX(1)}
   25%{transform:translate(90px,108px) rotate(10deg) scaleX(.72)}
   50%{transform:translate(90px,108px) scaleX(.18)}
   75%{transform:translate(90px,108px) rotate(-10deg) scaleX(.72)}
  }
  @keyframes ripple{from{opacity:.4}to{opacity:1}}
 }
 </style><defs>`);
await writeFile(new URL('assets/magnetic-stirrer.svg',dist),preview);
console.log('Static game built in dist/');
