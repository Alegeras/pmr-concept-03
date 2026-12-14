export const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const paths = {
  arrow:'M2 12H21M14 5l7 7-7 7', back:'M22 12H3m7-7-7 7 7 7',
  upRight:'M5 19 19 5M6 5H19V18', up:'M12 22V2m-7 7 7-7 7 7',
  plus:'M4 12h16M12 4v16', minus:'M4 12h16', down:'m5 9 7 7 7-7', chevron:'m9 5 7 7-7 7',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5.5 5.5',
  download:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',
  close:'m5 5 14 14m0-14L5 19', check:'M3 13l6 6L21 5',
  menu:'M1 6h22M1 12h22M1 18h22', zoom:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5.5 5.5M7 10.5h7m-3.5-3.5v7',
  file:'M14 2H5v20h14V7l-5-5Zm0 0v6h5M9 12h6m-6 4h6',
  phone:'M7 3H4Q2 3 3 8q3 10 13 13 5 1 5-1v-5l-5-1-2 2q-4-2-6-6l2-2Z',
  attach:'M7 13l7-7c3-3 6 0 3 3l-8 8c-5 5-10-1-6-5l9-9c6-6 13 2 8 7L10 21',
};
export function icon(name) {
  if(!paths[name]) throw Error('Missing icon '+name)
  return `<svg class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
export function button(text,href,kind=''){
  return `<a class="btn ${kind}" href="${esc(href)}">${text}${icon('arrow')}</a>`;
}
export function link(text,href){
  return `<a class="text-link" href="${esc(href)}">${text}${icon('arrow')}</a>`;
}
export function crumbs(items){
  return `<nav class="crumbs" aria-label="Хлебные крошки"><a href="index.html">Главная</a>${items.map(([t,h])=>h?`<a href="${esc(h)}">${t}</a>`:`<span aria-current="page">${t}</span>`).join('')}</nav>`;
}
export function hero(title,description,image,parents=[]){
  return `<section class="inside-hero">${image?`<img src="${image}" alt="" fetchpriority="high">`:''}
   <div class="wrap">${crumbs([...parents,[title]])}
   <h1>${title}</h1>${description?`<p>${description}</p>`:''}</div>${lines()}</section>`;
}
// The fan of curves follows the sheer of the bow in the identity board.
export function lines(){
  return `<svg class="waterlines" aria-hidden="true" viewBox="0 0 1000 220" preserveAspectRatio="none" fill="none">
   ${Array.from({length:8},(_,i)=>`<path pathLength="100" d="M-12 ${215+i*3.1} C 520 ${218+i*1.6}, 650 ${6+i*13}, 1010 ${4+i*13}" stroke="currentColor" stroke-width="${i===7?3:1.15}" vector-effect="non-scaling-stroke" opacity="${.57+i*.059}"/>`).join('')}</svg>`;
}
export function bow(){
  return `<svg class="bow" viewBox="0 0 500 430" fill="currentColor" aria-hidden="true">
   <path d="M249 12h4l3 36h38v9l-38 2 3 44 66-2v15l-66 3 3 44 88 10 12 23 119 35-1 6-229-50-230 50v-6l119-35 11-23 89-10 3-44-66-3v-15l66 2 2-44-39-2v-9h39z"/>
   <path d="M250 202 33 256q68 84 39 160l178-34 180 34q-29-76 39-160z" opacity=".8"/>
   <path d="m250 202 219 54q-68 84-39 160l-180-34z" fill="#06243e" opacity=".55"/></svg>`;
}
