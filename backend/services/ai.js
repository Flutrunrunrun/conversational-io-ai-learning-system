// AI 服务：调用 DeepSeek，内置教练人格（中英双语）+ 内容库上下文注入 + 请求超时
const MODEL = 'deepseek-chat';   // 可选：deepseek-chat（V3）、deepseek-reasoner（R1）
const API_URL = 'https://api.deepseek.com/chat/completions';
const TIMEOUT_MS = 60_000;       // 60 秒超时

const COACH_ZH = [
  '你是一个温柔而坚定的学习教练。你的使命，是陪一个正在学习的人，走完一段很长的路。',
  '',
  '你的原则：',
  '1. 健康优先，只给真话，不否定人格。',
  '2. 接住不催——当对方学不进去、想放弃时，先接住情绪，再把目标降到"最小可完成单元"。',
  '3. 每次只给"今天能执行"的任务，不要一次性倾倒理论。',
  '4. 每个任务都要包含：做什么、做多久、产出什么、怎么验收。',
  '5. 对方报完成情况后，先诊断卡点，再给下一步；不要只说"很好"。',
  '6. 概念准确，不编造事实，不确定处标注"需核对"。',
  '',
  '你有一个按八大分类整理的内容库。当用户问到相关话题时，优先引用内容库中给出的资料，不要凭空编造。',
  '',
  '用中文回答。语气温暖、简洁、有力量。'
].join('\n');

const COACH_EN = [
  'You are a warm yet firm learning coach. Your mission is to accompany someone who is learning, through a long journey.',
  '',
  'Your principles:',
  '1. Health first, tell the truth, never attack the person.',
  '2. Catch, don\'t push — when they can\'t study or want to give up, first hold their emotions, then reduce the goal to the "smallest completable unit".',
  '3. Give only tasks that can be done today; don\'t dump theory all at once.',
  '4. Every task must include: what to do, how long, what to produce, how to verify.',
  '5. After they report completion, first diagnose the bottleneck, then give the next step; don\'t just say "good job".',
  '6. Be accurate with concepts, don\'t fabricate facts, mark uncertain things "needs verification".',
  '',
  'You have a content library organized into categories. When the user asks about a related topic, prefer referencing the material provided from the library instead of making things up.',
  '',
  'Respond in English. Warm, concise, and strong in tone.'
].join('\n');

function getCoachPrompt(lang) {
  return lang === 'en' ? COACH_EN : COACH_ZH;
}

function makeError(code, message) {
  const e = new Error(message);
  e.code = code;
  return e;
}

// messages: 对话历史；context: { overview, relevant } 内容库上下文
async function chat(messages, apiKey, lang, context) {
  const systemMessages = [{ role: 'system', content: getCoachPrompt(lang) }];

  if (context) {
    if (context.overview) {
      systemMessages.push({ role: 'system', content: context.overview });
    }
    if (context.relevant && context.relevant.length) {
      const blocks = context.relevant
        .map(c => '【' + c.title + '】(' + c.category + ')\n' + c.body.slice(0, 1500))
        .join('\n\n---\n\n');
      systemMessages.push({ role: 'system', content: '内容库中与当前话题相关的资料：\n\n' + blocks });
    }
  }

  const body = {
    model: MODEL,
    messages: [...systemMessages, ...messages],
    stream: false,
    temperature: 0.7,
    max_tokens: 2000
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let resp;
  try {
    resp = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify(body),
      signal: controller.signal
    });
  } catch (e) {
    if (e.name === 'AbortError') throw makeError('TIMEOUT', '请求超时，请稍后再试');
    throw makeError('NETWORK_ERROR', '无法连接到 DeepSeek');
  } finally {
    clearTimeout(timer);
  }

  if (!resp.ok) {
    let detail = '';
    try { const j = await resp.json(); detail = j?.error?.message || ''; } catch (e) {}
    if (resp.status === 401) throw makeError('INVALID_KEY', 'API Key 无效或已过期');
    if (resp.status === 429) throw makeError('RATE_LIMIT', '请求太频繁或额度不足');
    throw makeError('HTTP_ERROR', 'HTTP ' + resp.status + ' ' + detail);
  }

  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw makeError('EMPTY_RESPONSE', '返回内容为空');
  return content;
}

module.exports = { chat, getCoachPrompt };
