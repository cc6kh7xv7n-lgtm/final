document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');
    const allBtn = document.getElementById('all-btn');
    const activeBtn = document.getElementById('active-btn');
    const completedBtn = document.getElementById('completed-btn');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let filter = 'all';

    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    allBtn.addEventListener('click', () => setFilter('all'));
    activeBtn.addEventListener('click', () => setFilter('active'));
    completedBtn.addEventListener('click', () => setFilter('completed'));
    clearCompletedBtn.addEventListener('click', clearCompleted);

    renderTasks();

    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') return;

        const task = {
            id: Date.now(),
            text: taskText,
            completed: false
        };

        tasks.push(task);
        saveTasks();
        renderTasks();
        taskInput.value = '';
    }

    function renderTasks() {
        taskList.innerHTML = '';
        const filteredTasks = tasks.filter(task => {
            if (filter === 'active') return !task.completed;
            if (filter === 'completed') return task.completed;
            return true;
        });

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = task.completed ? 'completed' : '';

            li.innerHTML = `
                <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text">${task.text}</span>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            `;

            const checkbox = li.querySelector('.checkbox');
            const taskText = li.querySelector('.task-text');
            const editBtn = li.querySelector('.edit-btn');
            const deleteBtn = li.querySelector('.delete-btn');

            checkbox.addEventListener('change', () => toggleComplete(task.id));
            taskText.addEventListener('dblclick', () => startEdit(task.id, taskText));
            editBtn.addEventListener('click', () => startEdit(task.id, taskText));
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            taskList.appendChild(li);
        });
    }

    function toggleComplete(id) {
        const task = tasks.find(t => t.id === id);
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }

    function startEdit(id, taskTextElement) {
        const task = tasks.find(t => t.id === id);
        const input = document.createElement('input');
        input.type = 'text';
        input.value = task.text;
        input.className = 'edit-input';

        taskTextElement.replaceWith(input);
        input.focus();
        input.select();

        input.addEventListener('blur', () => finishEdit(id, input, taskTextElement));
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                finishEdit(id, input, taskTextElement);
            }
        });
    }

    function finishEdit(id, input, taskTextElement) {
        const newText = input.value.trim();
        if (newText !== '') {
            const task = tasks.find(t => t.id === id);
            task.text = newText;
            saveTasks();
        }
        input.replaceWith(taskTextElement);
        taskTextElement.textContent = newText || taskTextElement.textContent;
        renderTasks();
    }

    function deleteTask(id) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    }

    function setFilter(newFilter) {
        filter = newFilter;
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        if (newFilter === 'all') allBtn.classList.add('active');
        else if (newFilter === 'active') activeBtn.classList.add('active');
        else if (newFilter === 'completed') completedBtn.classList.add('active');
        renderTasks();
    }

    function clearCompleted() {
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
        renderTasks();
    }

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
});