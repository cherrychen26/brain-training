import type {AppData} from '../domain/types';
import {idiomStats} from '../games/idioms';
export function IdiomStats({data}:{data:AppData}){const s=data.active,r=s?.round;if(!s||!r||r.game!=='idioms')return null;const stats=idiomStats(data.idiomProgress,r.level,s.day);return <details className="idiom-stats"><summary>已学习 {stats.learned} 条 · 今日新学 {stats.today} 条 · Lv.{r.level}</summary><p>累计正确率 {stats.answered?Math.round(stats.correct/stats.answered*100)+'%':'暂无作答'} · 当前题库已练 {stats.covered}/{stats.total} 条 · 第{stats.cycle}轮已练 {stats.cycleCovered}/{stats.total} 条</p><small>相邻两级共享题库，缺字和选项逐级变化。未见优先，覆盖后再轮换。旧成绩保留，详细成语统计从本次升级开始。</small></details>}

import type {Round} from '../domain/types';
import {idiomById} from '../games/idioms';
export function IdiomReview({round}:{round:Round|null|undefined}){const s=round?.state;if(s?.kind!=='idioms')return null;const item=idiomById.get(s.questions[s.index].idiomId??'');return item?<section className="idiom-learning" aria-label="最后一题成语反馈"><strong>{item.word}</strong><p>{item.pinyin}</p><p>{item.meaning}</p></section>:null}
