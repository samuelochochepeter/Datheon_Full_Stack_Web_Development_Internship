/* Pure task operations, shared by the app and its automated checks. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TaskCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const categories = ['Work', 'Personal', 'Study'];
  const priorities = ['low', 'medium', 'high'];
  function localDate(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  }
  function validDate(value) {
    if (value === '') return true;
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [y,m,d] = value.split('-').map(Number);
    if (y < 1900 || y > 9999) return false;
    const date = new Date(y,m-1,d);
    return date.getFullYear() === y && date.getMonth() === m-1 && date.getDate() === d;
  }
  function validate(input) {
    if (typeof input.title !== 'string' || !input.title.trim() || input.title.trim().length > 120) throw new Error('Enter a task title between 1 and 120 characters.');
    if (!categories.includes(input.category)) throw new Error('Choose Work, Personal, or Study.');
    if (!priorities.includes(input.priority)) throw new Error('Choose a valid priority.');
    if (!validDate(input.dueDate)) throw new Error('Choose a valid due date.');
    if (typeof input.notes !== 'string' || input.notes.length > 1000) throw new Error('Keep notes within 1,000 characters.');
    return { title: input.title.trim(), notes: input.notes.trim(), category: input.category, priority: input.priority, dueDate: input.dueDate };
  }
  function decode(raw) {
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) throw new Error('Stored tasks must be an array.');
    const ids = new Set();
    return data.map(task => {
      if (!task || typeof task.id !== 'string' || !task.id || ids.has(task.id) || typeof task.completed !== 'boolean' || !Number.isFinite(task.createdAt) || !Number.isFinite(task.updatedAt)) throw new Error('Stored tasks are invalid.');
      ids.add(task.id);
      return { ...validate(task), id:task.id, completed:task.completed, createdAt:task.createdAt, updatedAt:task.updatedAt };
    });
  }
  function overdue(task, today = localDate()) { return !task.completed && !!task.dueDate && task.dueDate < today; }
  function select(tasks, options = {}) {
    const {view='all',category='',status='all',search='',sort='newest',today=localDate()} = options;
    const query = search.trim().toLocaleLowerCase();
    const list = tasks.filter(t => (!category || t.category===category)
      && (status==='all' || (status==='completed' ? t.completed : !t.completed))
      && (view==='all' || (!t.completed && !!t.dueDate && (view==='today' ? t.dueDate===today : t.dueDate>today)))
      && (!query || `${t.title} ${t.notes} ${t.category}`.toLocaleLowerCase().includes(query)));
    const rank = {high:0,medium:1,low:2};
    return list.sort((a,b) => {
      if (sort==='due') return (a.dueDate||'9999-99-99').localeCompare(b.dueDate||'9999-99-99') || b.createdAt-a.createdAt;
      if (sort==='priority') return rank[a.priority]-rank[b.priority] || b.createdAt-a.createdAt;
      if (sort==='title') return a.title.localeCompare(b.title);
      return b.createdAt-a.createdAt;
    });
  }
  function summary(tasks, today = localDate()) {
    const completed = tasks.filter(t=>t.completed).length;
    return { total:tasks.length, completed, active:tasks.length-completed, overdue:tasks.filter(t=>overdue(t,today)).length, percent:tasks.length?Math.round(completed/tasks.length*100):0 };
  }
  return {categories, priorities, localDate, validDate, validate, decode, overdue, select, summary};
});
