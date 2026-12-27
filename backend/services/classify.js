// 文件分类：按文件名关键词自动归类（命令行导入和网页导入共用）
// 也支持解析文件头 frontmatter（title / category / tags）

const RULES = [
  [/模考/, '05_测试模考'],
  [/名解|词条|术语|对照表|速查卡|默写册|公式/, '02_名词概念'],
  [/范文|母题|范例|素材库|文书模板|个人陈述/, '04_范文范例'],
  [/真题|逐题|题库|习题|模拟题|简答|论述|选择题|精选题|方案设计|易错点/, '03_习题真题'],
  [/复盘|心路|错题|动机|状态|画像|思想|心智化|心态/, '08_复盘笔记'],
  [/计划|路线|带学|周计划|书单|选校|打卡|教案|周报|排期|上岸|调查|测评|训练/, '07_计划路线'],
  [/专题|深挖|复试|伦理|案例|政策|行政|督导|老龄|介入|本土/, '06_专项专题'],
  [/第\d卷|原理|实务|英语|政治|发展史|讲义|长难句|单词|词汇|写作|阅读|完型|翻译|理论|研究方法|作战/, '01_知识体系']
];

// 系统/方法类文件，跳过（属于"引擎"）
// 注意：用具体词组，避免"附录""原话"这类宽泛词误杀正常资料
const SKIP = /README|总目录|提示词模板|原话与提示词|战略总纲|这本书/;

// 返回分类名；若应跳过则返回 null
function classify(filename) {
  if (SKIP.test(filename)) return null;
  for (const [re, cat] of RULES) {
    if (re.test(filename)) return cat;
  }
  return '01_知识体系'; // 默认归入知识体系
}

// 解析文件头 frontmatter（--- 块），返回 { title, category, tags } 或 null
function parseFrontmatter(content) {
  const m = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n/.exec(String(content));
  if (!m) return null;
  const meta = {};
  for (const line of m[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return {
    title: meta.title || null,
    category: meta.category || null,
    tags: meta.tags ? String(meta.tags).replace(/[\[\]]/g, '').split(',').map(s => s.trim()).filter(Boolean) : []
  };
}

// 分类别名映射：把「知识体系」这类不带编号的写法规范化为「01_知识体系」
const CATEGORY_ALIASES = {
  '知识体系': '01_知识体系', '名词概念': '02_名词概念', '习题真题': '03_习题真题',
  '范文范例': '04_范文范例', '测试模考': '05_测试模考', '专项专题': '06_专项专题',
  '计划路线': '07_计划路线', '复盘笔记': '08_复盘笔记'
};

function normalizeCategory(cat) {
  if (!cat) return null;
  const c = String(cat).trim();
  if (/^\d{2}_/.test(c)) return c;  // 已是规范形式
  return CATEGORY_ALIASES[c] || null;
}

// 综合解析：frontmatter 的 title/tags 始终优先采用；category 规范化后采用，缺省则按文件名分类
function resolveMeta(filename, content) {
  const baseTitle = filename.replace(/\.(md|txt)$/i, '');
  const fm = parseFrontmatter(content);
  if (fm) {
    const category = normalizeCategory(fm.category) || classify(filename);
    return { category, title: fm.title || baseTitle, tags: fm.tags || [] };
  }
  return { category: classify(filename), title: baseTitle, tags: [] };
}

module.exports = { classify, parseFrontmatter, resolveMeta };
