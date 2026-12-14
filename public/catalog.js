(() => {
  function catalog(root) {
    const form = root.querySelector('.cat-filters');
    const {q, category, industry} = form.elements;
    const cards = [...root.querySelectorAll('.cat-card')];
    const pages = root.querySelector('.cat-pages');
    const categoryLink = root.querySelector('[data-category-link]');
    const views = [...root.querySelectorAll('[data-view]')];
    const size = 8;
    const normalize = value => value.toLowerCase().replaceAll('ё', 'е').replace(/[\s‑–—-]+/g, '');
    const corpus = cards.map(card => normalize(card.dataset.index));
    let mode = 'images';
    let page = 1;

    function urlFor(number) {
      const url = new URL(location.href);
      url.search = '';
      for (const field of [q, category, industry]) {
        if (field.value.trim()) url.searchParams.set(field.name, field.value.trim());
      }
      if (mode === 'drawings') url.searchParams.set('view', mode);
      if (number > 1) url.searchParams.set('page', number);
      return url;
    }

    function update(historyMethod) {
      const query = normalize(q.value);
      const results = cards.filter(({dataset}, index) =>
        (!category.value || dataset.category === category.value) &&
        (!industry.value || dataset.industries.split(' ').includes(industry.value)) &&
        corpus[index].includes(query)
      );
      const count = Math.ceil(results.length / size);
      page = Math.max(1, Math.min(count, page));
      const visible = results.slice((page - 1) * size, page * size);
      cards.forEach(card => {
        card.hidden = !visible.includes(card);
        const [photo, drawing] = card.querySelectorAll('img');
        photo.hidden = mode === 'drawings';
        drawing.hidden = !photo.hidden;
      });
      views.forEach(button => button.setAttribute('aria-pressed', button.dataset.view === mode));
      root.querySelector('[role=status]').textContent = 'Найдено ' + results.length + ' из ' + cards.length;
      categoryLink.hidden = !category.value;
      if (category.value) categoryLink.href = 'category-' + category.value + '.html';
      root.querySelector('.cat-empty').hidden = results.length !== 0;
      pages.replaceChildren();
      pages.hidden = count < 2;
      for (let i = 1; i <= count; i++) {
        const a = document.createElement('a');
        a.href = urlFor(i);
        a.textContent = i;
        a.setAttribute('aria-label', 'Страница ' + i);
        if (i === page) a.setAttribute('aria-current', 'page');
        a.addEventListener('click', event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
          event.preventDefault();
          if (i === page) return;
          page = i;
          update('pushState');
          visibleResult();
        });
        pages.append(a);
      }
      const url = urlFor(page);
      if (historyMethod && location.href !== url.href && location.protocol !== 'file:') {
        history[historyMethod](null, '', url);
      }
    }

    function visibleResult() {
      const first = root.querySelector('.cat-card:not([hidden])');
      first?.focus({preventScroll: true});
      root.querySelector('.cat-toolbar').scrollIntoView({block: 'start'});
    }

    function restore() {
      const params = new URLSearchParams(location.search);
      page = Number.parseInt(params.get('page'), 10) || 1;
      mode = params.get('view') === 'drawings' ? 'drawings' : 'images';
      q.value = (params.get('q') || '').slice(0, q.maxLength);
      for (const field of [category, industry]) {
        field.value = params.get(field.name) || '';
        if (field.selectedIndex < 0) field.selectedIndex = 0;
      }
      update();
    }

    [category, industry].forEach(field => field.addEventListener('change', () => {
      page = 1;
      update('pushState');
    }));
    q.addEventListener('input', () => {
      page = 1;
      update('replaceState');
    });
    views.forEach(button => button.addEventListener('click', () => {
      mode = button.dataset.view;
      update('replaceState');
    }));
    form.addEventListener('submit', event => {
      event.preventDefault();
      update('replaceState');
      visibleResult();
    });
    form.addEventListener('reset', event => {
      event.preventDefault();
      q.value = category.value = industry.value = '';
      page = 1;
      update('pushState');
    });
    root.querySelector('[data-clear]').addEventListener('click', () => {
      form.reset();
      visibleResult();
    });
    window.addEventListener('popstate', restore);
    restore();
  }

  function details(root) {
    const tabs = [...root.querySelectorAll('[role=tab]')];
    function select(active) {
      tabs.forEach(tab => {
        tab.setAttribute('aria-selected', tab === active);
        tab.tabIndex = tab === active ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = tab !== active;
      });
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', event => {
        const target = {Home: 0, End: tabs.length - 1, ArrowLeft: i - 1, ArrowRight: i + 1}[event.key];
        if (target === undefined) return;
        event.preventDefault();
        const next = tabs[(target + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  }

  function gallery(root) {
    const dialog = root.querySelector('dialog');
    const stage = root.querySelector('.cat-stage');
    const thumbs = [...root.querySelectorAll('.cat-thumbs button')];
    let index = 0;

    function show(i) {
      index = (i + thumbs.length) % thumbs.length;
      const {src, alt} = thumbs[index].querySelector('img');
      for (const img of [stage.querySelector('img'), dialog.querySelector('img')]) {
        img.src = src;
        img.alt = alt;
      }
      thumbs.forEach((thumb, n) => thumb.setAttribute('aria-pressed', n === index));
      root.querySelector('.cat-gallery-count').textContent =
        String(index + 1).padStart(2, '0') + ' / ' + String(thumbs.length).padStart(2, '0');
      root.querySelector('.cat-legend').textContent = dialog.querySelector('p').textContent = alt;
    }

    stage.addEventListener('click', () => dialog.showModal());
    thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => show(i)));
    dialog.querySelector('.cat-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.querySelectorAll('[data-step]').forEach(button => {
      button.addEventListener('click', () => show(index + Number(button.dataset.step)));
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') show(index - 1);
      if (event.key === 'ArrowRight') show(index + 1);
    });
  }

  document.querySelectorAll('[data-catalog]').forEach(catalog);
  document.querySelectorAll('[data-product-tabs]').forEach(details);
  document.querySelectorAll('[data-gallery]').forEach(gallery);
})();
