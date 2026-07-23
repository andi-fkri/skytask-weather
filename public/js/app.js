const API_BASE = '';
let authToken = localStorage.getItem('skytask_token') || null;
let currentUser = JSON.parse(localStorage.getItem('skytask_user') || 'null');
let tasks = [];
let activeFilter = 'all';

document.addEventListener('DOMContentLoaded', () => {
  if (authToken && currentUser) {
    showDashboard();
  } else {
    showAuth();
  }
});

function switchAuthTab(tab) {
  document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
  document.getElementById('tabRegister').classList.toggle('active', tab === 'register');
  document.getElementById('loginForm').classList.toggle('active', tab === 'login');
  document.getElementById('registerForm').classList.toggle('active', tab === 'register');
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const alertEl = document.getElementById('loginAlert');

  alertEl.classList.add('hidden');

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      alertEl.textContent = data.message || 'Login failed';
      alertEl.classList.remove('hidden');
      return;
    }

    authToken = data.data.token;
    currentUser = data.data.user;
    localStorage.setItem('skytask_token', authToken);
    localStorage.setItem('skytask_user', JSON.stringify(currentUser));

    showDashboard();
  } catch (err) {
    alertEl.textContent = 'Server error during login.';
    alertEl.classList.remove('hidden');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const alertEl = document.getElementById('registerAlert');

  alertEl.classList.add('hidden');

  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      alertEl.textContent = data.message || 'Registration failed';
      alertEl.classList.remove('hidden');
      return;
    }

    // Auto login after register
    document.getElementById('loginEmail').value = email;
    document.getElementById('loginPassword').value = password;
    switchAuthTab('login');
    alert('Account created! Please login now.');
  } catch (err) {
    alertEl.textContent = 'Server error during registration.';
    alertEl.classList.remove('hidden');
  }
}

async function handleLogout() {
  if (authToken) {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
    } catch {}
  }
  authToken = null;
  currentUser = null;
  localStorage.removeItem('skytask_token');
  localStorage.removeItem('skytask_user');
  showAuth();
}

function showAuth() {
  document.getElementById('authContainer').classList.remove('hidden');
  document.getElementById('dashboardContainer').classList.add('hidden');
}

function showDashboard() {
  document.getElementById('authContainer').classList.add('hidden');
  document.getElementById('dashboardContainer').classList.remove('hidden');
  document.getElementById('userEmailDisplay').textContent = currentUser?.email || '';
  fetchTasks();
}

async function fetchTasks() {
  try {
    const res = await fetch(`${API_BASE}/tasks`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    const data = await res.json();

    if (res.status === 401) {
      handleLogout();
      return;
    }

    if (data.success) {
      tasks = data.data || [];
      renderTasks();
    }
  } catch (err) {
    console.error('Error fetching tasks:', err);
  }
}

function renderTasks() {
  const grid = document.getElementById('tasksGrid');
  const empty = document.getElementById('emptyState');
  const search = document.getElementById('taskSearchInput').value.toLowerCase();

  let filtered = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(search) || task.city.toLowerCase().includes(search);
    if (activeFilter === 'pending') return matchesSearch && !task.isDone;
    if (activeFilter === 'completed') return matchesSearch && task.isDone;
    return matchesSearch;
  });

  // Update Stats
  document.getElementById('statTotal').textContent = tasks.length;
  document.getElementById('statPending').textContent = tasks.filter(t => !t.isDone).length;
  document.getElementById('statCompleted').textContent = tasks.filter(t => t.isDone).length;

  grid.innerHTML = '';

  if (filtered.length === 0) {
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
    filtered.forEach(task => {
      grid.appendChild(createTaskCard(task));
    });
  }
}

function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = `task-card glass-panel ${task.isDone ? 'completed' : ''}`;

  let weatherHtml = '';
  if (task.weatherInfo) {
    const w = task.weatherInfo;
    weatherHtml = `
      <div class="weather-badge">
        <div class="weather-info-left">
          <span class="weather-city">📍 ${escapeHtml(w.city || task.city)}</span>
          <span class="weather-cond">${escapeHtml(w.condition || 'Weather Ready')} • Wind ${w.windSpeedKmh || 0} km/h</span>
        </div>
        <span class="weather-temp">${w.temperatureCelsius !== undefined ? w.temperatureCelsius + '°C' : '--°C'}</span>
      </div>
    `;
  } else {
    weatherHtml = `
      <div class="weather-badge">
        <span class="weather-none">📍 ${escapeHtml(task.city)} (Weather data unavailable)</span>
      </div>
    `;
  }

  card.innerHTML = `
    <div class="task-header">
      <div class="task-title">${escapeHtml(task.title)}</div>
    </div>
    ${weatherHtml}
    <div class="task-footer">
      <span style="font-size: 0.75rem; color: #94a3b8;">Created: ${new Date(task.createdAt).toLocaleDateString()}</span>
      <div class="task-actions">
        <button class="btn btn-sm ${task.isDone ? 'btn-toggle active' : 'btn-toggle'}" onclick="toggleTask('${task.id}', ${!task.isDone})">
          ${task.isDone ? '↩️ Mark Pending' : '✅ Complete'}
        </button>
        <button class="btn btn-sm btn-delete" onclick="deleteTask('${task.id}')">🗑️ Delete</button>
      </div>
    </div>
  `;

  return card;
}

function openTaskModal() {
  document.getElementById('taskId').value = '';
  document.getElementById('taskTitleInput').value = '';
  document.getElementById('taskCityInput').value = '';
  document.getElementById('taskFormAlert').classList.add('hidden');
  document.getElementById('taskModal').classList.remove('hidden');
}

function closeTaskModal() {
  document.getElementById('taskModal').classList.add('hidden');
}

async function handleSaveTask(e) {
  e.preventDefault();
  const title = document.getElementById('taskTitleInput').value;
  const city = document.getElementById('taskCityInput').value;
  const alertEl = document.getElementById('taskFormAlert');

  alertEl.classList.add('hidden');

  try {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ title, city })
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      alertEl.textContent = data.message || 'Failed to create task';
      alertEl.classList.remove('hidden');
      return;
    }

    closeTaskModal();
    fetchTasks();
  } catch (err) {
    alertEl.textContent = 'Server error creating task';
    alertEl.classList.remove('hidden');
  }
}

async function toggleTask(id, isDone) {
  try {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ isDone })
    });

    if (res.ok) {
      fetchTasks();
    }
  } catch (err) {
    console.error('Error toggling task:', err);
  }
}

async function deleteTask(id) {
  if (!confirm('Are you sure you want to delete this task?')) return;

  try {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (res.ok) {
      fetchTasks();
    }
  } catch (err) {
    console.error('Error deleting task:', err);
  }
}

function filterTasks() {
  renderTasks();
}

function setFilter(filter, btn) {
  activeFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTasks();
}

function escapeHtml(text) {
  if (!text) return '';
  return text.replace(/[&<>"']/g, function(m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
  });
}
