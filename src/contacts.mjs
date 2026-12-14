import { crumbs, icon, link } from './ui.mjs';

const directions = [
  'Подбор оборудования', 'Собственное производство', 'Сервисное обслуживание',
  'Запасные части', 'Документация', 'Другой вопрос'
];

function field(name, label, type, limit, required = false) {
  return `<div class="rq-field">
    <label for="rq-${name}">${label}${required ? ' *' : ''}</label>
    <input id="rq-${name}" name="${name}" type="${type}" maxlength="${limit}" ${required ? 'required' : ''}
      aria-describedby="${name}-error">
    <span class="rq-error" id="${name}-error"></span>
  </div>`;
}

function form() {
  return `<section class="rq-panel" aria-label="Обратная связь">
    <form id="request" autocomplete="off" novalidate aria-labelledby="request-title" aria-describedby="request-demo" tabindex="-1">
      <div class="rq-fields">
      <h2 id="request-title">Оставить заявку</h2>
      <p class="rq-description" id="request-demo">Демонстрационная форма. Используйте тестовые данные. Заявка и файл останутся в браузере без отправки.</p>
      <noscript><p>Для локальной проверки полей включите JavaScript.</p></noscript>
      <fieldset disabled>
        <div class="rq-field">
          <label for="rq-direction">Направление обращения</label>
          <div class="rq-dropdown">
            <select id="rq-direction" name="direction">${directions.map(n => `<option>${n}</option>`).join('')}</select>
            ${icon('down')}
          </div>
        </div>
        ${field('topic', 'Тема', 'text', 180)}
        <div class="rq-grid">
          ${field('name', 'Имя', 'text', 100, true)}
          ${field('company', 'Компания', 'text', 150)}
          ${field('email', 'Электронная почта', 'email', 150, true)}
          ${field('phone', 'Телефон', 'tel', 40)}
        </div>
        <div class="rq-field">
          <label for="rq-message">Текст запроса *</label>
          <textarea rows="4" name="message" id="rq-message" required maxlength="3000"
            placeholder="Опишите задачу, условия работы и требования к оборудованию" aria-describedby="message-error"></textarea>
          <span class="rq-error" id="message-error"></span>
        </div>
        <div class="rq-file">
          <div>
            <label>
              ${icon('attach')}<span id="rq-filename">Прикрепить техническое задание</span>
              <input type="file" name="attachment" accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png"
                aria-describedby="rq-file-hint attachment-error">
            </label>
            <button type="button" id="remove-file" aria-label="Убрать файл" hidden>${icon('close')}</button>
          </div>
          <small id="rq-file-hint">PDF, DOC, DOCX, XLS, XLSX, TXT, JPG или PNG до 10 МБ</small>
          <span class="rq-error" id="attachment-error" role="alert"></span>
          <a class="co-source" href="brief.txt" download>Скачать шаблон запроса в TXT ${icon('download')}</a>
        </div>
        <div class="rq-consent">
          <input type="checkbox" name="consent" id="rq-consent" required aria-describedby="consent-error">
          <div>
            <label for="rq-consent">Я соглашаюсь на локальную проверку введённых данных в демонстрационной форме. *</label>
            <a href="privacy.html" target="_blank" rel="noopener">Условия обработки данных ${icon('upRight')}</a>
            <span class="rq-error" id="consent-error"></span>
          </div>
        </div>
        <div class="rq-action">
          <button type="submit" class="btn navy">Проверить заявку ${icon('arrow')}</button>
          <small>* Обязательные поля</small>
        </div>
      </fieldset>
      </div>
    <div id="request-success" hidden role="status" tabindex="-1">
      ${icon('check')}
      <h2>Заявка проверена</h2>
      <p>Поля заполнены корректно. Демо завершено, форма очищена. Данные и файл никуда не отправлены.</p>
      <button class="btn navy" id="new-request" type="button">Заполнить ещё раз ${icon('arrow')}</button>
    </div>
    </form>
  </section>`;
}

function contacts() {
  return {
    file: 'contacts.html', title: 'Контакты', noCta: true, script: 'contacts', style: 'contacts',
    description: 'Телефон, электронная почта, адрес и реквизиты ООО «Палфингер Марин Рус» в Санкт-Петербурге. Демонстрационная форма обращения.',
    html: `<div class="wrap co-wrap">
      ${crumbs([['Контакты']])}
      <div class="co-grid">
        <section class="co-details">
          <h1>Контакты</h1>
          <p>ООО «Палфингер Марин Рус»</p>
          <address>
            <a href="tel:+78123863419">+7 (812) 386-34-19</a>
            <a href="mailto:d.beleznev@palfinger.com">d.beleznev@palfinger.com</a>
          </address>
          <a class="co-jump text-link" href="#request">Перейти к заявке ${icon('down')}</a>
          <img src="assets/hall.webp" width="1000" height="600" alt="Визуализация интерьера с логотипом ПМР">
          <h2>Офис в Санкт-Петербурге</h2>
          <p>196158, Санкт-Петербург, Пулковское шоссе, д. 40, к. 4, лит. Д, офис Д5042</p>
          <p class="co-fine">Время визита уточните по телефону.</p>
          <details>
            <summary>Реквизиты компании ${icon('plus')}</summary>
            <dl>
              <dt>ОГРН</dt><dd>1187847186339</dd>
              <dt>ИНН</dt><dd>7810733560</dd>
              <dt>КПП</dt><dd>781001001</dd>
            </dl>
          </details>
          <a class="co-source" href="https://anosudprom.ru/palfinger-marin-rus/" target="_blank" rel="noopener">Карточка компании в «Судпроме» ${icon('upRight')}</a>
        </section>
        ${form()}
      </div>
    </div>`
  };
}

function privacy() {
  return {
    file: 'privacy.html', title: 'Конфиденциальность', style: 'contacts', noCta: true,
    description: 'Как работает локальная проверка демонстрационной заявки ПМР и какие материалы использованы для иллюстрации сайта.',
    html: `<div class="wrap co-wrap">
      ${crumbs([['Конфиденциальность']])}
      <article class="co-policy">
        <h1>Конфиденциальность</h1>
        <div>
          <h2>Данные в форме</h2>
          <p>Это интерактивная демонстрация сайта ПМР. Используйте вымышленные контактные данные и тестовые файлы. Не указывайте персональные сведения или конфиденциальную информацию о проектах.</p>
          <p>Проверка проходит в вашем браузере. Страница проверяет обязательные поля, формат контактов, тип и размер вложения. Скрипт формы не читает содержимое файла, не передаёт заявку на сервер и не записывает её в хранилище браузера. После успешной проверки поля очищаются.</p>
          <p>Ссылки на телефон и электронную почту открывают соответствующие приложения на устройстве. Эти каналы связи работают отдельно от демонстрационной формы.</p>
        </div>
        <div id="demo">
          <h2>Материалы демоверсии</h2>
          <p>Фотографии и визуализации показывают типичные морские и инженерные задачи. Часть изображений создана с помощью генеративного ИИ. Суда, оборудование, производственные помещения и офисы на иллюстрациях не следует считать реальными объектами или проектами ПМР.</p>
          <p>В каталоге использованы примеры из корпоративной галереи PALFINGER и открытых материалов производителя. Условные схемы даны без масштаба. Наличие модели в каталоге не подтверждает её поставку или производство компанией.</p>
          <p>Сюжеты раздела «Проекты» вымышлены. Материалы в разделе новостей показывают возможные темы технических публикаций.</p>
        </div>
        ${link('Контакты ПМР', 'contacts.html')}
      </article>
    </div>`
  };
}

export function contactPages() {
  return [contacts(), privacy()];
}
