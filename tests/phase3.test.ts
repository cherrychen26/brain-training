import {it,expect} from 'vitest';
import {audioSequenceLength,soundSamples,everydaySounds} from '../src/games/everydaySounds';
import {phase3Question,phase3Ids} from '../src/games/phase3';
import {random} from '../src/domain/random';
it('第三阶段各10级100种子题目语义有效，路径连续、追踪无碰撞、估算准确、拼图完整',()=>{for(const id of phase3Ids)for(let level=1;level<=10;level++)for(let seed=0;seed<100;seed++){const q=phase3Question(id,level,random(seed));expect(new Set(q.answers).size).toBe(q.answers.length);if(id==='estimate')expect(Number(q.choices[q.answers[0]])).toBe(q.items.filter(x=>x==='●').length);if(id==='route')for(let i=1;i<q.answers.length;i++){const a=q.answers[i-1],b=q.answers[i];expect(Math.abs(a%q.size-b%q.size)+Math.abs(Math.floor(a/q.size)-Math.floor(b/q.size))).toBe(1)}if(id==='tracking'){for(const f of q.frames!)expect(new Set(f).size).toBe(f.length);expect(q.answers).toEqual(q.frames!.at(-1)!.slice(0,q.targetCount))}if(id==='puzzle'){expect(q.items.length).toBe(level+2);expect(new Set(q.answers.map(i=>Math.floor(i/4))).size).toBe(q.items.length)}if(q.ordered)expect(q.answers.length).toBe(id==='audio'?audioSequenceLength(level):level+2)}});
it('退化随机源也不让路线生成卡死',()=>{expect(phase3Question('route',10,()=>0).answers.length).toBe(12)});
import {newData,ensureDailyPlan} from '../src/domain/session';
import {dailyPlan} from '../src/domain/planner';
it('薄弱项目适度增加，60天仍覆盖全库且同日计划冻结',()=>{let d=newData();d.profileId='weak-test';d.results=Array.from({length:5},(_,i)=>({id:'weak'+i,sessionId:'past',game:'words' as const,level:1,date:'2026-10-01',day:'2026-10-01',duration:90,target:100,correct:1,attempts:10,hints:0,outcome:'completed' as const,before:1,after:1,rated:true}));const seen=new Set<string>();let boosted=0;for(let i=0;i<60;i++){const day=new Date(Date.UTC(2026,11,1+i)).toISOString().slice(0,10),base=dailyPlan(day,d.profileId);d=ensureDailyPlan(d,day);const p=d.plans![day];p.plan.forEach(id=>seen.add(id));expect(p.limit).toBeLessThanOrEqual(600);expect(ensureDailyPlan(d,day).plans![day]).toEqual(p);if(Math.floor(Date.parse(day)/86400000)%3===0&&!base.includes('words')){expect(p.plan).toContain('words');boosted++}expect(p.plan.length).toBeLessThanOrEqual(5)}expect(boosted).toBeGreaterThan(0);expect(seen.size).toBe(26)});
import {confirmRound,startSession,play,pause} from '../src/domain/session';
import {exportBackup,parseBackup,mergeBackup} from '../src/storage/backup';
it('拼图先放后面的格子也可JSON备份恢复，未填完整不计分',()=>{let d=confirmRound(startSession(newData(),'2026-12-01','puzzle'));d=play(d,{type:'choice',value:5});d=play(d,{type:'cell',index:2});d=play(d,{type:'submit'});expect(d.active!.round!.attempts).toBe(0);d=pause(d,true);const restored=mergeBackup(newData(),parseBackup(JSON.stringify(exportBackup(d))));expect(restored.active!.round!.state).toEqual(d.active!.round!.state)});
it('听觉记忆使用八种不同的声音，音量有上限，旧音阶不再播放',()=>{
 expect(everydaySounds).toHaveLength(8);
 const waveforms=everydaySounds.map(s=>[...soundSamples(s,8000)]);
 expect(new Set(waveforms.map(w=>w.join(','))).size).toBe(8);
 for(const w of waveforms){
  expect(Math.abs(w[0])).toBe(0);expect(Math.abs(w.at(-1)!)).toBe(0);
  expect(Math.max(...w.map(Math.abs))).toBeCloseTo(.25,5);
 }
 expect(soundSamples('低音 咚',8000).every(x=>x===0)).toBe(true);
 for(let level=1;level<=10;level++){const q=phase3Question('audio',level,random(level));expect(q.items.every(x=>everydaySounds.some(y=>x===y))).toBe(true);expect(q.exposure/q.answers.length).toBeGreaterThan(.8)}
});

it('声音分类在JSON备份导入后保留，不混同视觉与旧音阶',()=>{const d=newData();d.results=[{id:'audio-backup',sessionId:'x',game:'audio',level:1,date:'2026-12-19T00:00:00Z',day:'2026-12-19',duration:20,target:60,correct:3,attempts:3,hints:0,outcome:'completed',before:1,after:1,audioVariant:'everyday'}];expect(parseBackup(JSON.stringify(exportBackup(d))).results[0].audioVariant).toBe('everyday')});
