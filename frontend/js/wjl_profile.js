/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae */
/* 个人中心逻辑：用户信息 + 历史记录 */

// 漫画封面图片映射
const wjl_COVER_IMAGES = {
  1: '/images/douluo.jpg', 2: '/images/huyao.jpg', 3: '/images/yiren.jpg',
  4: '/images/modao.jpg', 5: '/images/kuaige.jpg', 6: '/images/shixiong.jpg',
  7: '/images/lingjian.jpg', 8: '/images/wangpai.jpg', 9: '/images/qijing.jpg',
  10: '/images/yaoshen.jpg'
};

// ========== 加载用户信息 ==========
async function wjl_loadProfile() {
  if (!wjl_isLogin()) {
    // 未登录
    document.getElementById('wjl_user_name').textContent = '未登录';
    document.getElementById('wjl_login_prompt').style.display = 'block';
    return;
  }

  const wjl_res = await wjl_fetch('/user/profile');
  if (wjl_res.code === 0) {
    const wjl_user = wjl_res.data;
    document.getElementById('wjl_user_name').textContent = wjl_user.nickname || wjl_user.username;
    document.getElementById('wjl_login_prompt').style.display = 'none';
  }
}

// ========== 加载历史记录（从书架接口取） ==========
async function wjl_loadHistory() {
  const wjl_container = document.getElementById('wjl_history_list');

  // 用排行榜数据模拟历史记录
  const wjl_res = await wjl_fetch('/comic/rank');
  if (wjl_res.code === 0) {
    const wjl_list = wjl_res.data.slice(0, 4);

    wjl_list.forEach((wjl_comic) => {
      const wjl_item = document.createElement('div');
      wjl_item.className = 'wjl_his_item';
      wjl_item.onclick = () => { location.href = `detail.html?id=${wjl_comic.id}`; };
      const wjl_cover = wjl_COVER_IMAGES[wjl_comic.id] || '/images/douluo.jpg';
      wjl_item.innerHTML = `
        <div class="wjl_his_cover"><img src="${wjl_cover}" alt="${wjl_comic.title}"></div>
        <div class="wjl_his_title">${wjl_comic.title}</div>
      `;
      wjl_container.appendChild(wjl_item);
    });
  }
}

// ========== 退出登录 ==========
function wjl_doLogout() {
  if (!confirm('确定退出登录吗？')) return;
  wjl_logout();
}

// ========== 初始化 ==========
wjl_loadProfile();
wjl_loadHistory();
