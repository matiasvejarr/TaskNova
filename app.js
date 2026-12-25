const KEY = 'tasknova.tasks';
const $ = id => document.getElementById(id);

let tasks = [];
try { tasks = JSON.parse(localStorage.getItem(KEY)) || []; }
catch { $('status').textContent = 'No se pudieron leer las tareas guardadas.'; }

function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(tasks));
        render();
    } catch {
        render();
        $('status').textContent = 'El navegador no permitió guardar.';
    }
}

function render() {
    $('taskList').replaceChildren(...tasks.map((task, i) => {
        const li = document.createElement('li');
        const span = document.createElement('span');
        const btn = document.createElement('button');
        span.textContent = task.text; // textContent evita XSS
        span.className = task.completed ? 'done' : '';
        span.onclick = () => { task.completed = !task.completed; save(); };
        btn.textContent = '❌';
        btn.onclick = () => { tasks.splice(i, 1); save(); };
        li.append(span, btn);
        return li;
    }));
    $('status').textContent = tasks.length ? '' : 'Aún no hay tareas. Agrega la primera.';
}

function addTask() {
    const text = $('taskInput').value.trim();
    if (!text) return;
    tasks.push({ text, completed: false });
    $('taskInput').value = '';
    save();
}

$('addTaskBtn').addEventListener('click', addTask);
$('taskInput').addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });
render();
