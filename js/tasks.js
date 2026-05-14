document.addEventListener('DOMContentLoaded', () => {
    Components.renderSidebar('tasks');
    Components.renderTopnav('My Tasks');

    const form = document.getElementById('add-task-form');
    const container = document.getElementById('task-list-container');
    
    // Default date to today
    document.getElementById('new-task-date').value = new Date().toISOString().split('T')[0];

    function renderTasks() {
        const tasks = Store.getTasks();
        
        // Sort: Pending first, then by date. Completed at the bottom.
        tasks.sort((a, b) => {
            if (a.completed === b.completed) {
                return a.dueDate.localeCompare(b.dueDate);
            }
            return a.completed ? 1 : -1;
        });

        container.innerHTML = '';

        if (tasks.length === 0) {
            container.innerHTML = `
                <div class="text-center" style="padding: 3rem; color: var(--text-secondary);">
                    <i class="fas fa-check-circle" style="font-size: 3rem; margin-bottom: 1rem; color: var(--success);"></i>
                    <p>All caught up! You have no pending tasks.</p>
                </div>
            `;
            return;
        }

        tasks.forEach(task => {
            const isLate = !task.completed && new Date(task.dueDate) < new Date(new Date().setHours(0,0,0,0));
            const dateColor = isLate ? 'color: var(--danger); font-weight: bold;' : '';

            const div = document.createElement('div');
            div.className = `task-item glass ${task.completed ? 'completed' : ''}`;
            div.innerHTML = `
                <input type="checkbox" class="task-checkbox" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
                <div class="task-content">
                    <div class="task-title">${task.title}</div>
                    <div class="task-meta" style="${dateColor}">
                        <i class="far fa-calendar-alt"></i> Due: ${task.dueDate}
                        ${isLate ? ' <span class="badge badge-danger" style="margin-left: 0.5rem;">Overdue</span>' : ''}
                    </div>
                </div>
                <button class="delete-task" data-id="${task.id}">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            container.appendChild(div);
        });

        // Attach events
        document.querySelectorAll('.task-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                const isChecked = e.currentTarget.checked;
                toggleTask(id, isChecked);
            });
        });

        document.querySelectorAll('.delete-task').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                deleteTask(id);
            });
        });
    }

    function toggleTask(id, completed) {
        const tasks = Store.getTasks();
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = completed;
            Store.saveTask(task);
            renderTasks();
        }
    }

    function deleteTask(id) {
        Store.deleteTask(id);
        renderTasks();
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('new-task-title').value;
        const dueDate = document.getElementById('new-task-date').value;

        const newTask = {
            id: 'TASK_' + Date.now(),
            title,
            dueDate,
            completed: false
        };

        Store.saveTask(newTask);
        document.getElementById('new-task-title').value = '';
        renderTasks();
    });

    renderTasks();
});
