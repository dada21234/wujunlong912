/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-14 | 大模型：Trae
 * LLM 智能推荐接口（接入硅基流动 SiliconFlow 真实 API）
 *   GET /api/ai/recommend?comic_id=1
 *   基于漫画分类、评分、简介，调用大模型生成推荐语
 *   API Key 从 .env 读取，不落代码
 */
const express = require('express');
const router = express.Router();
const db = require('../db');

// 降级推荐语（API 不可用时使用）
const wjl_fallbackTemplates = {
  热血: '这部作品燃点十足！主角从废柴到巅峰的逆袭之路，让人热血沸腾。如果你喜欢战斗成长题材，绝对不容错过！',
  恋爱: '细腻的情感刻画让人小鹿乱撞！男主女主的互动甜而不腻，适合喜欢纯爱故事的你。',
  玄幻: '宏大的世界观 + 精彩的修炼体系，带你进入一个全新的玄幻世界。剧情层层递进，越看越上头！',
  都市: '贴近生活的都市背景 + 离奇的超自然事件，这部作品在现实与奇幻之间找到了完美平衡。',
  搞笑: '每一页都有新笑点！这部搞笑番的脑洞大开，适合下饭时观看，保证让你笑出腹肌。',
  悬疑: '层层迷雾背后藏着惊人真相！这部悬疑作品的每一个伏笔都让人细思极恐。',
  科幻: '未来科技 + 时空穿梭，这部科幻作品的想象力令人惊叹。硬科幻爱好者必看！',
  古风: '衣袂飘飘、意境悠远，这部古风作品的画面美得像一首诗。故事婉转，让人回味无穷。'
};
const wjl_fallbackGeneric = '根据你的阅读偏好，这部作品可能符合你的口味。情节紧凑，人物鲜活，值得一读！';

/**
 * 调用硅基流动 API 生成推荐语
 */
async function wjl_callSiliconFlow(comic) {
  const apiKey = process.env.SILICONFLOW_API_KEY;
  if (!apiKey) return null;

  const prompt = `你是一位资深动漫编辑。请为以下漫画写一段 80 字以内的推荐语，语气亲切有感染力，突出看点，不要复述剧情。

漫画标题：${comic.title}
分类：${comic.category_name || '未知'}
作者：${comic.author || '未知'}
评分：${comic.score}
简介：${comic.description || '暂无'}

直接输出推荐语正文，不要加引号或前缀。`;

  try {
    const resp = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'Qwen/Qwen2.5-7B-Instruct',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 200,
        temperature: 0.8
      })
    });

    if (!resp.ok) {
      console.error('[wjl_ai] SiliconFlow API 错误:', resp.status, await resp.text());
      return null;
    }

    const data = await resp.json();
    const text = data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content.trim()
      : null;
    return text;
  } catch (err) {
    console.error('[wjl_ai] SiliconFlow 调用异常:', err.message);
    return null;
  }
}

/**
 * GET /api/ai/recommend?comic_id=1
 */
router.get('/recommend', async (req, res) => {
  const comicId = req.query.comic_id || 1;

  try {
    const [comics] = await db.query(
      'SELECT c.*, ct.name AS category_name FROM wjl_comic c LEFT JOIN wjl_category ct ON c.category_id = ct.id WHERE c.id = ?',
      [comicId]
    );

    if (comics.length === 0) {
      return res.json({ code: 1, msg: '漫画不存在', data: null });
    }

    const comic = comics[0];

    // 优先调用硅基流动真实 API
    let aiComment = await wjl_callSiliconFlow(comic);
    let source = 'siliconflow';

    // API 失败则降级到本地模板
    if (!aiComment) {
      aiComment = wjl_fallbackTemplates[comic.category_name] || wjl_fallbackGeneric;
      source = 'fallback';
    }

    res.json({
      code: 0,
      msg: 'ok',
      data: {
        comic_title: comic.title,
        category: comic.category_name || '',
        ai_comment: aiComment,
        score: comic.score,
        tag: source === 'siliconflow' ? 'AI 实时生成' : 'AI 智能推荐',
        source: source
      }
    });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

/**
 * POST /api/ai/chat
 * 智能客服多轮对话
 * body: { messages: [{role:'user'|'assistant', content:'...'}] }
 */
router.post('/chat', async (req, res) => {
  const apiKey = process.env.SILICONFLOW_API_KEY;
  if (!apiKey) {
    return res.json({ code: 1, msg: '未配置 LLM API Key', data: null });
  }

  const { messages } = req.body;
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.json({ code: 400, msg: '消息参数不完整', data: null });
  }

  // 系统角色设定：腾讯动漫客服
  const systemPrompt = `你是"小漫"，腾讯动漫的智能客服助手。
你的职责：
1. 回答用户关于腾讯动漫平台的问题（如何注册、如何充值V会员、如何找漫画等）
2. 根据用户口味推荐漫画（热血/恋爱/玄幻/都市/搞笑/悬疑/科幻/古风）
3. 语气亲切友好，带一点二次元感，回答简洁（50字以内）
4. 如果问和动漫无关的问题，礼貌地引导回动漫话题`;

  const finalMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.slice(-10) // 最多保留最近 10 轮，控制 token
  ];

  try {
    const resp = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'Qwen/Qwen2.5-7B-Instruct',
        messages: finalMessages,
        max_tokens: 300,
        temperature: 0.7
      })
    });

    if (!resp.ok) {
      console.error('[wjl_ai_chat] API 错误:', resp.status);
      return res.json({ code: 1, msg: 'AI 服务繁忙，请稍后再试', data: null });
    }

    const data = await resp.json();
    const reply = data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content.trim()
      : '抱歉，我没听清，请换个问题试试';

    res.json({ code: 0, msg: 'ok', data: { reply: reply } });
  } catch (err) {
    console.error('[wjl_ai_chat] 异常:', err.message);
    res.json({ code: 1, msg: '网络异常，请稍后再试', data: null });
  }
});

module.exports = router;
