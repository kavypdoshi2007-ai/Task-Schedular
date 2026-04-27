/* ── ui.js ──
   All DOM rendering and UI helper functions.
   Depends on: algorithm.js
*/

const UI = (() => {

  /* ── Importance slider ── */
  function updateImp(value) {
    document.getElementById('impVal').textContent = `${value}/10`;
    document.getElementById('algoBadge').textContent =
      `Impact ${value} + Deadline Urgency = Calculated Rank`;
  }

  function addImp() {
    const slider = document.getElementById('importance');
    if (+slider.value < 10) {
      slider.value = +slider.value + 1;
      updateImp(slider.value);
    }
  }

  /* ── Date formatting ── */
  function formatDate(dateStr, timeStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr + (timeStr ? 'T' + timeStr : 'T00:00'));
    const datePart = date.toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
    const timePart = timeStr
      ? ' ' + date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      : '';
    return datePart + timePart;
  }

  /* ── HTML escape ── */
  function escHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ── Render the task list ── */
  function renderTasks(tasks, onDelete) {
    const list = document.getElementById('taskList');
    const emptyEl = document.getElementById('emptyState');
    const countEl = document.getElementById('nodesCount');

    countEl.textContent = `${tasks.length} Node${tasks.length !== 1 ? 's' : ''}`;

    // FIX: Only remove actual task nodes, leave the empty state alone!
    const existingTasks = list.querySelectorAll('.task-item');
    existingTasks.forEach(item => item.remove());

    if (tasks.length === 0) {
      emptyEl.style.display = 'flex';
      return;
    }

    emptyEl.style.display = 'none';

    tasks.forEach((task, i) => {
      const div = document.createElement('div');
      const pClass = Algorithm.priorityClass(task.rank);
      div.className = `task-item ${pClass}`;

      div.innerHTML = `
        <span class="task-rank">#${i + 1}</span>
        <div class="task-info">
          <div class="task-name">${escHtml(task.name)}</div>
          <div class="task-meta">
            <span>📅 ${formatDate(task.dueDate, task.dueTime)}</span>
            <span>Urgency: ${task.urgency}/10</span>
          </div>
        </div>
        <div class="task-badges">
          <span class="badge badge-importance">Impact ${task.importance}</span>
          <span class="badge badge-rank">Rank ${task.rank}</span>
        </div>
        <button class="btn-delete" title="Remove task" data-id="${task.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/>
          </svg>
        </button>
      `;

      div.querySelector('.btn-delete').addEventListener('click', () => onDelete(task.id));
      list.appendChild(div);
    });
  }

  /* ── Toast notifications ── */
  let toastTimeout;

  function showToast(message, success = true, duration = 3000) { // <-- Added duration parameter
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    clearTimeout(toastTimeout);

    const el = document.createElement('div');
    el.className = 'toast';
    el.style.borderColor = success ? 'var(--accent)' : 'var(--danger)';
    el.textContent = message;
    document.body.appendChild(el);

    // Change this line:
    toastTimeout = setTimeout(() => el.remove(), duration); // <-- Added duration here
  }

  /* ── Reset the plan form ── */
  function resetForm() {
    document.getElementById('taskName').value = '';
    document.getElementById('dueDate').value = '';
    document.getElementById('dueTime').value = '';
    document.getElementById('importance').value = 5;
    updateImp(5);
  }

  /* ── Read form values ── */
  function getFormValues() {
    return {
      name: document.getElementById('taskName').value.trim(),
      importance: +document.getElementById('importance').value,
      dueDate: document.getElementById('dueDate').value,
      dueTime: document.getElementById('dueTime').value,
    };
  }

  return {
    updateImp,
    addImp,
    renderTasks,
    showToast,
    resetForm,
    getFormValues,
  };
})();

/* Expose helpers called inline from HTML */
function updateImp(v) { UI.updateImp(v); }
function addImp() { UI.addImp(); }
