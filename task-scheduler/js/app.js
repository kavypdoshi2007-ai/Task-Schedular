/* ── app.js ──
   Main application controller.
   Wires together: StorageService, Algorithm, UI, AlertsService.
*/

const App = (() => {
  let tasks = [];

  /* ── Bootstrap ── */
  function init() {
    tasks = StorageService.load();
    render();

    // Enter-key shortcut on task input
    document.getElementById('taskName').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addTask();
    });
  }

  /* ── Add a new task ── */
  function addTask() {
    const { name, importance, dueDate, dueTime } = UI.getFormValues();

    if (!name) {
      document.getElementById('taskName').focus();
      UI.showToast('⚠️ Please fill in the task name.', false);
      return;
    }

    const task = Algorithm.buildTask(name, importance, dueDate, dueTime);

    tasks.push(task);
    tasks = Algorithm.sortByRank(tasks);

    persist();
    render();
    UI.resetForm();

    if (AlertsService.isEnabled()) AlertsService.schedule(task);

    UI.showToast('✓ Task added to matrix.', true);
  }

  /* ── Mark top-priority task as done ── */
  function completeTop() {
    if (tasks.length === 0) {
      UI.showToast('No tasks to complete.', false);
      return;
    }
    const top = tasks.shift();
    AlertsService.cancel(top.id);
    persist();
    render();
    UI.showToast(`✓ Completed: "${top.name}"`, true);
  }

  /* ── Delete a specific task ── */
  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    AlertsService.cancel(id);
    persist();
    render();
  }

  /* ── Internal helpers ── */
  function persist() {
    StorageService.save(tasks);
  }

  function render() {
    UI.renderTasks(tasks, deleteTask);
  }

  return { init, addTask, completeTop, deleteTask };
})();

/* Expose HTML inline handlers */
function addTask()     { App.addTask(); }
function completeTop() { App.completeTop(); }

/* Start the app */
document.addEventListener('DOMContentLoaded', () => App.init());
