import {perfumerProfile} from './commissions.mjs';

export const clientWeeks=4;
export function commitments(s){
 const active=[];
 if(s.bespoke?.active)active.push(['live',s.bespoke.active]);
 for(const [kind,slot] of Object.entries(s.privateOrders??{})){
  if(slot.paidMonth==null&&slot.closedMonth==null)active.push([kind,slot]);
 }
 return active;
}
// Pre-0.21 drafts have no reliable start date. Give them a full window once.
export function migrateClients(s){
 for(const [kind,order] of commitments(s)){
  if(Number.isSafeInteger(order.due))continue;
  if(kind!=='live'&&!order.draft?.length){delete s.privateOrders[kind];continue;}
  order.due=s.week+clientWeeks;
  if(kind==='live')order.month=Number(order.id.split('-')[1]);
 }
}
export function clientResult(s,kind,order,paid){
 const before=perfumerProfile(s).reputation;
 const change=paid?Math.min(1,100-before):-Math.min(2,before);
 const row={week:s.week,afterJobs:s.jobs?.history?.length??0,kind,month:order.month,
  house:order.house,paid,change:change||0};
 (s.clientHistory??=[]).push(row);
 return row;
}
export function expireClients(s){
 const expired=[];
 for(const [kind,o] of commitments(s)){
  if(s.week<o.due)continue;
  expired.push(clientResult(s,kind,o,false));
  if(kind==='live'){
   s.bespoke.active=null;s.bespoke.closedMonth=o.month;
  }else s.privateOrders[kind]={closedMonth:o.month};
 }
 return expired;
}
export function deadlines(s){
 const pending=commitments(s).map(([kind,o])=>({kind,house:o.house,due:o.due}));
 if(s.jobs?.active)pending.push({kind:'house',house:s.jobs.active.house,due:s.jobs.active.due});
 return pending.sort((a,b)=>a.due-b.due).map(x=>({...x,left:x.due-s.week}));
}
