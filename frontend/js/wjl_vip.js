/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae */
/* V会员页逻辑 */

// 漫画封面图片映射
const wjl_COVER_IMAGES = {
  1: '/images/douluo.jpg', 2: '/images/huyao.jpg', 3: '/images/yiren.jpg',
  4: '/images/modao.jpg', 5: '/images/kuaige.jpg', 6: '/images/shixiong.jpg',
  7: '/images/lingjian.jpg', 8: '/images/wangpai.jpg', 9: '/images/qijing.jpg',
  10: '/images/yaoshen.jpg'
};

// ========== 套餐选择 ==========
document.querySelectorAll('.wjl_plan_card').forEach(function (wjl_card) {
  wjl_card.addEventListener('click', function () {
    document.querySelectorAll('.wjl_plan_card').forEach(function (c) {
      c.classList.remove('wjl_plan_selected');
    });
    wjl_card.classList.add('wjl_plan_selected');
  });
});

// ========== 加载最近在看 ==========
async function wjl_loadRecent() {
  const wjl_res = await wjl_fetch('/comic/rank');
  if (wjl_res.code === 0) {
    const wjl_list = wjl_res.data.slice(0, 3);
    const wjl_container = document.getElementById('wjl_recent_list');

    wjl_list.forEach(function (wjl_comic) {
      const wjl_item = document.createElement('div');
      wjl_item.className = 'wjl_recent_item';
      wjl_item.onclick = function () { location.href = 'detail.html?id=' + wjl_comic.id; };
      const wjl_cover = wjl_COVER_IMAGES[wjl_comic.id] || '/images/douluo.jpg';
      wjl_item.innerHTML =
        '<div class="wjl_recent_cover">' +
          '<img src="' + wjl_cover + '" alt="' + wjl_comic.title + '">' +
          '<span class="wjl_recent_badge">会员折扣看</span>' +
          '<span class="wjl_recent_progress">已完结</span>' +
        '</div>' +
        '<div class="wjl_recent_name">' + wjl_comic.title + '</div>';
      wjl_container.appendChild(wjl_item);
    });
  }
}

// ========== 支付（模拟） ==========
function wjl_pay() {
  if (!document.getElementById('wjl_agree').checked) {
    alert('请先阅读并同意《V会员订阅服务条款》');
    return;
  }
  alert('支付功能为模拟演示，实际项目中接入支付接口');
}

// ========== 初始化 ==========

// 加载当前登录用户名
async function wjl_loadUsername() {
  if (!wjl_getToken()) return;
  try {
    const wjl_res = await wjl_fetch('/user/profile');
    if (wjl_res.code === 0 && wjl_res.data) {
      const wjl_name = wjl_res.data.nickname || wjl_res.data.username || '用户';
      document.getElementById('wjl_vip_username').innerHTML =
        wjl_name + ' <span class="wjl_v_tag">V</span>';
    }
  } catch (e) { console.error('[wjl_vip] 加载用户失败', e); }
}

wjl_loadRecent();
wjl_loadUsername();
