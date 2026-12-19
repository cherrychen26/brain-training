import {useEffect,useState} from 'react';
import {everydaySounds,playEverydaySound,prefersHearing,setHearingMode,stopEverydaySound} from '../games/everydaySounds';
import type {Round} from '../domain/types';
import type {Action} from '../games/engine';
import {isLibrary} from '../games/library';
export function Phase3Board({round:r,onAction:act}:{round:Round;onAction:(a:Action)=>void}){
 const [sound,setSound]=useState(()=>r.audioVariant==='everyday'&&prefersHearing());const s=isLibrary(r.state)?r.state:null,q=s?.questions[s.index];const progress=s&&q?Math.max(0,r.elapsed-(s.deadline-q.exposure)):0;const sequenceIndex=q?Math.min(q.answers.length-1,Math.floor(progress/(q.exposure/q.answers.length))):0;
 const audioRound=s?.kind==='audio'&&q?.items.every(i=>everydaySounds.some(x=>x===i)),item=q?.items[q.answers[sequenceIndex]];
 useEffect(()=>{if(s?.kind==='audio'&&!sound&&r.audioVariant==='everyday')act({type:'audioVisual'})},[sound,r.audioVariant,s?.kind,act]);
 useEffect(()=>{
  if(!audioRound||!sound||s?.phase!=='show'||!item)return;
  let cancelled=false;
  void playEverydaySound(item).catch(()=>{if(!cancelled){setHearingMode(false);setSound(false)}});
  return ()=>{cancelled=true;stopEverydaySound()};
 },[sequenceIndex,s?.index,s?.phase,sound,audioRound,item]);
 if(!s||!q)return null;
 const show=s.phase==='show',feedback=s.phase==='feedback';const arrow=(code:number)=>`${Math.floor(code/4)+1}${['▲','▶','▼','◀'][code%4]}`;
 if(q.puzzle)return <div><p>目标图案：{q.answers.map(arrow).join('　')}</p><p>选一块，再旋转，最后点击放置位置。</p><div className="pattern-choices">{q.items.map((_,i)=><button key={i} className="secondary" onClick={()=>act({type:'choice',value:i*4})}>拼块{i+1}</button>)}</div><button className="secondary" onClick={()=>{const v=Number(s.input||0);act({type:'answer',value:String(Math.floor(v/4)*4+(v+1)%4)})}}>旋转所选拼块：{arrow(Number(s.input||0))}</button><div className="pattern-choices">{q.items.map((_,i)=><button key={i} className="secondary" disabled={feedback} aria-label={`位置${i+1}`} onClick={()=>act({type:'cell',index:i})}>{s.selected[i]===undefined||s.selected[i]===99?'放在这里':arrow(s.selected[i])}</button>)}</div></div>;
 if(s.kind==='events'||s.kind==='audio')return <div>{audioRound&&sound&&<button className="secondary" onClick={()=>{setHearingMode(false);setSound(false)}}>切换到视觉模式</button>}{show?<p className="digit-sequence">{audioRound&&sound?`正在播放 ${sequenceIndex+1} / ${q.answers.length}`:item}</p>:<div className="pattern-choices">{q.items.map((item,i)=><button className="secondary" key={i} disabled={feedback} onClick={()=>act({type:'cell',index:i})}>{item}{s.selected.includes(i)?` · 第${s.selected.indexOf(i)+1}个`:''}</button>)}</div>}</div>;
 if(s.kind==='estimate')return <div>{show?<div style={{display:'grid',gridTemplateColumns:'repeat(10,1fr)',fontSize:20}}>{q.items.map((x,i)=><span key={i}>{x||'　'}</span>)}</div>:<div className="pattern-choices">{q.choices.map((x,i)=><button className="secondary" key={i} disabled={feedback} onClick={()=>act({type:'choice',value:i})}>{x}</button>)}</div>}</div>;
 const frame=q.frames?.[Math.min(q.frames.length-1,Math.max(0,Math.floor((progress-3)/.8)))];
 return <div style={{display:'grid',gridTemplateColumns:`repeat(${q.size},minmax(0,1fr))`,gap:4}}>{q.items.map((_,i)=>{let text='·';if(s.kind==='route'&&show&&q.answers[sequenceIndex]===i)text='★';if(s.kind==='tracking'&&show&&frame?.includes(i))text=progress<3&&frame.indexOf(i)<q.targetCount!?'★':'●';if(!show&&s.selected.includes(i))text=q.ordered?String(s.selected.indexOf(i)+1):'✓';return <button key={i} className="secondary" style={{padding:0,minWidth:0,minHeight:44}} aria-label={`位置${i+1}`} disabled={show||feedback} onClick={()=>act({type:'cell',index:i})}>{text}</button>})}</div>;
}
