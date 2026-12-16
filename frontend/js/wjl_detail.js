/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae */
/* 详情页逻辑：加载漫画详情 + 章节列表 + 评论 */

// 漫画封面图片映射
const wjl_COVER_IMAGES = {
  1: '/images/douluo.jpg', 2: '/images/huyao.jpg', 3: '/images/yiren.jpg',
  4: '/images/modao.jpg', 5: '/images/kuaige.jpg', 6: '/images/shixiong.jpg',
  7: '/images/lingjian.jpg', 8: '/images/wangpai.jpg', 9: '/images/qijing.jpg',
  10: '/images/yaoshen.jpg'
};

// 从 URL 获取漫画 id
const wjl_comicId = new URLSearchParams(location.search).get('id') || 1;

// ========== 加载漫画详情 ==========
async function wjl_loadDetail() {
  const wjl_res = await wjl_fetch(`/comic/detail?id=${wjl_comicId}`);
  if (wjl_res.code === 0) {
    const wjl_comic = wjl_res.data;

    // 顶部封面背景
    const wjl_cover = wjl_COVER_IMAGES[wjl_comic.id] || '/images/douluo.jpg';
    document.getElementById('wjl_cover_banner').style.backgroundImage = `url('${wjl_cover}')`;

    // 标题
    document.getElementById('wjl_comic_title').textContent = wjl_comic.title;

    // 评分
    document.getElementById('wjl_comic_score').textContent = wjl_comic.score;
    document.getElementById('wjl_comic_count').textContent = `${wjl_comic.views}人评分`;

    // 标签
    const wjl_tags = document.getElementById('wjl_tag_row');
    wjl_tags.innerHTML = `<span class="wjl_info_tag">${wjl_comic.category_name || '未分类'}</span>`;

    // 简介
    document.getElementById('wjl_comic_desc').textContent = wjl_comic.description || '暂无简介';

    // 作者
    document.getElementById('wjl_comic_author').textContent = wjl_comic.author || '佚名';

    // 章节列表（模拟）
    wjl_renderChapters(wjl_comic);

    // 页面标题
    document.title = `${wjl_comic.title} - 腾讯动漫`;
  }
}

// ========== 渲染章节列表（模拟数据） ==========
function wjl_renderChapters(wjl_comic) {
  const wjl_grid = document.getElementById('wjl_chapter_grid');
  const wjl_cover = wjl_COVER_IMAGES[wjl_comic.id] || '/images/douluo.jpg';

  // 模拟 6 个章节
  for (let i = 1; i <= 6; i++) {
    const wjl_item = document.createElement('div');
    wjl_item.className = 'wjl_chap_item';
    wjl_item.innerHTML = `
      <div class="wjl_chap_cover"><img src="${wjl_cover}" alt="第${i}话"></div>
      <div class="wjl_chap_title">第${i}话</div>
      <div class="wjl_chap_date">2026-12-0${i}</div>
    `;
    wjl_grid.appendChild(wjl_item);
  }

  // 状态
  document.getElementById('wjl_chapter_status').textContent = wjl_comic.status === 1 ? '连载中' : '已完结';
  document.getElementById('wjl_chapter_update').textContent = `已更新至 ${wjl_comic.chapter_count} 话`;
}

// ========== 加载评论 ==========
async function wjl_loadComments() {
  const wjl_res = await wjl_fetch(`/comment/list?comic_id=${wjl_comicId}`);
  if (wjl_res.code === 0) {
    const wjl_list = wjl_res.data;
    const wjl_container = document.getElementById('wjl_comment_list');
    document.getElementById('wjl_comment_count').textContent = `${wjl_list.length}条评论`;

    wjl_list.forEach((wjl_c) => {
      const wjl_item = document.createElement('div');
      wjl_item.className = 'wjl_comment_item';
      wjl_item.innerHTML = `
        <div class="wjl_comment_avatar">👤</div>
        <div class="wjl_comment_body">
          <div class="wjl_comment_user">${wjl_c.username || '匿名用户'}</div>
          <div class="wjl_comment_text">${wjl_c.content}</div>
          <div class="wjl_comment_like">👍 ${Math.floor(Math.random() * 200) + 10}</div>
        </div>
      `;
      wjl_container.appendChild(wjl_item);
    });
  }
}

// ========== 发表评论 ==========
async function wjl_submitComment() {
  const wjl_content = document.getElementById('wjl_comment_input').value.trim();
  if (!wjl_content) return;

  // 检查登录
  if (!wjl_getToken()) {
    alert('请先登录后再发表评论');
    location.href = 'login.html';
    return;
  }

  const wjl_res = await wjl_fetch('/comment/add', {
    method: 'POST',
    body: JSON.stringify({ comic_id: parseInt(wjl_comicId), content: wjl_content })
  });

  if (wjl_res.code === 0) {
    document.getElementById('wjl_comment_input').value = '';
    location.reload();
  } else {
    alert(wjl_res.msg || '发表失败');
  }
}

// ========== 收藏/书架 ==========
function wjl_toggleFavorite() {
  if (!wjl_getToken()) {
    alert('请先登录');
    location.href = 'login.html';
    return;
  }
  const wjl_icon = document.getElementById('wjl_fav_icon');
  const wjl_text = document.getElementById('wjl_fav_text');
  if (wjl_icon.textContent === '☆') {
    wjl_icon.textContent = '★';
    wjl_icon.style.color = '#ff6034';
    wjl_text.textContent = '已收藏';
  } else {
    wjl_icon.textContent = '☆';
    wjl_icon.style.color = '';
    wjl_text.textContent = '收藏';
  }
}

async function wjl_addShelf() {
  if (!wjl_getToken()) {
    alert('请先登录');
    location.href = 'login.html';
    return;
  }
  const wjl_res = await wjl_fetch('/shelf/add', {
    method: 'POST',
    body: JSON.stringify({ comic_id: parseInt(wjl_comicId), last_chapter: 1 })
  });
  alert(wjl_res.code === 0 ? '已加入书架' : wjl_res.msg);
}

// ========== 加载 AI 智能推荐（异步，不阻塞页面）==========
async function wjl_loadAI() {
  const wjl_textEl = document.getElementById('wjl_ai_text');
  const wjl_tagEl = document.getElementById('wjl_ai_tag');
  // 先显示"思考中"占位，避免空白造成"卡住"错觉
  if (wjl_textEl) wjl_textEl.textContent = '小漫正在思考中…';
  if (wjl_tagEl) wjl_tagEl.textContent = 'AI 生成中';
  try {
    const wjl_res = await wjl_fetch(`/ai/recommend?comic_id=${wjl_comicId}`);
    if (wjl_res.code === 0) {
      if (wjl_textEl) wjl_textEl.textContent = wjl_res.data.ai_comment;
      if (wjl_tagEl) wjl_tagEl.textContent = wjl_res.data.tag;
    }
  } catch (wjl_err) {
    if (wjl_textEl) wjl_textEl.textContent = '推荐加载失败，稍后再试～';
  }
}

// ========== 初始化 ==========
wjl_loadDetail();
wjl_loadComments();
// 延迟 300ms 再请求 AI，让页面主体先渲染出来，观感更流畅
setTimeout(wjl_loadAI, 300);
