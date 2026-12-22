const loginForm = document.getElementById('login-form');
const todoSection = document.getElementById('todo-section');
const todoForm = document.getElementById('todo-form');
const todoList = document.getElementById('todo-list');
const message = document.getElementById('message');

let token = '';

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

// Runs an action and shows any error on the page.
async function run(action) {
  message.textContent = '';
  try {
    await action();
  } catch (err) {
    message.textContent = err.message;
  }
}

async function showTodos() {
  const todos = await api('GET', '/api/todos');
  todoList.replaceChildren(
    ...todos.map((todo) => {
      const item = document.createElement('li');
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = todo.done;
      checkbox.addEventListener('change', () =>
        run(async () => {
          await api('PATCH', `/api/todos/${todo.id}`);
          await showTodos();
        })
      );
      label.append(checkbox, ` ${todo.text} `);

      const remove = document.createElement('button');
      remove.textContent = 'Delete';
      remove.addEventListener('click', () =>
        run(async () => {
          await api('DELETE', `/api/todos/${todo.id}`);
          await showTodos();
        })
      );
      item.append(label, remove);
      return item;
    })
  );
}

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  run(async () => {
    const { username, password } = Object.fromEntries(new FormData(loginForm));
    ({ token } = await api('POST', '/api/login', { username, password }));
    loginForm.hidden = true;
    todoSection.hidden = false;
    await showTodos();
  });
});

todoForm.addEventListener('submit', (event) => {
  event.preventDefault();
  run(async () => {
    await api('POST', '/api/todos', { text: new FormData(todoForm).get('text') });
    todoForm.reset();
    await showTodos();
  });
});
