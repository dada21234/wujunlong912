/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae */
/* Canvas 动态生成漫画封面（替代占位图） */

// 每部漫画的渐变配色方案
const wjl_COVER_THEMES = [
  { from: '#c0392b', to: '#e67e22' },  // 斗罗大陆 - 红橙
  { from: '#8e44ad', to: '#e84393' },  // 狐妖小红娘 - 紫粉
  { from: '#2c3e50', to: '#e74c3c' },  // 一人之下 - 深灰红
  { from: '#1a1a2e', to: '#16213e' },  // 魔道祖师 - 深蓝
  { from: '#fd79a8', to: '#fdcb6e' },  // 快把我哥带走 - 粉黄
  { from: '#2d3436', to: '#636e72' },  // 尸兄 - 暗黑
  { from: '#0984e3', to: '#6c5ce7' },  // 从前有座灵剑山 - 蓝紫
  { from: '#00b894', to: '#00cec9' },  // 王牌御史 - 青绿
  { from: '#e17055', to: '#d63031' },  // 中国惊奇先生 - 红棕
  { from: '#6c5ce7', to: '#a29bfe' }   // 妖神记 - 紫色
];

/**
 * 用 Canvas 生成漫画封面图，返回 dataURL
 * @param {string} title 漫画标题
 * @param {number} index 漫画序号（决定配色）
 * @param {number} w 宽
 * @param {number} h 高
 * @returns {string} dataURL
 */
function wjl_genCover(title, index, w = 300, h = 400) {
  const wjl_canvas = document.createElement('canvas');
  wjl_canvas.width = w;
  wjl_canvas.height = h;
  const wjl_ctx = wjl_canvas.getContext('2d');

  // 渐变背景
  const wjl_theme = wjl_COVER_THEMES[index % wjl_COVER_THEMES.length];
  const wjl_grad = wjl_ctx.createLinearGradient(0, 0, w, h);
  wjl_grad.addColorStop(0, wjl_theme.from);
  wjl_grad.addColorStop(1, wjl_theme.to);
  wjl_ctx.fillStyle = wjl_grad;
  wjl_ctx.fillRect(0, 0, w, h);

  // 装饰圆圈
  wjl_ctx.globalAlpha = 0.1;
  wjl_ctx.fillStyle = '#fff';
  wjl_ctx.beginPath();
  wjl_ctx.arc(w * 0.8, h * 0.2, 60, 0, Math.PI * 2);
  wjl_ctx.fill();
  wjl_ctx.beginPath();
  wjl_ctx.arc(w * 0.2, h * 0.8, 80, 0, Math.PI * 2);
  wjl_ctx.fill();
  wjl_ctx.globalAlpha = 1;

  // 标题文字（居中，分两行）
  wjl_ctx.fillStyle = '#fff';
  wjl_ctx.textAlign = 'center';
  wjl_ctx.textBaseline = 'middle';

  // 根据标题长度调整字号
  const wjl_title = title.length > 4 ? title.slice(0, 4) : title;
  const wjl_fontSize = title.length > 4 ? 36 : 42;
  wjl_ctx.font = `bold ${wjl_fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;

  // 文字阴影
  wjl_ctx.shadowColor = 'rgba(0,0,0,0.3)';
  wjl_ctx.shadowBlur = 8;
  wjl_ctx.shadowOffsetY = 2;

  // 分两行显示
  if (title.length > 4) {
    wjl_ctx.fillText(title.slice(0, 2), w / 2, h / 2 - 20);
    wjl_ctx.fillText(title.slice(2, 4), w / 2, h / 2 + 20);
    if (title.length > 4) {
      wjl_ctx.font = '18px sans-serif';
      wjl_ctx.shadowBlur = 4;
      wjl_ctx.fillText(title.slice(4), w / 2, h / 2 + 60);
    }
  } else {
    wjl_ctx.fillText(title, w / 2, h / 2);
  }

  return wjl_canvas.toDataURL('image/jpeg', 0.85);
}
