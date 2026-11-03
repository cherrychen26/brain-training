import {test,expect,type Page} from '@playwright/test';
import type {AppData} from '../../src/domain/types';
import {isLibrary,libraryIds} from '../../src/games/library';
import {gameMeta} from '../../src/domain/types';
async function read(page:Page):Promise<AppData>{return page.evaluate(()=>new Promise(resolve=>{const req=indexedDB.open('daily-brain-gym');req.onsuccess=()=>{const db=req.result,r=db.transaction('state').objectStore('state').get('main');r.onsuccess=()=>{db.close();resolve(r.result)}}}))}
for(const id of libraryIds)test(`${id}真实入口判题、手机布局、重开与刷新`,async({page})=>{
 test.setTimeout(90000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:390,height:844});await page.goto('./');await page.getByRole('button',{name:gameMeta[id].name,exact:true}).click();await page.getByRole('button',{name:'确认并开始训练'}).click();await page.getByRole('button',{name:'重新开始本题',exact:true}).click();await page.getByRole('button',{name:'暂停',exact:true}).click();await expect(page.getByText('已存到本机',{exact:true})).toBeVisible();const before=(await read(page)).active!.round!;await page.reload();await expect(page.getByRole('button',{name:'继续训练',exact:true})).toBeVisible();expect((await read(page)).active!.round!.state).toEqual(before.state);await page.getByRole('button',{name:'继续训练',exact:true}).click();
 for(let i=0;i<3;i++){
 await expect.poll(async()=>{const s=(await read(page)).active?.round?.state;return s&&isLibrary(s)?s.phase:null},{timeout:20000}).toBe('answer');const s=(await read(page)).active!.round!.state;if(!isLibrary(s))throw Error();const q=s.questions[s.index];
 if(id==='arithmetic'){await page.getByLabel('心算答案',{exact:true}).fill(String(q.numericAnswer));await page.getByRole('button',{name:'确认答案',exact:true}).click()}
 else if(id==='reverse'){await page.getByLabel('倒序数字',{exact:true}).fill([...q.sequence!].reverse().join(''));await page.getByRole('button',{name:'确认答案',exact:true}).click()}
 else if(q.choices.length)await page.locator('.pattern-choices button').nth(q.answers[0]).click();
 else {for(const cell of q.answers)await page.getByRole('button',{name:`位置${cell+1}`,exact:true}).click();await page.getByRole('button',{name:'确认答案',exact:true}).click()}
 if(i<2)await page.getByRole('button',{name:'下一题',exact:true}).click();
 }
 await expect(page.getByRole('heading',{name:'把掌声送给自己'})).toBeVisible();const record=(await read(page)).results.at(-1)!;expect(record.correct).toBe(record.attempts);expect(record.metrics).toBeDefined();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});

for(const id of libraryIds)test(`${id}挑战级大字高对比手机可操作`,async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('./');await expect(page.getByText('已存到本机',{exact:true})).toBeVisible();const data=await read(page);data.settings.largeText=true;data.settings.highContrast=true;data.difficulties[id].level=10;await page.evaluate(value=>new Promise<void>(resolve=>{const req=indexedDB.open('daily-brain-gym');req.onsuccess=()=>{const db=req.result,tx=db.transaction('state','readwrite');tx.objectStore('state').put(value,'main');tx.oncomplete=()=>{db.close();resolve()}}}),data);await page.reload();await page.getByRole('button',{name:gameMeta[id].name,exact:true}).click();await page.getByRole('button',{name:'确认并开始训练'}).click();await expect(page.locator('.game-content')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.getByRole('button',{name:'暂停',exact:true}).click();await expect(page.getByRole('button',{name:'继续训练',exact:true})).toBeVisible()});
