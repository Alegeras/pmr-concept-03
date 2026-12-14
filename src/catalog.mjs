import { categories, industries } from './data.mjs';
import { button, crumbs, hero, icon, link } from './ui.mjs';

const categoryFor = slug => categories.find(c => c.slug === slug);
const categoryURL = slug => `category-${slug}.html`;
const equipmentURL = slug => `equipment-${slug}.html`;
const catalog = ['Каталог оборудования', 'catalog.html'];
const topicURL = text => 'contacts.html?topic=' + encodeURIComponent(text) + '#request';

// Числовые характеристики шести примеров взяты из предоставленного каталога Concept 02.
// Для остальных вариантов в каталоге описан только принцип компоновки.
const items = [
  {
    slug: 'ptm-600', category: 'deck-cranes', name: 'PTM 600', scheme: 'crane',
    type: 'Телескопический палубный кран',
    description: 'Кран перемещает судовые запасы и оборудование между причалом и палубой. Гидроцилиндр меняет угол подъёма стрелы, а выдвижная секция позволяет подвести груз к нужной точке.',
    brief: 'Для каждой точки приёма груза укажите массу груза и расстояние до оси крана. Это позволит сравнить рабочие вылеты с грузовой диаграммой.',
    specs: [['Вылет стрелы', '7,5–17,5 м'], ['Диаметр основания', '1 095 мм'], ['Масса крана', '5,3–6,3 т']],
    source: 'PALFINGER MARINE, Telescopic Boom Cranes'
  },
  {
    slug: 'psec', category: 'launch-recovery', name: 'PSEC', scheme: 'slipway',
    type: 'Кормовой слип с выдвижной люлькой',
    description: 'Слип служит для спуска катера и приёма его на борт. Стальная люлька принимает катер за кормой судна. Ролики направляют корпус, а гидропривод перемещает люльку по рельсам на палубу.',
    brief: 'Для проверки совместимости потребуются чертёж кормовой части судна и обводы корпуса катера с указанием его массы в рабочем состоянии.',
    specs: [['Рабочая нагрузка', 'до 5 т'], ['Угол наклона', 'до 15°'], ['Привод люльки', 'Гидравлический']],
    source: 'PALFINGER MARINE, Shipboard Slipway Systems, 04/2025, с. 22'
  },
  {
    slug: 'ff-1200', category: 'lifesaving', name: 'FF 1200', scheme: 'enclosed',
    type: 'Шлюпка свободного падения',
    description: 'Закрытая шлюпка предназначена для эвакуации персонала с морских платформ. После схода с направляющих корпус входит в воду носом.',
    brief: 'При подборе рассматривают число мест, высоту установки, тип направляющих и совместимость со спусковым устройством.',
    specs: [['Вместимость', '70 человек'], ['Длина', '16,7 м'], ['Ширина', '3,9 м']],
    source: 'PALFINGER MARINE, Free-Fall Lifeboats',
    applications: ['offshore', 'oil-gas']
  },
  {
    slug: 'deck-winch', category: 'winches', name: 'Грузовая лебёдка', scheme: 'winch',
    type: 'Один канатный барабан',
    description: 'Для работы с одной грузовой линией привод и барабан устанавливают на общей раме. Такая компоновка позволяет заранее определить положение механизма относительно направляющих блоков.',
    brief: 'Для расчёта нужны тяговое усилие, длина и диаметр каната, частота циклов и схема запасовки.',
    specs: [['Число барабанов', 'Один'], ['Монтаж', 'На общей раме'], ['Назначение', 'Грузовые операции']]
  },
  {
    slug: 'gangway', category: 'gangways', name: 'Сходный трап', scheme: 'gangway',
    type: 'Переход между бортом и причалом',
    description: 'Трап связывает бортовую площадку с причалом. Один конец опирается на судовой шарнир, другой перемещается на роликах при изменении положения судна.',
    brief: 'Укажите разницу высот между палубой и причалом, предполагаемый пассажиропоток и доступное место для хранения трапа.',
    specs: [['Конструкция', 'Односекционная'], ['Судовая опора', 'Шарнирная'], ['Береговая опора', 'Роликовая']],
    applications: ['passenger', 'ports']
  },
  {
    slug: 'tender', category: 'special-boats', name: 'Служебный катер', scheme: 'tender',
    type: 'Закрытая рубка для перевозки персонала',
    description: 'Катер доставляет специалистов и инструмент от причала к рейдовым судам. Закрытая рубка защищает экипаж и пассажиров на переходе.',
    brief: 'Опишите маршрут, численность экипажа, количество пассажиров и условия пересадки на обслуживаемое судно.',
    specs: [['Рубка', 'Закрытая'], ['Назначение', 'Доставка персонала'], ['Базирование', 'У причала']]
  },
  {
    slug: 'grab-crane', category: 'port-equipment', name: 'Грейферный кран', scheme: 'grab',
    type: 'Перевалка навалочных грузов',
    description: 'Кран переносит навалочный груз между трюмом и приёмным бункером. Сменный грейфер позволяет учитывать плотность и фракцию материала.',
    brief: 'Для подбора нужны тип и свойства груза, требуемая производительность и схема движения материала от борта до склада.',
    specs: [['Грузозахватный орган', 'Грейфер'], ['Установка', 'Портал'], ['Зона работы', 'Судно и причал']]
  },
  {
    slug: 'hydraulic-unit', category: 'other', name: 'Гидростанция', scheme: 'power',
    type: 'Питание гидроприводов',
    description: 'Насосный агрегат подаёт рабочую жидкость к палубным механизмам. Бак, насос и электродвигатель на общей раме образуют единый монтажный блок.',
    brief: 'Укажите потребителей, режим их одновременной работы, расход жидкости и доступные параметры электросети.',
    specs: [['Привод насоса', 'Электрический'], ['Компоновка', 'Общая рама'], ['Размещение', 'В машинном помещении']]
  },
  {
    slug: 'dkw-2500', category: 'deck-cranes', name: 'DKW 2500', scheme: 'lattice',
    type: 'Кран с решётчатой стрелой',
    description: 'Морской кран на поворотной колонне предназначен для грузовых операций на шельфе. Канатная система меняет угол подъёма решётчатой стрелы.',
    brief: 'Для подбора укажите требуемые нагрузки на каждом вылете и условия перегрузки. Максимальная грузоподъёмность и предельный вылет относятся к разным рабочим точкам.',
    specs: [['Максимальный вылет', '70 м'], ['Диаметр основания', '4 000 мм'], ['Максимальная грузоподъёмность', '150 т']],
    source: 'PALFINGER MARINE, Wire Luffing Lattice Boom Cranes',
    applications: ['offshore', 'oil-gas']
  },
  {
    slug: 'pqbs-tdp', category: 'launch-recovery', name: 'PQBS-T-D-P', scheme: 'rollers',
    type: 'Кормовой слип с приводными роликами',
    description: 'Направляющие и поворотные блоки роликов принимают катер на выдвижную люльку. На палубе предусмотрено место для стоянки второго катера.',
    brief: 'Для проверки размещения двух катеров понадобятся их габариты, чертежи корпусов и план свободного пространства за кормовым проёмом.',
    specs: [['Рабочая нагрузка', 'до 12 т'], ['Угол наклона', 'до 12°'], ['Привод роликов', 'Гидравлический']],
    source: 'PALFINGER MARINE, Shipboard Slipway Systems, 04/2025, с. 12'
  },
  {
    slug: 'ctl-57', category: 'lifesaving', name: 'CTL 57', scheme: 'double-hull',
    type: 'Тендерная спасательная шлюпка',
    description: 'Шлюпка перевозит пассажиров между круизным судном и берегом. Два корпуса катамарана обеспечивают устойчивость. Шлюпку также используют для эвакуации.',
    brief: 'Уточните вместимость для каждого режима, размеры места хранения на борту и параметры судовой шлюпбалки.',
    specs: [['Длина', '17,5 м'], ['Ширина', '5,7 м'], ['Высота', '4,2 м']],
    source: 'PALFINGER MARINE, Partially Enclosed Lifeboats and Tender Boats',
    applications: ['passenger', 'merchant', 'government']
  },
  {
    slug: 'mooring-winch', category: 'winches', name: 'Швартовная лебёдка', scheme: 'double',
    type: 'Два барабана для работы со швартовами',
    description: 'Два барабана на общей раме позволяют разместить две швартовные линии на одном участке палубы. Положение барабанов увязывают с расположением клюзов.',
    brief: 'Подготовьте схему проводки швартовов, данные о канатах и перечень режимов работы каждой линии.',
    specs: [['Число барабанов', 'Два'], ['Назначение', 'Швартовка'], ['Установка', 'Палубная']]
  },
  {
    slug: 'telescopic-gangway', category: 'gangways', name: 'Телескопический трап', scheme: 'telescopic',
    type: 'Переход на морской объект',
    description: 'Выдвижная секция меняет длину перехода между судном и приёмной площадкой. В сложенном виде трап занимает меньше места на палубе.',
    brief: 'Понадобятся диапазон высот и расстояний до площадки, параметры перемещений судна и требуемая ширина прохода.',
    specs: [['Конструкция', 'Телескопическая'], ['Назначение', 'Переход персонала'], ['Монтаж', 'Судовая опора']],
    applications: ['offshore', 'wind']
  },
  {
    slug: 'workboat', category: 'special-boats', name: 'Рабочий катер', scheme: 'launch',
    type: 'Открытая палуба с грузовой стрелой',
    description: 'Открытая кормовая площадка предназначена для обслуживания морских хозяйств и причалов. Стрела помогает перемещать инструмент и оснастку между катером и площадкой.',
    brief: 'Для выбора компоновки укажите размеры и массу груза, район эксплуатации и требования к размещению персонала.',
    specs: [['Палуба', 'Открытая кормовая'], ['Оснастка', 'Грузовая стрела'], ['Назначение', 'Обслуживание объектов']]
  },
  {
    slug: 'quay-crane', category: 'port-equipment', name: 'Портальный кран', scheme: 'quay',
    type: 'Перевалка штучных грузов',
    description: 'Поворотная стрела с крюковой подвеской обслуживает судно у причала. Под порталом остаётся пространство для движения транспорта вдоль грузового фронта.',
    brief: 'Укажите габариты судов, расстояние до дальней стенки трюма и ограничения береговой инфраструктуры.',
    specs: [['Подвеска', 'Крюковая'], ['Установка', 'Портал'], ['Зона работы', 'Причальный фронт']]
  },
  {
    slug: 'filter-unit', category: 'other', name: 'Блок фильтрации', scheme: 'filter',
    type: 'Очистка рабочей жидкости',
    description: 'Общий коллектор объединяет несколько фильтров гидравлической системы. Блочное исполнение упрощает компоновку системы в машинном помещении.',
    brief: 'Для подбора нужны марка жидкости, расход, условия размещения и требования изготовителя к чистоте рабочей среды.',
    specs: [['Среда', 'Гидравлическая жидкость'], ['Компоновка', 'Общий коллектор'], ['Размещение', 'Машинное помещение']]
  }
];

export const products = items.map(item => {
  const category = categoryFor(item.category);
  return {
    ...item,
    applications: item.applications ?? category.applications,
    image: item.source ? `assets/catalog/${item.slug}.webp` : category.image,
    drawing: `assets/catalog/${item.scheme}.svg`
  };
});

function card(product, searchable = false) {
  const {slug, category, name, type, image, drawing, source, applications} = product;
  const text = [name, type, categoryFor(category).name, source, ...product.specs.flat()].join(' ');
  const filters = searchable
    ? ` data-category="${category}" data-industries="${applications.join(' ')}" data-index="${text}"` : '';
  return `<a class="cat-card" href="${equipmentURL(slug)}"${filters}>
    <span class="cat-image">
      <img src="${image}" alt="" loading="lazy">
      ${searchable ? `<img hidden src="${drawing}" alt="" loading="lazy">` : ''}
    </span>
    <div class="cat-caption">
      <span class="cat-kicker">${source ? 'PALFINGER MARINE' : 'Демо-компоновка'}</span>
      <h3>${name}</h3>
      <span class="cat-type">${type}</span>
      ${icon('upRight')}
    </div>
  </a>`;
}

function categoryList(list) {
  return `<div class="cat-sections">${list.map((c, i) => `
    <a href="${categoryURL(c.slug)}">
      <span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      ${c.name}${icon('upRight')}
    </a>`).join('')}</div>`;
}

function industryLinks(slugs) {
  return `<div class="cat-industries">${industries.filter(i => slugs.includes(i.slug)).map(i =>
    link(i.name, `industry-${i.slug}.html`)).join('')}</div>`;
}

const usefulLinks = `<div class="cat-useful">
  ${link('Сервисное обслуживание', 'service.html')}
  ${link('Запасные части', 'spare-parts.html')}
</div>`;

function options(items) {
  return items.map(x => `<option value="${x.slug}">${x.name}</option>`).join('');
}

function catalogPage() {
  const title = catalog[0];
  const description = 'Палубные механизмы, катера и портовая техника. В каталоге собраны примеры моделей и демонстрационные компоновки.';
  return {
    file: catalog[1], title, description,
    html: hero(title, description, 'assets/crane.webp') + `
    <section class="wrap cat-browser" aria-label="Подбор оборудования" data-catalog>
      <form class="cat-filters" role="search" aria-label="Поиск по оборудованию" action="catalog.html">
        <label><span>Поиск</span><span class="cat-control">${icon('search')}
          <input type="search" name="q" maxlength="120" placeholder="Название или модель" autocomplete="off">
        </span></label>
        <label><span>Тип оборудования</span><span class="cat-control">
          <select name="category"><option value="">Все категории</option>${options(categories)}</select>${icon('down')}
        </span></label>
        <label><span>Отрасль</span><span class="cat-control">
          <select name="industry"><option value="">Все отрасли</option>${options(industries)}</select>${icon('down')}
        </span></label>
        <button type="reset">${icon('close')} Сбросить</button>
      </form>
      <div class="cat-toolbar">
        <div class="cat-feedback"><span role="status" aria-live="polite"></span>
          <a data-category-link href="catalog.html" hidden>О категории ${icon('upRight')}</a>
        </div>
        <div role="group" aria-label="Вид оборудования" class="cat-switch">
          <button type="button" aria-pressed="true" data-view="images">Фото</button>
          <button type="button" aria-pressed="false" data-view="drawings">Схемы</button>
        </div>
      </div>
      <div class="cat-grid">${products.map(p => card(p, true)).join('')}</div>
      <div class="cat-empty" hidden>
        <h2>Оборудование не найдено</h2>
        <p>Проверьте название модели или выберите другую отрасль.</p>
        <button type="button" data-clear>Показать всё оборудование ${icon('arrow')}</button>
      </div>
      <nav class="cat-pages" aria-label="Страницы каталога" hidden></nav>
    </section>
    <section class="cat-surface"><div class="wrap section">
      <h2>Категории оборудования</h2>
      ${categoryList(categories)}
      ${usefulLinks}
    </div></section>`
  };
}

function categoryPage(c) {
  const matches = products.filter(p => p.category === c.slug);
  const uses = [...new Set(matches.flatMap(p => p.applications))];
  return {
    file: categoryURL(c.slug), title: c.name, description: c.description,
    html: hero(c.name, c.description, c.image, [catalog]) + `
      <section class="wrap section cat-category">
        <div class="cat-row">
          <h2>${matches.some(p => p.source) ? 'Модели' : 'Варианты исполнения'}</h2>
          ${link('Весь каталог', catalog[1])}
        </div>
        <div class="cat-pair">${matches.map(p => card(p)).join('')}</div>
      </section>
      <section class="cat-surface"><div class="wrap section cat-category-info">
        <div><h2>Области применения</h2>${industryLinks(uses)}</div>
        <div><h2>Сопровождение</h2>${usefulLinks}</div>
      </div></section>`
  };
}

function gallery(p) {
  const industry = industries.find(i => i.slug === p.applications[0]);
  const media = [
    {src: p.image, alt: p.source ? `${p.name} · ${p.type}` : `${categoryFor(p.category).name} · Пример оборудования категории`},
    {src: p.drawing, alt: 'Условная схема типа оборудования, без масштаба'},
    {src: industry.image, alt: `Пример отрасли применения · ${industry.name}`}
  ];
  return `<div class="cat-gallery" data-gallery>
    <button class="cat-stage" type="button" aria-label="Увеличить изображение">
      <img src="${media[0].src}" alt="${media[0].alt}" fetchpriority="high">
      <span>${icon('zoom')}</span>
    </button>
    <div class="cat-thumbs">
      ${media.map(({src, alt}, i) => `
        <button type="button" aria-pressed="${i === 0}">
          <img src="${src}" alt="${alt}">
        </button>`).join('')}
      <span class="cat-gallery-count" aria-hidden="true">01 / 03</span>
    </div>
    <p class="cat-legend" aria-live="polite">${media[0].alt}</p>
    <dialog class="cat-dialog" aria-label="Галерея оборудования">
      <button type="button" class="cat-close" aria-label="Закрыть галерею" autofocus>${icon('close')}</button>
      <img src="${media[0].src}" alt="${media[0].alt}">
      <div>
        <button type="button" data-step="-1" aria-label="Предыдущее изображение">${icon('back')}</button>
        <p aria-live="polite">${media[0].alt}</p>
        <button type="button" data-step="1" aria-label="Следующее изображение">${icon('arrow')}</button>
      </div>
    </dialog>
  </div>`;
}

function details(p) {
  const panels = [
    ['specs', 'Характеристики', `
      <table class="cat-specs" aria-label="Характеристики оборудования"><tbody>
        ${p.specs.map(([key, value]) => `<tr><th scope="row">${key}</th><td>${value}</td></tr>`).join('')}
      </tbody></table>
      <p class="cat-note">${p.source ? `Данные модели из каталога ${p.source}. Для заказа уточните параметры конкретного исполнения.` : 'Представлена демонстрационная компоновка. Рабочие параметры определяются по техническому заданию.'}</p>`],
    ['use', 'Применение', `
      <p>${p.brief}</p>
      ${industryLinks(p.applications)}`],
    ['documents', 'Документация', `
      <h3>Чертежи и сертификаты</h3>
      <p>Для запроса габаритного чертежа, паспорта и сертификатов укажите исполнение оборудования и требования классификационного общества.</p>
      <div class="cat-files">
        <a href="brief.txt" download="PMR-brief.txt">${icon('download')} Шаблон технического запроса <span>TXT</span></a>
        <a href="${p.drawing}" download>${icon('download')} Условная схема без масштаба <span>SVG</span></a>
      </div>
      ${link('Запросить документы', topicURL(`Документация для ${p.name}`))}`]
  ];
  return `<section class="cat-details" data-product-tabs>
    <div role="tablist" aria-label="Сведения об оборудовании">
      ${panels.map(([key, label], i) => `
        <button type="button" role="tab" id="cat-tab-${key}" aria-controls="cat-${key}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${label}</button>`).join('')}
    </div>
    ${panels.map(([key, , content], i) => `<div role="tabpanel" id="cat-${key}" aria-labelledby="cat-tab-${key}" tabindex="0" ${i ? 'hidden' : ''}>${content}</div>`).join('')}
  </section>`;
}

function equipmentPage(p) {
  const c = categoryFor(p.category);
  const related = products.filter(x => x.slug !== p.slug && x.category === c.slug);
  const relatedByIndustry = products.find(x => x.category !== c.slug && x.applications.some(i => p.applications.includes(i)));
  if (relatedByIndustry) related.push(relatedByIndustry);
  return {
    file: equipmentURL(p.slug), title: `${p.name} — ${p.type}`, description: p.description,
    html: `<div class="wrap cat-product">
      ${crumbs([catalog, [c.name, categoryURL(c.slug)], [p.name]])}
      <article class="cat-model">
        ${gallery(p)}
        <div class="cat-summary">
          <p class="eyebrow">${p.source ? 'PALFINGER MARINE' : 'Демо-компоновка'}</p>
          <h1>${p.name}</h1>
          <p class="lead">${p.type}</p>
          <p>${p.description}</p>
          ${button('Запросить предложение', topicURL(`Коммерческое предложение · ${p.name}`))}
        </div>
      </article>
      <div class="cat-data">
        ${details(p)}
        <aside><h3>Сервис и комплектующие</h3>${usefulLinks}</aside>
      </div>
    </div>
    <section class="cat-surface"><div class="wrap section">
      <div class="cat-row">
        <h2>Связанное оборудование</h2>
        ${link('Весь каталог', catalog[1])}
      </div>
      <div class="cat-pair">${related.map(x => card(x)).join('')}</div>
    </div></section>`
  };
}

export function catalogPages() {
  return [catalogPage(), ...categories.map(categoryPage), ...products.map(equipmentPage)]
    .map(page => ({...page, style: 'catalog', script: 'catalog'}));
}
