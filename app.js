import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, query, where, deleteDoc, updateDoc, doc } from 'https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js';

const firebaseConfig = {
    apiKey: "AIzaSyDZD4cQ-m1cwKPxAnCeMtURZDFRpqBZ56w",
    authDomain: "tasknovadevproject.firebaseapp.com",
    projectId: "tasknovadevproject",
    storageBucket: "tasknovadevproject.appspot.com",
    messagingSenderId: "1009698468318",
    appId: "1:1009698468318:web:f4b509895eb5082f19ad4f",
    measurementId: "G-0Q7NVETN3E"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = id => document.getElementById(id);
const fail = error => { $('status').textContent = 'No se pudo completar: ' + error.message; };

onAuthStateChanged(auth, user => {
    $('userInfo').textContent = user ? `Bienvenido, ${user.displayName}` : '';
    $('loginBtn').style.display = user ? 'none' : 'block';
    $('logoutBtn').style.display = user ? 'block' : 'none';
    $('tasksContainer').style.display = user ? 'block' : 'none';
    $('taskList').replaceChildren();
    if (user) loadTasks();
});

$('loginBtn').addEventListener('click', () =>
    signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert(e.message)));
$('logoutBtn').addEventListener('click', () => signOut(auth));

// Lee las tareas del usuario y las dibuja, de la más antigua a la más nueva
async function loadTasks() {
    const user = auth.currentUser;
    if (!user) return;
    try {
        const snap = await getDocs(query(collection(db, 'tasks'), where('userId', '==', user.uid)));
        const docs = snap.docs.sort((a, b) => a.data().timestamp.toMillis() - b.data().timestamp.toMillis());
        $('taskList').replaceChildren(...docs.map(renderTask));
        $('status').textContent = docs.length ? '' : 'Aún no hay tareas. Agrega la primera.';
    } catch (e) { fail(e); }
}

function renderTask(d) {
    const { text, completed } = d.data();
    const li = document.createElement('li');
    const span = document.createElement('span');
    const btn = document.createElement('button');
    span.textContent = text; // textContent evita XSS
    span.className = completed ? 'done' : '';
    span.onclick = () => updateDoc(doc(db, 'tasks', d.id), { completed: !completed }).then(loadTasks, fail);
    btn.textContent = '❌';
    btn.onclick = () => deleteDoc(doc(db, 'tasks', d.id)).then(loadTasks, fail);
    li.append(span, btn);
    return li;
}

async function addTask() {
    const text = $('taskInput').value.trim();
    const user = auth.currentUser;
    if (!text || !user) return;
    try {
        await addDoc(collection(db, 'tasks'), { text, completed: false, userId: user.uid, timestamp: new Date() });
        $('taskInput').value = '';
        await loadTasks();
    } catch (e) { fail(e); }
}

$('addTaskBtn').addEventListener('click', addTask);
$('taskInput').addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });
