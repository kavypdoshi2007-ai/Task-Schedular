/* ── algorithm.js ──
   Priority-ranking algorithm.
   Formula: rank = importance × 0.6 + urgency × 0.4
   Urgency is derived from how soon the deadline is.
*/

const Algorithm = (() => {

  /**
   * Calculate deadline urgency score (1–10).
   * @param {string} dateStr - ISO date string (YYYY-MM-DD)
   * @param {string} timeStr - HH:MM time string (optional)
   * @returns {number} urgency score 1–10
   */
  function calcUrgency(dateStr, timeStr) {
    if (!dateStr) return 0;

    const due = new Date(dateStr + (timeStr ? 'T' + timeStr : 'T23:59'));
    const hoursLeft = (due - Date.now()) / 3_600_000;

    if (hoursLeft < 0)   return 10;  // overdue
    if (hoursLeft < 2)   return 9;   // < 2 hours
    if (hoursLeft < 6)   return 7;   // < 6 hours
    if (hoursLeft < 24)  return 5;   // < 1 day
    if (hoursLeft < 72)  return 3;   // < 3 days
    return 1;                         // plenty of time
  }

  /**
   * Compute final rank score.
   * @param {number} importance - 1–10
   * @param {number} urgency    - 1–10
   * @returns {number} rank rounded to 2 dp
   */
  function calcRank(importance, urgency) {
    return +(importance * 0.6 + urgency * 0.4).toFixed(2);
  }

  /**
   * Sort tasks in descending rank order (highest priority first).
   * @param {Task[]} tasks
   * @returns {Task[]} sorted copy
   */
  function sortByRank(tasks) {
    return [...tasks].sort((a, b) => b.rank - a.rank);
  }

  /**
   * Determine CSS priority class based on rank.
   * @param {number} rank
   * @returns {string}
   */
  function priorityClass(rank) {
    if (rank >= 7) return 'priority-high';
    if (rank >= 4) return 'priority-med';
    return 'priority-low';
  }

  /**
   * Build a full Task object from form inputs.
   * @param {string} name
   * @param {number} importance
   * @param {string} dueDate
   * @param {string} dueTime
   * @returns {object} task
   */
  function buildTask(name, importance, dueDate, dueTime) {
    const urgency = calcUrgency(dueDate, dueTime);
    const rank    = calcRank(importance, urgency);
    return {
      id: Date.now(),
      name,
      importance,
      dueDate,
      dueTime,
      urgency,
      rank,
    };
  }

  return { calcUrgency, calcRank, sortByRank, priorityClass, buildTask };
})();
