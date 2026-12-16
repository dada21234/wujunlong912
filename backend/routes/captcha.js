/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae
 * 图形验证码接口路由
 *   GET /api/captcha/generate  生成验证码（返回 SVG 图片 + captchaId）
 *   POST /api/captcha/verify   校验验证码（登录时用）
 *
 * 实现方式：内存 Map 存储，key=captchaId，value={ text, expires }
 * 课程作业用内存存储即可，生产环境建议用 Redis
 */
const express = require('express');
const wjl_router = express.Router();
const svgCaptcha = require('svg-captcha');

// 验证码内存存储（5 分钟过期）
const wjl_captchaStore = new Map();
const wjl_CAPTCHA_TTL = 5 * 60 * 1000; // 5 分钟

// 定时清理过期验证码（每分钟一次）
setInterval(() => {
  const wjl_now = Date.now();
  for (const [wjl_id, wjl_item] of wjl_captchaStore) {
    if (wjl_now > wjl_item.expires) {
      wjl_captchaStore.delete(wjl_id);
    }
  }
}, 60 * 1000);

/**
 * GET /api/captcha/generate
 * 生成图形验证码
 * 响应：{ code: 0, data: { captchaId, svg } }
 */
wjl_router.get('/generate', (req, res) => {
  try {
    const wjl_captcha = svgCaptcha.create({
      size: 4,              // 4 位字符
      noise: 3,              // 干扰线数量
      color: true,          // 彩色字符
      background: '#f0f4ff', // 背景色
      ignoreChars: '0o1iIl' // 排除易混淆字符
    });

    // 生成随机 captchaId
    const wjl_captchaId = 'wjl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);

    // 存入内存
    wjl_captchaStore.set(wjl_captchaId, {
      text: wjl_captcha.text.toLowerCase(), // 统一小写，不区分大小写校验
      expires: Date.now() + wjl_CAPTCHA_TTL
    });

    // 返回 SVG 字符串（前端直接 innerHTML 渲染）
    res.json({
      code: 0,
      msg: 'ok',
      data: {
        captchaId: wjl_captchaId,
        svg: wjl_captcha.data
      }
    });
  } catch (wjl_err) {
    console.error('[wjl_captcha_generate]', wjl_err);
    res.json({ code: 500, msg: '验证码生成失败', data: null });
  }
});

/**
 * POST /api/captcha/verify
 * 校验验证码（内部使用，登录接口也会调用）
 * body: { captchaId, captchaText }
 * 返回：{ valid: true/false }
 */
function wjl_verifyCaptcha(captchaId, captchaText) {
  if (!captchaId || !captchaText) return false;
  const wjl_item = wjl_captchaStore.get(captchaId);
  if (!wjl_item) return false;
  if (Date.now() > wjl_item.expires) {
    wjl_captchaStore.delete(captchaId);
    return false;
  }
  // 校验后立即删除（一次性使用）
  wjl_captchaStore.delete(captchaId);
  return wjl_item.text === captchaText.toLowerCase().trim();
}

// 导出供 user.js 登录接口复用
module.exports = wjl_router;
module.exports.wjl_verifyCaptcha = wjl_verifyCaptcha;
