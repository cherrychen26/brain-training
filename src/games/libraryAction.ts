import type {LibraryState} from './library';
import type {Round} from '../domain/types';
import type {Action} from './engine';
export function libraryAction(r:Round,s:LibraryState,a:Action){const q=s.questions[s.index];
 if(a.type==='hint'){r.hints++;r.message=q.explanation;return r}
 if(a.type==='nextQuestion'&&s.phase==='feedback'&&!s.done){s.index++;const next=s.questions[s.index];s.phase=next.exposure?'show':'answer';s.deadline=r.elapsed+next.exposure;s.questionStart=r.elapsed+next.exposure;s.selected=next.puzzle?Array(next.items.length).fill(99):[];s.input='';r.message='';return r}
 if(s.phase!=='answer')return r;
 let submitted=false,correct=0,total=0;
 if(q.puzzle){if(a.type==='choice')s.input=String(a.value);if(a.type==='answer')s.input=a.value;if(a.type==='cell'&&a.index>=0&&a.index<q.items.length)s.selected[a.index]=Number(s.input||0);}
 if(!q.puzzle&&a.type==='cell'&&a.index>=0&&a.index<q.items.length&&!q.choices.length){if(s.selected.includes(a.index))s.selected=s.selected.filter(i=>i!==a.index);else s.selected.push(a.index)}
 if(!q.puzzle&&a.type==='choice'&&q.choices[a.value]!==undefined){submitted=true;total=1;correct=Number(q.answers[0]===a.value)}
 if(a.type==='answer')s.input=s.kind==='arithmetic'?a.value.slice(0,8):a.value.replace(/[^0-9]/g,'').slice(0,12);
 if(a.type==='submit'&&s.kind==='arithmetic'){if(!/^\d{1,8}$/.test(s.input)){r.message='请输入整数答案。';return r}submitted=true;total=1;correct=Number(Number(s.input)===q.numericAnswer)}
 if(a.type==='submit'&&s.kind==='reverse'){if(s.input.length!==q.sequence!.length){r.message='请输入完整的倒序数字。';return r}submitted=true;total=q.sequence!.length;correct=[...q.sequence!].reverse().filter((n,i)=>n===s.input[i]).length;}
 if(a.type==='submit'&&!q.choices.length&&s.kind!=='reverse'&&s.kind!=='arithmetic'){if(s.selected.length!==q.answers.length||(q.puzzle&&s.selected.includes(99))){r.message=`请选择${q.answers.length}个位置再确认。`;return r}submitted=true;total=q.answers.length;correct=s.selected.filter((i,index)=>q.ordered||q.puzzle?i===q.answers[index]:q.answers.includes(i)).length}
 if(submitted){r.attempts+=total;r.correct+=correct;s.responseTimes.push(Math.max(0,r.elapsed-s.questionStart));s.streak=correct===total?s.streak+1:0;s.bestStreak=Math.max(s.bestStreak,s.streak);if(s.kind==='reverse'&&s.streak>=3)s.maxLength=Math.max(s.maxLength,total);s.phase='feedback';s.done=s.index===s.questions.length-1;r.message=(correct===total?'全部正确！':'本题答对'+correct+'/'+total+'。')+q.explanation}return r;
}
