
/* ── notif.js ──
   In-app notification center.
   Works on file://, http://, https:// — no browser permission required.
   Shows a popup alert + logs all notifications in a bell dropdown panel.
*/

const NotifCenter = (() => {
  const notifications = [];
  let alertTimeout = null;
  let panelOpen = false;

  /* ── Show the big in-app popup alert ── */
  function showAlert(title, message) {
    const box = document.getElementById('inappAlert');
    document.getElementById('inappAlertTitle').textContent = title;
    document.getElementById('inappAlertMsg').textContent = message;

    box.style.display = 'flex';
    box.classList.remove('inapp-alert-hide');
    box.classList.add('inapp-alert-show');

    // Auto-dismiss after 10 seconds
    clearTimeout(alertTimeout);
    alertTimeout = setTimeout(closeAlert, 10000);

    // Also log to the notification panel
    addToPanel(title, message);

    // Ring the bell animation
    const bell = document.getElementById('notifBell');
    bell.classList.add('bell-ring');
    setTimeout(function () { bell.classList.remove('bell-ring'); }, 1000);
  }

  function closeAlert() {
    const box = document.getElementById('inappAlert');
    box.classList.add('inapp-alert-hide');
    setTimeout(function () {
      box.style.display = 'none';
      box.classList.remove('inapp-alert-show', 'inapp-alert-hide');
    }, 300);
  }

  /* ── Add entry to the bell panel ── */
  function addToPanel(title, message) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    notifications.unshift({ title, message, time: timeStr, read: false });
    renderPanel();
    updateBadge();
  }

  function renderPanel() {
    const list = document.getElementById('notifList');
    if (notifications.length === 0) {
      list.innerHTML = '<div class="notif-empty">No notifications yet</div>';
      return;
    }
    list.innerHTML = notifications.map(function (n, i) {
      return '<div class="notif-item' + (n.read ? ' notif-read' : '') + '" onclick="NotifCenter.markRead(' + i + ')">' +
        '<div class="notif-item-icon">⏰</div>' +
        '<div class="notif-item-body">' +
        '<div class="notif-item-title">' + escHtml(n.title) + '</div>' +
        '<div class="notif-item-msg">' + escHtml(n.message) + '</div>' +
        '<div class="notif-item-time">' + n.time + '</div>' +
        '</div>' +
        (n.read ? '' : '<div class="notif-dot"></div>') +
        '</div>';
    }).join('');
  }

  function updateBadge() {
    const unread = notifications.filter(function (n) { return !n.read; }).length;
    const badge = document.getElementById('notifBadge');
    if (unread > 0) {
      badge.style.display = 'flex';
      badge.textContent = unread > 9 ? '9+' : unread;
    } else {
      badge.style.display = 'none';
    }
  }

  function markRead(index) {
    if (notifications[index]) notifications[index].read = true;
    renderPanel();
    updateBadge();
  }

  function togglePanel() {
    panelOpen = !panelOpen;
    document.getElementById('notifPanel').style.display = panelOpen ? 'flex' : 'none';
    if (panelOpen) {
      // Mark all as read when opening
      notifications.forEach(function (n) { n.read = true; });
      renderPanel();
      updateBadge();
    }
  }

  function clearAll() {
    notifications.length = 0;
    renderPanel();
    updateBadge();
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // Close panel when clicking outside
  document.addEventListener('click', function (e) {
    const wrap = document.getElementById('notifBellWrap');
    if (panelOpen && wrap && !wrap.contains(e.target)) {
      panelOpen = false;
      document.getElementById('notifPanel').style.display = 'none';
    }
  });

  return { showAlert, closeAlert, addToPanel, togglePanel, clearAll, markRead };
})();
