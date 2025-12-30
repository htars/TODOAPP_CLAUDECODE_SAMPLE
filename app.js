class TodoApp {
    constructor() {
        this.db = new TodoDatabase();
        this.todos = [];
        this.currentFilter = 'all';
        this.currentPriorityFilter = 'all';
        this.currentCategoryFilter = 'all';
        this.init();
    }

    async init() {
        try {
            await this.db.init();
            await this.migrateFromLocalStorage();
            await this.loadTodos();
            this.initElements();
            this.initEventListeners();
            this.updateCategoryFilter();
            this.render();
        } catch (error) {
            console.error('Failed to initialize app:', error);
            alert('アプリケーションの初期化に失敗しました。ブラウザがIndexedDBをサポートしているか確認してください。');
        }
    }

    async migrateFromLocalStorage() {
        const stored = localStorage.getItem('todos');
        if (stored) {
            try {
                const todos = JSON.parse(stored);
                const count = await this.db.getCount();

                if (count === 0 && todos.length > 0) {
                    console.log('Migrating from LocalStorage to IndexedDB...');
                    await this.db.bulkAdd(todos);
                    console.log(`Migrated ${todos.length} todos from LocalStorage`);
                    localStorage.removeItem('todos');
                }
            } catch (error) {
                console.error('Migration failed:', error);
            }
        }
    }

    async loadTodos() {
        try {
            this.todos = await this.db.getAllTodos();
        } catch (error) {
            console.error('Failed to load todos:', error);
            this.todos = [];
        }
    }

    initElements() {
        this.todoInput = document.getElementById('todoInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.dueDateInput = document.getElementById('dueDateInput');
        this.categoryInput = document.getElementById('categoryInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.priorityFilter = document.getElementById('priorityFilter');
        this.categoryFilter = document.getElementById('categoryFilter');
        this.totalCount = document.getElementById('totalCount');
        this.activeCount = document.getElementById('activeCount');
        this.completedCount = document.getElementById('completedCount');
    }

    initEventListeners() {
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;
                this.render();
            });
        });

        this.priorityFilter.addEventListener('change', (e) => {
            this.currentPriorityFilter = e.target.value;
            this.render();
        });

        this.categoryFilter.addEventListener('change', (e) => {
            this.currentCategoryFilter = e.target.value;
            this.render();
        });
    }

    async addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) return;

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            priority: this.prioritySelect.value,
            dueDate: this.dueDateInput.value,
            category: this.categoryInput.value.trim() || 'なし',
            createdAt: new Date().toISOString()
        };

        try {
            await this.db.addTodo(todo);
            this.todos.push(todo);
            this.updateCategoryFilter();
            this.render();

            this.todoInput.value = '';
            this.dueDateInput.value = '';
            this.categoryInput.value = '';
        } catch (error) {
            console.error('Failed to add todo:', error);
            alert('TODOの追加に失敗しました');
        }
    }

    async toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            try {
                await this.db.updateTodo(todo);
                this.render();
            } catch (error) {
                console.error('Failed to update todo:', error);
                todo.completed = !todo.completed;
                alert('TODOの更新に失敗しました');
            }
        }
    }

    async deleteTodo(id) {
        try {
            await this.db.deleteTodo(id);
            this.todos = this.todos.filter(t => t.id !== id);
            this.updateCategoryFilter();
            this.render();
        } catch (error) {
            console.error('Failed to delete todo:', error);
            alert('TODOの削除に失敗しました');
        }
    }

    getFilteredTodos() {
        let filtered = this.todos;

        if (this.currentFilter === 'active') {
            filtered = filtered.filter(t => !t.completed);
        } else if (this.currentFilter === 'completed') {
            filtered = filtered.filter(t => t.completed);
        }

        if (this.currentPriorityFilter !== 'all') {
            filtered = filtered.filter(t => t.priority === this.currentPriorityFilter);
        }

        if (this.currentCategoryFilter !== 'all') {
            filtered = filtered.filter(t => t.category === this.currentCategoryFilter);
        }

        return filtered;
    }

    updateCategoryFilter() {
        const categories = [...new Set(this.todos.map(t => t.category))];

        this.categoryFilter.innerHTML = '<option value="all">すべてのカテゴリ</option>';
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            this.categoryFilter.appendChild(option);
        });
    }

    isOverdue(dueDate) {
        if (!dueDate) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate);
        return due < today;
    }

    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
    }

    render() {
        const filtered = this.getFilteredTodos();

        this.todoList.innerHTML = '';

        filtered.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item priority-${todo.priority} ${todo.completed ? 'completed' : ''}`;

            const overdue = !todo.completed && this.isOverdue(todo.dueDate);

            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <div class="todo-content">
                    <div class="todo-text">${this.escapeHtml(todo.text)}</div>
                    <div class="todo-meta">
                        <span class="priority-badge priority-${todo.priority}">
                            ${todo.priority === 'high' ? '高' : todo.priority === 'medium' ? '中' : '低'}
                        </span>
                        ${todo.dueDate ? `<span class="due-date ${overdue ? 'overdue' : ''}">期限: ${this.formatDate(todo.dueDate)}</span>` : ''}
                        ${todo.category ? `<span class="category-tag">${this.escapeHtml(todo.category)}</span>` : ''}
                    </div>
                </div>
                <button class="delete-btn">削除</button>
            `;

            li.querySelector('.todo-checkbox').addEventListener('click', () => {
                this.toggleTodo(todo.id);
            });

            li.querySelector('.delete-btn').addEventListener('click', () => {
                this.deleteTodo(todo.id);
            });

            this.todoList.appendChild(li);
        });

        this.updateStats();
    }

    updateStats() {
        const total = this.todos.length;
        const active = this.todos.filter(t => !t.completed).length;
        const completed = this.todos.filter(t => t.completed).length;

        this.totalCount.textContent = `合計: ${total}`;
        this.activeCount.textContent = `未完了: ${active}`;
        this.completedCount.textContent = `完了: ${completed}`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
