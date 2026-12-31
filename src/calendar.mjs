import {RULES} from './config.mjs';
// Each 13-week market season consists of two four-week months and a five-week month.
export function calendar({week}){
 const seasonIndex=Math.floor(week/13),offset=week%13,part=offset<4?0:offset<8?1:2;
 const monthKey=seasonIndex*3+part,weekOfMonth=offset-part*4+1,weeksInMonth=part===2?5:4;
 return {year:Math.floor(week/52)+1,season:RULES.seasons[seasonIndex%4],weekOfSeason:offset+1,
  monthKey,month:monthKey%12+1,weekOfMonth,weeksInMonth,weeksUntilReset:weeksInMonth-weekOfMonth+1};
}
