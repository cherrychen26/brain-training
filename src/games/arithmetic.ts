import type {LibraryQuestion} from './library';
/** Integer-only arithmetic, generated from operands rather than evaluating user input. */
export function arithmeticQuestion(level:number,rng:()=>number):LibraryQuestion{
 const n=(a:number,b:number)=>a+Math.floor(rng()*(b-a+1));
 let a=0,b=0,c=0,expression='',answer=0;
 const sub=rng()<.5;
 if(level<=2){const max=level===1?10:20;a=n(2,max);b=n(1,a-1);expression=sub?`${a}－${b}`:`${a-b}＋${b}`;answer=sub?a-b:a}
 else if(level===3){a=n(1,4)*10+n(1,4);b=n(1,4)*10+n(1,4);expression=sub?`${a+b}－${b}`:`${a}＋${b}`;answer=sub?a:a+b}
 else if(level===4){a=n(2,5)*10+n(2,4);b=n(1,3)*10+n(10-a%10,9);expression=sub?`${a+b}－${b}`:`${a}＋${b}`;answer=sub?a:a+b}
 else if(level===5||level===6){a=n(3,9);b=n(3,9);expression=level===5?`${a}×${b}`:`${a*b}÷${b}`;answer=level===5?a*b:a}
 else if(level===7){a=n(21,79);b=n(3,9);expression=`${a}×${b}`;answer=a*b}
 else if(level===8){a=n(201,499);b=n(101,399);expression=sub?`${a+b}－${b}`:`${a}＋${b}`;answer=sub?a:a+b}
 else if(level===9){a=n(21,79);b=n(3,9);c=n(3,9);expression=`${a}＋${b}×${c}`;answer=a+b*c}
 else {a=n(21,59);b=n(3,9);c=n(21,79);const d=n(3,9);expression=`(${a*b+c}－${c})÷${b}＋${d}`;answer=a+d}
 return {prompt:expression+' ＝？',numericAnswer:answer,items:[],answers:[0],choices:[],explanation:`${expression}＝${answer}。先算括号，再算乘除，最后加减。`,size:0,exposure:0};
}
