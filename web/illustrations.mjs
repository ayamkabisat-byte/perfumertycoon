// Small silhouettes with shared contours and highlights. No external fonts or images.
const ink='#503725',cream='#fff5cd';
const path=(d,fill,stroke=ink,w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const line=(d,c=ink,w=2)=>path(d,'none',c,w);
const cut=(d,c)=>path(d,c,'none',0);
const oval=(x,y,rx,ry,c,edge=ink,w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
const group=(t,content)=>`<g transform="${t}">${content}</g>`;
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const leaf=(x,y,angle,s=1,c='#74a34a')=>group(`translate(${x} ${y}) rotate(${angle}) scale(${s})`,
 path('M0 0Q-17-14 0-33Q16-16 0 0',c,'#384825')+cut('M0 0Q-13-12 0-29L2-13Z','#426e37')+line('M0-3L0-24','#c6dc78',1.6));
const fruit=(c,shade)=>line('M30 19L34 6','#6c5027',4)+leaf(31,14,69,.84)+oval(28,36,22,21,c)+cut('M9 41Q28 57 47 27Q53 50 31 55Q16 56 9 41',shade)+line('M14 33Q15 26 23 23','#fff4b2',4);
const slice=(x,y,s,c)=>group(`translate(${x} ${y}) scale(${s})`,oval(0,0,17,17,cream)+many(7,i=>group(`rotate(${i*360/7})`,cut('M0-2L-5-12Q0-15 5-12Z',c))));
const cluster=(c,edge,n=6)=>many(n,i=>group(`rotate(${i*360/n} 32 32)`,
 path('M32 34C9 17 23 2 34 6C47 8 44 24 32 34',c,edge,2)+cut('M32 32Q24 20 32 14Q31 22 38 23Z',edge)))+oval(32,32,7,7,'#f6b93c','#a06022')+oval(30,30,2,2,cream,'none');
const bloom=(c,edge,n=6)=>leaf(23,48,-59,.7)+leaf(27,47,107,.91)+group('translate(1 -4) scale(.96)',cluster(c,edge,n));
const sprig=(c,edge)=>line('M13 58L37 11M20 57L52 19','#48662c',3)+leaf(18,53,-20,.96)+leaf(23,53,66,.92)+
 [0,1].map(j=>group(`translate(${30+14*j} ${23+6*j}) rotate(${26+14*j})`,
 many(7,i=>oval(i===6?0:(i%2?4:-4),11-i*4,4.6,6,i%2?c:edge,'#593869',1.4))+line('M-2-14l1-1M-5-5l-1-1','#efe3fa',2.5))).join('');
const foliage=(c='#76a441')=>line('M12 58L42 19','#45572e',3)+leaf(24,44,-27,1.03,c)+leaf(24,45,82,1.11,c)+leaf(32,33,26,1.06,c);
const wood=(c,end)=>group('rotate(-27 32 32)',path('M9 23Q10 12 22 16L52 21Q62 31 53 43L19 49Q6 44 9 23',c)+
 line('M22 23l30 2M24 32l27-1M22 43l31-5','#5a3529')+line('M25 20l23 2M29 36l11-1',end,3)+oval(17,32,11,16,end)+oval(17,32,6,10,'none','#94542d')+line('M16 28Q12 34 18 36','#94542d'))+leaf(36,23,45,.75);
const vial=(c,tag)=>path('M23 12H41V21Q42 23 51 28V53Q51 59 44 59H20Q13 59 13 53V28L23 21Z','#e6f4ed')+
 cut('M15 32Q25 36 35 32T49 31V52Q49 57 43 57H21Q15 57 15 52Z',c)+
 path('M21 6H43V16H21Z','#75503a')+line('M23 9h18','#deb26d',3)+line('M19 31V49','#fff9de',3.5)+
 path('M26 29H46V51H26Z',cream,'#86522e',1.5)+line(tag,'#634827',2.8);
const crystal=(a,b)=>path('M6 42L13 21L22 25L32 5L43 18L43 31L56 22L59 40L43 56H18Z',a)+
 cut('M32 7L34 32L42 19L42 33L56 24L39 55H31L25 27Z',b)+line('M8 42L23 39L32 53L43 32M14 23L23 39L23 26M43 33L49 41L58 39M27 22L33 31L41 20')+line('M31 12l-3 7M15 29l3 7M51 32l-4 6','#fffdf4',3);
const puff=(c)=>leaf(30,55,-66,.85)+leaf(31,55,60,.9)+path('M21 47C-1 45 5 20 17 21C15 3 41 0 44 17C64 10 67 42 47 44Q34 59 21 47',c,'#635640')+line('M17 21Q26 21 26 33M44 17Q33 22 38 33M21 47Q29 43 25 38M47 44Q39 42 40 36','#aaa584',2.6);
const bean=(c)=>group('rotate(32 32 32)',oval(32,32,19,28,c)+line('M29 7C49 29 15 36 32 58','#512f21',5)+line('M24 14Q17 23 19 34','#ddac76',3));
const symbols={
 lemon:leaf(36,18,54,.78)+path('M6 44Q10 40 10 31Q15 14 34 14Q38 6 45 11L46 17Q60 32 46 48Q36 59 18 53Q6 57 6 44','#ffda39')+cut('M10 46Q38 51 48 24Q56 55 20 51L11 51Z','#ed9c19')+line('M16 33Q20 22 31 20','#fff7b4',4),
 orange:fruit('#ff9d27','#dd5c17')+slice(44,43,.98,'#ff9229'),
 bergamot_accord:fruit('#b4ce47','#7b9a28')+slice(44,44,.92,'#c1ce58'),
 lavender:sprig('#c099ff','#8751bf'),
 geranium:bloom('#fb7674','#b73639',5),
 jasmine_accord:bloom('#fffdf2','#b09b6f',7),
 rose_accord:leaf(36,43,110,.8)+leaf(26,49,-69,.82)+path('M30 50Q13 50 12 34Q1 24 13 16Q12 5 26 9Q36 0 43 11Q59 9 54 27Q60 44 42 46L30 50','#eb4e61','#752638')+path('M12 21Q32 22 42 45Q18 53 12 21M53 22Q35 20 30 31Q43 46 53 22','#bf284d','#802338')+line('M19 20Q23 8 40 15Q47 22 31 24Q22 17 34 17','#8b2741',3)+line('M15 15L23 12M42 33l6-5','#ffb0a4',3),
 green_tea_accord:foliage('#a1c545'),
 cedarwood_accord:wood('#a15a32','#e5a964'),
 patchouli:leaf(30,53,-54,1)+leaf(33,53,47,1.07)+path('M30 53L16 35L18 31L13 22L19 21L18 12L24 13L31 4L38 12L44 11L43 21L49 21L44 32L47 33Z','#56884c','#2c502b')+line('M31 58V13M31 39L22 29M31 29L39 20M31 42L39 34','#c5ce75'),
 vanillin:crystal('#fff8da','#e2be78'),
 clean_musk_accord:puff('#fffcf4'),
 linalool:vial('#55b4b2','M30 44l5-9 7 9z'),
 coumarin:crystal('#ebcb96','#b57851'),
 methyl_dihydrojasmonate:vial('#da85b8','M36 33v14m-6-10 12 7m0-7-12 7'),
 woody_amber_molecule:crystal('#f59b3e','#cb5d22'),
 grapefruit_accord:fruit('#ffd668','#f29945')+slice(42,41,1.14,'#f17363'),
 mint_accord:foliage('#40b68a'),clary_sage:sprig('#e5c1db','#be8bbd'),
 black_tea_accord:foliage('#c58642'),hinoki_accord:wood('#e3ae6a','#ffe4a4'),
 sandalwood_accord:wood('#ae6a4b','#ffc18d'),oud_accord:wood('#5c392d','#b37d50'),
 natural_oud:wood('#4d302d','#8d6249'),ambergris_molecule:crystal('#b1c5c3','#849499'),
 spicy_wood_molecule:vial('#dc733e','M30 45l6-12 6 12'),
 osmanthus_accord:bloom('#ffbd46','#b6771c',4),orris_accord:bloom('#b099ed','#6f478f',6),
 tonka_absolute:bean('#895139'),coffee_extract:bean('#6c3926'),
 jasmine_absolute:bloom('#fff9dd','#978853',5),osmanthus_absolute:bloom('#ff9429','#b65a21',5),
 orris_butter:crystal('#eed6f5','#ac91c7'),ambrette_absolute:bean('#a37445'),
 beeswax_absolute:many(3,i=>group(['translate(19 37)','translate(44 37)','translate(32 17)'][i],path('M-13-7L0-14L13-7V7L0 14L-13 7Z','#ffcb46','#8c521e')+oval(0,0,7,7,'#e78d24','none'))),
 oakmoss_accord:foliage('#657546'),vetiver_accord:many(5,i=>leaf(31,59,(i-2)*16,1.35-Math.abs(i-2)*.1,'#a7ae50')),
 labdanum_resinoid:crystal('#b37b3d','#75402b'),ambergris_accord_rare:crystal('#a19586','#736e70'),
 aquatic_accord:path('M31 5Q2 37 15 50C25 63 51 59 52 41Q52 27 31 5','#54bcd5','#305475')+line('M27 24Q16 39 24 46','#d8fcff',5),
 petrichor_accord:puff('#bbd8db')+line('M14 50l-4 8m19-7-4 8m23-9-4 8','#487ca8',4),
 leather_accord:path('M19 6Q32 15 45 6L57 18Q42 35 55 46L42 57Q30 48 17 57L6 45Q22 33 6 19Z','#a55e3c')+line('M19 16l25 1M18 44l22 2','#efb875',3),
 animalic_accord:oval(32,43,18,13,'#a56a46')+many(4,i=>oval(10+14*i,i===1||i===2?14:23,6,9,'#cc986a')),
 incense_accord:path('M9 46H55L45 57H19Z','#b97b34')+line('M31 46L19 17','#563326',4)+line('M20 15Q41 14 27 6M42 33Q58 24 44 17Q34 10 47 5','#899294',4)
};
const svg=(cls,body)=>`<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
export const materialIcon=m=>svg('aroma-art',symbols[m.id]??vial('#93bbb1','M32 41h7'));

const gold='#ecb44d',green='#487759',brown='#9b6041',porcelain='#d7eff1';
const menu={
 lab:path('M23 6H41V12H38V25L54 50Q57 57 49 57H14Q7 57 10 50L26 25V12H23Z',porcelain)+
 cut('M21 36Q28 33 35 36T43 35L52 51Q53 54 48 54H15Q11 54 13 51Z',gold)+line('M23 12h16M37 20h-5M38 27h-6')+line('M19 48l7-11','#fff',4)+oval(36,44,3,3,cream,'none')+oval(47,17,5,5,'#91d5cd'),
 shop:path('M6 18L32 5L58 17V47L32 59L6 47Z','#c88846')+path('M6 18L32 5L58 17L32 30Z','#ffd187')+line('M32 30V58M11 27L26 50M26 31L11 43M39 32L54 25M39 42L54 35M39 51L54 44')+leaf(30,22,61,.62),
 production:path('M20 6H44V17H20Z',brown)+path('M24 17H40V25H24Z',gold)+path('M17 25H47L54 31V52L48 58H16L10 52V31Z',porcelain)+cut('M14 34H50V50L46 55H18L14 50Z','#f5ac48')+path('M21 32H43V50H21Z',cream)+leaf(29,47,25,.44)+line('M24 10h15','#ffce79',3),
 catalog:path('M4 13Q18 9 32 15Q46 9 60 13V54Q44 50 32 57Q20 51 4 54Z',brown)+path('M7 8Q23 7 32 13Q43 6 57 8V49Q44 46 32 53Q19 46 7 49Z',cream)+line('M32 13V53M13 18l13 2M13 25l13 2M13 32l13 2M38 21l13-2M38 28l13-2M38 35l13-2',brown)+path('M41 7L49 5V19L45 15L41 20Z','#c15a41'),
 market:path('M9 22H55V57H9Z',cream)+path('M16 37H30V57H16Z',green)+path('M36 36H50V48H36Z','#82bfbd')+many(5,i=>path(`M${12+i*8} 8h8L${16+i*11} 25q-5 11-11 0Z`,i%2?cream:'#e57152'))+line('M4 57H59',brown,4),
 research:path('M25 45Q25 38 17 30C3 1 59-6 50 26Q48 32 39 44Z','#ffe488')+path('M24 43H40V54L32 59L24 54Z','#97b1a4')+line('M27 49H37M32 42L24 26L32 32L40 26M32 42L40 26','#966329',3)+line('M6 9l4 4m44 23 5 3M5 35l5-2M55 11l4-4',gold,4)+line('M20 21Q20 15 28 12','#fff',4)
};
export const menuIcon=id=>svg('menu-art',menu[id]);

