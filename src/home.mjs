import {categories, industries} from './data.mjs';
import {projects,news} from './editorial.mjs';
import {icon,lines,link,button} from './ui.mjs';

const slides = [
  ['sea','Судно снабжения в северных водах, визуализация','Морской инжиниринг','Оборудование<br>для флота и портов','Проектируем, производим и обслуживаем судовое оборудование для верфей и судовладельцев.','Каталог оборудования','catalog.html'],
  ['mill','Обработка металлической детали в цехе','Собственное производство','От чертежа<br>до испытаний','Изготавливаем палубные механизмы и рабочие катера в России по техническому заданию заказчика.','О производстве','manufacturing.html'],
  ['crew','Инженер на причале, визуализация','Сервисная служба','Технический<br>сервис флота','Планируем обслуживание на время стоянки судна, проводим диагностику и подбираем запасные части.','Сервисные работы','service.html']
];
const directions=[
  ['Палубное<br>оборудование','catalog.html',
   '<path d="M5 53h38M9 49h26v4H9zM13 49l2-11h14l2 11M13 38V21l5-3 9 10 2 10H13ZM13 33h14M21 21l24-12 8 2 1 4-28 11M18 18 45 9m-19 20 18-11m-14 8 8-5M8 20h5v11H8zM53 15v16m-4-15v15"/><circle cx="18" cy="23" r="2"/><path class="cu" d="M48 31h6v4l-3 3-3-3zM51 38v2q-6 6 1 6 3-1 2-3M5 57h35"/>'],
  ['Собственное<br>производство','manufacturing.html',
   '<path d="M5 55h54M9 55V31l14-10v10l14-10v10l14-10v34M15 38h7v6h-7zM29 38h7v6h-7zM43 38h3m-3 5h3M24 55v-6h12v6M13 27l1-17h6l1 12M28 27l1-21h6l1 16"/><path class="cu" d="M13 15h7m9-4h6M42 13h12v3H42zM5 59h54"/>'],
  ['Сервисное<br>обслуживание','service.html',
   '<path d="M30 25 19 14l-3-6-8-4-4 4 4 8 6 3 11 11M36 40l14 15a5 5 0 0 0 7-7L42 34M13 56 41 28A12 12 0 0 0 56 13l-8 8-7-2-2-7 8-8A12 12 0 0 0 31 19L5 46a6.4 6.4 0 0 0 8 10Z"/><circle class="cu" cx="11" cy="50" r="2.6"/><path class="cu" d="m43 42 9 9M9 9l8 8"/>'],
  ['Запасные<br>части','spare-parts.html',
   '<path d="m27 5-1 6-7 3-5-4-6 7 4 5-3 6-6 1v8l6 1 3 6-4 5 6 6 5-4 7 3 1 6h9l1-6 6-3 5 4 7-6-4-5 3-6 6-1v-8l-6-1-3-6 4-5-7-7-5 4-6-3-1-6Z"/><circle cx="31.5" cy="32" r="16.5"/><circle cx="31.5" cy="32" r="8"/><circle class="cu" cx="31.5" cy="32" r="12.5"/><path class="cu" d="M32 13v6M32 45v6M13 32h6m25 0h6"/>']
];
const n = i => ('0'+(i+1)).slice(-2);
const arrows = (id,labels) => `<div class="paddles" data-group="${id}">
  <button type="button" aria-label="${labels[0]}" data-move="-1">${icon('back')}</button>
  <button type="button" aria-label="${labels[1]}" data-move="1">${icon('arrow')}</button></div>`;

function cover(){
  const [img,alt,tag,title,copy,action,url]=slides[0];
  return `<section class="cover" aria-label="Направления ПМР" aria-roledescription="Карусель">
  <div class="cover-images">${slides.map(([src,alt,tag,title,desc,action,url],i)=>`<img src="assets/${src}.webp" alt="${alt}" data-tag="${tag}" data-title="${title.replace('<br>','|')}" data-desc="${desc}" data-action="${action}" data-url="${url}" ${i?'aria-hidden="true" fetchpriority="low"':'class="visible" fetchpriority="high"'}>`).join('')}</div>
  <div class="wrap cover-core">
   <div class="cover-text" aria-live="polite" aria-atomic="true">
     <p class="eyebrow">${tag}</p>
     <h1>${title}</h1>
     <p class="cover-summary">${copy}</p>
     ${button(action,url)}
   </div>
   <div class="cover-nav">${arrows('cover',['Предыдущий слайд','Следующий слайд'])}
    <div class="folio"><span>01</span><div class="meter"><i></i></div>03</div>
   </div>
  </div>${lines()}</section>
  <nav class="directions" aria-label="Основные направления"><div class="wrap">${directions.map(([name,href,art])=>`<a href="${href}"><svg class="direction-art" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art}</svg><span>${name}</span>${icon('upRight')}</a>`).join('')}</div></nav>`;
}
const sectionHead=(title,label,href)=>`<div class="home-heading"><h2>${title}</h2>${link(label,href)}</div>`;
function collection(){
  return `<section class="wrap section exhibit">
   ${sectionHead('Судовое оборудование','Весь каталог','catalog.html')}
   <div class="exhibit-grid">
   <figure><a class="exhibit-photo" href="category-deck-cranes.html" aria-label="Палубные краны">
     <img src="assets/crane.webp" alt="Палубный кран, демонстрационное изображение" loading="lazy"></a>
     <figcaption><span>01 / 08</span><p>${categories[0].short}</p></figcaption></figure>
   <div class="index-list">${categories.map((c,i)=>`<a href="category-${c.slug}.html" data-pic="${i?c.image:'assets/crane.webp'}" data-summary="${c.short}" class="${i?'':'chosen'}"><span>${n(i)}</span><strong>${c.name}</strong>${icon('upRight')}</a>`).join('')}</div>
  </div></section>`;
}
function workshop(){
  return `<section class="workshop">
    <img class="workshop-img" src="assets/mill.webp" alt="Обработка стальной детали" loading="lazy">
    <div class="wrap"><div class="workshop-text">
      <p class="eyebrow">Сделано в России</p><h2>Собственное<br>производство</h2>
      <p>Проектируем палубные краны, спускоподъёмные устройства и катера под задачи конкретного судна. Согласуем с верфью компоновку, точки крепления и программу испытаний.</p>
      ${button('О производстве','manufacturing.html','outline')}
    </div></div>${lines()}
  </section>`;
}
function sectors(){
  return `<section class="section wrap sectors"><div class="home-heading">
   <h2>Отраслевые решения</h2>${arrows('sectors',['Предыдущая отрасль','Следующая отрасль'])}</div>
   <div class="sector-track">${industries.map(item=>`<a href="industry-${item.slug}.html"><img loading="lazy" src="${item.image}" alt=""><h3>${item.name}</h3>${icon('upRight')}</a>`).join('')}</div>
   ${link('Все отрасли','industries.html')}</section>`;
}
function featured(){
  const p=projects[0];
  return `<section class="feature"><div class="wrap section">
    <div class="feature-caption"><p class="eyebrow">Демонстрационный проект</p>
    <h2>${p.name}</h2><p>Как разместить кран, чтобы принимать груз с обоих бортов и сохранить свободную площадь палубы для контейнеров.</p>
    ${button('Изучить проект','project-'+p.slug+'.html','navy')} ${link('Все проекты','projects.html')}</div>
    <figure class="technical">
     <img loading="lazy" src="assets/catalog/crane.svg" alt="Условная схема палубного крана">
     <figcaption><span>Палубный кран</span><span>Схема без масштаба</span></figcaption>
    </figure>
    </div></section>`;
}
function company(){
  return `<section class="wrap section company"><img src="assets/crew.webp" alt="Специалист в порту, визуализация" loading="lazy">
   <div><p class="eyebrow">О компании</p><h2>Инженеры ПМР</h2>
   <p>Помогаем верфям и судовладельцам выбрать оборудование для нового судна или модернизировать действующее. После ввода в эксплуатацию обслуживаем технику и поставляем комплектующие.</p>
   <div>${link('О компании','about.html')}${link('Сервис','service.html')}${link('Запасные части','spare-parts.html')}</div></div>
  </section>
  <section class="wrap journal">${sectionHead('Новости и материалы','Все материалы','news.html')}
   <div>${news.map(a=>`<a href="news-${a.slug}.html"><img src="${a.image}" loading="lazy" alt=""><p class="eyebrow">${a.tag}</p><h3>${a.name}</h3></a>`).join('')}</div>
  </section>`;
}
export function home(){
  return {file:'index.html',title:'Оборудование для флота и портов',description:'Морской инжиниринг ПМР. Подбор и поставка судового оборудования, производство в России, техническое обслуживание и запасные части.',style:'home',script:'home',html:cover()+collection()+workshop()+sectors()+featured()+company()};
}
