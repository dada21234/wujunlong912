/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-10 | 大模型：Trae */
/* 公共 JS：API 请求封装 + 登录状态管理 */

// 自动适配当前访问地址（协议+域名+端口），无论 localhost / 局域网IP / 部署域名都能用
const wjl_BASE_ORIGIN = window.location.origin; // 例如 http://localhost:8912 或 http://192.168.1.5:8912
const wjl_BASE_URL = wjl_BASE_ORIGIN + '/api';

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
