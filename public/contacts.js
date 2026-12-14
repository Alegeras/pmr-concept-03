(() => {
  const request = document.querySelector('#request');
  const fields = request.elements;
  const panel = request.closest('.rq-panel');
  const controls = request.querySelector('.rq-fields');
  const done = document.querySelector('#request-success');
  const remove = document.querySelector('#remove-file');
  const filename = document.querySelector('#rq-filename');
  const prompt = filename.textContent;
  const subject = (new URLSearchParams(location.search).get('topic') || '').trim().slice(0, 180);
  const required = {
    name: 'Укажите имя.',
    email: 'Укажите электронную почту.',
    message: 'Опишите задачу.',
    consent: 'Подтвердите согласие на проверку данных.'
  };

  function fileError(file) {
    if (!file) return '';
    const types = {
      txt: 'text/plain', pdf: 'application/pdf', doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg'
    };
    const extension = file.name.match(/\.([a-z]+)$/i)?.[1]?.toLowerCase();
    if (!Object.hasOwn(types, extension) || (file.type && file.type !== 'application/octet-stream' && file.type !== types[extension])) {
      return 'Выберите файл в одном из указанных форматов.';
    }
    if (!file.size) return 'Файл пуст. Выберите другой файл.';
    if (file.size > 10 * 1024 * 1024) return 'Размер файла превышает 10 МБ.';
    return '';
  }

  function errorFor(input) {
    const value = input.value.trim();
    if (input.required && (input.validity.valueMissing || !value)) return required[input.name];
    if (input.name === 'attachment') return fileError(input.files[0]);
    if (input.name === 'email' && (input.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(value))) {
      return 'Проверьте адрес, например name@example.com.';
    }
    if (input.name === 'phone' && value && (!/^\+?[\d\s()–-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, '')))) {
      return 'Укажите номер из 7–15 цифр или оставьте поле пустым.';
    }
    return '';
  }

  function validate(input) {
    const error = errorFor(input);
    document.getElementById(input.name + '-error').textContent = error;
    if (error) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !error;
  }

  function reflectFile() {
    const file = fields.attachment.files[0];
    filename.textContent = file?.name || prompt;
    remove.hidden = !file;
    validate(fields.attachment);
  }

  fields.attachment.addEventListener('change', reflectFile);
  remove.addEventListener('click', () => {
    fields.attachment.value = '';
    reflectFile();
    fields.attachment.focus();
  });
  request.addEventListener('input', ({target}) => {
    if (target.hasAttribute('aria-invalid')) validate(target);
  });
  request.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = [...request.querySelectorAll('input, textarea')].filter(input => !validate(input));
    if (invalid.length) {
      invalid[0].focus({preventScroll:true});
      invalid[0].scrollIntoView({block:'center'});
      return;
    }
    request.reset();
    reflectFile();
    controls.hidden = true;
    done.hidden = false;
    done.focus({preventScroll:true});
    panel.scrollIntoView({block:'nearest'});
  });
  document.querySelector('#new-request').addEventListener('click', () => {
    done.hidden = true;
    controls.hidden = false;
    fields.direction.focus({preventScroll:true});
    request.scrollIntoView({block:'start'});
  });

  // Все поля недоступны, пока не установлен локальный обработчик submit.
  request.querySelector('fieldset').disabled = false;
  if (subject) {
    fields.topic.value = subject;
    const topic = subject.toLowerCase();
    const choice = [
      [/документ|сертификат|реестр/, 'Документация'],
      [/запасн|запчаст|комплектующ/, 'Запасные части'],
      [/обслужив|сервис|ремонт/, 'Сервисное обслуживание'],
      [/произво|изготов|локализ/, 'Собственное производство']
    ].find(([re]) => re.test(topic));
    if (choice) fields.direction.value = choice[1];
    request.scrollIntoView({block:'start', behavior:'instant'});
  }
})();
