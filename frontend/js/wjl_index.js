/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae */
/* 首页逻辑：轮播、推荐列表、搜索 */

// 推荐标签 badge
const wjl_BADGES = ['脑洞TOP10', '强强TOP10', '热血推荐', '高分必看', '编辑精选'];

// 漫画封面图片映射（按数据库 comic.id 对应文件名）
// 用相对路径 "images/xxx.jpg"，兼容 localhost 根路径与 GitHub Pages 子路径部署
const wjl_COVER_IMAGES = {
  1: 'images/douluo.jpg',    // 斗罗大陆
  2: 'images/huyao.jpg',     // 狐妖小红娘
  3: 'images/yiren.jpg',    // 一人之下
  4: 'images/modao.jpg',    // 魔道祖师
  5: 'images/kuaige.jpg',   // 快把我哥带走
  6: 'images/shixiong.jpg', // 尸兄
  7: 'images/lingjian.jpg', // 从前有座灵剑山
  8: 'images/wangpai.jpg', // 王牌御史
  9: 'images/qijing.jpg',    // 中国惊奇先生
  10: 'images/yaoshen.jpg'  // 妖神记
};

// ========== 轮播 Banner 自动播放 + 手动滑动 ==========
let wjl_bannerIndex = 0;
let wjl_autoTimer = null;
const wjl_bannerTrack = document.getElementById('wjl_banner_track');
const wjl_bannerDots = document.getElementById('wjl_banner_dots');
const wjl_slideCount = wjl_bannerTrack.children.length;

for (let i = 0; i < wjl_slideCount; i++) {
  const wjl_dot = document.createElement('div');
  wjl_dot.className = 'wjl_banner_dot' + (i === 0 ? ' wjl_banner_dot_active' : '');
  wjl_dot.onclick = () => { wjl_showSlide(i); wjl_restartAuto(); };
  wjl_bannerDots.appendChild(wjl_dot);
}

function wjl_showSlide(wjl_idx) {
  wjl_bannerIndex = wjl_idx;
  wjl_bannerTrack.style.transform = `translateX(-${wjl_idx * 100}%)`;
  const wjl_dots = wjl_bannerDots.children;
  for (let i = 0; i < wjl_dots.length; i++) {
    wjl_dots[i].className = 'wjl_banner_dot' + (i === wjl_idx ? ' wjl_banner_dot_active' : '');
  }
}

// 自动播放控制
function wjl_startAuto() {
  wjl_autoTimer = setInterval(() => {
    const wjl_next = (wjl_bannerIndex + 1) % wjl_slideCount;
    wjl_showSlide(wjl_next);
  }, 3000);
}
function wjl_stopAuto() { clearInterval(wjl_autoTimer); }
function wjl_restartAuto() { wjl_stopAuto(); wjl_startAuto(); }
wjl_startAuto();

// ========== 手动滑动（触摸 + 鼠标拖拽） ==========
let wjl_startX = 0;
let wjl_currentX = 0;
let wjl_isDragging = false;

function wjl_getX(e) {
  if (e.touches && e.touches.length > 0) return e.touches[0].clientX;
  return e.clientX;
}

function wjl_onStart(e) {
  wjl_startX = wjl_getX(e);
  wjl_isDragging = true;
  wjl_currentX = 0;
  wjl_bannerTrack.style.transition = 'none'; // 拖动时实时跟随，无过渡
  wjl_stopAuto(); // 拖动期间暂停自动播放
}

function wjl_onMove(e) {
  if (!wjl_isDragging) return;
  wjl_currentX = wjl_getX(e) - wjl_startX;
  // 限制拖动距离不超过一个 slide 宽度的一半
  const wjl_maxDrag = wjl_bannerTrack.offsetWidth / 2;
  const wjl_drag = Math.max(-wjl_maxDrag, Math.min(wjl_maxDrag, wjl_currentX));
  const wjl_base = -wjl_bannerIndex * 100;
  const wjl_dragPercent = (wjl_drag / wjl_bannerTrack.offsetWidth) * 100;
  wjl_bannerTrack.style.transform = `translateX(calc(${wjl_base}% + ${wjl_dragPercent}%))`;
}

function wjl_onEnd() {
  if (!wjl_isDragging) return;
  wjl_isDragging = false;
  wjl_bannerTrack.style.transition = 'transform 0.4s ease'; // 恢复过渡动画

  const wjl_threshold = wjl_bannerTrack.offsetWidth * 0.15; // 超过 15% 就翻页
  if (wjl_currentX > wjl_threshold) {
    // 右滑 → 上一张
    wjl_showSlide((wjl_bannerIndex - 1 + wjl_slideCount) % wjl_slideCount);
  } else if (wjl_currentX < -wjl_threshold) {
    // 左滑 → 下一张
    wjl_showSlide((wjl_bannerIndex + 1) % wjl_slideCount);
  } else {
    // 没超过阈值，回弹到当前
    wjl_showSlide(wjl_bannerIndex);
  }
  wjl_restartAuto(); // 3 秒后继续自动播放
}

// 触摸事件（移动端）
wjl_bannerTrack.addEventListener('touchstart', wjl_onStart, { passive: true });
wjl_bannerTrack.addEventListener('touchmove', wjl_onMove, { passive: true });
wjl_bannerTrack.addEventListener('touchend', wjl_onEnd);

// 鼠标事件（桌面端测试用）
wjl_bannerTrack.addEventListener('mousedown', (e) => { e.preventDefault(); wjl_onStart(e); });
window.addEventListener('mousemove', wjl_onMove);
window.addEventListener('mouseup', wjl_onEnd);

// ========== 加载推荐漫画 ==========
async function wjl_loadComics() {
  const wjl_res = await wjl_fetch('/comic/rank');
  if (wjl_res.code === 0) {
    const wjl_list = wjl_res.data;
    const wjl_grid = document.getElementById('wjl_comic_grid');
    const wjl_recent = document.getElementById('wjl_recent_list');

    wjl_list.forEach((wjl_comic, wjl_i) => {
      // 用真实封面图片
      const wjl_coverUrl = wjl_COVER_IMAGES[wjl_comic.id] || 'images/douluo.jpg';

      // Grid 推荐（第 2、3 张加 badge）
      const wjl_card = document.createElement('div');
      wjl_card.className = 'wjl_comic_card';
      wjl_card.onclick = () => { location.href = `detail.html?id=${wjl_comic.id}`; };
      const wjl_badge = (wjl_i === 1 || wjl_i === 2) ? `<div class="wjl_comic_badge">${wjl_BADGES[wjl_i === 1 ? 0 : 1]}</div>` : '';
      wjl_card.innerHTML = `
        <div class="wjl_comic_cover" style="background:none;">
          <img src="${wjl_coverUrl}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;border-radius:10px;" alt="${wjl_comic.title}">
          ${wjl_badge}
        </div>
        <div class="wjl_comic_title">${wjl_comic.title}</div>
        <div class="wjl_comic_tags">${wjl_comic.author} · ${wjl_comic.score}分</div>
      `;
      wjl_grid.appendChild(wjl_card);

      // 最近在看（横向滚动，取前 5 个）
      if (wjl_i < 5) {
        const wjl_h = document.createElement('div');
        wjl_h.className = 'wjl_h_comic';
        wjl_h.onclick = () => { location.href = `detail.html?id=${wjl_comic.id}`; };
        wjl_h.innerHTML = `
          <div class="wjl_h_comic_cover" style="background:none;">
            <img src="${wjl_coverUrl}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;border-radius:8px;" alt="${wjl_comic.title}">
          </div>
          <div class="wjl_h_comic_title">${wjl_comic.title}</div>
          <div class="wjl_h_comic_chapter">${wjl_comic.views}人在看</div>
        `;
        wjl_recent.appendChild(wjl_h);
      }
    });
  }
}

// ========== 搜索 ==========
function wjl_doSearch() {
  const wjl_kw = document.getElementById('wjl_search_input').value.trim();
  if (wjl_kw) {
    location.href = `search.html?kw=${encodeURIComponent(wjl_kw)}`;
  }
}

function wjl_focusSearch() {
  document.getElementById('wjl_search_input').focus();
}

document.getElementById('wjl_search_input').addEventListener('keydown', (wjl_e) => {
  if (wjl_e.key === 'Enter') wjl_doSearch();
});

wjl_loadComics();
