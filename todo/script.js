const STORAGE_KEY = 'todo-list';
let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let filter = 'all';

const form = document.getElementById('addForm');
const input = document.getElementById('todoInput');
const list = document.getElementById('todoList');
const countEl = document.getElementById('count');
const clearBtn = document.getElementById('clearDone');

// 保存到本地
function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    render();
}

// 渲染列表
function render() {
    const filtered = todos.filter(t => {
        if (filter === 'active') return !t.done;
        if (filter === 'done') return t.done;
        return true;
    });

    list.innerHTML = '';

    if (filtered.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'empty-state';
        empty.innerHTML = `
            <div class="icon">📝</div>
            <p>${filter === 'all' ? '暂无待办，添加一个吧~' : 
              filter === 'active' ? '没有未完成的任务' : '还没有已完成的任务'}</p>
        `;
        list.appendChild(empty);
    } else {
        filtered.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item${todo.done ? ' done' : ''}`;
            li.innerHTML = `
                <button class="todo-check" data-id="${todo.id}"></button>
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <button class="todo-delete" data-id="${todo.id}">×</button>
            `;
            list.appendChild(li);
        });
    }

    const activeCount = todos.filter(t => !t.done).length;
    countEl.textContent = `${activeCount} 项待办`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 添加
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    todos.push({ id: Date.now(), text, done: false });
    input.value = '';
    save();
});

// 切换完成 / 删除
list.addEventListener('click', (e) => {
    const id = Number(e.target.dataset?.id);
    if (!id) return;

    if (e.target.classList.contains('todo-check')) {
        const todo = todos.find(t => t.id === id);
        if (todo) todo.done = !todo.done;
    } else if (e.target.classList.contains('todo-delete')) {
        todos = todos.filter(t => t.id !== id);
    }
    save();
});

// 筛选
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filter = btn.dataset.filter;
        render();
    });
});

// 清除已完成
clearBtn.addEventListener('click', () => {
    todos = todos.filter(t => !t.done);
    save();
});

render();
