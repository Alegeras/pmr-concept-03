(() => {
  const cover = document.querySelector('.cover');
  const photos = [...cover.querySelectorAll('.cover-images img')];
  const text = cover.querySelector('.cover-text');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current=0;
  function slide(step){
    current=(current+step+photos.length)%photos.length;
    photos.forEach((photo,i)=>{
      photo.classList.toggle('visible',i===current);
      photo.setAttribute('aria-hidden',i!==current);
    });
    const data=photos[current].dataset;
    const [a,b]=data.title.split('|');
    text.querySelector('.eyebrow').textContent=data.tag;
    text.querySelector('h1').replaceChildren(a,document.createElement('br'),b);
    text.querySelector('.cover-summary').textContent=data.desc;
    const btn=text.querySelector('a');
    btn.href=data.url;
    btn.firstChild.textContent=data.action;
    if(!reduced.matches) text.animate([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
    cover.querySelector('.folio span').textContent='0'+(current+1);
    cover.querySelector('.meter i').style.width=(current+1)*100/photos.length+'%';
  }
  const track=document.querySelector('.sector-track');
  function advance(step){
    const distance = track.children[1].offsetLeft-track.children[0].offsetLeft;
    const max = track.scrollWidth-track.clientWidth;
    const left = step===1 && track.scrollLeft>=max-2 ? 0 :
      step===-1 && track.scrollLeft<=2 ? max : track.scrollLeft + step*distance;
    track.scrollTo({left,behavior:reduced.matches?'auto':'smooth'});
  }
  document.querySelectorAll('[data-move]').forEach(btn=>btn.addEventListener('click',()=>{
    const move=btn.parentNode.dataset.group==='cover'?slide:advance;
    move(Number(btn.dataset.move));
  }));
  cover.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight')slide(1);
    if(e.key==='ArrowLeft')slide(-1);
  });
  let origin;
  cover.addEventListener('touchstart',e=>origin=e.touches.length===1 ? e.touches[0] : null,{passive:true});
  cover.addEventListener('touchend', e=>{
    if(!origin) return;
    const delta=origin.clientX-e.changedTouches[0].clientX;
    if(Math.abs(delta)>55 && Math.abs(delta)>Math.abs(e.changedTouches[0].clientY-origin.clientY)*1.6) slide(Math.sign(delta));
    origin = null;
  });
  const imageLink=document.querySelector('.exhibit-photo');
  const choices=[...document.querySelectorAll('[data-pic]')];
  choices.forEach((item,index)=>{
    const preview=()=>{
      if(matchMedia('(max-width:760px)').matches) return;
      choices.forEach(link=>link.classList.toggle('chosen',link===item));
      const img=imageLink.querySelector('img');
      if(img.getAttribute('src')===item.dataset.pic) return;
      img.src=item.dataset.pic;
      img.alt=item.querySelector('strong').textContent;
      imageLink.setAttribute('aria-label',img.alt);
      imageLink.href=item.href;
      imageLink.nextElementSibling.querySelector('span').textContent='0'+(index+1)+' / 08';
      imageLink.nextElementSibling.querySelector('p').textContent=item.dataset.summary;
      if(!reduced.matches) img.animate([{opacity:.6},{opacity:1}],{duration:340});
    };
    item.addEventListener('pointerenter',preview);
    item.addEventListener('focus',preview);
  });
})();
