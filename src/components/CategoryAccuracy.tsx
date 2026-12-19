import {useMemo,useState} from 'react';
import {gameMeta,type Result} from '../domain/types';
import {makeAccuracyTrend,type TrendDays} from '../domain/analytics';

const skills=[...new Set(Object.values(gameMeta).map(x=>x.skill))];
const fmt=(x:number)=>x.toLocaleString('zh-CN',{maximumFractionDigits:1});
export function CategoryAccuracy({results}:{results:Result[]}){
 const [skill,setSkill]=useState('记忆力'),[range,setRange]=useState<TrendDays>(30);
 const compare=useMemo(()=>makeAccuracyTrend(results,skill),[results,skill]);
 const now=new Date(),summary=compare(now,range);
 const observed=Array.from({length:range},(_,i)=>{const date=new Date(now);date.setDate(date.getDate()-range+i+1);const p=compare(date,7);return {...p,change:p.hasTraining?p.change:null}});
 const xy=(i:number,value:number)=>[18+i*364/(range-1),106-value*.85];
 const segments=observed.flatMap((p,i)=>{
  const previous=observed[i-1]?.change;
  return p.change===null||previous==null?[]:[{i,a:xy(i-1,previous),b:xy(i,p.change)}];
 });
 return <section className="panel" aria-label="分类正确率趋势">
  <div className="section-title first"><div><h2>分类正确率趋势</h2><p className="muted">看清同类练习在同一难度下的变化</p></div></div>
  <div className="trend-controls">
   <label className="select-label">训练类别<select value={skill} onChange={e=>setSkill(e.target.value)}>{skills.map(s=><option key={s}>{s}</option>)}</select></label>
   <label className="select-label">分类比较周期<select value={range} onChange={e=>setRange(Number(e.target.value) as TrendDays)}>{[7,30,90].map(n=><option key={n} value={n}>近 {n} 天</option>)}</select></label>
  </div>
  {summary.change===null?<p role="status">可比样本不足，暂不判断进退。相同游戏、相同等级在两个周期各需要至少 2 次正式记录。</p>:<p role="status"><strong>近 {range} 天 {fmt(summary.current!)}%</strong>，前一等长周期 {fmt(summary.previous!)}%（{summary.change>0?'+':''}{fmt(summary.change)} 个百分点）。<br/>可比记录：本期 {summary.currentRounds} 次，上期 {summary.previousRounds} 次；覆盖 {summary.groups} 组同项目同等级。</p>}
  {observed.some(p=>p.change!==null)&&<><svg viewBox="0 0 400 212" style={{width:'100%',maxHeight:220}} role="img" aria-label="每个日期的近七天对前七天正确率变化，零线以上为提升">
   <line x1="18" y1="106" x2="382" y2="106" stroke="currentColor" opacity=".45"/>
   {segments.map(({i,a,b})=><line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="currentColor" strokeWidth="2"/>)}
   {observed.map((p,i)=>{if(p.change===null)return null;const [cx,cy]=xy(i,p.change);return <circle key={p.day} cx={cx} cy={cy} r="2.6" fill="currentColor"><title>{p.day}：{fmt(p.change)} 个百分点（{p.currentRounds} / {p.previousRounds} 次）</title></circle>})}
   <text x="18" y="201" fill="currentColor" fontSize="12">{observed[0].day.slice(5)}</text>
   <text x="382" y="201" textAnchor="end" fill="currentColor" fontSize="12">{observed.at(-1)!.day.slice(5)}</text>
   <text x="20" y="101" fill="currentColor" fontSize="10">0</text>
  </svg><details><summary>查看曲线数据</summary><table><thead><tr><th>日期</th><th>变化（百分点）</th><th>本期 / 上期次数</th></tr></thead><tbody>{observed.map(p=><tr key={p.day}><td>{p.day}</td><td>{p.change===null?'—':fmt(p.change)}</td><td>{p.change===null?'—':p.currentRounds+' / '+p.previousRounds}</td></tr>)}</tbody></table></details></>}
  <p className="fine-print">上方比较相邻等长周期；曲线每个点比较近 7 天和前 7 天。按同项目同等级配对，各组等权。练习模式不计入；没有记录的日子不会算作 0 分。</p>
 </section>;
}
