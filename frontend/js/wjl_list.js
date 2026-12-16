/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae */
/* 分类列表页逻辑：分类筛选 + 3列Grid + 分页加载 */

// 漫画封面图片映射
const wjl_COVER_IMAGES = {
  1: '/images/douluo.jpg', 2: '/images/huyao.jpg', 3: '/images/yiren.jpg',
  4: '/images/modao.jpg', 5: '/images/kuaige.jpg', 6: '/images/shixiong.jpg',
  7: '/images/lingjian.jpg', 8: '/images/wangpai.jpg', 9: '/images/qijing.jpg',
  10: '/images/yaoshen.jpg'
};

// 列表页状态
let wjl_page = 1;
const wjl_size = 12;
let wjl_categoryId = '';
let wjl_total = 0;
let wjl_loading = false;

// ========== 加载分类 ==========
async function wjl_loadCategories() {
  const wjl_res = await wjl_fetch('/category/list');
  if (wjl_res.code === 0) {
    const wjl_grid = document.getElementById('wjl_cat_grid');
    wjl_res.data.forEach((wjl_cat) => {
      const wjl_span = document.createElement('span');
      wjl_span.className = 'wjl_cat_item';
      wjl_span.dataset.id = wjl_cat.id;
      wjl_span.textContent = wjl_cat.name;
      wjl_span.onclick = () => wjl_selectCategory(wjl_cat.id, wjl_span);
      wjl_grid.appendChild(wjl_span);
    });
  }
}

// 选择分类
function wjl_selectCategory(wjl_id, wjl_el) {
  wjl_categoryId = wjl_id;
  document.querySelectorAll('.wjl_cat_item').forEach((wjl_s) => wjl_s.classList.remove('wjl_cat_active'));
  wjl_el.classList.add('wjl_cat_active');
  wjl_page = 1;
  wjl_loadList(true);
}

// ========== 加载漫画列表 ==========
async function wjl_loadList(wjl_reset) {
  if (wjl_loading) return;
  wjl_loading = true;

  const wjl_loadMore = document.getElementById('wjl_load_more');
  wjl_loadMore.textContent = '加载中...';
  wjl_loadMore.classList.add('wjl_loading');

  const wjl_params = `page=${wjl_page}&size=${wjl_size}&category_id=${wjl_categoryId}`;
  const wjl_res = await wjl_fetch(`/comic/list?${wjl_params}`);

  if (wjl_res.code === 0) {
    wjl_total = wjl_res.data.total;
    const wjl_list = wjl_res.data.list;
    const wjl_container = document.getElementById('wjl_comic_grid');

    if (wjl_reset) wjl_container.innerHTML = '';

    wjl_list.forEach((wjl_comic) => {
      const wjl_item = document.createElement('div');
      wjl_item.className = 'wjl_grid_item';
      wjl_item.onclick = () => { location.href = `detail.html?id=${wjl_comic.id}`; };
      const wjl_cover = wjl_COVER_IMAGES[wjl_comic.id] || '/images/douluo.jpg';
      wjl_item.innerHTML = `
        <div class="wjl_grid_cover"><img src="${wjl_cover}" alt="${wjl_comic.title}"></div>
        <div class="wjl_grid_title">${wjl_comic.title}</div>
      `;
      wjl_container.appendChild(wjl_item);
    });

    // 更新加载状态
    const wjl_loaded = wjl_page * wjl_size;
    if (wjl_loaded >= wjl_total) {
      wjl_loadMore.textContent = '— 没有更多了 —';
    } else {
      wjl_loadMore.textContent = '上拉加载更多';
    }
  }

  wjl_loading = false;
}

// ========== 滚动加载 ==========
window.addEventListener('scroll', () => {
  const wjl_scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
  const wjl_scrollHeight = document.documentElement.scrollHeight;
  const wjl_clientHeight = document.documentElement.clientHeight;

  if (wjl_scrollTop + wjl_clientHeight >= wjl_scrollHeight - 100) {
    const wjl_loaded = wjl_page * wjl_size;
    if (wjl_loaded < wjl_total && !wjl_loading) {
      wjl_page++;
      wjl_loadList(false);
    }
  }
});

// ========== 初始化 ==========
wjl_loadCategories();
wjl_loadList(true);
