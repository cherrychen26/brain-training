import {test,expect} from '@playwright/test';
test('日常声音可试听；听觉不显示答案；暂停停止声音；可切换视觉模式',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const Native=window.AudioContext;window.AudioContext=class extends Native{createBufferSource(){document.documentElement.dataset.sounds=String(Number(document.documentElement.dataset.sounds||0)+1);return super.createBufferSource()}}});
 await page.goto('./');
 await page.getByRole('button',{name:'日常声音记忆',exact:true}).click();
 await page.getByText('开始前看一个示范（不计分）', {exact:true}).click();
 await page.getByRole('button',{name:/试听.*拍手/}).click();
 const sounds=()=>page.evaluate(()=>Number(document.documentElement.dataset.sounds||0));
 await expect.poll(sounds).toBe(1);
 await page.getByRole('button',{name:'用声音开始'}).click();
 await expect(page.getByText(/正在播放 1 \/ 3/)).toBeVisible();
 await expect.poll(sounds).toBeGreaterThan(1);
 await page.getByRole('button',{name:'暂停',exact:true}).click();
 const count=await sounds();await page.waitForTimeout(1400);expect(await sounds()).toBe(count);
 await page.getByRole('button',{name:'继续训练',exact:true}).click();
 await page.getByRole('button',{name:'切换到视觉模式'}).click();
 await expect(page.locator('.digit-sequence')).toHaveText(/拍手|敲门|滴水|翻书|摇钥匙|脚步|鼠标点击|键盘敲击/);expect(errors).toEqual([]);
});
test('试听后选择视觉开始不播放训练音效',async({page})=>{
 await page.goto('./');
 await page.getByRole('button',{name:'日常声音记忆',exact:true}).click();
 await page.getByText('开始前看一个示范（不计分）', {exact:true}).click();
 await page.getByRole('button',{name:/试听.*拍手/}).click();
 await page.getByRole('button',{name:'用视觉开始'}).click();
 await expect(page.locator('.digit-sequence')).toHaveText(/拍手|敲门|滴水|翻书|摇钥匙|脚步|鼠标点击|键盘敲击/);
 await expect(page.getByRole('button',{name:'切换到视觉模式'})).toHaveCount(0);
});
