const crypto = require('crypto');
const path = require('path');
const express = require('express');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64);
}

// Demo account only: username "demo", password "demo1234".
const salt = crypto.randomBytes(16);
const users = [{ username: 'demo', salt, passwordHash: hashPassword('demo1234', salt) }];

// Kept in memory so the sample needs no database. A restart clears everything.
const sessions = new Map();
const todos = [];
let nextId = 1;

function requireLogin(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const username = sessions.get(token);
  if (!username) return res.status(401).json({ error: 'Please log in' });
  req.username = username;
  next();
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find((u) => u.username === username);
  const valid =
    user &&
    typeof password === 'string' &&
    crypto.timingSafeEqual(user.passwordHash, hashPassword(password, user.salt));
  if (!valid) return res.status(401).json({ error: 'Wrong username or password' });

  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, username);
  res.json({ token });
});

app.get('/api/todos', requireLogin, (req, res) => {
  res.json(todos.filter((t) => t.username === req.username));
});

app.post('/api/todos', requireLogin, (req, res) => {
  const text = String(req.body.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Text is required' });
  const todo = { id: nextId++, username: req.username, text, done: false };
  todos.push(todo);
  res.status(201).json(todo);
});

app.patch('/api/todos/:id', requireLogin, (req, res) => {
  const todo = todos.find((t) => t.id === Number(req.params.id) && t.username === req.username);
  if (!todo) return res.status(404).json({ error: 'Todo not found' });
  todo.done = !todo.done;
  res.json(todo);
});

app.delete('/api/todos/:id', requireLogin, (req, res) => {
  const index = todos.findIndex((t) => t.id === Number(req.params.id) && t.username === req.username);
  if (index === -1) return res.status(404).json({ error: 'Todo not found' });
  todos.splice(index, 1);
  res.status(204).end();
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Todo app running on http://localhost:${port}`));
