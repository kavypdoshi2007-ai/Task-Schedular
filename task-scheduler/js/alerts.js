/* ── alerts.js ──
   Browser notification scheduling for task deadlines.
   Depends on: ui.js (for showToast)
*/

const AlertsService = (() => {
  let enabled = false;
  const scheduledIds = new Map(); // taskId → timeoutId

  /* ── Parse dropdown value into minutes ── */
  function parseLeadMinutes(selectValue) {
    const val = selectValue.trim().toLowerCase();
    if (val.includes('m')) return parseInt(val);                              // "5m prior" → 5
    return parseInt(val) * 60; // "1h prior" → 60
  }

  /* ── Send native browser notification ── */
  function sendNativeNotification(title, body) {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      new Notification(title, { body: body });
    }
  }

  /* ── Request browser notification permission ── */
  async function requestPermission() {
    if (!('Notification' in window)) {
      UI.showToast('Browser does not support notifications.', false, 4000);
      return false;
    }
    if (Notification.permission === 'granted') return true;
    if (Notification.permission === 'denied') {
      UI.showToast('Notifications blocked. Allow them in browser settings.', false, 5000);
      return false;
    }
    const result = await Notification.requestPermission();
    if (result !== 'granted') {
      UI.showToast('Notification permission denied.', false, 4000);
      return false;
    }
    return true;
  }

  /* ── Toggle alerts on / off ── */
  async function toggle() {
    const btn = document.getElementById('enableBtn');

    if (!enabled) {
      const granted = await requestPermission();
      enabled = true;
      btn.textContent = 'Disable';
      btn.style.background = '#22c55e';

      UI.showToast('Alerts enabled.', true);

      // Fire a test notification immediately so user confirms it works
      if (granted) {
        setTimeout(function () {
          sendNativeNotification(
            'Task Scheduler - Alerts Active',
            'You will be notified before task deadlines.'
          );
        }, 500);
      }
    } else {
      enabled = false;
      cancelAll();
      btn.textContent = 'Enable';
      btn.style.background = '#6c63ff';
      UI.showToast('Alerts disabled.', false);
    }
  }

  function isEnabled() { return enabled; }

  /* ── Fire the actual alert ── */
  function fireAlert(task, leadMinutes) {
    var label = leadMinutes >= 60
      ? (leadMinutes / 60) + 'h'
      : leadMinutes + 'm';

    UI.showToast('Reminder: "' + task.name + '" due in ' + label + '!', true, 8000);
    sendNativeNotification(
      'Task Scheduler - Reminder',
      '"' + task.name + '" is due in ' + label + '.'
    );
  }

  /* ── Schedule an alert for a task ── */
  function schedule(task) {
    if (!enabled) return;

    var leadMinutes = parseLeadMinutes(
      document.getElementById('alertTime').value
    );

    var alertAt;

    if (task.dueDate) {
      var due = new Date(task.dueDate + (task.dueTime ? 'T' + task.dueTime : 'T23:59'));
      alertAt = new Date(due.getTime() - leadMinutes * 60000);
    } else {
      // No deadline — remind in leadMinutes from now
      alertAt = new Date(Date.now() + leadMinutes * 60000);
    }

    var delay = alertAt.getTime() - Date.now();

    if (delay <= 0) {
      // Already past alert time — fire immediately
      setTimeout(function () { fireAlert(task, leadMinutes); }, 300);
      return;
    }

    var timeoutId = setTimeout(function () {
      fireAlert(task, leadMinutes);
    }, delay);

    scheduledIds.set(task.id, timeoutId);
  }

  /* ── Cancel a specific alert ── */
  function cancel(taskId) {
    var tid = scheduledIds.get(taskId);
    if (tid !== undefined) {
      clearTimeout(tid);
      scheduledIds.delete(taskId);
    }
  }

  /* ── Cancel all alerts ── */
  function cancelAll() {
    scheduledIds.forEach(function (tid) { clearTimeout(tid); });
    scheduledIds.clear();
  }

  return { toggle: toggle, isEnabled: isEnabled, schedule: schedule, cancel: cancel, cancelAll: cancelAll };
})();

/* Expose HTML inline handler */
function toggleAlerts() { AlertsService.toggle(); }