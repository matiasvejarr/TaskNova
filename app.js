const KEY = 'tasknova.tasks';
const $ = id => document.getElementById(id);

let tasks = [];
let filtro = 'todas';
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
    $('taskList').replaceChildren(...tasks.filter(t => filtro === 'todas' || t.completed === (filtro === 'hechas')).map(task => {
        const li = document.createElement('li');
        const span = document.createElement('span');
        const btn = document.createElement('button');
        span.textContent = task.text; // textContent evita XSS
        span.className = task.completed ? 'done' : '';
        span.onclick = () => { task.completed = !task.completed; save(); };
        btn.textContent = '❌';
        btn.onclick = () => { tasks.splice(tasks.indexOf(task), 1); save(); };
        li.className = task.priority || '';
        li.append(span, btn);
        return li;
    }));
    const hechas = tasks.filter(t => t.completed).length;
    $('avance').value = tasks.length ? hechas / tasks.length : 0;
    $('status').textContent = tasks.length ? `${hechas} de ${tasks.length} completadas` : 'Aún no hay tareas. Agrega la primera.';
}

function addTask() {
    const text = $('taskInput').value.trim();
    if (!text) { $('status').textContent = 'Escribe una tarea primero.'; return; }
    tasks.push({ text, completed: false, priority: $('prio').value });
    $('taskInput').value = '';
    save();
}

$('addTaskBtn').addEventListener('click', addTask);
$('taskInput').addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });
const marcar = () => document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filtro));
marcar();
document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filtro = b.dataset.f; marcar(); render(); });
render();
