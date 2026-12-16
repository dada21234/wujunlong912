/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae */
/* 排行榜页逻辑：加载热度榜 */

// 漫画封面图片映射
const wjl_COVER_IMAGES = {
  1: '/images/douluo.jpg', 2: '/images/huyao.jpg', 3: '/images/yiren.jpg',
  4: '/images/modao.jpg', 5: '/images/kuaige.jpg', 6: '/images/shixiong.jpg',
  7: '/images/lingjian.jpg', 8: '/images/wangpai.jpg', 9: '/images/qijing.jpg',
  10: '/images/yaoshen.jpg'
};

// ========== 加载排行榜 ==========
async function wjl_loadRank() {
  const wjl_res = await wjl_fetch('/comic/rank');
  if (wjl_res.code === 0) {
    const wjl_list = wjl_res.data;
    const wjl_container = document.getElementById('wjl_rank_list');
    wjl_container.innerHTML = '';

    wjl_list.forEach((wjl_comic, wjl_i) => {
      const wjl_rank = wjl_i + 1;
      const wjl_cover = wjl_COVER_IMAGES[wjl_comic.id] || '/images/douluo.jpg';
      const wjl_heat = Math.floor(wjl_comic.views / 100);

      const wjl_item = document.createElement('div');
      wjl_item.className = 'wjl_rank_item';
      wjl_item.onclick = () => { location.href = `detail.html?id=${wjl_comic.id}`; };
      wjl_item.innerHTML = `
        <div class="wjl_rank_cover">
          <img src="${wjl_cover}" alt="${wjl_comic.title}">
          <span class="wjl_rank_num ${wjl_rank <= 3 ? 'wjl_rank_num_top' : 'wjl_rank_num_normal'}">${wjl_rank}</span>
        </div>
        <div class="wjl_rank_info">
          <div class="wjl_rank_title">${wjl_comic.title}</div>
          <div class="wjl_rank_tags">${wjl_comic.score}分 · ${wjl_comic.author}</div>
          <div class="wjl_rank_desc">${wjl_comic.description || '暂无简介'}</div>
        </div>
        <div class="wjl_rank_score">
          <div class="wjl_rank_heat">${wjl_heat}</div>
          <div class="wjl_rank_heat_label">热度值</div>
        </div>
      `;
      wjl_container.appendChild(wjl_item);
    });
  }
}

// ========== 初始化 ==========
wjl_loadRank();
