/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-16 | 大模型：DeepSeek-V4.1-Flash-1214 */
/* 公共 JS：API 请求封装 + 登录状态管理 + 离线演示数据兜底 */

// 自动适配当前访问地址（协议+域名+端口），localhost / 局域网IP 访问时可直接请求同源后端；
// GitHub Pages 等纯静态托管（子路径部署）无法提供 /api，仍指向 localhost（请求失败后走离线演示数据兜底）
const wjl_isStaticHost = location.protocol === 'file:' || /\.github\.io$/i.test(location.hostname);
const wjl_BASE_URL = wjl_isStaticHost ? 'http://localhost:8912/api' : location.origin + '/api';

/**
 * 图片路径统一为相对路径（去掉开头的 /），
 * 保证在 localhost 根路径和 GitHub Pages 子路径 /wujunlong912/frontend/ 下都能显示
 */
function wjl_imgUrl(path) {
  if (!path) return 'images/douluo.jpg';
  return String(path).replace(/^\/+/, '');
}

// ========== 本地演示数据（GitHub Pages 等无后端环境时兜底，数据与数据库初始数据一致） ==========
const wjl_OFFLINE_COMICS = [
  { id: 1,  title: '斗罗大陆',      cover: 'images/douluo.jpg',   author: '唐家三少',   category_id: 3, category_name: '玄幻', description: '唐门外门弟子唐三，因偷学内门绝学为唐门所不容，跳崖明志时却发现没有死，反而以另外一个身份来到了另一个世界。', status: 1, score: 9.5, views: 1200000, chapter_count: 300 },
  { id: 2,  title: '狐妖小红娘',    cover: 'images/huyao.jpg',    author: '小新',       category_id: 2, category_name: '恋爱', description: '讲述了以红娘为职业的狐妖在为前世恋人牵红线过程当中发生的一系列有趣、神秘的故事。', status: 1, score: 9.2, views: 980000, chapter_count: 250 },
  { id: 3,  title: '一人之下',      cover: 'images/yiren.jpg',    author: '米二',       category_id: 1, category_name: '热血', description: '随着爷爷尸体被盗，神秘少女冯宝宝的造访，少年张楚岚的平静校园生活被彻底颠覆。', status: 1, score: 9.3, views: 1100000, chapter_count: 180 },
  { id: 4,  title: '魔道祖师',      cover: 'images/modao.jpg',    author: '墨香铜臭',   category_id: 8, category_name: '古风', description: '前世的魏无羡万人唾骂，声名狼藉。被护持长大的道侣江澄带人端了老巢，真是大快人心。', status: 2, score: 9.6, views: 1500000, chapter_count: 100 },
  { id: 5,  title: '快把我哥带走',  cover: 'images/kuaige.jpg',   author: '幽·灵',      category_id: 5, category_name: '搞笑', description: '拥有一个每天耍贱整蛊妹妹、毫无家庭感的哥哥是一种什么感受？', status: 2, score: 8.5, views: 600000, chapter_count: 80 },
  { id: 6,  title: '尸兄',          cover: 'images/shixiong.jpg', author: '七度鱼',     category_id: 6, category_name: '悬疑', description: '一次意外的自来水污染事件，让普通上班族白小飞的生活发生了天翻地覆的变化。', status: 1, score: 8.8, views: 750000, chapter_count: 200 },
  { id: 7,  title: '从前有座灵剑山', cover: 'images/lingjian.jpg', author: '国王陛下',   category_id: 7, category_name: '科幻', description: '东晋年间，灵剑派掌门王舞在灵剑山上开坛讲学，主角王陆因缘际会进入灵剑派。', status: 1, score: 8.9, views: 820000, chapter_count: 150 },
  { id: 8,  title: '王牌御史',      cover: 'images/wangpai.jpg',  author: '佟遥',       category_id: 4, category_name: '都市', description: '高二学生叶言，是打更人一族的后裔，肩负着维护城市阴阳平衡的职责。', status: 1, score: 8.6, views: 680000, chapter_count: 120 },
  { id: 9,  title: '中国惊奇先生',  cover: 'images/qijing.jpg',   author: '权迎升',     category_id: 4, category_name: '都市', description: '小道士刘幽枝来到大城市，与好友王二狗一起经历的种种灵异事件。', status: 1, score: 8.7, views: 720000, chapter_count: 130 },
  { id: 10, title: '妖神记',        cover: 'images/yaoshen.jpg',  author: '发飙的蜗牛', category_id: 3, category_name: '玄幻', description: '妖灵师聂离重生回到年少时代，这一世他要保护所有他想保护的人。', status: 1, score: 9.0, views: 950000, chapter_count: 220 }
];

const wjl_OFFLINE_CATEGORIES = [
  { id: 1, name: '热血' }, { id: 2, name: '恋爱' }, { id: 3, name: '玄幻' }, { id: 4, name: '都市' },
  { id: 5, name: '搞笑' }, { id: 6, name: '悬疑' }, { id: 7, name: '科幻' }, { id: 8, name: '古风' }
];

// 各漫画的演示评论（按漫画 id）
const wjl_OFFLINE_COMMENTS = {
  1: [{ username: 'wujunlong', content: '唐三太帅了！支持斗罗大陆！' }, { username: 'testuser01', content: '更新太慢了，催更！' }],
  2: [{ username: 'testuser02', content: '狐妖小红娘真的很好看，颜如玉篇哭死我了' }],
  3: [{ username: 'testuser03', content: '一人之下的冯宝宝太可爱了' }, { username: 'testuser04', content: '张楚岚这个角色塑造得很立体' }],
  4: [{ username: 'testuser05', content: '魔道祖师百看不腻，蓝忘机我老公' }],
  5: [{ username: 'testuser06', content: '快把我哥带走，我也想要这样的哥哥' }],
  6: [{ username: 'testuser07', content: '尸兄第一季好吓人啊哈哈哈' }],
  7: [{ username: 'wujunlong', content: '灵剑山王陆太逗了，笑死' }],
  8: [{ username: 'testuser01', content: '王牌御史叶言帅炸' }],
  9: [{ username: 'testuser02', content: '中国惊奇先生剧情很紧凑' }],
  10: [{ username: 'testuser03', content: '妖神记聂离重生流鼻祖' }]
};

/**
 * 离线兜底：按接口路径返回本地演示数据，未知接口返回 null
 */
function wjl_offlineFetch(url) {
  const wjl_parts = url.split('?');
  const wjl_path = wjl_parts[0];
  const wjl_query = new URLSearchParams(wjl_parts[1] || '');
  // 按阅读量降序（与后端 ORDER BY views DESC 一致）
  const wjl_rankList = [...wjl_OFFLINE_COMICS].sort((wjl_a, wjl_b) => wjl_b.views - wjl_a.views);

  switch (wjl_path) {
    case '/comic/rank':
      return { code: 0, msg: 'ok', data: wjl_rankList };

    case '/comic/list': {
      const wjl_page = parseInt(wjl_query.get('page')) || 1;
      const wjl_size = parseInt(wjl_query.get('size')) || 10;
      const wjl_categoryId = wjl_query.get('category_id');
      const wjl_filtered = wjl_categoryId
        ? wjl_rankList.filter((wjl_c) => String(wjl_c.category_id) === String(wjl_categoryId))
        : wjl_rankList;
      return {
        code: 0,
        msg: 'ok',
        data: {
          total: wjl_filtered.length,
          page: wjl_page,
          size: wjl_size,
          list: wjl_filtered.slice((wjl_page - 1) * wjl_size, wjl_page * wjl_size)
        }
      };
    }

    case '/comic/detail': {
      const wjl_comic = wjl_OFFLINE_COMICS.find((wjl_c) => String(wjl_c.id) === wjl_query.get('id'));
      return wjl_comic
        ? { code: 0, msg: 'ok', data: wjl_comic }
        : { code: 404, msg: '漫画不存在', data: null };
    }

    case '/comic/search': {
      const wjl_kw = wjl_query.get('kw') || '';
      const wjl_list = wjl_rankList.filter((wjl_c) => wjl_c.title.includes(wjl_kw) || wjl_c.author.includes(wjl_kw));
      return { code: 0, msg: 'ok', data: { total: wjl_list.length, page: 1, size: 10, list: wjl_list } };
    }

    case '/category/list':
      return { code: 0, msg: 'ok', data: wjl_OFFLINE_CATEGORIES };

    case '/comment/list':
      return { code: 0, msg: 'ok', data: wjl_OFFLINE_COMMENTS[wjl_query.get('comic_id')] || [] };

    default:
      return null;
  }
}

/**
 * 统一 fetch 封装
 */
async function wjl_fetch(url, options = {}) {
  const wjl_headers = { 'Content-Type': 'application/json', ...options.headers };
  // 自动携带 token
  const wjl_token = localStorage.getItem('wjl_token');
  if (wjl_token) {
    wjl_headers['Authorization'] = 'Bearer ' + wjl_token;
  }
  try {
    const wjl_resp = await fetch(wjl_BASE_URL + url, { ...options, headers: wjl_headers });
    const wjl_json = await wjl_resp.json();
    console.log('[wjl_api]', url, wjl_json);
    // 401 未登录，自动跳转登录页
    if (wjl_json.code === 401) {
      localStorage.removeItem('wjl_token');
      localStorage.removeItem('wjl_user');
      alert('请先登录');
      location.href = 'login.html';
    }
    return wjl_json;
  } catch (wjl_err) {
    console.error('[wjl_api_error]', url, wjl_err);
    // 后端不可用（如 GitHub Pages 无法访问 localhost），GET 读取接口改用本地演示数据兜底
    const wjl_method = (options.method || 'GET').toUpperCase();
    if (wjl_method === 'GET') {
      const wjl_offline = wjl_offlineFetch(url);
      if (wjl_offline) {
        console.warn('[wjl_offline] 后端不可用，使用本地演示数据：', url);
        return wjl_offline;
      }
    }
    return { code: -1, msg: '网络请求失败', data: null };
  }
}

/**
 * 获取当前登录用户（从 localStorage）
 */
function wjl_getUser() {
  const wjl_str = localStorage.getItem('wjl_user');
  return wjl_str ? JSON.parse(wjl_str) : null;
}

/**
 * 判断是否已登录
 */
function wjl_isLogin() {
  return !!localStorage.getItem('wjl_token');
}

/**
 * 获取当前 token
 */
function wjl_getToken() {
  return localStorage.getItem('wjl_token');
}

/**
 * 退出登录
 */
function wjl_logout() {
  localStorage.removeItem('wjl_token');
  localStorage.removeItem('wjl_user');
  location.href = 'index.html';
}

/**
 * 显示提示条
 */
function wjl_showAlert(msg, type = 'error') {
  const wjl_el = document.getElementById('wjl_alert');
  if (!wjl_el) return;
  wjl_el.textContent = msg;
  wjl_el.className = 'wjl_alert wjl_alert_show ' + (type === 'success' ? 'wjl_alert_success' : 'wjl_alert_error');
  setTimeout(() => { wjl_el.className = 'wjl_alert'; }, 3000);
}

// ========== 悬浮智能客服聊天窗（所有页面自动注入） ==========
(function wjl_initChatBot() {
  // 注入样式
  const style = document.createElement('style');
  style.textContent = `
.wjl_chat_fab { position: fixed; right: 16px; bottom: 80px; width: 50px; height: 50px; border-radius: 50%;
  background: linear-gradient(135deg,#667eea,#764ba2); color:#fff; font-size: 22px;
  display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 9999;
  box-shadow: 0 4px 12px rgba(0,0,0,0.25); transition: transform .2s; }
.wjl_chat_fab:hover { transform: scale(1.1); }
.wjl_chat_panel { position: fixed; right: 16px; bottom: 140px; width: 320px; height: 420px;
  background: #fff; border-radius: 12px; box-shadow: 0 8px 24px rgba(0,0,0,0.3); z-index: 9999;
  display: none; flex-direction: column; overflow: hidden; }
.wjl_chat_panel.wjl_open { display: flex; }
.wjl_chat_header { background: linear-gradient(135deg,#667eea,#764ba2); color: #fff; padding: 12px 16px;
  font-weight: bold; display: flex; justify-content: space-between; align-items: center; }
.wjl_chat_close { cursor: pointer; font-size: 18px; }
.wjl_chat_body { flex: 1; overflow-y: auto; padding: 12px; background: #f5f5f5; }
.wjl_chat_msg { margin-bottom: 10px; max-width: 80%; padding: 8px 12px; border-radius: 12px;
  font-size: 13px; line-height: 1.5; word-break: break-word; }
.wjl_chat_msg_user { background: #ff6034; color: #fff; margin-left: auto; }
.wjl_chat_msg_bot { background: #fff; color: #333; margin-right: auto; box-shadow: 0 1px 2px rgba(0,0,0,0.1); }
.wjl_chat_msg_typing { font-style: italic; color: #999; }
.wjl_chat_input_area { display: flex; padding: 8px; background: #fff; border-top: 1px solid #eee; }
.wjl_chat_input { flex: 1; border: 1px solid #ddd; border-radius: 20px; padding: 8px 12px;
  font-size: 13px; outline: none; }
.wjl_chat_send { margin-left: 8px; background: #ff6034; color: #fff; border: none; border-radius: 20px;
  padding: 8px 16px; cursor: pointer; font-size: 13px; }
`;
  document.head.appendChild(style);

  // 注入 DOM
  const fab = document.createElement('div');
  fab.className = 'wjl_chat_fab';
  fab.innerHTML = '🤖';
  fab.title = '智能客服小漫';

  const panel = document.createElement('div');
  panel.className = 'wjl_chat_panel';
  panel.innerHTML = `
    <div class="wjl_chat_header">
      <span>🤖 智能客服小漫</span>
      <span class="wjl_chat_close">×</span>
    </div>
    <div class="wjl_chat_body" id="wjl_chat_body">
      <div class="wjl_chat_msg wjl_chat_msg_bot">你好呀～我是小漫 🥰 关于腾讯动漫的任何问题都可以问我，比如"推荐一部热血漫画"、"怎么充V会员"～</div>
    </div>
    <div class="wjl_chat_input_area">
      <input type="text" class="wjl_chat_input" id="wjl_chat_input" placeholder="输入你想问的问题...">
      <button class="wjl_chat_send" id="wjl_chat_send">发送</button>
    </div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  // 会话历史（前端保存，多轮上下文）
  const history = [{ role: 'user', content: '你好' }, { role: 'assistant', content: '你好呀～' }];

  const body = panel.querySelector('#wjl_chat_body');
  const input = panel.querySelector('#wjl_chat_input');
  const sendBtn = panel.querySelector('#wjl_chat_send');
  const closeBtn = panel.querySelector('.wjl_chat_close');

  fab.onclick = () => panel.classList.toggle('wjl_open');
  closeBtn.onclick = () => panel.classList.remove('wjl_open');

  function appendMsg(text, isUser) {
    const div = document.createElement('div');
    div.className = 'wjl_chat_msg ' + (isUser ? 'wjl_chat_msg_user' : 'wjl_chat_msg_bot');
    div.textContent = text;
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
    return div;
  }

  async function send() {
    const text = input.value.trim();
    if (!text) return;
    appendMsg(text, true);
    input.value = '';
    history.push({ role: 'user', content: text });

    const typing = appendMsg('小漫正在思考中...', false);
    typing.classList.add('wjl_chat_msg_typing');

    try {
      const resp = await fetch(wjl_BASE_URL + '/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });
      const json = await resp.json();
      typing.remove();
      if (json.code === 0) {
        appendMsg(json.data.reply, false);
        history.push({ role: 'assistant', content: json.data.reply });
      } else {
        appendMsg('抱歉，' + (json.msg || '服务异常'), false);
      }
    } catch (e) {
      typing.remove();
      appendMsg('网络异常，请稍后再试', false);
    }
  }

  sendBtn.onclick = send;
  input.onkeydown = (e) => { if (e.key === 'Enter') send(); };
})();
