// 后端引擎：node:http 服务器，零外部依赖
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { db } = require('./db');
const { chat } = require('./services/ai');
const { resolveMeta } = require('./services/classify');
const { retrieveContent, contentOverview } = require('./services/content');

const PORT = process.env.PORT || 3000;
const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

/* ---------- 响应工具 ---------- */
function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    const LIMIT = 20 * 1024 * 1024; // 20MB
    req.on('data', c => {
      size += c.length;
      if (size > LIMIT) { reject(httpError(413, '请求体过大')); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8'); // 累积成 Buffer 一次性解码，避免 UTF-8 跨包损坏
      if (!text.trim()) { resolve({}); return; }
      try { resolve(JSON.parse(text)); }
      catch (e) { reject(httpError(400, '请求体不是有效的 JSON')); }
    });
    req.on('error', reject);
  });
}

/* ---------- 设置 ---------- */
function getSetting(key) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : null;
}
function setSetting(key, value) {
  db.prepare('INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, value);
}

/* ---------- 静态文件 ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function serveStatic(req, res, pathname) {
  const filePath = pathname === '/' ? '/index.html' : pathname;
  const full = path.normalize(path.join(FRONTEND_DIR, filePath));
  // 目录边界：用 path.relative 防御路径穿越
  const rel = path.relative(FRONTEND_DIR, full);
  if (rel.startsWith('..') || path.isAbsolute(rel)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not Found'); return; }
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

/* ---------- API ---------- */
async function handleApi(req, res, url) {
  const p = url.pathname;

  // 聊天
  if (p === '/api/chat' && req.method === 'POST') {
    const body = await readBody(req);
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const apiKey = getSetting('api_key') || '';
    const lang = getSetting('lang') || 'zh';
    if (!apiKey) { sendJson(res, 400, { error: 'NO_API_KEY' }); return; }
    try {
      // 内容库感知：检索与当前问题相关的内容，注入 AI 上下文
      const lastUser = [...messages].reverse().find(m => m.role === 'user');
      const query = lastUser ? lastUser.content : '';
      const relevant = retrieveContent(query);
      const overviewRows = contentOverview();
      const overview = overviewRows.length
        ? '你的内容库结构：' + overviewRows.map(r => r.category + '(' + r.n + '条)').join('、') + '。回答时优先引用内容库中的资料。'
        : '';
      // 上下文裁剪：最多保留最近 20 条，避免 token / 请求体超限
      const MAX_HISTORY = 20;
      const trimmed = messages.length > MAX_HISTORY ? messages.slice(-MAX_HISTORY) : messages;
      const reply = await chat(trimmed, apiKey, lang, { overview, relevant });
      // 成功后才写入消息，避免失败留下孤儿消息
      if (lastUser) db.prepare('INSERT INTO messages(role, content) VALUES(?, ?)').run('user', lastUser.content);
      db.prepare('INSERT INTO messages(role, content) VALUES(?, ?)').run('assistant', reply);
      sendJson(res, 200, { reply });
    } catch (e) {
      sendJson(res, e.status || 500, { error: e.code || 'UNKNOWN', message: e.message });
    }
    return;
  }

  // 设置
  if (p === '/api/settings' && req.method === 'GET') {
    sendJson(res, 200, { lang: getSetting('lang') || 'zh', hasKey: !!(getSetting('api_key')) });
    return;
  }
  if (p === '/api/settings' && req.method === 'POST') {
    const body = await readBody(req);
    if (body.key === 'api_key') setSetting('api_key', String(body.value || ''));
    else if (body.key === 'lang') setSetting('lang', body.value === 'en' ? 'en' : 'zh');
    else { sendJson(res, 400, { error: 'INVALID_SETTING' }); return; }
    sendJson(res, 200, { ok: true });
    return;
  }

  // 会话历史
  if (p === '/api/conversation' && req.method === 'GET') {
    const rows = db.prepare('SELECT role, content FROM messages ORDER BY id').all();
    sendJson(res, 200, { messages: rows });
    return;
  }
  if (p === '/api/conversation' && req.method === 'DELETE') {
    db.prepare('DELETE FROM messages').run();
    sendJson(res, 200, { ok: true });
    return;
  }

  // 内容（八大分类）
  if (p === '/api/contents' && req.method === 'GET') {
    const category = url.searchParams.get('category');
    const rows = category
      ? db.prepare('SELECT * FROM contents WHERE category = ? ORDER BY id').all(category)
      : db.prepare('SELECT * FROM contents ORDER BY category, id').all();
    sendJson(res, 200, { contents: rows });
    return;
  }
  if (p === '/api/contents' && req.method === 'POST') {
    const body = await readBody(req);
    const category = String(body.category || '01_知识体系');
    const title = String(body.title || '');
    const content = String(body.body || '');
    const tags = JSON.stringify(body.tags || []);
    if (!title || !content) { sendJson(res, 400, { error: 'MISSING_FIELDS' }); return; }
    const info = db.prepare('INSERT INTO contents(category, title, body, tags) VALUES(?, ?, ?, ?)').run(category, title, content, tags);
    sendJson(res, 200, { ok: true, id: Number(info.lastInsertRowid) });
    return;
  }
  if (p.startsWith('/api/contents/') && req.method === 'DELETE') {
    const id = Number(p.split('/').pop());
    if (!Number.isInteger(id) || id <= 0) { sendJson(res, 400, { error: 'INVALID_ID' }); return; }
    db.prepare('DELETE FROM contents WHERE id = ?').run(id);
    sendJson(res, 200, { ok: true });
    return;
  }

  // 批量导入（网页端上传文件，frontmatter 优先，按文件名分类，去重）
  if (p === '/api/import' && req.method === 'POST') {
    const body = await readBody(req);
    const files = Array.isArray(body.files) ? body.files : [];
    const existing = new Set(db.prepare('SELECT title FROM contents').all().map(r => r.title));
    let imported = 0, skipped = 0, dup = 0;
    for (const f of files) {
      const name = String(f.name || '');
      const content = String(f.content || '');
      if (!name || !content) continue;
      const meta = resolveMeta(name, content);
      if (!meta.category) { skipped++; continue; }
      if (existing.has(meta.title)) { dup++; continue; }
      db.prepare('INSERT INTO contents(category, title, body, tags) VALUES(?, ?, ?, ?)').run(meta.category, meta.title, content, JSON.stringify(meta.tags));
      existing.add(meta.title);
      imported++;
    }
    sendJson(res, 200, { ok: true, imported, skipped, dup });
    return;
  }

  sendJson(res, 404, { error: 'NOT_FOUND' });
}

/* ---------- 服务器 ---------- */
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  // CSRF 防护：非 GET/HEAD 请求，若带 Origin 则必须与 Host 同源
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (origin && host) {
      let originHost = null;
      try { originHost = new URL(origin).host; } catch (e) {}
      if (originHost && originHost !== host) {
        sendJson(res, 403, { error: 'FORBIDDEN' });
        return;
      }
    }
  }
  if (url.pathname.startsWith('/api/')) {
    handleApi(req, res, url).catch(e => sendJson(res, e.status || 500, { error: e.status ? 'BAD_REQUEST' : 'UNKNOWN', message: e.message }));
  } else {
    serveStatic(req, res, url.pathname);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('✅ 学习系统已启动： http://127.0.0.1:' + PORT);
  console.log('   仅本机可访问（已绑定 127.0.0.1）');
  console.log('   数据库：', require('./db').DB_PATH);
});
