// Fictional accord descriptions and game thresholds. No effect on the market score.
import {ACCORDS,INGREDIENTS} from './materials.mjs';
import {scoreFormula} from './scoring.mjs';
import {learnDiscovery} from './progression.mjs';

const rewards={Common:[3,1],Uncommon:[6,1],Rare:[12,2],Experimental:[18,3],Signature:[25,4]};
const classic={
 tea_wood:['Common','Daun teh diseduh dalam cangkir kayu.','Padukan teh hijau dengan kayu kering.'],
 floral_musk:['Common','Kelopak lembut di atas kain yang baru dicuci.','Beri bunga pasangan musk bersih.'],
 gourmand:['Common','Manisnya kue hangat melekat di ujung jari.','Pertemukan dua sisi manis, misalnya jeruk dan vanilin.'],
 fougere:['Uncommon','Herbal segar perlahan menghangat seperti jerami kering.','Temukan sisi aromatik, manis gourmand dan kayu.'],
 amber:['Uncommon','Resin hangat dengan jejak vanila yang lembut.','Seimbangkan amber, balsam dan rasa manis.'],
 aquatic_fresh:['Uncommon','Udara asin dan sejuk setelah ombak pecah.','Beri aroma air sentuhan segar dan sitrus.'],
 chypre:['Rare','Kulit jeruk di atas lantai hutan berlumut.','Buka dengan sitrus, lalu cari lumut dan balsam.'],
 animalic_leather:['Rare','Kulit samak hangat dengan jejak liar.','Cari dua bahan yang membawa kesan kulit dan animalik.']
};
// Each range is a combined ml contribution across all layers of a 20 ml blend.
const originals=[
 ['barbershop','Citrus Barbershop','Common','Busa cukur beraroma lavender, kulit lemon dan kayu pensil.','Buka dengan lemon, beri lavender ruang paling luas dan akhiri dengan cedar.',{lemon:[3,7],lavender:[7,11],cedarwood_accord:[3,7]}],
 ['dawn','Kebun Pagi','Uncommon','Daun jeruk yang diremas di antara bunga putih dan teh.','Manisnya jeruk dan melati bertemu daun teh hijau.',{orange:[3,7],jasmine_accord:[4,9],green_tea_accord:[5,10]}],
 ['hinoki','Hinoki Mist','Uncommon','Kabut tipis menyusup ke sela kayu dan daun teh kering.','Beri teh hitam sejuknya mint dan kayu Jepang.',{mint_accord:[1,4],black_tea_accord:[5,9],hinoki_accord:[7,12]}],
 ['apricot','Apricot Suede','Rare','Kulit aprikot lembut di atas sarung tangan suede.','Osmanthus menjadi pusat di antara jeruk dan sedikit kulit.',{orange:[3,7],osmanthus_accord:[7,12],leather_accord:[2,5]}],
 ['cola','Metallic Cola','Experimental','Soda kola dingin, rempah dan kilau logam di tepi kaleng.','Bergamot dan lavender, sedikit kayu pedas, lalu jejak kumarin.',{bergamot_accord:[5,8],lavender:[4,7],spicy_wood_molecule:[2,4],coumarin:[3,6]}],
 ['island','Hujan di Pulau','Experimental','Hujan pertama menghantam tanah, angin laut dan akar basah.','Cari jejak petrichor dalam air laut dan akar wangi.',{aquatic_accord:[6,10],petrichor_accord:[3,6],vetiver_accord:[5,9]}],
 ['java','Kopi di Teras','Signature','Kopi pekat, madu dari lilin lebah dan melati yang mekar menjelang malam.','Cari ekstrak kopi, melati absolut, lilin lebah dan cendana.',{coffee_extract:[3,6],jasmine_absolute:[3,6],beeswax_absolute:[2,4],sandalwood_accord:[6,10]}],
 ['silk','Sutra Senja','Signature','Bedak iris, buah keemasan dan kayu gelap terbawa angin laut.','Satukan orris butter dan osmanthus absolut dengan sedikit oud alami dan ambergris tua.',{orris_butter:[5,8],osmanthus_absolute:[4,7],natural_oud:[1,3],ambergris_accord_rare:[4,7]}]
];
function entry(id,name,tier,story,hint,ranges){
 const [xp,rp]=rewards[tier];
 return {id,name,tier,story,hint,ranges,xp,rp};
}
export const journalList=[
 ...ACCORDS.map(a=>entry(a.id,a.name,...classic[a.id])),
 ...originals.map(row=>entry(...row))
].sort((a,b)=>a.xp-b.xp);
export const getAccord=id=>journalList.find(x=>x.id===id);
export const journalEntries=s=>s.journal?.entries??[];
export const journalEntry=(s,id)=>journalEntries(s).find(x=>x.id===id);

export function detect(formula,profile){
 const ml={};
 if(!Array.isArray(formula)||formula.reduce((a,b)=>a+b.ul,0)!==20000)return [];
 for(const x of formula){
  if(!Object.hasOwn(INGREDIENTS,x.id)||x.ul<=0||x.ul%500)return [];
  ml[x.id]=(ml[x.id]??0)+x.ul/1000;
 }
 const core=Object.keys(ml).filter(id=>ml[id]>=2);
 if(core.length<2)return [];
 const scores=(profile??scoreFormula(formula)).accords;
 return journalList.filter(a=>{
  if(a.ranges){
   const keys=Object.keys(a.ranges);
   return keys.reduce((n,k)=>n+(ml[k]??0),0)>=16&&keys.every(k=>ml[k]>=a.ranges[k][0]&&ml[k]<=a.ranges[k][1]);
  }
  const found=scores.find(x=>x.id===a.id);
  if(!found||found.score<28)return false;
  const keys=ACCORDS.find(x=>x.id===a.id).key;
  return core.filter(id=>keys.some(k=>INGREDIENTS[id].facets[k])).length>=2;
 });
}
export function previewDiscoveries(s,formula,profile){
 return detect(formula,profile).filter(a=>!journalEntry(s,a.id)?.learning);
}
function record(s,a,formula,source,ref,week){
 const row={id:a.id,formula:structuredClone(formula),source,ref,week};
 s.journal.entries.push(row);return row;
}
// Import old trials once, without replaying any experience or altering the RNG.
// Imported recipes still earn their one reward when reproduced after the update.
export function initJournal(s){
 if(s.journal)return;
 s.journal={entries:[]};
 for(const t of s.trials??[]){
  if(!t.profile?.accords)continue;
  for(const a of previewDiscoveries(s,t.formula,t.profile)){
   if(!journalEntry(s,a.id))record(s,a,t.formula,'archive',t.id,null);
  }
 }
}
export function discover(s,formula,source,ref,profile){
 initJournal(s);
 const found=previewDiscoveries(s,formula,profile);
 for(const a of found){
  const row=journalEntry(s,a.id)??record(s,a,formula,source,ref,s.week);
  row.learning=learnDiscovery(s,a);
  row.rewardWeek=s.week;
 }
 return found.map(a=>a.id);
}
export function recall(s,id){
 const entry=journalEntry(s,id);
 if(!entry)throw Error('Accord belum ditemukan.');
 if(entry.formula.some(x=>!s.materialCollection.includes(x.id)))throw Error('Buka akses bahan pinjaman di Bahan dahulu.');
 return structuredClone(entry.formula);
}
