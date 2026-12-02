import data from '../data/idioms.json' with {type:'json'};
import {shuffle} from '../domain/random';
import type {LibraryQuestion} from './library';
export interface Idiom {id:string;word:string;answer:string;level:number;pinyin:string;meaning:string;example?:string;distractors:Record<string,string[]>}
export const idioms:Idiom[]=data.map(row=>({...row,distractors:Object.fromEntries(Object.entries(row.distractors).filter((entry):entry is [string,string[]]=>Array.isArray(entry[1])))}));
export const idiomById=new Map(idioms.map(x=>[x.id,x]));
export const idiomPool=(level:number)=>idioms.filter(x=>Math.ceil(x.level/2)===Math.ceil(level/2));
export interface IdiomRecord {firstDay:string;firstAnsweredDay?:string;lastDay:string;seen:number;answered:number;correct:number;lastResult:boolean|null;lastEvent:string;lastAnsweredEvent?:string}
export interface IdiomProgress {version:1;records:Record<string,IdiomRecord>;recent:string[]}
export const emptyIdiomProgress=():IdiomProgress=>({version:1,records:{},recent:[]});
export const IDIOM_RULES=[{missing:1,choices:3,hint:'pinyin'},{missing:1,choices:4,hint:'meaning'},{missing:2,choices:3,hint:'meaning'},{missing:2,choices:4,hint:'meaning'},{missing:2,choices:5,hint:'meaning'},{missing:2,choices:6,hint:'meaning'},{missing:2,choices:6,hint:'short'},{missing:3,choices:4,hint:'short'},{missing:3,choices:5,hint:'short'},{missing:3,choices:6,hint:'none'}] as const;
/** Least exposure first exhausts each stratum before rotation; ties are shuffled.
 * The bounded recent list is relaxed oldest-first only when unavoidable. */
export function selectIdioms(level:number,count:number,rng:()=>number,progress:IdiomProgress=emptyIdiomProgress()):Idiom[]{
 const pool=shuffle(idiomPool(level),rng),picked:Idiom[]=[],recent=progress.recent.slice(-Math.min(100,Math.floor(pool.length*.8)));
 while(picked.length<Math.min(count,pool.length)){
  const remaining=pool.filter(x=>!picked.includes(x));const min=Math.min(...remaining.map(x=>progress.records[x.id]?.answered??0));
  const tier=remaining.filter(x=>(progress.records[x.id]?.answered??0)===min);
  const leastSeen=Math.min(...tier.map(x=>progress.records[x.id]?.seen??0));const unseen=tier.filter(x=>(progress.records[x.id]?.seen??0)===leastSeen);const fresh=unseen.filter(x=>!recent.includes(x.id));
  picked.push(fresh[0]??unseen.reduce((a,b)=>progress.recent.indexOf(a.id)<progress.recent.indexOf(b.id)?a:b));
 }
 return picked;
}
export function idiomQuestion(item:Idiom,level:number,rng:()=>number):LibraryQuestion{
 const rule=IDIOM_RULES[level-1],positions=shuffle([0,1,2,3],rng).slice(0,rule.missing).sort(),answer=positions.map(i=>item.word[i]).join('');
 // These candidates were checked against the full 30,895-entry source at build time.
 const wrong=shuffle(item.distractors[positions.join('')],rng);
 const choices=shuffle([answer,...wrong.slice(0,rule.choices-1)],rng);
 const masked=[...item.word].map((c,i)=>positions.includes(i)?'□':c).join('');
 const hint=rule.hint==='pinyin'?`${item.meaning}（拼音：${item.pinyin}）`:rule.hint==='meaning'?item.meaning:rule.hint==='short'?item.meaning.split(/[。；]/)[0]:'需要时可点“提示”查看释义。';
 return {idiomId:item.id,idiomPositions:positions,prompt:`${masked}：${hint}`,items:[],answers:[choices.indexOf(answer)],choices,explanation:`${item.word}（${item.pinyin}）：${item.meaning}${item.example?' 例：'+item.example:''}`,size:0,exposure:0};
}
export function visitIdiom(p:IdiomProgress,id:string,event:string,day:string){if(!idiomById.has(id))return;const r=p.records[id];if(r?.lastEvent===event)return;p.records[id]={firstDay:r?.firstDay??day,firstAnsweredDay:r?.firstAnsweredDay,lastDay:day,seen:(r?.seen??0)+1,answered:r?.answered??0,correct:r?.correct??0,lastResult:r?.lastResult??null,lastAnsweredEvent:r?.lastAnsweredEvent,lastEvent:event};p.recent=[...p.recent.filter(x=>x!==id),id].slice(-100)}
export function answerIdiom(p:IdiomProgress,id:string,correct:boolean){const r=p.records[id];if(!r||r.lastAnsweredEvent===r.lastEvent)return;r.lastAnsweredEvent=r.lastEvent;r.firstAnsweredDay??=r.lastDay;r.answered++;r.correct+=Number(correct);r.lastResult=correct}
export function idiomStats(p:IdiomProgress|undefined,level:number,day:string){const records=Object.values(p?.records??{}),pool=idiomPool(level),minimum=Math.min(...pool.map(x=>p?.records[x.id]?.answered??0));return {learned:records.filter(r=>r.answered>0).length,today:records.filter(r=>(r.firstAnsweredDay??r.firstDay)===day&&r.answered>0).length,answered:records.reduce((n,r)=>n+r.answered,0),correct:records.reduce((n,r)=>n+r.correct,0),covered:pool.filter(x=>(p?.records[x.id]?.answered??0)>0).length,total:pool.length,cycle:1+minimum,cycleCovered:pool.filter(x=>(p?.records[x.id]?.answered??0)>minimum).length}}
export function validIdiomProgress(v:unknown):v is IdiomProgress{if(!v||typeof v!=='object')return false;const p=v as IdiomProgress;const date=(x:unknown)=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x));return p.version===1&&!!p.records&&typeof p.records==='object'&&!Array.isArray(p.records)&&Object.keys(p.records).length<=idioms.length&&Array.isArray(p.recent)&&p.recent.length<=100&&new Set(p.recent).size===p.recent.length&&p.recent.every(id=>idiomById.has(id)&&!!p.records[id])&&Object.entries(p.records).every(([id,r])=>idiomById.has(id)&&r&&date(r.firstDay)&&date(r.lastDay)&&r.firstDay<=r.lastDay&&(r.firstAnsweredDay===undefined||date(r.firstAnsweredDay)&&r.firstAnsweredDay>=r.firstDay&&r.firstAnsweredDay<=r.lastDay)&&[r.seen,r.answered,r.correct].every(n=>Number.isSafeInteger(n)&&n>=0)&&r.seen>=r.answered&&r.answered>=r.correct&&(r.lastResult===null||typeof r.lastResult==='boolean')&&typeof r.lastEvent==='string'&&r.lastEvent.length<200&&(r.lastAnsweredEvent===undefined||typeof r.lastAnsweredEvent==='string'&&r.lastAnsweredEvent.length<200))}
/** Merge snapshots conservatively: never sum overlapping counters on repeated import. */
export function mergeIdiomProgress(a:IdiomProgress|undefined,b:IdiomProgress|undefined):IdiomProgress|undefined{if(!b)return a;if(!a)return structuredClone(b);const p=structuredClone(a);for(const [id,r] of Object.entries(b.records)){const old=p.records[id];if(!old)p.records[id]=structuredClone(r);else p.records[id]={...(old.answered>r.answered||old.seen>r.seen||old.lastDay>r.lastDay?old:r),firstDay:old.firstDay<r.firstDay?old.firstDay:r.firstDay,seen:Math.max(old.seen,r.seen),answered:Math.max(old.answered,r.answered),correct:Math.max(old.correct,r.correct)}}p.recent=[...new Set([...a.recent,...b.recent])].slice(-100);return p}
