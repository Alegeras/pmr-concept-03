import {categories,industries} from './data.mjs';
import {icon,lines,bow,link,button,esc} from './ui.mjs';

const menu=[
  ['Оборудование','catalog.html',categories.map(c=>[c.name,'category-'+c.slug+'.html']),'Каталог оборудования','crane'],
  ['Отрасли','industries.html',industries.map(i=>[i.name,'industry-'+i.slug+'.html']),'Отраслевые решения','sea'],
  ['Производство','manufacturing.html'],
  ['Сервис','service.html',[['Сервисное обслуживание','service.html'],['Запасные части','spare-parts.html']]],
  ['О компании','about.html',[['О компании','about.html'],['Проекты','projects.html'],['Новости и материалы','news.html']]],
  ['Контакты','contacts.html']
];
const list = (items) => items.map(([name,href])=>`<a href="${href}">${name}</a>`).join('');
const logo = `<a class="brand" href="index.html" aria-label="ПМР — главная"><img width="564" height="276" alt="ПМР" src="assets/logo.png"></a>`;
export const phone=`<a class="contact-phone" href="tel:+78123863419">+7 (812) 386-34-19</a>`;
const contactButton=`<a class="enquire" href="contacts.html#request">Оставить заявку ${icon('upRight')}</a>`;
export function searchForm(id){
  return `<form action="search.html" role="search" class="search-form">${icon('search')}<input id="${id}" type="search" autocomplete="off" name="q" placeholder="Например, палубный кран" maxlength="128" aria-label="Поисковый запрос" required><button type="submit" class="btn navy">Найти ${icon('arrow')}</button></form>`;
}
function header(page){
  const item=([name,href,children,heading,image],i)=>{
    const current=(page===href||children?.some(([,h])=>h===page)||(!i&&page.startsWith('equipment-')))?' current':'';
    if(!children) return `<a class="main-nav-link${current}" href="${href}">${name}</a>`;
    const body=heading?`<div class="wrap mega-inner"><div><p class="eyebrow">${name}</p><a class="mega-title" href="${href}">${heading} ${icon('arrow')}</a></div>
        <div class="mega-grid">${list(children)}</div><img src="assets/${image}.webp" alt="" loading="lazy"></div>`:list(children);
    return `<div class="nav-group ${heading?'wide':''}"><button type="button" class="main-nav-link${current}" data-nav="drop-${i}" aria-controls="drop-${i}" aria-expanded="false">${name}${icon('down')}</button><div class="nav-panel" id="drop-${i}" hidden>${body}</div></div>`;
  };
  return `<a class="skip" href="#main">К содержанию</a>
  <header class="mast"><div class="wrap mast-inner">
    ${logo}<nav class="main-nav" aria-label="Основная навигация">${menu.map(item).join('')}</nav>
    <div class="tools"><button type="button" aria-label="Поиск по сайту" data-nav="find" aria-controls="find" aria-expanded="false">${icon('search')}</button>
      ${contactButton}<button type="button" class="burger" data-nav="mobile" aria-controls="mobile" aria-label="Меню" aria-expanded="false">${icon('menu')}${icon('close')}</button>
    </div>
    <section id="find" class="nav-panel" hidden aria-label="Поиск по сайту"><div class="wrap">
      <div class="search-top"><h2>Поиск по сайту</h2><button aria-label="Закрыть поиск" data-close>${icon('close')}</button></div>
      ${searchForm('quick-search')}<p>${list([['Краны','category-deck-cranes.html'],['Сервис','service.html'],['Запасные части','spare-parts.html']])}</p>
    </div></section>
    <nav id="mobile" class="nav-panel" aria-label="Мобильная навигация" hidden><div class="wrap">
    ${menu.map(([n,h,k,title])=>k?`<details><summary>${n}${icon('plus')}</summary>${title?`<a href="${h}">${title}</a>`:''}${list(k)}</details>`:`<a href="${h}">${n}</a>`).join('')}
    ${contactButton}${phone}</div></nav>
  </div></header><div class="veil" hidden></div>`;
}
function footer(cta){
  return `${cta?`<section class="inquiry"><div class="wrap"><div><p class="eyebrow">Связаться с нами</p><h2>Обсудим ваш проект</h2></div>${button('Оставить заявку','contacts.html#request')}</div>${bow()}${lines()}</section>`:''}
  <footer class="footer"><div class="wrap"><div class="footer-map">
    <div>${logo}<p>Судовое оборудование,<br>производство и сервис</p>${phone}<p>Санкт-Петербург</p></div>
    <div><h3>ПМР</h3>${list([...menu.slice(1,4),['Запасные части','spare-parts.html'],...menu[4][2],menu[5]])}</div>
    <div><h3><a href="catalog.html">Оборудование</a></h3>${list(menu[0][2])}</div>
    <div><h3><a href="industries.html">Отрасли</a></h3>${list(menu[1][2])}</div>
  </div>
  <div class="credits"><span>© ПМР, 2026</span><a href="privacy.html">Конфиденциальность</a><a href="privacy.html#demo">Демоверсия. Фотографии и проекты носят иллюстративный характер</a><a href="#top">Наверх ${icon('up')}</a></div></div></footer>`;
}
export function layout({file,title,description,html,style='',script='',noCta}){
  return `<!doctype html>
<html lang="ru" id="top"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#06243e">
<title>${esc(title)} — ПМР</title><meta name="description" content="${esc(description)}">
<link rel="icon" href="assets/symbol.png"><link rel="preload" href="assets/fonts/SourceSerif4.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="main.css">${style?`<link rel="stylesheet" href="${style}.css">`:''}
<script src="main.js" defer></script>${script?`<script src="${script}.js" defer></script>`:''}
</head><body>${header(file)}<main id="main">${html}</main>${footer(!noCta)}</body></html>`;
}
