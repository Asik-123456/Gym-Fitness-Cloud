const api = '/api/trainings';
const grid = document.querySelector('#training-grid');
const template = document.querySelector('#training-card');
const search = document.querySelector('#search-training');
const count = document.querySelector('#training-count');
const state = document.querySelector('#catalog-state');
const notice = document.querySelector('#notice');
const retry = document.querySelector('#retry-load');
const add = document.querySelector('#add-training');

const editor = document.querySelector('#training-dialog');
const form = document.querySelector('#training-form');
const formTitle = document.querySelector('#form-title');
const formStatus = document.querySelector('#form-status');
const save = document.querySelector('#save-training');
const nameField = form.elements.namedItem('name');
const durationField = form.elements.namedItem('duration_minutes');
const descriptionField = form.elements.namedItem('description');
const fields = [nameField, durationField, descriptionField];

const deletion = document.querySelector('#delete-dialog');
const deleteDescription = document.querySelector('#delete-description');
const deleteStatus = document.querySelector('#delete-status');
const confirmDelete = document.querySelector('#confirm-delete');

let trainings = [];
let loaded = false;
let editingId = null;
let deletingId = null;

async function request(path, method = 'GET', body) {
  const options = { method, cache: 'no-store' };
  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }
  const response = await fetch(path, options);
  if (!response.ok) {
    const messages = {
      400: 'Проверьте данные тренировки.',
      404: 'Тренировка не найдена. Обновите список.',
      503: 'База данных временно недоступна. Попробуйте позже.',
    };
    throw new Error(messages[response.status] ?? 'Сервер не смог выполнить запрос. Попробуйте ещё раз.');
  }
  return response.json();
}

function showNotice(element, message = '', tone = '') {
  element.textContent = message;
  element.dataset.tone = tone;
  element.hidden = !message;
}

function showFailure(element, error) {
  let message = error.message;
  if (error instanceof TypeError) {
    message = 'Не удалось связаться с сервером. Проверьте подключение.';
  } else if (error instanceof SyntaxError) {
    message = 'Сервер вернул некорректный ответ. Попробуйте ещё раз.';
  }
  showNotice(element, message, 'error');
}

function renderTrainings() {
  if (!loaded) return;
  const term = search.value.trim().toLocaleLowerCase('ru');
  const matches = trainings.filter(training => training.name.toLocaleLowerCase('ru').includes(term));
  count.textContent = term ? `Найдено: ${matches.length} из ${trainings.length}` : `Всего: ${trainings.length}`;
  state.textContent = trainings.length ? 'По этому названию ничего не найдено.' : 'Тренировок пока нет. Добавьте первую.';
  state.hidden = matches.length > 0;

  grid.replaceChildren(...matches.map(training => {
    const card = template.content.firstElementChild.cloneNode(true);
    const photo = card.querySelector('img');
    if (!/йога|растяж/i.test(training.name)) {
      const cardio = /кардио/i.test(training.name);
      photo.src = cardio ? '/images/cardio.jpg' : '/images/strength.jpg';
      photo.classList.toggle('strength-photo', !cardio);
    }
    card.querySelector('h3').textContent = training.name;
    card.querySelector('.duration').textContent = `${training.duration_minutes} мин`;
    card.querySelector('.card-content > p').textContent = training.description;
    card.querySelector('.edit-training').addEventListener('click', () => openEditor(training));
    card.querySelector('.delete-training').addEventListener('click', () => openDelete(training));
    return card;
  }));
}

async function loadTrainings() {
  loaded = false;
  add.disabled = true;
  retry.hidden = true;
  state.dataset.tone = '';
  state.hidden = false;
  state.textContent = 'Загрузка тренировок…';
  grid.setAttribute('aria-busy', 'true');
  try {
    trainings = await request(api);
    loaded = true;
    add.disabled = false;
    renderTrainings();
  } catch (error) {
    showFailure(state, error);
    retry.hidden = false;
  } finally {
    grid.setAttribute('aria-busy', 'false');
  }
}

function setFieldError(field, message = '') {
  const error = document.getElementById(field.getAttribute('aria-describedby'));
  error.textContent = message;
  error.hidden = !message;
  field.setAttribute('aria-invalid', String(Boolean(message)));
}

function openEditor(training) {
  editingId = training?.id ?? null;
  form.reset();
  fields.forEach(field => setFieldError(field));
  showNotice(formStatus);
  formTitle.textContent = training ? 'Редактирование тренировки' : 'Новая тренировка';
  if (training) {
    nameField.value = training.name;
    durationField.value = training.duration_minutes;
    descriptionField.value = training.description;
  }
  editor.showModal();
}

function openDelete(training) {
  deletingId = training.id;
  deleteDescription.textContent = `«${training.name}» будет удалена из каталога.`;
  showNotice(deleteStatus);
  deletion.showModal();
}

function setBusy(dialog, busy) {
  dialog.setAttribute('aria-busy', String(busy));
  dialog.querySelectorAll('button').forEach(button => { button.disabled = busy; });
}

for (const dialog of [editor, deletion]) {
  dialog.querySelectorAll('[data-dismiss]').forEach(button => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('cancel', event => {
    if (dialog.getAttribute('aria-busy') === 'true') event.preventDefault();
  });
}

for (const field of fields) field.addEventListener('input', () => setFieldError(field));
add.addEventListener('click', () => openEditor());
search.addEventListener('input', renderTrainings);
retry.addEventListener('click', loadTrainings);

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (save.disabled) return;
  showNotice(formStatus);
  const payload = {
    name: nameField.value.trim(),
    duration_minutes: durationField.valueAsNumber,
    description: descriptionField.value.trim(),
  };
  setFieldError(nameField, payload.name ? '' : 'Введите название.');
  setFieldError(durationField, Number.isInteger(payload.duration_minutes) && durationField.validity.valid
    ? '' : 'Введите целое число от 1 до 2147483647.');
  setFieldError(descriptionField, payload.description ? '' : 'Введите описание.');
  const invalidField = fields.find(field => field.getAttribute('aria-invalid') === 'true');
  if (invalidField) {
    invalidField.focus();
    return;
  }

  const id = editingId;
  setBusy(editor, true);
  showNotice(formStatus, 'Сохранение…');
  try {
    const saved = await request(id === null ? api : `${api}/${id}`, id === null ? 'POST' : 'PUT', payload);
    trainings = id === null ? [...trainings, saved] : trainings.map(row => row.id === id ? saved : row);
    if (id === null) search.value = '';
    editor.close();
    renderTrainings();
    add.focus({ preventScroll: true });
    showNotice(notice, id === null ? 'Тренировка добавлена.' : 'Тренировка обновлена.', 'success');
  } catch (error) {
    showFailure(formStatus, error);
  } finally {
    setBusy(editor, false);
  }
});

confirmDelete.addEventListener('click', async () => {
  if (confirmDelete.disabled) return;
  const id = deletingId;
  setBusy(deletion, true);
  showNotice(deleteStatus, 'Удаление…');
  try {
    await request(`${api}/${id}`, 'DELETE');
    trainings = trainings.filter(row => row.id !== id);
    deletion.close();
    renderTrainings();
    add.focus({ preventScroll: true });
    showNotice(notice, 'Тренировка удалена.', 'success');
  } catch (error) {
    showFailure(deleteStatus, error);
  } finally {
    setBusy(deletion, false);
  }
});

loadTrainings();
