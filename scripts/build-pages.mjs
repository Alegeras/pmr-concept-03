import {cpSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {home} from '../src/home.mjs';
import {layout,searchForm} from '../src/layout.mjs';
import {contactPages} from '../src/contacts.mjs';
import {catalogPages} from '../src/catalog.mjs';
import {editorialPages} from '../src/editorial.mjs';
import {button,crumbs,link,icon,esc} from '../src/ui.mjs';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const pages=[home(),...catalogPages(),...editorialPages().map(p=>({...p,style:'editorial'})),...contactPages()];
const indexed=pages.filter(({file})=>!['index.html','privacy.html'].includes(file));
pages.push({
  file:'search.html', title:'Поиск по сайту', description:'Поиск по оборудованию, отраслям, услугам и материалам ПМР.',script:'search',
  html:`<section class="wrap search-page">${crumbs([['Поиск']])}
    <h1>Поиск по сайту</h1>${searchForm('site-search')}
    <p class="search-count" role="status"></p><div id="results">
      ${indexed.map(({file,title,description})=>`<a href="${file}"><div><h2>${esc(title)}</h2><p>${esc(description)}</p></div>${icon('arrow')}</a>`).join('')}
    </div><div class="no-results" hidden><h2>Ничего не найдено</h2><p>Попробуйте другое название или номер модели.</p>${link('Перейти в каталог','catalog.html')}</div>
  </section>`
},{
  file:'404.html',title:'Страница не найдена',description:'Вернуться на главную страницу или перейти в каталог оборудования ПМР.',noCta:true,
  html:`<section class="wrap section not-found"><p class="eyebrow">Ошибка 404</p><h1>Страница не найдена</h1>${button('На главную','index.html')}${link('Открыть каталог','catalog.html')}</section>`
});
const dest='dist/pages/';
mkdirSync(dest,{recursive:true});
cpSync('public',dest,{recursive:true});
const ids=new Set();
for(const page of pages){
 if(ids.has(page.file)) throw new Error('Duplicate '+page.file);
 ids.add(page.file);
 let html=layout(page);
 if(page.file==='404.html'){
  // Project Pages can serve this page from a nested missing URL.
  html=html.replace('<head>', `<head><script>if(location.hostname.endsWith('.github.io') && location.pathname.split('/').length>3){const base=document.createElement('base');base.href=location.origin+'/'+location.pathname.split('/')[1]+'/';document.head.append(base)}</script>`);
 }
 writeFileSync(dest+page.file,html);
}
writeFileSync(dest+'.nojekyll','');
console.log('Готово '+pages.length+' HTML-страниц в '+dest);
