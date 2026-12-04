'use strict';
(() => {
  const Core = window.TaskCore;
  const STORAGE_KEY = 'taskflow.tasks.v1';
  const THEME_KEY = 'taskflow.theme.v1';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const taskDialog = $('#task-dialog'), form = $('#task-form'), confirmDialog = $('#confirm-dialog');
  const state = {tasks:[], view:'all', category:'', status:'all', search:'', sort:'newest'};
  let editId = null, confirmAction = null, undoAction = null, toastTimer, opener;
  function storageWarning(message) { $('#storage-warning').textContent = message; $('#storage-warning').hidden = !message; }
  function loadFromLocalStorage() {
    try { return Core.decode(localStorage.getItem(STORAGE_KEY)); }
    catch { $('.local-badge').lastChild.textContent = ' Check browser storage'; storageWarning('Saved tasks could not be loaded. This session starts empty. Export any tasks you add, and check your browser storage settings.'); return []; }
  }
  function saveToLocalStorage(tasks) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); storageWarning(''); $('.local-badge').lastChild.textContent = ' Saved on this browser'; }
    catch { storageWarning('Browser storage is unavailable or full. Changes work for this session only. Export your tasks before closing this page.'); $('.local-badge').lastChild.textContent = ' Session only'; }
  }
  function commit(tasks) { state.tasks = tasks; saveToLocalStorage(tasks); render(); }
  function uid() { return typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
  function notify(message, undo = null) {
    clearTimeout(toastTimer); undoAction = undo;
    $('#toast-message').textContent = message; $('#undo').hidden = !undo; $('#toast').hidden = false;
    // Undo stays available until another action or dismissal.
    if (!undo) toastTimer = setTimeout(() => { $('#toast').hidden=true; }, 5000);
  }
  function element(tag, className, text) { const e=document.createElement(tag); if(className)e.className=className; if(text!==undefined)e.textContent=text; return e; }
  function taskRow(task) {
    const row = element('article', `task-row${task.completed?' completed':''}`); row.dataset.id=task.id;
    const main=element('div','task-main'), check=element('input','task-check');
    check.type='checkbox'; check.checked=task.completed; check.setAttribute('aria-label',`${task.completed?'Mark active':'Complete'}: ${task.title}`);
    check.addEventListener('change',()=>{
      commit(state.tasks.map(t=>t.id===task.id?{...t,completed:check.checked,updatedAt:Date.now()}:t));
      notify(check.checked?'One more small win. Task completed!':'Task marked active.');
      $(`.task-row[data-id="${CSS.escape(task.id)}"] .task-check`)?.focus();
    });
    const content=element('div','task-copy'); content.append(element('span','task-title',task.title));
    if(task.notes)content.append(element('p','task-notes',task.notes));
    const category=element('span','task-category'); category.append(element('i',`dot ${task.category.toLowerCase()}`),document.createTextNode(task.category)); content.append(category);main.append(check,content);
    let dateText='No due date';
    if(task.dueDate){const [y,m,d]=task.dueDate.split('-').map(Number);dateText=new Date(y,m-1,d).toLocaleDateString(undefined,{month:'short',day:'numeric',...(y!==new Date().getFullYear()?{year:'numeric'}:{})});if(task.dueDate===Core.localDate())dateText='Today';}
    const date=element('span',`task-date${Core.overdue(task)?' overdue':''}`,`${Core.overdue(task)?'Overdue · ':''}${dateText}`);
    if(task.dueDate)date.title=task.dueDate;
    const priority=element('span',`priority-pill ${task.priority}`,task.priority[0].toUpperCase()+task.priority.slice(1));
    const actions=element('div','task-actions');
    const edit=element('button','','✎');edit.type='button';edit.setAttribute('aria-label',`Edit: ${task.title}`);edit.title='Edit task';edit.addEventListener('click',()=>openForm(task,edit));
    const remove=element('button','','×');remove.type='button';remove.setAttribute('aria-label',`Delete: ${task.title}`);remove.title='Delete task';remove.addEventListener('click',()=>confirm('Delete task?',`“${task.title}” will be removed from your list.`,()=>{
      const removed=state.tasks.find(t=>t.id===task.id);commit(state.tasks.filter(t=>t.id!==task.id));
      notify('Task deleted.',()=>{if(removed&&!state.tasks.some(t=>t.id===removed.id))commit([...state.tasks,removed]);notify('Task restored.');});
    }));
    actions.append(edit,remove);row.append(main,date,priority,actions);return row;
  }
  function render() {
    const all=Core.summary(state.tasks), today=Core.localDate();
    for(const key of ['total','active','completed','overdue']) $(`#stat-${key}`).textContent=all[key];
    $('#side-total').textContent=all.total;
    $('#side-today').textContent=state.tasks.filter(t=>!t.completed&&t.dueDate===today).length;
    $('#side-upcoming').textContent=state.tasks.filter(t=>!t.completed&&t.dueDate>today).length;
    Core.categories.forEach(c=>{$(`#count-${c.toLowerCase()}`).textContent=state.tasks.filter(t=>t.category===c).length;});
    $('#progress-percent').textContent=`${all.percent}%`;$('#progress').value=all.percent;$('#progress').textContent=`${all.percent}%`;
    $('#progress-copy').textContent=all.total?`${all.completed} of ${all.total} tasks completed. ${all.percent===100?'You did it. Enjoy the breathing room.':'Keep going — one task at a time.'}`:'Start with a small task. Every step counts.';
    const base=Core.select(state.tasks,{...state,status:'all'}), stats=Core.summary(base);
    for(const [id,value] of [['all',stats.total],['active',stats.active],['completed',stats.completed]])$(`#tab-${id}`).textContent=value;
    const visible=Core.select(state.tasks,state);
    const heading=state.category?`${state.category} tasks`:state.view==='today'?'Due today':state.view==='upcoming'?'Upcoming tasks':'All tasks';
    $('#list-heading').replaceChildren(document.createTextNode(heading+' '),element('span','',String(visible.length)));
    $('#list-caption').textContent=state.view==='today'?'Active tasks with a due date of today.':state.view==='upcoming'?'Active tasks scheduled after today.':'Your plans, all in one place.';
    $('#task-list').replaceChildren(...visible.map(taskRow));
    $('#empty-state').hidden=visible.length>0;
    const empty = !state.tasks.length;
    $('#empty-state h3').textContent=empty?'A fresh start. A little more focus.':'A little breathing room.';
    $('#empty-state p').textContent=empty?'Add your first task and give your plans a place to grow.':'No tasks match this view. Try another filter or add something new.';
    $('#empty-add').textContent=empty?'＋ Add your first task':'＋ Add a task';$('#sample-tasks').hidden=!empty;
    $('.list-labels').hidden=!visible.length;
    $('#results-count').textContent=`Showing ${visible.length} of ${state.tasks.length} task${state.tasks.length===1?'':'s'}`;
    $('#clear-completed').disabled=all.completed===0;$('#export-tasks').disabled=!state.tasks.length;
    $$('[data-status]').forEach(button=>{const active=button.dataset.status===state.status;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
    $$('[data-view]').forEach(button=>{const active=!state.category&&button.dataset.view===state.view;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
    $$('[data-category]').forEach(button=>{const active=button.dataset.category===state.category;button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));});
  }
  function openForm(task=null,button=null){
    opener=button||document.activeElement;editId=task?.id||null;form.reset();$('#form-error').textContent='';$('#title').setCustomValidity('');
    $('#form-heading').textContent=task?'Edit your task':'Create a new task';$('#save-task').textContent=task?'Save changes':'Create task';
    if(task){for(const field of ['title','notes','category','priority'])$(`#${field}`).value=task[field];$('#due-date').value=task.dueDate;}
    else if(state.category)$('#category').value=state.category;
    taskDialog.showModal();$('#title').focus();
  }
  taskDialog.addEventListener('close',()=>{editId=null;if(opener?.isConnected)opener.focus();});
  $$('.close-dialog').forEach(button=>button.addEventListener('click',()=>taskDialog.close()));
  $('#title').addEventListener('input',()=>$('#title').setCustomValidity(''));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    try{
      const fields=Core.validate({title:$('#title').value,notes:$('#notes').value,category:$('#category').value,priority:$('#priority').value,dueDate:$('#due-date').value});
      const now=Date.now();
      if(editId){if(!state.tasks.some(t=>t.id===editId))throw new Error('This task was removed in another tab. Close this form and create a new task.');commit(state.tasks.map(t=>t.id===editId?{...t,...fields,updatedAt:now}:t));notify('Task updated.');}
      else{commit([...state.tasks,{...fields,id:uid(),completed:false,createdAt:now,updatedAt:now}]);notify('Task created. One step closer.');}
      taskDialog.close();
    }catch(error){$('#form-error').textContent=error.message;}
  });
  function confirm(title,message,action){$('#confirm-title').textContent=title;$('#confirm-message').textContent=message;confirmAction=action;confirmDialog.showModal();$('#confirm-cancel').focus();}
  $('#confirm-cancel').addEventListener('click',()=>confirmDialog.close());
  $('#confirm-delete').addEventListener('click',()=>{const action=confirmAction;confirmDialog.close();action?.();});
  confirmDialog.addEventListener('close',()=>{confirmAction=null;});
  $('#new-task').addEventListener('click',()=>openForm());$('#empty-add').addEventListener('click',()=>openForm());
  $$('[data-view]').forEach(button=>button.addEventListener('click',()=>{state.view=button.dataset.view;state.category='';state.status='all';state.search='';$('#search').value='';render();}));
  $$('[data-category]').forEach(button=>button.addEventListener('click',()=>{state.category=state.category===button.dataset.category?'':button.dataset.category;state.view='all';state.status='all';render();}));
  $$('[data-status]').forEach(button=>button.addEventListener('click',()=>{state.status=button.dataset.status;render();}));
  $('#search').addEventListener('input',event=>{state.search=event.target.value;render();});
  $('#sort').addEventListener('change',event=>{state.sort=event.target.value;render();});
  $('#clear-completed').addEventListener('click',()=>{
    const completed=state.tasks.filter(t=>t.completed);
    confirm('Clear completed tasks?',`Remove ${completed.length} completed task${completed.length===1?'':'s'} from your workspace?`,()=>{
      commit(state.tasks.filter(t=>!t.completed));
      notify('Completed tasks cleared.',()=>{const ids=new Set(state.tasks.map(t=>t.id));commit([...state.tasks,...completed.filter(t=>!ids.has(t.id))]);notify('Completed tasks restored.');});
    });
  });
  $('#undo').addEventListener('click',()=>{const action=undoAction;undoAction=null;action?.();});
  $('#dismiss-toast').addEventListener('click',()=>{$('#toast').hidden=true;undoAction=null;});
  $('#export-tasks').addEventListener('click',()=>{
    const data=new Blob([JSON.stringify(state.tasks,null,2)],{type:'application/json'}),url=URL.createObjectURL(data),link=document.createElement('a');
    link.href=url;link.download=`taskflow-tasks-${Core.localDate()}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Tasks exported as a JSON backup.');
  });
  $('#sample-tasks').addEventListener('click',()=>{
    if(state.tasks.length)return;
    const date=new Date(),today=Core.localDate(date);date.setDate(date.getDate()+2);const later=Core.localDate(date);date.setDate(date.getDate()-3);const yesterday=Core.localDate(date);const now=Date.now();
    const sample=[['Plan the week ahead','Choose three priorities and leave room for the unexpected.','Personal','medium',today,false],['Polish the portfolio homepage','Review the mobile layout and project links.','Work','high',today,false],['Practice JavaScript array methods','A little map, filter, and reduce practice.','Study','medium',later,false],['Take a proper screen break','A short walk, a glass of water, a fresh perspective.','Personal','low','',true],['Organize project notes','Bring the loose ideas into one place.','Study','low',yesterday,false]];
    commit(sample.map((s,i)=>({title:s[0],notes:s[1],category:s[2],priority:s[3],dueDate:s[4],completed:s[5],id:uid(),createdAt:now-i,updatedAt:now})));
    notify('Sample tasks added. Edit them, or undo to start fresh.',()=>{commit([]);notify('Sample tasks removed.');});
  });
  // Changes made in another tab are reflected without a page reload.
  window.addEventListener('storage',event=>{
    if(event.key!==STORAGE_KEY && event.key!==null)return;
    try{state.tasks=Core.decode(event.newValue);render();notify('Tasks refreshed from another tab.');}catch{storageWarning('Another tab saved invalid task data. Your current tasks remain available; export a backup.');}
  });
  const system=window.matchMedia('(prefers-color-scheme: dark)');let theme;
  try{theme=localStorage.getItem(THEME_KEY);}catch{}
  let manual=theme==='dark'||theme==='light';
  function setTheme(dark){document.body.classList.toggle('dark',dark);$('#theme-toggle').textContent=dark?'☀':'☾';$('#theme-toggle').setAttribute('aria-label',`Switch to ${dark?'light':'dark'} theme`);$('#theme-toggle').setAttribute('aria-pressed',String(dark));}
  setTheme(manual?theme==='dark':system.matches);
  $('#theme-toggle').addEventListener('click',()=>{manual=true;const dark=!document.body.classList.contains('dark');setTheme(dark);try{localStorage.setItem(THEME_KEY,dark?'dark':'light');}catch{}});
  system.addEventListener('change',event=>{if(!manual)setTheme(event.matches);});
  $('#date-heading').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}).toUpperCase();
  state.tasks=loadFromLocalStorage();render();
  setInterval(render,60000); // Re-evaluate due dates while the page stays open.
})();
