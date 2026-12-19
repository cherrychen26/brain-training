import {test,expect} from '@playwright/test';
import {newData} from '../../src/domain/session';
import {localDay} from '../../src/domain/random';
import {exportBackup} from '../../src/storage/backup';
import type {Result} from '../../src/domain/types';

test('旧备份导入后显示同等级趋势，刷新和离线重开仍保留记录',async({page,context})=>{
 const d=newData();d.difficulties.memory.level=2;
 d.results=[[-10,5,1],[-9,5,1],[-3,8,1],[-2,8,1],[-1,2,2]].map(([offset,correct,level],i)=>{
  const date=new Date();date.setDate(date.getDate()+offset);
  return {id:'old-'+i,sessionId:'old',game:'memory',level,date:date.toISOString(),day:localDay(date),duration:15,target:30,correct,attempts:10,hints:0,outcome:'completed',before:level,after:level,rated:true} satisfies Result;
 });
 const backup=exportBackup(d); // Old rows omitted newer optional game-mode fields.
 await page.goto('./');
 await page.getByRole('button',{name:'偏好设置',exact:true}).click();
 await page.getByLabel('导入 JSON 备份',{exact:true}).setInputFiles({name:'旧备份.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
 await page.getByRole('button',{name:'合并并恢复偏好',exact:true}).click();
 await expect(page.getByText(/已合并 5 条新记录/)).toBeVisible();
 if(process.env.TEST_PRODUCTION){
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
 }
 await page.reload();
 await page.getByRole('button',{name:'训练报告',exact:true}).click();
 const trend=page.getByRole('region',{name:'分类正确率趋势'});
 await trend.getByLabel('分类比较周期').selectOption('7');
 await expect(trend.getByRole('status')).toContainText('+30 个百分点');
 await expect(trend.getByRole('img')).toBeVisible();
 await page.getByRole('button',{name:'历史记录',exact:true}).click();
 await expect(page.getByRole('heading',{name:'共 5 项练习'})).toBeVisible();
});
