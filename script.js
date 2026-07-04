// Local storage key used to persist tasks across browser sessions
const STORAGE_KEY = 'todoListTasks';

// Cached DOM elements used by the app
const form = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const completedCount = document.getElementById('completed-count');

// Load tasks from localStorage, then render initial UI
let tasks = loadTasks();
renderTasks();

// Handle form submit to create a new task
form.addEventListener('submit', event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  const newTask = {
    id: crypto.randomUUID(),
    text,
    tags: parseHashtags(text),
    completed: false,
    createdAt: Date.now()
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
});


// Load the saved task list from localStorage
function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const loaded = saved ? JSON.parse(saved) : [];
    return loaded.map(task => ({
      ...task,
      tags: Array.isArray(task.tags) ? task.tags : parseHashtags(task.text || '')
    }));
  } catch (error) {
    console.error('Unable to load tasks', error);
    return [];
  }
}

// Save the current tasks array to localStorage 
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Extract hashtags from text and return a unique list of them
function parseHashtags(text) {
  const matches = Array.from(text.matchAll(/#([A-Za-z0-9_-]+)/g));
  return [...new Set(matches.map(match => `#${match[1]}`))];
}

function renderTasks() {
  taskList.innerHTML = '';

  if (tasks.length === 0) {
    const emptyMessage = document.createElement('li');
    emptyMessage.className = 'task-item';
    emptyMessage.textContent = 'No tasks yet. Add your first task above.';
    taskList.append(emptyMessage);
  } else {
    tasks.forEach(task => {
      taskList.append(createTaskListItem(task));
    });
  }

  updateSummary();
}

function updateSummary() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  taskCount.textContent = `${total} ${total === 1 ? 'task' : 'tasks'}`;
  completedCount.textContent = `${completed} completed`;
}

// Build a single task list item with checkbox, label, hashtags, and action buttons
function createTaskListItem(task) {
  const item = document.createElement('li');
  item.className = `task-item${task.completed ? ' completed' : ''}`;

  const main = document.createElement('div');
  main.className = 'task-main';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;
  checkbox.addEventListener('change', () => toggleTaskCompleted(task.id));

  const label = document.createElement('p');
  label.className = 'task-label';
  label.textContent = task.text;

  main.append(checkbox, label);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const editButton = document.createElement('button');
  editButton.type = 'button';
  editButton.title = 'Edit task';
  editButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
  editButton.addEventListener('click', () => editTask(task.id));

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.title = 'Delete task';
  deleteButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
  deleteButton.addEventListener('click', () => deleteTask(task.id));

  item.append(main);

  if (Array.isArray(task.tags) && task.tags.length > 0) {
    const tagsContainer = document.createElement('div');
    tagsContainer.className = 'task-tags';
    task.tags.forEach(tag => {
      const tagEl = document.createElement('span');
      tagEl.className = 'task-tag';
      tagEl.textContent = tag;
      tagsContainer.append(tagEl);
    });
    item.append(tagsContainer);
  }

  actions.append(editButton, deleteButton);
  item.append(actions);

  return item;
}

function toggleTaskCompleted(taskId) {
  tasks = tasks.map(task => task.id === taskId ? { ...task, completed: !task.completed } : task);
  saveTasks();
  renderTasks();
}

function editTask(taskId) {
  const task = tasks.find(task => task.id === taskId);
  if (!task) return;

  const updatedText = prompt('Edit task description:', task.text);
  if (updatedText === null) return;

  const trimmed = updatedText.trim();
  if (!trimmed) {
    alert('Task text cannot be empty.');
    return;
  }

  task.text = trimmed;
  task.tags = parseHashtags(trimmed);
  saveTasks();
  renderTasks();
}

function deleteTask(taskId) {
  if (!confirm('Delete this task?')) return;
  tasks = tasks.filter(task => task.id !== taskId);
  saveTasks();
  renderTasks();
}
