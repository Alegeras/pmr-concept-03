import {createServer} from '../server.mjs';
import {strict as assert} from 'node:assert';
import {once} from 'node:events';
import {readdirSync} from 'node:fs';

const prefix='/pmr-concept-03/';
const shots = {
  home:'index.html',catalog:'catalog.html',equipment:'equipment-ptm-600.html',
  manufacturing:'manufacturing.html',service:'service.html',contacts:'contacts.html',
  industries:'industries.html',project:'project-deck-integration.html'
};
const errors=[];
async function tab(browser,width=1440,height=900){
 const page=await browser.newPage({viewport:{width,height},locale:'ru-RU',reducedMotion:'reduce',isMobile:width<600,hasTouch:width<600});
 page.on('pageerror',err=>errors.push(page.url()+' '+err.message));
 page.on('console',msg=>{if(msg.type()==='error')errors.push(page.url()+' '+msg.text())});
 page.on('response',resp=>{if(resp.status()>=400)errors.push(resp.url())});
 await page.route('**/*',route=>{
   if(route.request().url().startsWith('http://127.0.0.1:'))return route.continue();
   errors.push('External resource '+route.request().url());
   return route.abort();
 });
 page.setDefaultTimeout(4800);
 return page;
}
async function ready(page){
 const missing=await page.evaluate(async()=>{
    await document.fonts.ready;
    const imgs=[...document.images].filter(el=>el.offsetWidth);
    await Promise.all(imgs.map(el=>{el.loading='eager';return el.decode().catch(()=>{})}));
    return imgs.filter(el=>!el.naturalWidth).map(el=>el.src);
 });
 assert.deepEqual(missing,[]);
}
async function snapshots(browser,base,quick=false){
 for(const [suffix,width,height] of [['desktop',1440,900],['mobile',390,844]]){
   const page=await tab(browser,width,height);
   for(const [slug,file] of Object.entries(shots)){
     if(quick&&!['home','catalog','equipment'].includes(slug))continue;
     await page.goto(base+file);
     await ready(page);
     const name='screenshots/'+slug+'-'+suffix;
     if(slug==='home')await page.screenshot({path:name+'-cover.png'});
     await page.screenshot({path:name+'.png',fullPage:true});
   }
   await page.close();
 }
}
export async function run(browser,mode){
 const server=createServer(prefix);
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port+prefix;
 try {
   if(mode==='--preview') await snapshots(browser,base,true);
   else {
     if(!mode||mode==='--actions') await actions(browser,base);
     if(!mode||mode==='--audit') await audit(browser,base);
     if(!mode||mode==='--shots') await snapshots(browser,base);
   }
   assert.deepEqual(errors,[]);
   console.log('Готово. Нет ошибок браузера, запросов к внешним ресурсам или отсутствующих файлов.');
 } finally {
   server.closeAllConnections();
   server.close();
 }
}
async function audit(browser,base){
 const files=readdirSync('dist/pages').filter(f=>f.endsWith('.html'));
 const sizes=[320,390,768,1024,1100,1440,1920];
 // Reflow each loaded document without another network round trip.
 const tasks=[...files];
 const issues=[];
 const inspect=async()=>{
   const page=await tab(browser,1440,900);
   while(tasks.length){
     const f=tasks.shift();
     await page.goto(base+f);
     await ready(page);
     for(const w of sizes){
       await page.setViewportSize({width:w,height:900});
       const result=await page.evaluate(()=>{
         const vw=document.documentElement.clientWidth;
         const selectors='h1,h2,h3,.btn,.main-nav-link,.directions a,.eyebrow,summary,.cat-card,.index-list strong,.footer-map a,.text-link,label,dt,dd,.ed-article p,.ed-tile-name';
         const bad=[...document.querySelectorAll(selectors)].filter(el=>{
           if(!el.offsetWidth||el.closest('.sector-track'))return false;
           const r=el.getBoundingClientRect();
           return (el.clientWidth>0&&el.scrollWidth>el.clientWidth+3)||r.left < -1 || r.right>vw+1;
         }).map(el=>el.tagName+' '+el.innerText.slice(0,40)+' ('+el.scrollWidth+'/'+el.clientWidth+')');
         if(document.body.scrollWidth>vw+1)bad.push('document '+document.body.scrollWidth+'/'+vw);
         if(document.querySelectorAll('h1').length!==1)bad.push('h1');
         return bad;
       });
       if(result.length)issues.push([f,w,result]);
     }
   }
   await page.close();
 };
 await Promise.all([inspect(),inspect(),inspect()]);
 if(issues.length)console.log(JSON.stringify(issues.slice(0,45)));
 console.log('Аудит',files.length,'страниц ×',sizes.join(', '),'px. Проблем',issues.length);
 assert.equal(issues.length,0);
}
async function actions(browser,base){
  const page=await tab(browser);
  const go=f=>page.goto(base+f);
  const click=sel=>page.locator(sel).click();
  const shown=sel=>page.locator(sel).waitFor({state:'visible'});
  const count=async(sel,n)=>assert.equal(await page.locator(sel).count(),n,sel);
  const cards=n=>count('.cat-card:visible',n);
  const url=async f=>page.waitForURL(base+f);
  await go('');
  await ready(page);
  await click('[data-group=cover] [data-move="1"]');
  assert.match(await page.locator('h1').innerText(),/испытаний/);
  await page.screenshot({path:'screenshots/manufacturing-slide.png'});
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('.cover a').getAttribute('href'),'service.html');
  await click('[data-group=cover] [data-move="1"]');
  assert.equal(await page.locator('.cover a').getAttribute('href'),'catalog.html');
  await click('[data-group=cover] [data-move="-1"]');
  assert.equal(await page.locator('.folio span').textContent(),'03');
  await click('[data-group=sectors] [data-move="1"]');
  await page.waitForFunction(()=>document.querySelector('.sector-track').scrollLeft>0);
  await click('[data-group=sectors] [data-move="-1"]');
  await page.locator('.index-list a').nth(3).hover();
  assert.match(await page.locator('.exhibit-photo').getAttribute('href'),/winches/);
  await click('[data-nav=drop-0]');
  await shown('#drop-0');
  await ready(page);
  await page.screenshot({path:'screenshots/menu-desktop.png'});
  await click('#drop-0 a[href="category-deck-cranes.html"]');
  await url('category-deck-cranes.html');
  await cards(2);
  await page.locator('.cat-card').first().click();
  await url('equipment-ptm-600.html');
  await click('[data-nav=drop-1]');
  await click('#drop-1 a[href="industry-offshore.html"]');
  await url('industry-offshore.html');
  await click('main a[href="catalog.html?industry=offshore"]');
  await url('catalog.html?industry=offshore');
  assert.equal(await page.inputValue('[name=industry]'),'offshore');
  await page.selectOption('[name=category]','deck-cranes');
  await cards(2);
  await page.fill('.cat-filters input','ptm600');
  await cards(1);
  await page.fill('.cat-filters input','неизвестная модель');
  await cards(0);
  await click('[data-clear]');
  await cards(8);
  await click('[data-view=drawings]');
  assert.match(await page.locator('.cat-card:visible img:visible').first().getAttribute('src'),/\.svg/);
  await ready(page);
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:'screenshots/catalog-drawings.png',fullPage:true});
  await click('.cat-pages a[aria-label="Страница 2"]');
  await shown('.cat-card[href="equipment-dkw-2500.html"]');
  await page.goBack();
  await shown('.cat-card[href="equipment-ptm-600.html"]');
  await click('[data-view=images]');
  await click('.cat-card[href="equipment-ptm-600.html"]');
  await url('equipment-ptm-600.html');
  await page.locator('.cat-thumbs button').nth(1).click();
  await click('.cat-stage');
  await shown('dialog[open]');
  await click('dialog [data-step="1"]');
  assert.match(await page.locator('.cat-gallery-count').innerText(),/03 \/ 03/);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Escape');
  await count('dialog[open]',0);
  await click('#cat-tab-use');
  await shown('#cat-use');
  await page.keyboard.press('ArrowRight');
  await shown('#cat-documents');
  for(const a of await page.locator('#cat-documents [download]').all()){
    const data=page.waitForEvent('download');
    await a.click();
    assert.match((await data).suggestedFilename(),/\.(txt|svg)$/);
  }
  await click('.cat-summary .btn');
  await shown('#request');
  assert.match(await page.inputValue('#rq-topic'),/PTM 600/);
  console.log('Главная, меню, отрасли, фильтры, история, схемы, карточка, галерея, вкладки и загрузки — пройдены');
  let submitted=false;
  page.on('request',req=>{ if(req.method()!=='GET'||req.url().includes('example.org')) submitted=true; });
  await click('#request button[type=submit]');
  await count('#request [aria-invalid=true]',4);
  await page.fill('#rq-name','Тест');
  await page.fill('#rq-email','test@');
  await page.fill('#rq-message','Проверка демонстрации');
  await page.check('#rq-consent');
  await click('#request button[type=submit]');
  await count('#request [aria-invalid=true]',1);
  await page.fill('#rq-email','test@example.org');
  const attach='#request input[type=file]';
  await page.setInputFiles(attach,{name:'test.csv',mimeType:'text/csv',buffer:Buffer.from('x')});
  await shown('#attachment-error');
  await click('#remove-file');
  await page.setInputFiles(attach,{name:'large.pdf',mimeType:'application/pdf',buffer:Buffer.alloc(10*1024*1024+1)});
  assert.match(await page.innerText('#attachment-error'),/10 МБ/);
  await page.setInputFiles(attach,'public/brief.txt');
  await click('#request button[type=submit]');
  await shown('#request-success');
  await click('#new-request');
  assert.equal(await page.inputValue('#rq-name'),'');
  assert.equal(submitted,false);
  await click('.co-details summary');
  await shown('.co-details dl');
  await click('[data-nav=find]');
  await page.keyboard.press('Escape');
  await count('#find:visible',0);
  await click('[data-nav=find]');
  await page.fill('#quick-search','ptm 600');
  await page.press('#quick-search','Enter');
  await shown('#site-search');
  await count('#results a',1);
  await page.fill('#site-search','абвгд123456789');
  await shown('.no-results');
  await page.fill('#site-search','запчасти');
  await shown('#results a[href="spare-parts.html"]');
  await page.fill('#site-search','СПУ');
  await shown('#results a[href="category-launch-recovery.html"]');
  await page.fill('#site-search','Палубные краны');
  await shown('#results a[href="category-deck-cranes.html"]');
  await go('service.html');
  await page.locator('.ed-accordion summary').nth(2).click();
  await count('.ed-accordion details[open]',2);
  await click('main .btn.navy');
  await shown('#request');
  assert.equal(await page.inputValue('#rq-direction'),'Сервисное обслуживание');
  await go('news.html');
  await page.locator('.ed-story').first().click();
  await page.locator('.ed-index ol a').nth(1).click();
  await page.waitForURL('**#p2');
  assert.match(page.url(),/#p2$/);
  await go('projects.html');
  await page.locator('.ed-project').first().click();
  await url('project-deck-integration.html');
  await shown('.ed-inset');
  assert.equal((await fetch(base+'wrong/nested/')).status,404);
  await page.close();
  console.log('Поиск, локальная заявка, вложения, аккордеон, новости и проекты — пройдены');
  const mobile=await tab(browser,390,844);
  await mobile.goto(base);
  await mobile.tap('.burger');
  await mobile.locator('#mobile details').first().locator('summary').tap();
  await mobile.screenshot({path:'screenshots/menu-mobile.png'});
  await mobile.tap('#mobile a[href="catalog.html"]');
  await mobile.waitForURL(base+'catalog.html');
  await mobile.selectOption('[name=category]','special-boats');
  assert.equal(await mobile.locator('.cat-card:visible').count(),2);
  await mobile.locator('.cat-card:visible').first().tap();
  await mobile.tap('#cat-tab-documents');
  await mobile.tap('#cat-documents .text-link');
  await mobile.waitForSelector('#rq-topic');
  assert.equal(await mobile.inputValue('#rq-direction'),'Документация');
  await mobile.tap('.burger');
  await mobile.locator('#mobile details').nth(2).locator('summary').tap();
  await mobile.tap('#mobile a[href="spare-parts.html"]');
  await mobile.waitForURL(base+'spare-parts.html');
  await mobile.tap('.burger');
  await mobile.tap('.burger');
  assert.equal(await mobile.locator('#mobile').isVisible(),false);
  await mobile.close();
  console.log('Мобильная навигация, фильтры, переход из карточки к заявке — пройдены');
  const preview=await tab(browser,1024,768);
  await preview.emulateMedia({reducedMotion:'no-preference'});
  await preview.goto(base);
  await ready(preview);
  await preview.screenshot({path:'screenshots/home-tablet.png'});
  const before=await preview.locator('.cover .waterlines').evaluate(el=>el.style.transform);
  await preview.evaluate(()=>scrollBy({top:350,behavior:'instant'}));
  await preview.waitForFunction(prev=>document.querySelector('.cover .waterlines').style.transform!==prev,before);
  await preview.close();
  console.log('Анимация медных линий при прокрутке — пройдена');
}
