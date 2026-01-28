const API_URL = 'https://my-json-server.typicode.com/victoriasantinni/nexus-api/tarefas';
const modal = document.getElementById('modal-overlay');
const mainScreen = document.querySelector('.main-screen');

let localTasks = [];

const closeModal = () => {
    modal.classList.add('hidden');
    mainScreen.classList.remove('blur-active');
};

const openModal = () => {
    modal.classList.remove('hidden');
    mainScreen.classList.add('blur-active');
};

document.getElementById('close-modal').onclick = closeModal;

document.getElementById('show-tasks-btn').onclick = () => {
    renderTasks(localTasks, "Histórico de Missões");
    openModal();
};

async function getTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        localTasks = tasks;
        updateNexus(localTasks);
    } catch (e) { 
        console.error("Erro ao conectar com o servidor."); 
    }
}

function updateNexus(tasks) {
    const pendentes = tasks.filter(t => t.status !== 'concluida');
    const speech = document.getElementById('nexus-speech');
    const btn = document.getElementById('nexus-action-btn');
    
    if(pendentes.length > 0) {
        speech.innerHTML = `Você tem <b>${pendentes.length}</b> tarefas pendentes. Vamos lá?`;
        btn.classList.remove('hidden');
        btn.onclick = () => {
            renderTasks(pendentes, "Missões Pendentes");
            openModal();
        };
    } else {
        speech.innerHTML = `Terminal limpo. Nenhuma pendência encontrada.`;
        btn.classList.add('hidden');
    }
}

function renderTasks(tasks, titleText) {
    const list = document.getElementById('todo-list');
    document.querySelector('.modal-title').innerText = titleText;
    list.innerHTML = '';
    
    tasks.forEach(task => {
        const card = document.createElement('div');
        card.className = `task-card ${task.status === 'concluida' ? 'task-done' : ''}`;
        
        card.innerHTML = `
            <div class="task-header">
                <h3 style="margin:0">${task.titulo}</h3>
                <span style="font-size:0.7rem; color:#475569">${new Date(task.createdAt).toLocaleString('pt-BR')}</span>
            </div>
            <p style="color:#94a3b8; font-size:0.9rem; margin:10px 0">${task.descricao || '...'}</p>
            
            ${task.url ? `<a href="${task.url}" target="_blank" class="task-link-item">🔗 ACESSAR LINK</a>` : ''}
            
            <div class="task-footer">
                <div class="status-controls">
                    <button class="status-btn ${task.status === 'a fazer' ? 'active-todo' : ''}" onclick="updateStatus('${task.id}', 'a fazer')">A Fazer</button>
                    <button class="status-btn ${task.status === 'em andamento' ? 'active-doing' : ''}" onclick="updateStatus('${task.id}', 'em andamento')">Em Curso</button>
                    <button class="status-btn ${task.status === 'concluida' ? 'active-done' : ''}" onclick="updateStatus('${task.id}', 'concluida')">Concluído</button>
                </div>
                <button class="delete-btn" onclick="deleteTask('${task.id}')"><i class="fas fa-trash-alt"></i></button>
            </div>
        `;
        list.appendChild(card);
    });
}

document.getElementById('todo-form').onsubmit = async (e) => {
    e.preventDefault();
    
    const newTask = {
        id: Date.now().toString(),
        titulo: document.getElementById('title').value,
        descricao: document.getElementById('description').value,
        status: document.getElementById('status-select').value,
        url: document.getElementById('task-link').value,
        createdAt: new Date().toISOString()
    };

    const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask)
    });

    if(res.ok) {
        e.target.reset();
        localTasks.push(newTask); 
        updateNexus(localTasks);
    }
};

async function updateStatus(id, newStatus) {
    localTasks = localTasks.map(t => t.id == id ? {...t, status: newStatus} : t);
    
    await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
    });

    updateNexus(localTasks);
    closeModal();
}

async function deleteTask(id) {
    if(confirm("Excluir esta missão?")) {
        localTasks = localTasks.filter(t => t.id != id);
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        updateNexus(localTasks);
        closeModal();
    }
}

window.onload = getTasks;