// 内容检索：让 AI 教练能"看到"内容库
const { db } = require('../db');

// 中文停用词（常见虚词、疑问词、寒暄）
const STOPWORDS = new Set([
  '的', '了', '是', '我', '你', '他', '她', '它', '这', '那', '们', '个', '和', '与', '或',
  '在', '有', '就', '都', '不', '要', '能', '会', '吗', '呢', '吧', '啊', '呀', '哦', '嗯',
  '什么', '怎么', '为什么', '怎么办', '如何', '哪个', '哪些', '谁', '哪',
  '你好', '谢谢', '请问', '麻烦', '老师', '教练', '帮我', '我想', '我要', '请',
  '今天', '明天', '昨天', '现在', '然后', '所以', '但是', '因为', '如果', '可以',
  '一下', '这个', '那个', '这些', '那些', '一个', '一些', '告诉', '知道', '觉得',
  '应该', '还是', '还有', '没有', '不是', '就是', '关于', '对于', '以及', '或者'
]);

const MIN_SCORE = 3;  // 相关度阈值：标题命中 1 次（+3）或正文命中 3 次（+3）才注入

// 提取关键词：英文按词切，中文用 2~4 字 n-gram，过滤停用词
function tokenize(text) {
  const s = String(text);
  const terms = new Set();
  // 英文 / 数字词（>=2 字符）
  for (const m of s.matchAll(/[a-zA-Z0-9]{2,}/g)) terms.add(m[0].toLowerCase());
  // 中文：2~4 字 n-gram，过滤停用词
  const cjk = s.replace(/[^\u4e00-\u9fa5]+/g, '');
  for (let n = 4; n >= 2; n--) {
    for (let i = 0; i + n <= cjk.length; i++) {
      const g = cjk.slice(i, i + n);
      if (!STOPWORDS.has(g)) terms.add(g);
    }
  }
  return [...terms];
}

// 检索与 query 最相关的内容（标题命中权重更高，全文扫描避免长文档盲区）
function retrieveContent(query, limit = 3) {
  const terms = tokenize(query);
  if (terms.length === 0) return [];
  const all = db.prepare('SELECT id, category, title, body FROM contents').all();
  return all
    .map(c => {
      let score = 0;
      const title = c.title.toLowerCase();
      const body = c.body.toLowerCase();
      for (const t of terms) {
        if (title.includes(t)) score += 3;
        else if (body.includes(t)) score += 1;
      }
      return { id: c.id, category: c.category, title: c.title, body: c.body, score };
    })
    .filter(c => c.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

// 内容库框架概览（分类 + 数量）
function contentOverview() {
  return db.prepare('SELECT category, COUNT(*) AS n FROM contents GROUP BY category ORDER BY category').all();
}

module.exports = { retrieveContent, contentOverview };
