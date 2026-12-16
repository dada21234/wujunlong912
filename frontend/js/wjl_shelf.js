/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae */
/* 书架页逻辑：加载书架列表 */

// 漫画封面图片映射
const wjl_COVER_IMAGES = {
  1: 'images/douluo.jpg', 2: 'images/huyao.jpg', 3: 'images/yiren.jpg',
  4: 'images/modao.jpg', 5: 'images/kuaige.jpg', 6: 'images/shixiong.jpg',
  7: 'images/lingjian.jpg', 8: 'images/wangpai.jpg', 9: 'images/qijing.jpg',
  10: 'images/yaoshen.jpg'
};

// ========== 加载书架 ==========
async function wjl_loadShelf() {
  // 检查登录
  if (!wjl_getToken()) {
    // 未登录：显示空状态
    document.getElementById('wjl_shelf_grid').style.display = 'none';
    document.getElementById('wjl_shelf_empty').style.display = 'block';
    return;
  }

  const wjl_res = await wjl_fetch('/shelf/list');

  if (wjl_res.code === 0) {
    const wjl_list = wjl_res.data;

    if (!wjl_list || wjl_list.length === 0) {
      document.getElementById('wjl_shelf_grid').style.display = 'none';
      document.getElementById('wjl_shelf_empty').style.display = 'block';
      return;
    }

    const wjl_container = document.getElementById('wjl_shelf_grid');
    wjl_container.innerHTML = '';

    wjl_list.forEach((wjl_item) => {
      // 接口返回字段：comic_id / title / cover / chapter_count / last_chapter
      const wjl_comicId = wjl_item.comic_id || wjl_item.id;
      // cover 数据库存的是 "/images/xxx.jpg"，去掉开头 "/" 变成相对路径 "images/xxx.jpg"
      // 书架页位于根目录，相对路径即可正确解析到 http://localhost:8912/images/xxx.jpg
      let wjl_cover = wjl_item.cover || wjl_COVER_IMAGES[wjl_comicId] || 'images/douluo.jpg';
      wjl_cover = wjl_cover.replace(/^\//, '');
      const wjl_badge = wjl_item.last_chapter ? `<div class="wjl_shelf_badge">${wjl_item.last_chapter}话</div>` : '';

      const wjl_div = document.createElement('div');
      wjl_div.className = 'wjl_shelf_item';
      wjl_div.onclick = () => { location.href = `detail.html?id=${wjl_comicId}`; };
      wjl_div.innerHTML = `
        <div class="wjl_shelf_cover">
          <img src="${wjl_cover}" alt="${wjl_item.title}" loading="lazy">
          ${wjl_badge}
          <div class="wjl_shelf_remove" title="取消收藏">×</div>
        </div>
        <div class="wjl_shelf_title">${wjl_item.title}</div>
        <div class="wjl_progress">${wjl_item.chapter_count || 0}话/${wjl_item.views || 0}人看过</div>
      `;
      // 绑定"取消收藏"（阻止冒泡，避免触发跳转详情页）
      const wjl_removeBtn = wjl_div.querySelector('.wjl_shelf_remove');
      wjl_removeBtn.onclick = async (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!confirm(`确定将《${wjl_item.title}》移出书架吗？`)) return;
        const wjl_res = await wjl_fetch(`/shelf/delete?comic_id=${wjl_comicId}`, { method: 'DELETE' });
        if (wjl_res.code === 0) {
          alert('已移出书架');
          wjl_loadShelf(); // 重新加载列表
        } else {
          alert(wjl_res.msg || '操作失败');
        }
      };
      wjl_container.appendChild(wjl_div);
    });
  } else if (wjl_res.code === 401) {
    // 未登录
    document.getElementById('wjl_shelf_grid').style.display = 'none';
    document.getElementById('wjl_shelf_empty').style.display = 'block';
  }
}

// ========== 初始化 ==========
wjl_loadShelf();
