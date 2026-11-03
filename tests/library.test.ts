import {it,expect} from 'vitest';
import {makeLibrary,libraryIds,validLibrary} from '../src/games/library';
import {random} from '../src/domain/random';
import {makeRound,newData,startSession,confirmRound,play,tick} from '../src/domain/session';
import {validState} from '../src/storage/validate';
it('第一批新增游戏各10级随机题有效且能实际完成',()=>{for(const id of libraryIds)for(let level=1;level<=10;level++){const q=makeLibrary(id,level,random(level));expect(validLibrary(q)).toBe(true);expect(validState(q)).toBe(true);let d=newData();d.difficulties[id].level=level;d=confirmRound(startSession(d,'2026-10-24',id));while(d.active!.round){const s=d.active!.round!.state;if(!libraryIds.includes(s.kind as never))throw Error();const state=s as typeof q;if(state.phase==='show')d=tick(d,state.deadline-d.active!.round!.elapsed);const question=state.questions[state.index];if(id==='arithmetic'){d=play(d,{type:'answer',value:String(question.numericAnswer)});d=play(d,{type:'submit'})}else if(id==='reverse'){d=play(d,{type:'answer',value:[...question.sequence!].reverse().join('')});d=play(d,{type:'submit'})}else if(question.choices.length)d=play(d,{type:'choice',value:question.answers[0]});else{for(const i of question.answers)d=play(d,{type:'cell',index:i});d=play(d,{type:'submit'})}if(d.active!.round)d=play(d,{type:'nextQuestion'})}expect(d.results[0].outcome).toBe('completed');expect(d.results[0].correct).toBe(d.results[0].attempts)}});
it('翻牌10级各自增加一对，保持严格配对',()=>{for(let level=1;level<=10;level++){const r=makeRound('memory',level,'pairs',150);if(r.state.kind!=='memory')throw Error();expect(r.state.cards.length).toBe(2*(3+level));expect(validState(r.state)).toBe(true)}});

import {sameRotation} from '../src/games/library';
import {exportBackup,parseBackup,mergeBackup} from '../src/storage/backup';
import {finishRound,pause} from '../src/domain/session';
import {gameIds,gameMeta} from '../src/domain/types';
import {dailyPlan} from '../src/domain/planner';
it('旋转1000种子答案唯一，镜像不误判',()=>{for(let l=1;l<=10;l++)for(let seed=0;seed<100;seed++){const s=makeLibrary('rotation',l,random(seed));for(const q of s.questions){const matches=q.choices.map((x,i)=>sameRotation(q.items[0].split(',').map(Number),x.split(',').map(Number),q.boardSize!)?i:-1).filter(i=>i>=0);expect(matches).toEqual(q.answers)}}});
it('所有新增题型暂停、重开、备份与旧记录兼容',()=>{for(const id of libraryIds){let d=confirmRound(startSession(newData(),'2026-10-24',id));d=tick(d,1);const held=pause(d,true);expect(tick(held,99)).toEqual(held);const restored=mergeBackup(newData(),parseBackup(JSON.stringify(exportBackup(held))));expect(restored.active!.round!.state).toEqual(held.active!.round!.state);d=play(d,{type:'restart'});expect(d.active!.round!.elapsed).toBe(1)}});
it('快速完成但正确率不足90%不授予资格',()=>{let d=confirmRound(startSession(newData(),'2026-10-24','search'));d.active!.round!.attempts=10;d.active!.round!.correct=8;d=finishRound(d,'completed');expect(d.difficulties.search.offer).toBeUndefined()});
it('每日覆盖不同能力，30天出现全部18项且最多5项',()=>{const seen=new Set<string>();for(let day=1;day<=30;day++){const p=dailyPlan(`2026-10-${String(day).padStart(2,'0')}`,'coverage');p.forEach(id=>seen.add(id));expect(p.length).toBeLessThanOrEqual(5);expect(new Set(p.map(id=>gameMeta[id].skill)).size).toBeGreaterThanOrEqual(Math.min(3,p.length))}expect(seen.size).toBe(gameIds.length)});
