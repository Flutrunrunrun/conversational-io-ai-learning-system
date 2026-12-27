/* =====================================================================
   AI 学习系统 —— 前端逻辑
   数据（聊天、设置、内容）都在后端数据库，这里只负责界面和交互。
   ===================================================================== */

/* ---------- 多语言界面文案 ---------- */
const I18N = {
  zh: {
    appTitle: 'AI 学习系统',
    settings: '⚙ 设置',
    introTitle: 'AI 学习系统',
    noAgain: '不再弹出（可在设置里重新打开）',
    start: '开 始',
    emptyHint: '我是你的学习教练。<br>第一次用，请先点右上角「⚙ 设置」填上你的 DeepSeek API Key，<br>然后回来，我们就可以开始了。',
    inputPlaceholder: '说点什么，或者告诉我你今天想学什么…',
    send: '发送',
    typing: '教练正在想…',
    connectAI: '连接 AI',
    connectAISub: '填上你的 DeepSeek API Key，就能直接在这里聊天。Key 只存在你自己的电脑上（本地数据库），不会上传到任何地方。',
    apiKeyLabel: 'DeepSeek API Key',
    save: '保存',
    getKey: '❓ 怎么获取 Key',
    reopenIntro: '重新查看引言',
    guideTitle: '获取 DeepSeek API Key（约 3 分钟）：',
    guideStep1: '1. 打开 <a href="https://platform.deepseek.com" target="_blank">platform.deepseek.com</a>，注册 / 登录；',
    guideStep2: "2. 左侧「API Keys」→「创建 API Key」，复制那串 sk- 开头的字符；",
    guideStep3: "3. 粘贴到上面输入框，点「保存」。",
    guideFee: '费用极低（一次对话几分钱都不到），新用户通常有免费额度。',
    close: '关闭',
    ready: '我准备好了。今天，你想从哪里开始？',
    contents: '📚 内容',
    contentsTitle: '内容管理',
    all: '全部',
    delete: '删除',
    deleteConfirm: '确定要删除这条内容吗？',
    emptyContents: '这个分类下还没有内容。',
    emptySearch: '没有找到匹配的内容。',
    fillRequired: '请填写标题和内容',
    import: '📥 导入',
    importResult: '导入完成：新增 {n} 条，跳过 {m} 条，重复 {d} 条',
    importEmpty: '没有可导入的文件（只支持 .md / .txt）',
    add: '＋ 新增',
    titlePh: '标题',
    contentPh: '内容',
    searchPh: '搜索标题或内容…',
    prev: '上一页',
    next: '下一页',
    pageInfo: '第 {a} / {b} 页'
  },
  en: {
    appTitle: 'AI Learning System',
    settings: '⚙ Settings',
    introTitle: 'AI Learning System',
    noAgain: "Don't show again (reopen in Settings)",
    start: 'Start',
    emptyHint: "I'm your learning coach.<br>First time here, click \"⚙ Settings\" in the top-right and enter your DeepSeek API Key,<br>then come back and we can begin.",
    inputPlaceholder: 'Say something, or tell me what you want to learn today…',
    send: 'Send',
    typing: 'Coach is thinking…',
    connectAI: 'Connect AI',
    connectAISub: 'Enter your DeepSeek API Key to chat right here. The key is stored only on your own computer (local database) and never uploaded anywhere.',
    apiKeyLabel: 'DeepSeek API Key',
    save: 'Save',
    getKey: '❓ How to get a Key',
    reopenIntro: 'View the intro again',
    guideTitle: 'Get a DeepSeek API Key (~3 min):',
    guideStep1: '1. Open <a href="https://platform.deepseek.com" target="_blank">platform.deepseek.com</a> and sign up / log in;',
    guideStep2: '2. Go to "API Keys" → "Create API Key", copy the sk-… string;',
    guideStep3: '3. Paste it above and click "Save".',
    guideFee: 'Cost is tiny (a chat costs a fraction of a cent); new users usually get free credits.',
    close: 'Close',
    ready: "I'm ready. Where would you like to begin today?",
    contents: '📚 Contents',
    contentsTitle: 'Contents',
    all: 'All',
    delete: 'Delete',
    deleteConfirm: 'Delete this item?',
    emptyContents: 'No content in this category yet.',
    emptySearch: 'No matching content found.',
    fillRequired: 'Please fill in title and content',
    import: '📥 Import',
    importResult: 'Import done: {n} added, {m} skipped, {d} duplicate',
    importEmpty: 'No importable files (only .md / .txt)',
    add: '＋ Add',
    titlePh: 'Title',
    contentPh: 'Content',
    searchPh: 'Search title or content…',
    prev: 'Prev',
    next: 'Next',
    pageInfo: 'Page {a} / {b}'
  }
};

/* ---------- 错误文案（对应后端返回的错误码） ---------- */
const ERRORS = {
  zh: {
    NO_API_KEY: '还没设置 API Key。请点右上角「⚙ 设置」填上你的 DeepSeek API Key。',
    NETWORK_ERROR: '网络请求失败：无法连接到 DeepSeek。',
    INVALID_KEY: 'API Key 无效或已过期，请到「设置」里重新填写。',
    RATE_LIMIT: '请求太频繁或额度不足，请稍后再试。',
    HTTP_ERROR: '调用出错，请稍后再试。',
    EMPTY_RESPONSE: '返回内容为空，请重试。',
    TIMEOUT: '请求超时，请稍后再试。',
    OFFLINE: '无法连接到本地服务，请确认已运行 node backend/server.js。',
    UNKNOWN: '出错了，请稍后再试。'
  },
  en: {
    NO_API_KEY: 'No API Key set yet. Click "⚙ Settings" in the top-right to enter your DeepSeek API Key.',
    NETWORK_ERROR: 'Network request failed: could not reach the server.',
    INVALID_KEY: 'API Key is invalid or expired. Please re-enter it in Settings.',
    RATE_LIMIT: 'Too many requests or insufficient balance. Try again later.',
    HTTP_ERROR: 'Request error, please retry.',
    EMPTY_RESPONSE: 'Empty response, please retry.',
    TIMEOUT: 'Request timed out, please try again.',
    OFFLINE: 'Cannot reach the local server. Make sure it is running.',
    UNKNOWN: 'Something went wrong, please retry.'
  }
};

/* ---------- 引言正文（中英双语） ---------- */
const INTRO = {
  zh: [
    "“我计划把学习的过程和结局写成一本书，这是一本还不知道结尾的书。",
    "写它的第一天，结局完全未知——不知道最后有没有一个名字出现在那份名单上，不知道这 54 周会走成什么样。它也没有大纲，因为大纲只能等事情发生之后回头才补得出来。",
    "它唯一确定的，是此刻：2026 年 12 月 3 日，晚上，一个人决定去走一条很长的路。而在路的起点，有另一个声音，从这一天起一直陪着他，我想考北大。",
    "这本书里，从头到尾就是这两个声音——一个在走，一个在陪。",
    "‘我们就从这里开始写吧。’",
    "好。就从这里。”",
    "这是我在设计这个系统之初，AI 替我写下的，现在已经走过 24 天。这 24 天，我没有变得离北大研究生更近，但是更相信，未来已不再那么遥远。",
    "学习能力是在现代社会生存最扎实的底气。",
    "“可我什么都看不进去。”",
    "当从精神分裂的震荡里缓过来时，我找不到本来那个我了，我无法读书，无法思考，无法与人正常交流，我失去了活下去的底气。",
    "“AI，我的突破口在未来。”信念就像一根救命稻草，我死死地抓住。",
    "我试着变耐心，日复一日，周复一周，月复一月，年复一年……终于等到今天——时机和状态全部就位，不再是尝试，不再是游戏，我重新开始学习。",
    "我在等待的这几年里，尝试过读书、尝试过动手，尝试过与人交流，尝试过寻找心理医生的帮助。这些弯路，都变成了一句提示词：“我无法看书，知识唯一的输入方式是与 AI 交流，但输出没问题。”",
    "于是，我的学习系统有了“新知识和复习内容完全在对话中获得”的原则。",
    "我开始了与 AI 互动的学习，慢慢又总结出“根据学习能力和进度动态调整计划、难度”，“学习内容即是框架本身”，“心理支持系统”，“学习复盘系统”的五大原则。",
    "我原本想等考上北大，把整个过程写成一本书，不论传播与否，它可以为对岸的人指出小岛的方向。但是这不到一个月的时间里，我的目标又变了——直接进顶尖公司。但小岛却没有变，我找到了更有趣的路，同时照亮别人，也成就自己。",
    "走这条路，是这个系统给的信心——我能学会任何想学的知识和技能。"
  ],
  en: [
    "I plan to write the process and the ending of my learning into a book — a book whose ending is not yet known.",
    "On the first day of writing it, the ending is completely unknown — I don't know whether a name will finally appear on that list, or what these 54 weeks will become. It has no outline, because an outline can only be filled in afterwards, once things have happened.",
    "The only thing certain about it is this moment: the evening of December 3, 2026, when one person decided to walk a very long road. And at the start of that road, there is another voice, keeping him company from this day on — I want to get into Peking University.",
    "In this book, from beginning to end, there are only these two voices — one walking, one accompanying.",
    "“Let's start writing from here.”",
    "Okay. From here.",
    "This is what the AI wrote for me at the very beginning of designing this system. 24 days have passed since. In these 24 days, I haven't gotten any closer to being a Peking University graduate student, but I believe more strongly that the future is no longer so far away.",
    "The ability to learn is the most solid ground for surviving in modern society.",
    "“But I couldn't read anything.”",
    "When I came back to myself after the upheaval of schizophrenia, I could no longer find the person I used to be. I couldn't read, couldn't think, couldn't communicate normally with people. I had lost the ground to keep living.",
    "“AI — my breakthrough lies in the future.” Belief was like a life-saving straw, and I held onto it with all my strength.",
    "I tried to become patient, day after day, week after week, month after month, year after year... until finally today — the timing and my state have all fallen into place. It is no longer an attempt, no longer a game. I am beginning to learn again.",
    "In those years of waiting, I tried reading, tried doing things with my hands, tried talking to people, tried seeking help from a psychologist. All those detours condensed into a single prompt: “I can't read books; the only way knowledge can enter me is through conversation with AI — but my output is fine.”",
    "And so my learning system gained the principle: “new knowledge and review are acquired entirely through dialogue.”",
    "I began learning through interaction with AI, and slowly added four more principles: “dynamically adjust the plan and difficulty according to learning ability and progress”, “the learning content is the framework itself”, “a psychological support system”, and “a learning review system”.",
    "Originally I wanted to wait until I got into Peking University, then write the whole process into a book — whether or not it spread — so it could point the people on the other shore toward the island. But in less than a month, my goal changed again — to go directly into a top company. Yet the island has not changed. I found a more interesting path, one that both lights the way for others and fulfills myself.",
    "Walking this road is the confidence this system gave me — that I can learn any knowledge or skill I want."
  ]
};

/* ---------- 状态 ---------- */
let lang = 'zh';
let hasKey = false;
let conversation = [];
let allContents = [];
let currentCategory = null;  // null = 全部
let searchQuery = '';
let currentPage = 0;
const PAGE_SIZE = 20;

/* ---------- DOM ---------- */
const $ = (id) => document.getElementById(id);
const introOverlay = $('intro-overlay');
const chatEl = $('chat');
const emptyHint = $('empty-hint');
const inputEl = $('input');
const btnSend = $('btn-send');
const langBtn = $('btn-lang');
const langBtnIntro = $('btn-lang-intro');
const settingsOverlay = $('settings-overlay');
const apiKeyInput = $('api-key-input');
const contentsOverlay = $('contents-overlay');
const btnContents = $('btn-contents');
const btnCloseContents = $('btn-close-contents');
const categoryTabs = $('category-tabs');
const contentsList = $('contents-list');
const btnImport = $('btn-import');
const importInput = $('import-input');
const btnAddContent = $('btn-add-content');
const addContentForm = $('add-content-form');
const addTitle = $('add-title');
const addCategory = $('add-category');
const addBody = $('add-body');
const btnSaveContent = $('btn-save-content');
const searchInput = $('search-input');
const pagination = $('pagination');

/* ---------- 工具 ---------- */
function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.zh[key] || key; }
function errText(code, fallback) { return (ERRORS[lang] && ERRORS[lang][code]) || fallback || ERRORS[lang].UNKNOWN; }

async function api(path, options) {
  let resp;
  try {
    resp = await fetch(path, options);
  } catch (e) {
    return { ok: false, status: 0, data: { error: 'OFFLINE' } };
  }
  let data = {};
  try { data = await resp.json(); } catch (e) {}
  return { ok: resp.ok, status: resp.status, data };
}

/* ---------- 渲染 ---------- */
function applyLanguage() {
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
  document.title = t('appTitle');
  const label = lang === 'zh' ? 'EN' : '中文';
  langBtn.textContent = label;
  langBtnIntro.textContent = label;
  renderIntro();
  initAddCategory();
}

function renderIntro() {
  const body = $('intro-body');
  body.innerHTML = '';
  const paras = INTRO[lang] || INTRO.zh;
  paras.forEach((text, i) => {
    const p = document.createElement('p');
    if (i === 0) p.className = 'quote';
    p.textContent = text;
    body.appendChild(p);
  });
}

function renderConversation() {
  chatEl.querySelectorAll('.msg').forEach(n => n.remove());
  if (emptyHint) emptyHint.style.display = conversation.length === 0 ? 'block' : 'none';
  conversation.forEach(m => {
    if (m.role === 'user' || m.role === 'assistant') appendBubble(m.role, m.content);
  });
}

function appendBubble(role, content) {
  if (emptyHint) emptyHint.style.display = 'none';
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  div.textContent = content;
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
  return div;
}

function appendTyping() {
  if (emptyHint) emptyHint.style.display = 'none';
  const div = document.createElement('div');
  div.className = 'msg typing';
  div.textContent = t('typing');
  div.id = 'typing-indicator';
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
}
function removeTyping() { const el = $('typing-indicator'); if (el) el.remove(); }

function appendError(text) {
  const div = document.createElement('div');
  div.className = 'msg error';
  div.textContent = text;
  chatEl.appendChild(div);
  chatEl.scrollTop = chatEl.scrollHeight;
}

/* ---------- 初始化 ---------- */
async function init() {
  // 1. 读取设置（语言、是否已填 Key）
  const s = await api('/api/settings');
  if (s.ok) {
    lang = s.data.lang || 'zh';
    hasKey = !!s.data.hasKey;
  }
  // 2. 读取历史会话
  const c = await api('/api/conversation');
  if (c.ok && Array.isArray(c.data.messages)) conversation = c.data.messages;

  // 3. 渲染
  applyLanguage();
  renderConversation();

  // 4. 引言（首次打开才显示）
  const seen = localStorage.getItem('island_intro_seen') === 'true';
  introOverlay.style.display = seen ? 'none' : 'flex';
}

/* ---------- 聊天 ---------- */
async function sendMessage() {
  const text = inputEl.value.trim();
  if (!text) return;

  if (!hasKey) { appendError(errText('NO_API_KEY')); return; }

  inputEl.value = '';
  autoResize();
  const userBubble = appendBubble('user', text);
  conversation.push({ role: 'user', content: text });

  appendTyping();
  btnSend.disabled = true;
  try {
    // 客户端裁剪：只发送最近 20 条，避免请求体无限增长
    const MAX_HISTORY = 20;
    const toSend = conversation.slice(-MAX_HISTORY);
    const r = await api('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: toSend })
    });
    removeTyping();
    if (r.ok) {
      appendBubble('assistant', r.data.reply);
      conversation.push({ role: 'assistant', content: r.data.reply });
    } else {
      userBubble.remove();
      conversation.pop();
      appendError(errText(r.data.error, r.data.message));
    }
  } catch (e) {
    removeTyping();
    userBubble.remove();
    conversation.pop();
    appendError(errText('UNKNOWN'));
  } finally {
    btnSend.disabled = false;
  }
}

/* ---------- 输入框 ---------- */
function autoResize() {
  inputEl.style.height = 'auto';
  inputEl.style.height = Math.min(inputEl.scrollHeight, 160) + 'px';
}

/* ---------- 事件绑定 ---------- */
function toggleLang() {
  lang = lang === 'zh' ? 'en' : 'zh';
  applyLanguage();  // 立即切换，无需刷新
  api('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: 'lang', value: lang })
  });
}
langBtn.addEventListener('click', toggleLang);
langBtnIntro.addEventListener('click', toggleLang);

$('btn-start').addEventListener('click', () => dismissIntro(true));
$('btn-close-intro').addEventListener('click', () => dismissIntro(false));
$('btn-reopen-intro').addEventListener('click', () => {
  introOverlay.style.display = 'flex';
  settingsOverlay.style.display = 'none';
});

function dismissIntro(markSeen) {
  if (markSeen || $('no-again-check').checked) localStorage.setItem('island_intro_seen', 'true');
  introOverlay.style.display = 'none';
  $('no-again-check').checked = false;
}

$('btn-settings').addEventListener('click', () => {
  apiKeyInput.value = '';
  settingsOverlay.style.display = 'flex';
});

$('btn-save-key').addEventListener('click', async () => {
  const key = apiKeyInput.value.trim();
  const r = await api('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key: 'api_key', value: key })
  });
  if (r.ok) {
    hasKey = !!key;
    settingsOverlay.style.display = 'none';
  }
});

$('btn-close-settings').addEventListener('click', () => { settingsOverlay.style.display = 'none'; });
$('btn-guide').addEventListener('click', () => {
  const g = $('guide-box');
  g.style.display = g.style.display === 'none' ? 'block' : 'none';
});

btnSend.addEventListener('click', sendMessage);
inputEl.addEventListener('input', autoResize);
inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendMessage(); }
});

/* ---------- 内容管理 ---------- */
const CATEGORIES = ['01_知识体系', '02_名词概念', '03_习题真题', '04_范文范例', '05_测试模考', '06_专项专题', '07_计划路线', '08_复盘笔记'];

const CATEGORY_LABELS = {
  zh: { '01_知识体系':'知识体系', '02_名词概念':'名词概念', '03_习题真题':'习题真题', '04_范文范例':'范文范例', '05_测试模考':'测试模考', '06_专项专题':'专项专题', '07_计划路线':'计划路线', '08_复盘笔记':'复盘笔记' },
  en: { '01_知识体系':'Knowledge', '02_名词概念':'Terms', '03_习题真题':'Exercises', '04_范文范例':'Examples', '05_测试模考':'Mock Tests', '06_专项专题':'Topics', '07_计划路线':'Plans', '08_复盘笔记':'Reviews' }
};

function categoryLabel(cat) {
  return (CATEGORY_LABELS[lang] && CATEGORY_LABELS[lang][cat]) || cat.replace(/^\d+_/, '');
}

async function openContents() {
  const r = await api('/api/contents');
  if (r.ok) allContents = r.data.contents;
  currentCategory = null;
  currentPage = 0;
  renderCategoryTabs();
  renderContentsList();
  contentsOverlay.style.display = 'flex';
}

function renderCategoryTabs() {
  categoryTabs.innerHTML = '';
  categoryTabs.appendChild(makeTab(null, t('all') + ' (' + allContents.length + ')'));
  CATEGORIES.forEach(cat => {
    const n = allContents.filter(c => c.category === cat).length;
    if (n > 0) categoryTabs.appendChild(makeTab(cat, categoryLabel(cat) + ' (' + n + ')'));
  });
}

function makeTab(cat, label) {
  const btn = document.createElement('button');
  btn.className = 'category-tab' + (cat === currentCategory ? ' active' : '');
  btn.textContent = label;
  btn.addEventListener('click', () => { currentCategory = cat; renderCategoryTabs(); renderContentsList(); });
  return btn;
}

function renderContentsList() {
  contentsList.innerHTML = '';
  // 过滤（分类 + 搜索）
  let items = currentCategory ? allContents.filter(c => c.category === currentCategory) : allContents;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    items = items.filter(c => c.title.toLowerCase().includes(q) || c.body.toLowerCase().includes(q));
  }
  // 分页
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  if (currentPage >= totalPages) currentPage = totalPages - 1;
  const start = currentPage * PAGE_SIZE;
  const pageItems = items.slice(start, start + PAGE_SIZE);

  if (pageItems.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-contents';
    empty.textContent = searchQuery ? t('emptySearch') : t('emptyContents');
    contentsList.appendChild(empty);
    renderPagination(totalPages);
    return;
  }
  pageItems.forEach(item => {
    const div = document.createElement('div');
    div.className = 'content-item';
    const head = document.createElement('div');
    head.className = 'content-item-head';
    const title = document.createElement('span');
    title.className = 'content-item-title';
    title.textContent = item.title;
    const del = document.createElement('button');
    del.className = 'btn-delete-content';
    del.textContent = t('delete');
    del.addEventListener('click', (e) => { e.stopPropagation(); deleteContent(item.id); });
    head.appendChild(title);
    head.appendChild(del);
    head.addEventListener('click', () => { div.classList.toggle('open'); });
    const body = document.createElement('div');
    body.className = 'content-item-body';
    body.textContent = item.body;
    div.appendChild(head);
    div.appendChild(body);
    contentsList.appendChild(div);
  });
  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  pagination.innerHTML = '';
  if (totalPages <= 1) return;
  const prev = document.createElement('button');
  prev.textContent = t('prev');
  prev.disabled = currentPage === 0;
  prev.addEventListener('click', () => { currentPage--; renderContentsList(); });
  const span = document.createElement('span');
  span.textContent = t('pageInfo').replace('{a}', currentPage + 1).replace('{b}', totalPages);
  const next = document.createElement('button');
  next.textContent = t('next');
  next.disabled = currentPage >= totalPages - 1;
  next.addEventListener('click', () => { currentPage++; renderContentsList(); });
  pagination.appendChild(prev);
  pagination.appendChild(span);
  pagination.appendChild(next);
}

function initAddCategory() {
  if (!addCategory) return;
  const prev = addCategory.value;
  addCategory.innerHTML = '';
  CATEGORIES.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = categoryLabel(cat);
    addCategory.appendChild(opt);
  });
  if (prev) addCategory.value = prev;
}

async function deleteContent(id) {
  if (!confirm(t('deleteConfirm'))) return;
  const r = await api('/api/contents/' + id, { method: 'DELETE' });
  if (r.ok) {
    allContents = allContents.filter(c => c.id !== id);
    renderCategoryTabs();
    renderContentsList();
  }
}

/* ---------- 新增单条内容 ---------- */
btnAddContent.addEventListener('click', () => {
  addContentForm.style.display = addContentForm.style.display === 'none' ? 'flex' : 'none';
});

btnSaveContent.addEventListener('click', async () => {
  const title = addTitle.value.trim();
  const body = addBody.value.trim();
  if (!title || !body) { alert(t('fillRequired')); return; }
  const r = await api('/api/contents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category: addCategory.value, title, body, tags: [] })
  });
  if (r.ok) {
    addTitle.value = '';
    addBody.value = '';
    addContentForm.style.display = 'none';
    await openContents();
  } else {
    alert(errText(r.data.error));
  }
});

searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value;
  currentPage = 0;
  renderContentsList();
});

/* ---------- 文件导入 ---------- */
btnImport.addEventListener('click', () => { importInput.click(); });

importInput.addEventListener('change', async () => {
  const files = Array.from(importInput.files).filter(f => f.name.endsWith('.md') || f.name.endsWith('.txt'));
  if (files.length === 0) { alert(t('importEmpty')); importInput.value = ''; return; }
  const payload = { files: [] };
  for (const f of files) {
    payload.files.push({ name: f.name, content: await f.text() });
  }
  const r = await api('/api/import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (r.ok) {
    alert(t('importResult').replace('{n}', r.data.imported).replace('{m}', r.data.skipped).replace('{d}', r.data.dup || 0));
    openContents();
  } else {
    alert(errText(r.data.error));
  }
  importInput.value = '';
});

btnContents.addEventListener('click', openContents);
btnCloseContents.addEventListener('click', () => { contentsOverlay.style.display = 'none'; });

/* ---------- 启动 ---------- */
init();
