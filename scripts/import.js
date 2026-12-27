// 数据导入脚本：递归读取源目录下的 .md/.txt 文件，按文件名/frontmatter 分类灌入数据库
// 用法：
//   node scripts/import.js <源目录>             # 追加导入（自动跳过已存在的标题）
//   node scripts/import.js <源目录> --dry-run   # 预览分类结果，不实际导入
//   node scripts/import.js <源目录> --clear     # 先清空数据库再导入
const fs = require('node:fs');
const path = require('node:path');
const { db } = require('../backend/db');
const { resolveMeta } = require('../backend/services/classify');

const SOURCE = process.argv[2];
const DRY_RUN = process.argv.includes('--dry-run');
const CLEAR = process.argv.includes('--clear');

if (!SOURCE) {
  console.error('用法: node scripts/import.js <源目录> [--dry-run] [--clear]');
  process.exit(1);
}
if (!fs.existsSync(SOURCE)) {
  console.error('源目录不存在: ' + SOURCE);
  process.exit(1);
}

// 递归收集所有 .md / .txt 文件（含子文件夹）
function collectFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectFiles(full));
    else if (/\.(md|txt)$/i.test(entry.name)) results.push(full);
  }
  return results;
}

const files = collectFiles(SOURCE).sort();

// 读取 + 解析（frontmatter 优先）
const plan = [];
const skipped = [];
for (const f of files) {
  const name = path.basename(f);
  const body = fs.readFileSync(f, 'utf8');
  const meta = resolveMeta(name, body);
  if (!meta.category) { skipped.push(name); continue; }
  plan.push({ name, title: meta.title, category: meta.category, tags: meta.tags, body });
}

// 预览
const stats = {};
plan.forEach(p => { stats[p.category] = (stats[p.category] || 0) + 1; });
console.log('发现 ' + files.length + ' 个文件：将导入 ' + plan.length + ' 个，跳过 ' + skipped.length + ' 个（系统/方法类）。\n');
console.log('分类预览：');
for (const [cat, n] of Object.entries(stats)) console.log('  ' + cat + ': ' + n);
if (skipped.length) { console.log('\n跳过：'); skipped.forEach(n => console.log('  - ' + n)); }

if (DRY_RUN) { console.log('\n（--dry-run 预览模式，未实际导入）'); process.exit(0); }

if (CLEAR) {
  db.prepare('DELETE FROM contents').run();
  console.log('\n已清空旧内容。');
}

// 去重：跳过已存在的标题
const existing = new Set(db.prepare('SELECT title FROM contents').all().map(r => r.title));
const insert = db.prepare('INSERT INTO contents(category, title, body, tags) VALUES(?, ?, ?, ?)');

let imported = 0, dup = 0;
for (const p of plan) {
  if (existing.has(p.title)) { dup++; continue; }
  insert.run(p.category, p.title, p.body, JSON.stringify(p.tags));
  existing.add(p.title);
  imported++;
}

console.log('\n✅ 导入完成：新增 ' + imported + ' 个，跳过重复 ' + dup + ' 个，跳过系统类 ' + skipped.length + ' 个。');
