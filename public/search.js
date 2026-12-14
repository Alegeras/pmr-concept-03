(() => {
  const field=document.querySelector('#site-search');
  const results=document.querySelector('#results');
  const items = [...results.querySelectorAll('a')];
  const clean = s=>s.toLowerCase().replaceAll('ё','е').replace(/[-—–‐‑\s]+/g,' ').trim();
  const index=items.map(a=>[a,clean(a.querySelector('h2').textContent),clean(a.querySelector('p').textContent)]);
  function show(){
    const query=clean(field.value).replace(/запчаст(и|ей|ь)/g,'запасные части').replace(/^спу$/,'спускоподъемные устройства');
    const words=query.split(' ');
    const found=index.filter(([,a,b])=>words.every(w=>a.includes(w)||b.includes(w))||(a+' '+b).replaceAll(' ','').includes(query.replaceAll(' ','')));
    const score=t=>t===query?3:t.startsWith(query)?2:t.includes(query)?1:0;
    found.sort((a,b)=>score(b[1])-score(a[1]));
    results.replaceChildren(...found.map(([item])=>item));
    document.querySelector('.no-results').hidden=found.length>0;
    document.querySelector('.search-count').textContent=(query?'Найдено страниц — ':'Все разделы · ')+found.length;
  }
  field.value=new URLSearchParams(location.search).get('q')?.slice(0,128)||'';
  field.addEventListener('input',show);
  show();
})();
