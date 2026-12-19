import type {IdiomProgress} from '../games/idioms';
import type {LibraryState} from '../games/library';
import type {differencePuzzle,mazePuzzle,linkPuzzle} from '../games/visual';
export const gameIds = ['schulte','sudoku','twentyfour','memory','sokoban','numbers','patterns','reaction','differences','maze','links','gridmemory','search','shapepattern','stroop','idioms','reverse','rotation','arithmetic','route','estimate','puzzle','words','tracking','events','audio'] as const;
export type GameId = typeof gameIds[number];
export type VisualState=({kind:'differences'}&ReturnType<typeof differencePuzzle>)|({kind:'maze'}&ReturnType<typeof mazePuzzle>)|({kind:'links'}&ReturnType<typeof linkPuzzle>);
export const gameMeta:Record<GameId,{name:string;skill:string;description:string;color:number}> = {
route:{name:'路线记忆',skill:'记忆力',description:'先阅读示范，再按提示作答；可暂停或重新开始。',color:0},
estimate:{name:'数量估算',skill:'计算力',description:'先阅读示范，再按提示作答；可暂停或重新开始。',color:1},
puzzle:{name:'空间拼图',skill:'规划力',description:'先阅读示范，再按提示作答；可暂停或重新开始。',color:2},
words:{name:'词语分类',skill:'语言力',description:'先阅读示范，再按提示作答；可暂停或重新开始。',color:3},
tracking:{name:'多目标追踪',skill:'专注力',description:'先阅读示范，再按提示作答；可暂停或重新开始。',color:4},
events:{name:'事件顺序记忆',skill:'记忆力',description:'先阅读示范，再按提示作答；可暂停或重新开始。',color:0},
audio:{name:'日常声音记忆',skill:'记忆力',description:'听拍手、敲门、滴水等日常声音，再按顺序选图标。不用辨别音高，也可选视觉模式。',color:1},
 arithmetic:{name:'心算挑战',skill:'计算力',description:'不用计算器，心算加减乘除；先括号再乘除后加减。',color:3},
 stroop:{name:'颜色干扰训练',skill:'专注力',description:'按本题规则识别颜色，留意规则切换。',color:3},idioms:{name:'成语填字',skill:'语言力',description:'根据释义补全成语。',color:2},reverse:{name:'数字倒序记忆',skill:'数字能力',description:'记住依次出现的数字，再倒序输入。',color:1},
 rotation:{name:'图形旋转识别',skill:'规划力',description:'只旋转不翻面，寻找相同图形。',color:4},
 gridmemory:{name:'方格位置记忆',skill:'记忆力',description:'记住点亮位置，隐藏后选出。',color:1},search:{name:'视觉搜索',skill:'专注力',description:'在相似图案中找出指定目标。',color:0},shapepattern:{name:'图形规律推理',skill:'逻辑力',description:'根据图形变化规律选出下一项。',color:2},
 differences:{name:'找不同',skill:'观察力',description:'比较两幅图案，找出所有差异。',color:1},maze:{name:'迷宫',skill:'规划力',description:'寻找通向终点的路线。',color:4},links:{name:'连连看',skill:'专注力',description:'用不超过两个转角连接相同图案。',color:2},
 schulte:{name:'舒尔特方格',skill:'专注力',description:'按顺序寻找数字，练习专注与观察。',color:0},
 sudoku:{name:'数独',skill:'逻辑力',description:'填一填数字，让每一行都恰到好处。',color:2},
 twentyfour:{name:'24 点',skill:'计算力',description:'四个数字，加减乘除，巧妙得到 24。',color:3},
 memory:{name:'翻牌记忆',skill:'记忆力',description:'记住图案的位置，找到相同的一对。',color:1},
 sokoban:{name:'推箱子',skill:'规划力',description:'一步一步，把箱子送到目标位置。',color:4},
 numbers:{name:'数字记忆',skill:'记忆力',description:'看一组数字，稍后按顺序回忆。',color:1},
 patterns:{name:'规律推理',skill:'逻辑力',description:'观察数列的变化，找出下一个数字。',color:2},
 reaction:{name:'反应与注意力',skill:'专注力',description:'看到“按”再点击，看到“停”请等待。',color:0},
};
export type Outcome='completed'|'skipped'|'ended'|'timeout';
export interface Result {audioVariant?:'everyday'|'visual';metrics?:{bestStreak:number;maxLength:number;meanResponse:number};comparison?:string;prescribed?:number;fast?:boolean;group?:1|2;id:string;sessionId:string;game:GameId;level:number;date:string;day:string;duration:number;target:number;correct:number;attempts:number;hints:number;outcome:Outcome;before:number;after:number;errors?:number;rating?:number;scoringVersion?:number;personalTarget?:number;rated?:boolean;adjustment?:string;explanation?:string;mode?:'daily'|'practice'|'legacy'}
export interface Difficulty {offer?:{level:number;duration:number;limit:number};level:number;lastChangeCount:number}
export interface Settings {largeText:boolean;highContrast:boolean;sessionMinutes:6|8|10}
export interface SchulteState {step?:number;kind:'schulte';size:number;cells:number[];next:number;highlight:number|null}
export interface SudokuState {kind:'sudoku';size:4|6|9;notes?:Record<number,number[]>;solution:number[];givens:number[];cells:number[];selected:number|null}
export interface TwentyFourState {kind:'twentyfour';numbers:number[];solution:string;expression:string;revealed:boolean}
export interface MemoryState {theme?:number;kind:'memory';cards:number[];open:number[];matched:number[];previewUntil?:number}
export interface NumbersState {kind:'numbers';sequences:string[];index:number;phase:'show'|'recall'|'feedback';phaseUntil:number;exposure:number;answer:string;feedback:string;done:boolean}
export interface PatternQuestion {values:number[];answer:number;choices:number[];rule:string}
export interface PatternsState {kind:'patterns';questions:PatternQuestion[];index:number;feedback:string;answered:boolean;done:boolean}
export interface ReactionState {palette?:number;kind:'reaction';stimuli:boolean[];index:number;interval:number;gap:number;deadline:number;phase:'stimulus'|'gap';responded:boolean;responseTimes:number[];done:boolean}
export type Direction='up'|'down'|'left'|'right';
export interface SokobanBoard {width:number;height:number;walls:number[];goals:number[];boxes:number[];player:number}
export interface SokobanState extends SokobanBoard {kind:'sokoban';initial:SokobanBoard;undo:{player:number;boxes:number[]}[];moves:number;solution:Direction[];highlight:Direction|null;optimalSteps?:number}
export type GameState=LibraryState|VisualState|SchulteState|SudokuState|TwentyFourState|MemoryState|SokobanState|NumbersState|PatternsState|ReactionState;
export interface Round {audioVariant?:'everyday'|'visual';initialState?:GameState;ready?:boolean;manualLevel?:boolean;game:GameId;level:number;elapsed:number;limit:number;correct:number;attempts:number;hints:number;state:GameState;message:string}
export interface Session {focus?:GameId;bonus?:{firstCount:number;generated:boolean;blocked:boolean;firstSeconds?:number};id:string;day:string;startedAt:string;plan:GameId[];index:number;elapsed:number;limit:number;paused:boolean;round:Round|null;results:Result[];finished:boolean;mode?:'daily'|'practice'|'legacy';version?:number;seed?:string;prepared?:Round[];replacements?:number[];transition?:number;review?:Round|null;endReason?:string}
export interface AppData {idiomProgress?:IdiomProgress;schemaVersion:1|2;settings:Settings;difficulties:Record<GameId,Difficulty>;results:Result[];active:Session|null;profileId?:string;plans?:Record<string,Session>}
