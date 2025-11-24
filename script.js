  // Minimal to-do with localStorage persistence
  const input = document.getElementById('todoInput');
  const addBtn = document.getElementById('addBtn');
  const listEl = document.getElementById('list');
  const emptyEl = document.getElementById('empty');
  const countEl = document.getElementById('count');
  const filters = document.querySelectorAll('.filter');
  const clearCompletedBtn = document.getElementById('clearCompleted');
  const clearAllBtn = document.getElementById('clearAll');

  let todos = JSON.parse(localStorage.getItem('minimal_todos') || '[]');
  let filter = 'all';

  function save(){
    localStorage.setItem('minimal_todos', JSON.stringify(todos));
    render();
  }

  function addTask(text){
    if(!text || !text.trim()) return;
    todos.unshift({id:Date.now(), text:text.trim(), done:false});
    save();
  }

  function toggleDone(id){
    todos = todos.map(t => t.id===id? {...t, done: !t.done} : t);
    save();
  }

  function removeTask(id){
    todos = todos.filter(t => t.id !== id);
    save();
  }

  function clearCompleted(){
    todos = todos.filter(t => !t.done); save();
  }
  function clearAll(){ if(confirm('Clear all tasks?')){ todos = []; save(); } }

  function editTask(id, newText){
    todos = todos.map(t => t.id===id? {...t, text:newText} : t); save();
  }

  function applyFilter(items){
    if(filter==='active') return items.filter(i => !i.done);
    if(filter==='completed') return items.filter(i => i.done);
    return items;
  }

  function render(){
    const items = applyFilter(todos);
    listEl.innerHTML = '';

    if(items.length===0){ emptyEl.style.display = todos.length ? 'none' : 'block'; }
    else emptyEl.style.display = 'none';

    items.forEach(t => {
      const li = document.createElement('li');
      li.className = 'item' + (t.done? ' completed' : '');
      li.setAttribute('role','listitem');

      // checkbox
      const cb = document.createElement('button');
      cb.className = 'checkbox' + (t.done? ' checked' : '');
      cb.setAttribute('aria-pressed', String(t.done));
      cb.title = t.done? 'Mark as active' : 'Mark as done';
      cb.addEventListener('click', () => toggleDone(t.id));
      cb.innerHTML = t.done ? '✓' : '';

      // content
      const content = document.createElement('div');
      content.className = 'content';
      const title = document.createElement('div');
      title.className = 'title';
      title.textContent = t.text;
      content.appendChild(title);

      // meta + edit
      const actions = document.createElement('div');
      actions.className = 'actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'btn-ghost';
      editBtn.title = 'Edit';
      editBtn.innerHTML = '✎';
      editBtn.addEventListener('click', () => startEdit(t, title));

      const delBtn = document.createElement('button');
      delBtn.className = 'btn-ghost';
      delBtn.title = 'Delete';
      delBtn.innerHTML = '🗑';
      delBtn.addEventListener('click', () => { if(confirm('Delete this task?')) removeTask(t.id); });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(cb);
      li.appendChild(content);
      li.appendChild(actions);

      listEl.appendChild(li);
    });

    // update counts and UI
    const total = todos.length;
    const active = todos.filter(t=>!t.done).length;
    countEl.textContent = `${active} active — ${total} total`;

    // mark active filter button
    filters.forEach(f => f.classList.toggle('active', f.dataset.filter === filter));
  }

  function startEdit(task, titleEl){
    const input = document.createElement('input');
    input.type = 'text';
    input.value = task.text;
    input.style.width = '100%';
    input.style.padding = '6px 8px';
    input.style.borderRadius = '8px';
    input.style.border = '1px solid rgba(255,255,255,0.04)';
    titleEl.replaceWith(input);
    input.focus();
    input.setSelectionRange(0, input.value.length);

    function commit(){
      const v = input.value.trim();
      if(v) editTask(task.id, v);
      else removeTask(task.id);
    }

    input.addEventListener('blur', commit);
    input.addEventListener('keydown', e => {
      if(e.key === 'Enter') { commit(); }
      if(e.key === 'Escape') { render(); }
    });
  }

  // events
  addBtn.addEventListener('click', ()=>{ addTask(input.value); input.value=''; input.focus(); });
  input.addEventListener('keydown', e => { if(e.key === 'Enter'){ addTask(input.value); input.value=''; } });

  filters.forEach(f => f.addEventListener('click', () => { filter = f.dataset.filter; render(); }));
  clearCompletedBtn.addEventListener('click', ()=>{ clearCompleted(); });
  clearAllBtn.addEventListener('click', ()=>{ clearAll(); });

  // initial render
  render();

  // small accessibility: focus input on load
  window.addEventListener('load', ()=> input.focus());