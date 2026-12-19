import {it,expect} from 'vitest';
import {makeAccuracyTrend} from '../src/domain/analytics';
import {ensureDailyPlan,newData,replacePlannedGame} from '../src/domain/session';
import {dailyPlan} from '../src/domain/planner';
import {gameIds,type Result} from '../src/domain/types';
import {exportBackup,parseBackup,mergeBackup} from '../src/storage/backup';

const now=new Date(2026,11,19,12);
const row=(day:string,props:Partial<Result>={}):Result=>({id:crypto.randomUUID(),sessionId:'test',game:'memory',level:1,date:day,day,duration:12,target:30,correct:8,attempts:10,hints:0,outcome:'completed',before:1,after:1,rated:true,...props});
it('同难度练习不变，升难度和自由练习不制造退步',()=>{
 const rows=[row('2026-12-10'),row('2026-12-11'),row('2026-12-16'),row('2026-12-17'),row('2026-12-18',{level:2,correct:2,attempts:50}),row('2026-12-19',{rated:false,mode:'practice',correct:0})];
 expect(makeAccuracyTrend(rows,'记忆力')(now,7)).toMatchObject({current:80,previous:80,change:0,groups:1,currentRounds:2,previousRounds:2});
 expect(makeAccuracyTrend(rows,'记忆力')(now,30).change).toBeNull();
});
it('两个等长周期显示真实百分点，排除零题数、旧音阶和视觉替代',()=>{
 const rows=[row('2026-12-10',{correct:5}),row('2026-12-11',{correct:5}),row('2026-12-16'),row('2026-12-17'),row('2026-12-19',{correct:0,attempts:0}),...['2026-12-10','2026-12-11','2026-12-16','2026-12-17'].map(day=>row(day,{game:'audio',audioVariant:'visual',correct:2})),...['2026-12-10','2026-12-11','2026-12-16','2026-12-17'].map(day=>row(day,{game:'audio',correct:3}))];
 expect(makeAccuracyTrend(rows,'记忆力')(now,7)).toMatchObject({current:80,previous:50,change:30,groups:1,currentRounds:2,previousRounds:2});
});
it('薄弱项原因只标在实际加入的项目上，备份恢复并手动替换时不误标',()=>{
 let d=newData();const date='2026-12-09';d.profileId='reason-test';
 const weak=gameIds.find(id=>!dailyPlan(date,d.profileId).includes(id))!;
 d.results=Array.from({length:4},()=>row('2026-12-01',{game:weak,correct:2}));
 d=ensureDailyPlan(d,date);const restored=mergeBackup(newData(),parseBackup(JSON.stringify(exportBackup(d))));
 expect(restored.plans?.[date]?.focus).toBe(weak);
 const plan=restored.plans![date].plan,replacement=gameIds.find(id=>!plan.includes(id))!;
 expect(replacePlannedGame(restored,date,plan.indexOf(weak),replacement).plans![date].focus).toBeUndefined();
});
