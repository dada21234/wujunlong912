/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae */
/* 搜索页逻辑：搜索历史 + 实时搜索结果 */

// 漫画封面图片映射
const wjl_COVER_IMAGES = {
  1: '/images/douluo.jpg', 2: '/images/huyao.jpg', 3: '/images/yiren.jpg',
  4: '/images/modao.jpg', 5: '/images/kuaige.jpg', 6: '/images/shixiong.jpg',
  7: '/images/lingjian.jpg', 8: '/images/wangpai.jpg', 9: '/images/qijing.jpg',
  10: '/images/yaoshen.jpg'
};

// localStorage key
const wjl_HISTORY_KEY = 'wjl_search_history';

// ========== 搜索历史 ==========
function wjl_getHistory() {
  try {
    return JSON.parse(localStorage.getItem(wjl_HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

function wjl_saveHistory(wjl_kw) {
  let wjl_hist = wjl_getHistory();
  wjl_hist = wjl_hist.filter((wjl_h) => wjl_h !== wjl_kw);
  wjl_hist.unshift(wjl_kw);
  if (wjl_hist.length > 10) wjl_hist = wjl_hist.slice(0, 10);
  localStorage.setItem(wjl_HISTORY_KEY, JSON.stringify(wjl_hist));
  wjl_renderHistory();
}

function wjl_renderHistory() {
  const wjl_hist = wjl_getHistory();
  const wjl_section = document.getElementById('wjl_history_section');
  const wjl_tags = document.getElementById('wjl_history_tags');

  if (wjl_hist.length === 0) {
    wjl_section.style.display = 'none';
    return;
  }

  wjl_section.style.display = 'block';
  wjl_tags.innerHTML = '';
  wjl_hist.forEach((wjl_kw) => {
    const wjl_span = document.createElement('span');
    wjl_span.className = 'wjl_history_tag';
    wjl_span.textContent = wjl_kw;
    wjl_span.onclick = () => {
      document.getElementById('wjl_search_input').value = wjl_kw;
      wjl_doSearch();
    };
    wjl_tags.appendChild(wjl_span);
  });
}

function wjl_clearHistory() {
  localStorage.removeItem(wjl_HISTORY_KEY);
  wjl_renderHistory();
}

// ========== 执行搜索 ==========
async function wjl_doSearch() {
  const wjl_kw = document.getElementById('wjl_search_input').value.trim();

  // 显示/隐藏区域
  const wjl_discover = document.getElementById('wjl_discover_section');
  const wjl_result = document.getElementById('wjl_result_section');
  const wjl_history = document.getElementById('wjl_history_section');

  if (!wjl_kw) {
    // 空关键词：显示发现+历史，隐藏结果
    wjl_discover.style.display = 'block';
    wjl_result.style.display = 'none';
    wjl_renderHistory();
    return;
  }

  // 有关键词：隐藏发现+历史，显示结果
  wjl_discover.style.display = 'none';
  wjl_history.style.display = 'none';
  wjl_result.style.display = 'block';
  document.getElementById('wjl_result_hint').textContent = `搜索"${wjl_kw}"`;

  // 保存历史
  wjl_saveHistory(wjl_kw);

  // 调用搜索接口
  const wjl_res = await wjl_fetch(`/comic/search?kw=${encodeURIComponent(wjl_kw)}`);
  const wjl_list = document.getElementById('wjl_result_list');
  wjl_list.innerHTML = '';

  // 搜索接口返回 data.list（分页对象）
  const wjl_comics = wjl_res.data.list || wjl_res.data || [];

  if (wjl_res.code === 0 && wjl_comics.length > 0) {
    wjl_comics.forEach((wjl_comic, wjl_i) => {
      const wjl_item = document.createElement('div');
      wjl_item.className = 'wjl_result_item';
      wjl_item.onclick = () => { location.href = `detail.html?id=${wjl_comic.id}`; };
      const wjl_cover = wjl_COVER_IMAGES[wjl_comic.id] || '/images/douluo.jpg';
      wjl_item.innerHTML = `
        <div class="wjl_result_cover">
          <img src="${wjl_cover}" alt="${wjl_comic.title}">
          ${wjl_i < 3 ? `<span class="wjl_result_rank">${wjl_i + 1}</span>` : ''}
        </div>
        <div class="wjl_result_info">
          <div class="wjl_result_name">${wjl_comic.title}</div>
          <div class="wjl_result_tags">${wjl_comic.author || ''} · ${wjl_comic.score || ''}分</div>
        </div>
      `;
      wjl_list.appendChild(wjl_item);
    });
  } else {
    wjl_list.innerHTML = '<div class="wjl_result_empty">未找到相关漫画</div>';
  }
}

// ========== 回车搜索 ==========
document.getElementById('wjl_search_input').addEventListener('keydown', (wjl_e) => {
  if (wjl_e.key === 'Enter') wjl_doSearch();
});

// 输入时实时检测
document.getElementById('wjl_search_input').addEventListener('input', () => {
  const wjl_kw = document.getElementById('wjl_search_input').value.trim();
  if (!wjl_kw) wjl_doSearch();
});

// 页面初始化：检查 URL 参数
const wjl_urlKw = new URLSearchParams(location.search).get('kw');
if (wjl_urlKw) {
  document.getElementById('wjl_search_input').value = wjl_urlKw;
  wjl_doSearch();
} else {
  wjl_renderHistory();
}
