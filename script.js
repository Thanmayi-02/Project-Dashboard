// Data
let projects = [];
let currentProjectId = null;
let currentTaskId = null;
let editMode = false;

// DOM Elements
const sidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');
const closeSidebar = document.getElementById('closeSidebar');
const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');
const pageTitle = document.getElementById('pageTitle');

// Load Data
function loadData() {
    const saved = localStorage.getItem('projectManagerData');
    if (saved) {
        projects = JSON.parse(saved);
    }
    updateDashboard();
    renderProjects();
}

// Save Data
function saveData() {
    localStorage.setItem('projectManagerData', JSON.stringify(projects));
}

// Generate ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Update Dashboard Stats
function updateDashboard() {
    const total = projects.length;
    const active = projects.filter(p => p.status === 'Active').length;
    const completed = projects.filter(p => p.status === 'Completed').length;
    const totalTasksCount = projects.reduce((sum, p) => sum + p.tasks.length, 0);
    
    document.getElementById('totalProjects').textContent = total;
    document.getElementById('activeProjects').textContent = active;
    document.getElementById('completedProjects').textContent = completed;
    document.getElementById('totalTasks').textContent = totalTasksCount;
}

// Render Projects
function renderProjects() {
    const dashboardGrid = document.getElementById('dashboardProjects');
    const projectsGrid = document.getElementById('projectsGrid');
    
    dashboardGrid.innerHTML = '';
    projectsGrid.innerHTML = '';
    
    projects.forEach(project => {
        const card = createProjectCard(project);
        dashboardGrid.appendChild(card.cloneNode(true));
        projectsGrid.appendChild(card);
    });
    
    renderAllTasks();
}

// Create Project Card
function createProjectCard(project) {
    const card = document.createElement('div');
    card.className = 'project-card';
    
    const progress = calculateProgress(project);
    const statusClass = project.status.toLowerCase().replace(' ', '-');
    
    card.innerHTML = `
        <div class="project-header">
            <h3 class="project-name">${project.name}</h3>
            <span class="status-badge ${statusClass}">${project.status}</span>
        </div>
        <p class="project-description">${project.description || 'No description'}</p>
        <div class="project-progress">
            <div class="progress-label">
                <span>Progress</span>
                <span>${progress}%</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${progress}%"></div>
            </div>
        </div>
        <div class="project-actions">
            <button class="btn-edit" onclick="editProject('${project.id}')">Edit</button>
            <button class="btn-view" onclick="viewProjectDetails('${project.id}')">View Tasks</button>
        </div>
    `;
    
    return card;
}

// Calculate Progress
function calculateProgress(project) {
    if (project.tasks.length === 0) return 0;
    const completed = project.tasks.filter(t => t.completed).length;
    return Math.round((completed / project.tasks.length) * 100);
}

// Open Project Modal
function openProjectModal() {
    editMode = false;
    currentProjectId = null;
    document.getElementById('projectModalTitle').textContent = 'New Project';
    document.getElementById('projectForm').reset();
    document.getElementById('deleteProjectBtn').classList.add('hidden');
    document.getElementById('projectModal').classList.remove('hidden');
}

// Close Project Modal
function closeProjectModal() {
    document.getElementById('projectModal').classList.add('hidden');
}

// Edit Project
function editProject(id) {
    const project = projects.find(p => p.id === id);
    if (!project) return;
    
    editMode = true;
    currentProjectId = id;
    document.getElementById('projectModalTitle').textContent = 'Edit Project';
    document.getElementById('projectName').value = project.name;
    document.getElementById('projectDescription').value = project.description;
    document.getElementById('projectStatus').value = project.status;
    document.getElementById('deleteProjectBtn').classList.remove('hidden');
    document.getElementById('projectModal').classList.remove('hidden');
}

// Save Project
document.getElementById('projectForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('projectName').value.trim();
    const description = document.getElementById('projectDescription').value.trim();
    const status = document.getElementById('projectStatus').value;
    
    if (editMode && currentProjectId) {
        const project = projects.find(p => p.id === currentProjectId);
        project.name = name;
        project.description = description;
        project.status = status;
    } else {
        projects.push({
            id: generateId(),
            name,
            description,
            status,
            tasks: [],
            createdAt: Date.now()
        });
    }
    
    saveData();
    updateDashboard();
    renderProjects();
    closeProjectModal();
});

// Delete Project
function deleteProject() {
    if (!currentProjectId) return;
    if (confirm('Delete this project and all its tasks?')) {
        projects = projects.filter(p => p.id !== currentProjectId);
        saveData();
        updateDashboard();
        renderProjects();
        closeProjectModal();
    }
}

// View Project Details
function viewProjectDetails(id) {
    const project = projects.find(p => p.id === id);
    if (!project) return;
    
    currentProjectId = id;
    document.getElementById('projectDetailsTitle').textContent = project.name;
    document.getElementById('projectDetailsDescription').textContent = project.description || 'No description';
    document.getElementById('projectDetailsStatus').textContent = project.status;
    document.getElementById('projectDetailsStatus').className = `status-badge ${project.status.toLowerCase().replace(' ', '-')}`;
    document.getElementById('projectDetailsProgress').textContent = `${calculateProgress(project)}% Complete`;
    
    renderProjectTasks(project);
    document.getElementById('projectDetailsModal').classList.remove('hidden');
}

// Close Project Details
function closeProjectDetails() {
    document.getElementById('projectDetailsModal').classList.add('hidden');
    currentProjectId = null;
}

// Render Project Tasks
function renderProjectTasks(project) {
    const list = document.getElementById('projectTasksList');
    list.innerHTML = '';
    
    if (project.tasks.length === 0) {
        list.innerHTML = '<p style="text-align:center;color:#999;padding:20px;">No tasks yet</p>';
        return;
    }
    
    project.tasks.forEach(task => {
        list.appendChild(createTaskItem(task, project.id));
    });
}

// Create Task Item
function createTaskItem(task, projectId) {
    const item = document.createElement('div');
    item.className = 'task-item';
    
    const priorityClass = task.priority.toLowerCase();
    
    item.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
               onchange="toggleTask('${projectId}', '${task.id}')">
        <div class="task-details">
            <div class="task-name ${task.completed ? 'completed' : ''}">${task.name}</div>
            <div class="task-meta">
                <span class="priority-badge ${priorityClass}">${task.priority}</span>
                ${task.dueDate ? `<span>📅 ${task.dueDate}</span>` : ''}
            </div>
        </div>
        <div class="task-actions">
            <button class="btn-task-edit" onclick="editTask('${projectId}', '${task.id}')">Edit</button>
            <button class="btn-task-delete" onclick="deleteTaskConfirm('${projectId}', '${task.id}')">Delete</button>
        </div>
    `;
    
    return item;
}

// Open Task Modal
function openTaskModal() {
    if (!currentProjectId) return;
    
    editMode = false;
    currentTaskId = null;
    document.getElementById('taskModalTitle').textContent = 'New Task';
    document.getElementById('taskForm').reset();
    document.getElementById('deleteTaskBtn').classList.add('hidden');
    document.getElementById('taskModal').classList.remove('hidden');
}

// Close Task Modal
function closeTaskModal() {
    document.getElementById('taskModal').classList.add('hidden');
}

// Edit Task
function editTask(projectId, taskId) {
    const project = projects.find(p => p.id === projectId);
    const task = project.tasks.find(t => t.id === taskId);
    
    editMode = true;
    currentProjectId = projectId;
    currentTaskId = taskId;
    document.getElementById('taskModalTitle').textContent = 'Edit Task';
    document.getElementById('taskName').value = task.name;
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskDueDate').value = task.dueDate || '';
    document.getElementById('deleteTaskBtn').classList.remove('hidden');
    document.getElementById('taskModal').classList.remove('hidden');
}

// Save Task
document.getElementById('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!currentProjectId) {
        alert('Please select a project first');
        return;
    }
    
    const name = document.getElementById('taskName').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const dueDate = document.getElementById('taskDueDate').value;
    
    if (!name) {
        alert('Task name is required');
        return;
    }
    
    const project = projects.find(p => p.id === currentProjectId);
    
    if (editMode && currentTaskId) {
        const task = project.tasks.find(t => t.id === currentTaskId);
        task.name = name;
        task.priority = priority;
        task.dueDate = dueDate;
    } else {
        project.tasks.push({
            id: generateId(),
            name,
            priority,
            dueDate,
            completed: false,
            createdAt: Date.now()
        });
    }
    
    saveData();
    updateDashboard();
    renderProjects();
    viewProjectDetails(currentProjectId);
    closeTaskModal();
});

// Delete Task
function deleteTask() {
    if (!currentTaskId) return;
    deleteTaskConfirm(currentProjectId, currentTaskId);
    closeTaskModal();
}

function deleteTaskConfirm(projectId, taskId) {
    if (confirm('Delete this task?')) {
        const project = projects.find(p => p.id === projectId);
        project.tasks = project.tasks.filter(t => t.id !== taskId);
        saveData();
        updateDashboard();
        renderProjects();
        if (document.getElementById('projectDetailsModal').classList.contains('hidden') === false) {
            viewProjectDetails(projectId);
        }
    }
}

// Toggle Task
function toggleTask(projectId, taskId) {
    const project = projects.find(p => p.id === projectId);
    const task = project.tasks.find(t => t.id === taskId);
    task.completed = !task.completed;
    saveData();
    updateDashboard();
    renderProjects();
    if (document.getElementById('projectDetailsModal').classList.contains('hidden') === false) {
        viewProjectDetails(projectId);
    }
}

// Render All Tasks
function renderAllTasks() {
    const list = document.getElementById('allTasksList');
    list.innerHTML = '';
    
    projects.forEach(project => {
        if (project.tasks.length > 0) {
            const header = document.createElement('h3');
            header.textContent = project.name;
            header.style.marginTop = '20px';
            header.style.marginBottom = '15px';
            list.appendChild(header);
            
            project.tasks.forEach(task => {
                list.appendChild(createTaskItem(task, project.id));
            });
        }
    });
}

// Navigation
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const viewName = item.dataset.view;
        
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        views.forEach(view => view.classList.remove('active'));
        document.getElementById(`${viewName}View`).classList.add('active');
        
        pageTitle.textContent = item.querySelector('.text').textContent;
        
        if (window.innerWidth <= 1024) {
            sidebar.classList.remove('active');
        }
    });
});

// Sidebar Toggle
menuToggle.addEventListener('click', () => {
    sidebar.classList.add('active');
});

closeSidebar.addEventListener('click', () => {
    sidebar.classList.remove('active');
});

// Initialize
loadData();
