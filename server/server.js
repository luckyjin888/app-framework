require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '..')));

let users = new Map();

function loadUsers() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, 'utf8');
      const arr = JSON.parse(raw || '[]');
      users.clear();
      arr.forEach(function (u) {
        if (u.username) users.set(u.username, {
          passwordHash: u.passwordHash,
          createdAt: u.createdAt,
          nickname: u.nickname != null ? u.nickname : u.username
        });
      });
    }
  } catch (e) {
    console.warn('Load users failed:', e.message);
  }
}

function saveUsers() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const arr = [];
    users.forEach(function (v, k) {
      arr.push({ username: k, passwordHash: v.passwordHash, createdAt: v.createdAt, nickname: v.nickname != null ? v.nickname : k });
    });
    fs.writeFileSync(USERS_FILE, JSON.stringify(arr, null, 2), 'utf8');
  } catch (e) {
    console.warn('Save users failed:', e.message);
  }
}

loadUsers();

function checkAdminPassword(inputPassword) {
  if (ADMIN_PASSWORD_HASH) {
    return bcrypt.compareSync(inputPassword, ADMIN_PASSWORD_HASH);
  }
  if (ADMIN_PASSWORD) {
    return inputPassword === ADMIN_PASSWORD;
  }
  return false;
}

function authMiddleware(req, res, next) {
  const token = req.headers.authorization && req.headers.authorization.replace(/^Bearer\s+/i, '') || req.cookies?.token;
  if (!token) {
    return res.status(401).json({ ok: false, message: '未登录' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ ok: false, message: '登录已过期或无效' });
  }
}

function issueToken(username) {
  return jwt.sign(
    { username: username, sub: username },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function setTokenCookie(res, token) {
  res.cookie('token', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000, path: '/', sameSite: 'lax' });
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ ok: false, message: '请填写账号和密码' });
  }
  const name = (username + '').trim();
  if (!name) {
    return res.status(400).json({ ok: false, message: '请填写账号' });
  }
  if (name === ADMIN_USERNAME && checkAdminPassword(password)) {
    const token = issueToken(ADMIN_USERNAME);
    setTokenCookie(res, token);
    return res.json({ ok: true, token, username: ADMIN_USERNAME });
  }
  const user = users.get(name);
  if (user && bcrypt.compareSync(password, user.passwordHash)) {
    const token = issueToken(name);
    setTokenCookie(res, token);
    return res.json({ ok: true, token, username: name });
  }
  res.status(401).json({ ok: false, message: '账号或密码错误' });
});

app.post('/api/register', (req, res) => {
  const { username, password } = req.body || {};
  const name = (username + '').trim();
  if (!name || name.length < 2 || name.length > 32) {
    return res.status(400).json({ ok: false, message: '账号长度为 2～32 个字符' });
  }
  if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(name)) {
    return res.status(400).json({ ok: false, message: '账号仅支持字母、数字、下划线、中文' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ ok: false, message: '密码至少 6 位' });
  }
  if (name === ADMIN_USERNAME || users.has(name)) {
    return res.status(400).json({ ok: false, message: '该账号已被使用' });
  }
  const nickname = (req.body.nickname != null && typeof req.body.nickname === 'string') ? req.body.nickname.trim().slice(0, 32) : name;
  const passwordHash = bcrypt.hashSync(password, 10);
  const createdAt = new Date().toISOString();
  users.set(name, { passwordHash: passwordHash, createdAt: createdAt, nickname: nickname || name });
  saveUsers();
  const token = issueToken(name);
  setTokenCookie(res, token);
  res.json({ ok: true, token, username: name, nickname: users.get(name).nickname });
});

function adminOnly(req, res, next) {
  if (req.user && req.user.username === ADMIN_USERNAME) return next();
  return res.status(403).json({ ok: false, message: '仅管理员可操作' });
}

app.get('/api/me', authMiddleware, (req, res) => {
  const u = req.user.username;
  let nickname = u;
  if (u === ADMIN_USERNAME) {
    nickname = process.env.ADMIN_NICKNAME || u;
  } else {
    const rec = users.get(u);
    if (rec && rec.nickname) nickname = rec.nickname;
  }
  res.json({ ok: true, username: u, nickname: nickname });
});

app.get('/api/users', authMiddleware, adminOnly, (req, res) => {
  const list = [];
  users.forEach(function (v, k) {
    list.push({ username: k, nickname: v.nickname != null ? v.nickname : k, createdAt: v.createdAt });
  });
  list.sort(function (a, b) { return (a.createdAt || '').localeCompare(b.createdAt || ''); });
  res.json({ ok: true, users: list });
});

app.patch('/api/users/:username', authMiddleware, (req, res) => {
  const target = (req.params.username || '').trim();
  if (!target) return res.status(400).json({ ok: false, message: '缺少用户名' });
  const isAdmin = req.user.username === ADMIN_USERNAME;
  const rec = users.get(target);
  if (!rec) return res.status(404).json({ ok: false, message: '用户不存在' });
  if (!isAdmin && req.user.username !== target) {
    return res.status(403).json({ ok: false, message: '只能修改自己的昵称' });
  }
  const nickname = (req.body && req.body.nickname != null && typeof req.body.nickname === 'string')
    ? req.body.nickname.trim().slice(0, 32) : (rec.nickname != null ? rec.nickname : target);
  rec.nickname = nickname || target;
  saveUsers();
  res.json({ ok: true, username: target, nickname: rec.nickname });
});

app.post('/api/logout', (req, res) => {
  res.clearCookie('token', { path: '/' });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log('App framework server with auth running at http://localhost:' + PORT);
  console.log('Multi-user: register with POST /api/register, users stored in server/data/users.json');
});
