(() => {
  const panelButtons = document.querySelectorAll('[data-nav]');
  const mast = document.querySelector('.mast');
  const veil = document.querySelector('.veil');
  let active;
  function closePanel(restore=false){
    if (!active) return;
    document.getElementById(active.dataset.nav).hidden = true;
    active.setAttribute('aria-expanded','false');
    document.documentElement.classList.remove('locked');
    veil.hidden = true;
    if (restore) active.focus({preventScroll:true});
    active = null;
  }
  panelButtons.forEach(trigger => trigger.addEventListener('click', () => {
    const same = active === trigger;
    closePanel();
    if (same) return;
    active = trigger;
    const id = trigger.dataset.nav;
    const panel = document.getElementById(id);
    trigger.setAttribute('aria-expanded','true');
    panel.hidden = veil.hidden = false;
    document.documentElement.classList.add('locked');
    if(id==='find') document.querySelector('#quick-search').focus();
  }));
  document.querySelector('[data-close]').onclick = () => closePanel(true);
  veil.onclick = () => closePanel(true);
  document.addEventListener('keydown', e => {
    if (!active) return;
    if (e.key==='Escape') closePanel(true);
    if (e.key!=='Tab' || !active) return;
    const panel = document.getElementById(active.dataset.nav);
    const focusable = [active,...[...panel.querySelectorAll('a,button,input,summary')].filter(el=>el.offsetWidth)];
    const idx = focusable.indexOf(document.activeElement);
    const next = idx+(e.shiftKey?-1:1);
    if(next<0||next>=focusable.length) { closePanel(true); return; }
    e.preventDefault();
    focusable[next].focus();
  });
  mast.addEventListener('click', e=> { if (e.target.closest('a')) closePanel() });
  matchMedia('(max-width:1080px)').addEventListener('change',()=>closePanel());
  window.addEventListener('pageshow', () => closePanel());
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const waves = Array.from(document.querySelectorAll('.waterlines'));
  let frame;
  function draw(){
    frame = null;
    waves.forEach(el => {
      const area=el.parentElement.getBoundingClientRect();
      if(area.top>innerHeight || area.bottom<0 || reduced.matches){
        if(reduced.matches) el.style.transform = '';
        return;
      }
      const offset = Math.min(1,Math.max(0, -area.top / area.height));
      const entering = Math.max(0,area.top / innerHeight);
      el.style.transformOrigin='bottom right';
      el.style.transform='scaleY('+ (1-entering*.2+offset*.32)+')';
    });
  }
  const schedule = ()=> { if(!frame) frame=requestAnimationFrame(draw) };
  addEventListener('scroll',schedule,{passive:true});
  reduced.addEventListener('change',schedule);
  draw();
})();
