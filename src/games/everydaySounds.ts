export const everydaySounds=['👏 拍手','🚪 敲门','💧 滴水','📄 翻书','🔑 摇钥匙','👣 脚步','🖱 鼠标点击','⌨ 键盘敲击'] as const;
export const audioSequenceLength=(level:number)=>Math.min(8,3+Math.floor((level-1)*5/9));
export const audioStep=(level:number)=>1.4-(level-1)*.045;

// Short offline sound effects. Identify sources by texture and rhythm, not a scale.
export function soundSamples(item:string,rate:number){
 const samples=new Float32Array(Math.round(rate*.8));
 const which=everydaySounds.findIndex(s=>s===item);
 if(which<0)return samples;
 let seed=54321,previous=0;
 const hit=(t:number,start:number,decay:number)=>t<start?0:Math.exp(-(t-start)/decay);
 let peak=0;
 for(let i=0;i<samples.length;i++){
  const t=i/rate;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1,high=noise-previous;
  previous=.83*previous+.17*noise;
  let value=0;
  switch(which){
   case 0: value=(high*.75+previous*.25)*(hit(t,.015,.023)+.74*hit(t,.045,.034));break;
   case 1: for(const start of [.015,.25]){if(t>=start){const d=t-start;value+=(previous*.7+.45*Math.sin(2*Math.PI*155*d)+.2*Math.sin(2*Math.PI*255*d))*hit(t,start,.065)}}break;
   case 2: for(const start of [.02,.35]){if(t>=start){const d=t-start;value+=Math.sin(2*Math.PI*(410*d+1200*d*d))*hit(t,start,.057)*Math.min(1,d/.005)}}break;
   case 3: value=(high*.45+previous*.75)*Math.pow(Math.sin(Math.PI*Math.min(1,t/.76)),2)*(.4+.6*Math.pow(Math.sin(t*43),2));break;
   case 4: for(const start of [.02,.095,.18,.27,.36]){if(t>=start){const d=t-start;value+=(.4*Math.sin(2*Math.PI*1837*d)+.3*Math.sin(2*Math.PI*2353*d)+.18*high)*hit(t,start,.07)}}break;
   case 5: for(const start of [.02,.4]){if(t>=start){const d=t-start;value+=(previous*.75+.45*Math.sin(2*Math.PI*76*d))*hit(t,start,.105)}}break;
   case 6: value=high*(hit(t,.06,.004)+.7*hit(t,.23,.006));break;
   case 7: for(const start of [.01,.11,.18,.29,.43,.5,.64])value+=(previous*.7+high*.35)*hit(t,start,.013);break;
  }
  samples[i]=value*Math.min(1,i/(rate*.004),(samples.length-1-i)/(rate*.025));
  peak=Math.max(peak,Math.abs(samples[i]));
 }
 if(peak)for(let i=0;i<samples.length;i++)samples[i]*=.25/peak;
 return samples;
}

let context:AudioContext|undefined;
let active:AudioBufferSourceNode|undefined;
let generation=0;
export function stopEverydaySound(){generation++;if(active){active.stop();active.disconnect();active=undefined}}
export function soundReady(){return context?.state==='running'}
export async function enableEverydaySound(){
 const Ctx=window.AudioContext;
 if(!Ctx)throw Error('此浏览器不支持声音播放');
 context??=new Ctx();
 await context.resume();
 if(!soundReady())throw Error('声音未能启用');
}
export async function playEverydaySound(item:string){
 stopEverydaySound();const ticket=generation;
 await enableEverydaySound();
 if(ticket!==generation||!context)return;
 const samples=soundSamples(item,context.sampleRate);
 const buf=context.createBuffer(1,samples.length,context.sampleRate);
 buf.copyToChannel(new Float32Array(samples),0);
 const node=context.createBufferSource();node.buffer=buf;node.connect(context.destination);active=node;
 node.onended=()=>{if(active===node){active=undefined;node.disconnect()}};
 node.start();
}

let hearingMode=false;
export function setHearingMode(value:boolean){hearingMode=value}
export function prefersHearing(){return hearingMode&&soundReady()}
