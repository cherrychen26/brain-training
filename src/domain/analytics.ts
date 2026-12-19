import {gameMeta,type AppData,type Result} from './types';
import {eligible,comparableChange} from './adaptive';
import {localDay} from './random';
export function periodStats(data:AppData,days:number,now=new Date()){const start=new Date(now);start.setDate(start.getDate()-days+1);const from=localDay(start),to=localDay(now);const records=data.results.filter(r=>r.day>=from&&r.day<=to&&r.rated!==false);const trained=new Set(records.filter(r=>r.duration>0||r.attempts>0).map(r=>r.day));const completed=Object.values(data.plans??{}).filter(s=>s.day>=from&&s.day<=to&&s.finished&&s.results.length===s.plan.length&&s.results.some(r=>r.outcome==='completed')).length;return {records,trained:trained.size,completed,regularity:Math.round(trained.size/days*100)}}
export function abilityComparison(results:Result[]){const rated=results.filter(eligible),skills=[...new Set(Object.values(gameMeta).map(m=>m.skill))];return skills.map(skill=>{const rows=rated.filter(r=>gameMeta[r.game].skill===skill),recent=rows.slice(-5),history=rows.slice(0,-5),change=comparableChange(recent,history);return {skill,...change,samples:rows.length}})}

export type TrendDays=7|30|90;
const dayOffset=(now:Date,n:number)=>{const d=new Date(now);d.setDate(d.getDate()+n);return localDay(d)};
type WindowTotals={correct:number;attempts:number;rounds:number};
export function makeAccuracyTrend(results:Result[],skill:string){
 const days=new Map<string,Map<string,WindowTotals>>();
 for(const r of results){
  if(!eligible(r)||r.mode==='practice'||r.attempts<=0||gameMeta[r.game].skill!==skill)continue;
  // The retired pitch game and its visual substitute are not comparable to the new sound game.
  if(r.game==='audio'&&r.audioVariant!=='everyday')continue;
  const key=r.game+':'+r.level,d=days.get(r.day)??new Map<string,WindowTotals>();
  const g=d.get(key)??{correct:0,attempts:0,rounds:0};
  g.correct+=r.correct;g.attempts+=r.attempts;g.rounds++;d.set(key,g);days.set(r.day,d);
 }
 function collect(now:Date,first:number,last:number){
  const totals=new Map<string,WindowTotals>();
  for(let i=first;i<=last;i++)for(const [key,value] of days.get(dayOffset(now,i))??[]){
   const g=totals.get(key)??{correct:0,attempts:0,rounds:0};
   g.correct+=value.correct;g.attempts+=value.attempts;g.rounds+=value.rounds;totals.set(key,g);
  }
  return totals;
 }
 return (now:Date,range:TrendDays)=>{
  const current=collect(now,1-range,0),previous=collect(now,1-2*range,-range);
  let currentSum=0,previousSum=0,groups=0,currentRounds=0,previousRounds=0;
  for(const [key,a] of current){
   const b=previous.get(key);if(!b||a.rounds<2||b.rounds<2)continue;
   currentSum+=100*a.correct/a.attempts;previousSum+=100*b.correct/b.attempts;
   groups++;currentRounds+=a.rounds;previousRounds+=b.rounds;
  }
  return {day:localDay(now),hasTraining:days.has(localDay(now)),current:groups?currentSum/groups:null,previous:groups?previousSum/groups:null,change:groups?(currentSum-previousSum)/groups:null,groups,currentRounds,previousRounds};
 };
}
