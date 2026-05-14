const api = '/api/v1';
const state = {
  token: localStorage.getItem('taskManagementToken'),
  user: JSON.parse(localStorage.getItem('taskManagementUser') || 'null'),
  tasks: []
};

const loginPanel = document.querySelector('#loginPanel');
const appView = document.querySelector('#appView');
const loginForm = document.querySelector('#loginForm');
const taskForm = document.querySelector('#taskForm');
const loginFeedback = document.querySelector('#loginFeedback');
const taskFeedback = document.querySelector('#taskFeedback');
const taskBoard = document.querySelector('#taskBoard');
const userLabel = document.querySelector('#userLabel');
const logoutButton = document.querySelector('#logoutButton');

const columns = [
  { key: 'todo', label: 'A fazer' },
  { key: 'in_progress', label: 'Em andamento' },
  { key: 'done', label: 'Concluidas' },
  { key: 'archived', label: 'Arquivadas' }
];

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${state.token}`
  };
}

async function request(path, options = {}) {
  const response = await fetch(`${api}${path}`, options);

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error?.message || 'Erro ao processar requisicao.');
  }

  return payload;
}

function setSession(session) {
  state.token = session.token;
  state.user = session.user;
  localStorage.setItem('taskManagementToken', session.token);
  localStorage.setItem('taskManagementUser', JSON.stringify(session.user));
}

function clearSession() {
  state.token = null;
  state.user = null;
  state.tasks = [];
  localStorage.removeItem('taskManagementToken');
  localStorage.removeItem('taskManagementUser');
}

function renderSession() {
  const isLoggedIn = Boolean(state.token && state.user);
  loginPanel.classList.toggle('is-hidden', isLoggedIn);
  appView.classList.toggle('is-hidden', !isLoggedIn);

  if (isLoggedIn) {
    userLabel.textContent = `${state.user.name} (${state.user.role})`;
  }
}

function formatDueDate(value) {
  if (!value) {
    return 'Sem prazo';
  }

  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(value));
}

function priorityLabel(priority) {
  return {
    low: 'Baixa',
    medium: 'Media',
    high: 'Alta',
    urgent: 'Urgente'
  }[priority] || priority;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderMetrics() {
  document.querySelector('#totalTasks').textContent = state.tasks.length;
  document.querySelector('#openTasks').textContent = state.tasks.filter((task) => !['done', 'archived'].includes(task.status)).length;
  document.querySelector('#doneTasks').textContent = state.tasks.filter((task) => task.status === 'done').length;
}

function renderTasks() {
  renderMetrics();

  taskBoard.innerHTML = columns.map((column) => {
    const tasks = state.tasks.filter((task) => task.status === column.key);
    const cards = tasks.map((task) => `
      <article class="task-card">
        <h3>${escapeHtml(task.title)}</h3>
        <div class="task-meta">
          <span class="pill">${priorityLabel(task.priority)}</span>
          <span>${formatDueDate(task.dueDate)}</span>
        </div>
        <div class="task-actions">
          <select data-action="status" data-id="${task.id}">
            ${columns.map((item) => `<option value="${item.key}" ${item.key === task.status ? 'selected' : ''}>${item.label}</option>`).join('')}
          </select>
          <button class="danger" data-action="delete" data-id="${task.id}" type="button">Excluir</button>
        </div>
      </article>
    `).join('');

    return `
      <div class="column">
        <h2>${column.label}</h2>
        <div class="task-list">
          ${cards || '<div class="empty">Nenhuma tarefa</div>'}
        </div>
      </div>
    `;
  }).join('');
}

async function loadTasks() {
  const payload = await request('/tasks', {
    headers: authHeaders()
  });
  state.tasks = payload.data;
  renderTasks();
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginFeedback.textContent = 'Entrando...';

  try {
    const session = await request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: document.querySelector('#email').value,
        password: document.querySelector('#password').value
      })
    });

    setSession(session);
    renderSession();
    await loadTasks();
    loginFeedback.textContent = '';
  } catch (error) {
    loginFeedback.textContent = error.message;
  }
});

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  taskFeedback.textContent = 'Criando tarefa...';

  const dueDate = document.querySelector('#taskDueDate').value;

  try {
    await request('/tasks', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        title: document.querySelector('#taskTitle').value,
        priority: document.querySelector('#taskPriority').value,
        dueDate: dueDate ? new Date(`${dueDate}T12:00:00`).toISOString() : null,
        ownerId: state.user.id
      })
    });

    taskForm.reset();
    document.querySelector('#taskPriority').value = 'medium';
    taskFeedback.textContent = '';
    await loadTasks();
  } catch (error) {
    taskFeedback.textContent = error.message;
  }
});

taskBoard.addEventListener('change', async (event) => {
  if (event.target.dataset.action !== 'status') {
    return;
  }

  await request(`/tasks/${event.target.dataset.id}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify({ status: event.target.value })
  });
  await loadTasks();
});

taskBoard.addEventListener('click', async (event) => {
  if (event.target.dataset.action !== 'delete') {
    return;
  }

  await request(`/tasks/${event.target.dataset.id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  await loadTasks();
});

logoutButton.addEventListener('click', () => {
  clearSession();
  renderSession();
});

renderSession();
if (state.token) {
  loadTasks().catch(() => {
    clearSession();
    renderSession();
  });
}
