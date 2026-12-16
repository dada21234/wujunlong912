/* 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-14 | 大模型：Trae */
/* 后台管理逻辑：登录 + CRUD + Canvas 图表 */

const wjl_API = window.location.origin + '/api';

// ========== 登录 ==========
async function wjl_doAdminLogin() {
  const username = document.getElementById('wjl_login_user').value.trim();
  const password = document.getElementById('wjl_login_pwd').value.trim();
  const errEl = document.getElementById('wjl_login_err');

  const res = await fetch(`${wjl_API}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  }).then(r => r.json());

  if (res.code !== 0) {
    errEl.textContent = res.msg;
    return;
  }

  localStorage.setItem('wjl_token', res.data.token);
  errEl.textContent = '';
  document.getElementById('wjl_login_view').style.display = 'none';
  document.getElementById('wjl_admin_view').style.display = 'block';
  wjl_loadDashboard();
}

// ========== 退出 ==========
function wjl_logout() {
  if (!confirm('确定退出登录吗？')) return;
  localStorage.removeItem('wjl_token');
  location.reload();
}

// ========== 请求封装 ==========
async function wjl_adminFetch(url, options = {}) {
  const token = localStorage.getItem('wjl_token');
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token,
      ...(options.headers || {})
    }
  }).then(r => r.json());

  if (res.code === 401) {
    alert('登录已过期，请重新登录');
    localStorage.removeItem('wjl_token');
    location.reload();
  }
  return res;
}

// ========== 页面切换 ==========
const wjl_pageTitles = {
  dashboard: '仪表盘', comic: '漫画管理', category: '分类管理', user: '用户管理', comment: '评论管理'
};

function wjl_switchPage(page) {
  document.querySelectorAll('.wjl_sidebar_item').forEach(el => el.classList.remove('wjl_side_active'));
  document.querySelector(`[data-page="${page}"]`).classList.add('wjl_side_active');
  document.querySelectorAll('.wjl_tab_page').forEach(el => el.classList.remove('wjl_page_active'));
  document.getElementById('wjl_page_' + page).classList.add('wjl_page_active');
  document.getElementById('wjl_page_title').textContent = wjl_pageTitles[page];

  if (page === 'comic') wjl_loadComic(1);
  if (page === 'category') wjl_loadCategory();
  if (page === 'user') wjl_loadUser(1);
  if (page === 'comment') wjl_loadComment(1);
}

// ========== 仪表盘 ==========
async function wjl_loadDashboard() {
  const res = await wjl_adminFetch(`${wjl_API}/admin/stat/overview`);
  if (res.code !== 0) return;
  const d = res.data;

  document.getElementById('wjl_stat_comics').textContent = d.total.comics;
  document.getElementById('wjl_stat_users').textContent = d.total.users;
  document.getElementById('wjl_stat_comments').textContent = d.total.comments;
  document.getElementById('wjl_stat_shelf').textContent = d.total.shelf;

  // Canvas 饼图：分类统计
  wjl_drawPie(d.categoryStats);
  // Canvas 柱状图：Top5
  wjl_drawBar(d.topComics);
}

// 饼图
function wjl_drawPie(data) {
  const canvas = document.getElementById('wjl_chart_category');
  const ctx = canvas.getContext('2d');
  const colors = ['#ff6034', '#ffa500', '#ff4444', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
  const total = data.reduce((s, d) => s + d.count, 0);
  let startAngle = -Math.PI / 2;

  canvas.width = canvas.offsetWidth * 2;
  canvas.height = canvas.offsetHeight * 2;
  ctx.scale(2, 2);
  const cx = canvas.offsetWidth / 2, cy = canvas.offsetHeight / 2, r = 80;

  data.forEach((item, i) => {
    const slice = (item.count / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startAngle, startAngle + slice);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    startAngle += slice;
  });

  // 图例
  let ly = 30;
  data.forEach((item, i) => {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(180, ly - 10, 10, 10);
    ctx.fillStyle = '#333';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${item.category_name} (${item.count})`, 195, ly);
    ly += 20;
  });
}

// 柱状图
function wjl_drawBar(data) {
  const canvas = document.getElementById('wjl_chart_top');
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth * 2;
  canvas.height = canvas.offsetHeight * 2;
  ctx.scale(2, 2);

  const maxVal = Math.max(...data.map(d => d.views));
  const barW = 40, gap = 20, startX = 30, baseY = 200;

  data.forEach((item, i) => {
    const h = (item.views / maxVal) * 160;
    const x = startX + i * (barW + gap + 20);
    const y = baseY - h;

    ctx.fillStyle = '#ff6034';
    ctx.fillRect(x, y, barW, h);
    ctx.fillStyle = '#333';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.title.substring(0, 4), x + barW / 2, baseY + 15);
    ctx.fillStyle = '#999';
    ctx.fillText((item.views / 10000).toFixed(0) + '万', x + barW / 2, y - 5);
  });
}

// ========== 漫画管理 ==========
let wjl_comicPage = 1;

async function wjl_loadComic(page) {
  wjl_comicPage = page || 1;
  const kw = document.getElementById('wjl_comic_kw').value;
  const res = await wjl_adminFetch(`${wjl_API}/admin/comic/list?page=${wjl_comicPage}&size=5&kw=${kw}`);
  if (res.code !== 0) return;
  const d = res.data;
  const tbody = document.getElementById('wjl_comic_tbody');
  tbody.innerHTML = '';

  d.list.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.id}</td>
      <td><img src="${item.cover}" onerror="this.style.display='none'"></td>
      <td>${item.title}</td>
      <td>${item.author}</td>
      <td>${item.category_name}</td>
      <td>${item.score}</td>
      <td>${item.status === 1 ? '连载中' : '已完结'}</td>
      <td>
        <button class="wjl_action_btn wjl_action_edit" onclick="wjl_editComic(${item.id}, '${item.title}','${item.author}',${item.category_id},${item.status},${item.score},'${item.cover}','${item.description.replace(/'/g, "\\'")}')">编辑</button>
        <button class="wjl_action_btn wjl_action_del" onclick="wjl_delComic(${item.id})">删除</button>
      </td>`;
    tbody.appendChild(tr);
  });

  wjl_renderPagination('wjl_comic_pagination', d.total, d.size, wjl_comicPage, wjl_loadComic);
}

function wjl_renderPagination(elId, total, size, page, fn) {
  const el = document.getElementById(elId);
  el.innerHTML = '';
  const totalPages = Math.ceil(total / size);
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement('button');
    btn.className = 'wjl_page_btn' + (i === page ? ' wjl_page_active' : '');
    btn.textContent = i;
    btn.onclick = () => fn(i);
    el.appendChild(btn);
  }
}

function wjl_openComicModal() {
  document.getElementById('wjl_comic_modal_title').textContent = '新增漫画';
  document.getElementById('wjl_comic_edit_id').value = '';
  document.getElementById('wjl_m_title').value = '';
  document.getElementById('wjl_m_author').value = '';
  document.getElementById('wjl_m_score').value = '';
  document.getElementById('wjl_m_cover').value = '';
  document.getElementById('wjl_m_desc').value = '';
  // 加载分类下拉
  wjl_adminFetch(`${wjl_API}/category/list`).then(r => {
    if (r.code === 0) {
      const sel = document.getElementById('wjl_m_category');
      sel.innerHTML = r.data.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }
  });
  document.getElementById('wjl_comic_modal').style.display = 'block';
}

function wjl_editComic(id, title, author, catId, status, score, cover, desc) {
  document.getElementById('wjl_comic_modal_title').textContent = '编辑漫画';
  document.getElementById('wjl_comic_edit_id').value = id;
  document.getElementById('wjl_m_title').value = title;
  document.getElementById('wjl_m_author').value = author;
  document.getElementById('wjl_m_score').value = score;
  document.getElementById('wjl_m_cover').value = cover;
  document.getElementById('wjl_m_desc').value = desc;
  document.getElementById('wjl_m_status').value = status;
  wjl_adminFetch(`${wjl_API}/category/list`).then(r => {
    if (r.code === 0) {
      const sel = document.getElementById('wjl_m_category');
      sel.innerHTML = r.data.map(c => `<option value="${c.id}" ${c.id == catId ? 'selected' : ''}>${c.name}</option>`).join('');
    }
  });
  document.getElementById('wjl_comic_modal').style.display = 'block';
}

async function wjl_saveComic() {
  const id = document.getElementById('wjl_comic_edit_id').value;
  const body = {
    title: document.getElementById('wjl_m_title').value,
    author: document.getElementById('wjl_m_author').value,
    category_id: parseInt(document.getElementById('wjl_m_category').value),
    status: parseInt(document.getElementById('wjl_m_status').value),
    score: parseFloat(document.getElementById('wjl_m_score').value) || 0,
    cover: document.getElementById('wjl_m_cover').value || '/images/default.jpg',
    description: document.getElementById('wjl_m_desc').value
  };

  let res;
  if (id) {
    body.id = parseInt(id);
    res = await wjl_adminFetch(`${wjl_API}/admin/comic/update`, { method: 'PUT', body: JSON.stringify(body) });
  } else {
    res = await wjl_adminFetch(`${wjl_API}/admin/comic/add`, { method: 'POST', body: JSON.stringify(body) });
  }

  if (res.code === 0) {
    alert('保存成功');
    wjl_closeModal('wjl_comic_modal');
    wjl_loadComic(wjl_comicPage);
  } else {
    alert(res.msg);
  }
}

async function wjl_delComic(id) {
  if (!confirm('确定删除吗？')) return;
  const res = await wjl_adminFetch(`${wjl_API}/admin/comic/delete/${id}`, { method: 'DELETE' });
  if (res.code === 0) { alert('删除成功'); wjl_loadComic(wjl_comicPage); }
}

// ========== 分类管理 ==========
async function wjl_loadCategory() {
  const res = await wjl_adminFetch(`${wjl_API}/admin/category/list`);
  if (res.code !== 0) return;
  const tbody = document.getElementById('wjl_category_tbody');
  tbody.innerHTML = '';
  res.data.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.id}</td><td>${item.name}</td><td>${item.sort}</td>
      <td>
        <button class="wjl_action_btn wjl_action_edit" onclick="wjl_editCategory(${item.id},'${item.name}',${item.sort})">编辑</button>
        <button class="wjl_action_btn wjl_action_del" onclick="wjl_delCategory(${item.id})">删除</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

function wjl_openCategoryModal() {
  document.getElementById('wjl_category_edit_id').value = '';
  document.getElementById('wjl_c_name').value = '';
  document.getElementById('wjl_c_sort').value = 0;
  document.getElementById('wjl_category_modal').style.display = 'block';
}

function wjl_editCategory(id, name, sort) {
  document.getElementById('wjl_category_edit_id').value = id;
  document.getElementById('wjl_c_name').value = name;
  document.getElementById('wjl_c_sort').value = sort;
  document.getElementById('wjl_category_modal').style.display = 'block';
}

async function wjl_saveCategory() {
  const id = document.getElementById('wjl_category_edit_id').value;
  const body = { name: document.getElementById('wjl_c_name').value, sort: parseInt(document.getElementById('wjl_c_sort').value) };
  let res;
  if (id) { body.id = parseInt(id); res = await wjl_adminFetch(`${wjl_API}/admin/category/update`, { method: 'PUT', body: JSON.stringify(body) }); }
  else { res = await wjl_adminFetch(`${wjl_API}/admin/category/add`, { method: 'POST', body: JSON.stringify(body) }); }
  if (res.code === 0) { alert('保存成功'); wjl_closeModal('wjl_category_modal'); wjl_loadCategory(); }
}

async function wjl_delCategory(id) {
  if (!confirm('确定删除吗？')) return;
  const res = await wjl_adminFetch(`${wjl_API}/admin/category/delete/${id}`, { method: 'DELETE' });
  if (res.code === 0) { alert('删除成功'); wjl_loadCategory(); }
}

// ========== 用户管理 ==========
async function wjl_loadUser(page) {
  const kw = document.getElementById('wjl_user_kw').value;
  const res = await wjl_adminFetch(`${wjl_API}/admin/user/list?page=${page}&size=5&kw=${kw}`);
  if (res.code !== 0) return;
  const tbody = document.getElementById('wjl_user_tbody');
  tbody.innerHTML = '';
  res.data.list.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.id}</td><td>${item.username}</td><td>${item.nickname}</td>
      <td>${item.phone}</td><td>${item.is_vip === 1 ? 'VIP' : '普通'}</td>
      <td>${item.created_at ? item.created_at.substring(0, 10) : '-'}</td>
      <td><button class="wjl_action_btn wjl_action_del" onclick="wjl_delUser(${item.id})">删除</button></td>`;
    tbody.appendChild(tr);
  });
  wjl_renderPagination('wjl_user_pagination', res.data.total, res.data.size, page, wjl_loadUser);
}

async function wjl_delUser(id) {
  if (!confirm('确定删除吗？')) return;
  const res = await wjl_adminFetch(`${wjl_API}/admin/user/delete/${id}`, { method: 'DELETE' });
  if (res.code === 0) { alert('删除成功'); wjl_loadUser(1); }
}

// ========== 评论管理 ==========
async function wjl_loadComment(page) {
  const res = await wjl_adminFetch(`${wjl_API}/admin/comment/list?page=${page}&size=5`);
  if (res.code !== 0) return;
  const tbody = document.getElementById('wjl_comment_tbody');
  tbody.innerHTML = '';
  res.data.list.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.id}</td><td>${item.comic_title}</td><td>${item.username}</td>
      <td>${item.content}</td><td>${item.created_at ? item.created_at.substring(0, 10) : '-'}</td>
      <td><button class="wjl_action_btn wjl_action_del" onclick="wjl_delComment(${item.id})">删除</button></td>`;
    tbody.appendChild(tr);
  });
  wjl_renderPagination('wjl_comment_pagination', res.data.total, res.data.size, page, wjl_loadComment);
}

async function wjl_delComment(id) {
  if (!confirm('确定删除吗？')) return;
  const res = await wjl_adminFetch(`${wjl_API}/admin/comment/delete/${id}`, { method: 'DELETE' });
  if (res.code === 0) { alert('删除成功'); wjl_loadComment(1); }
}

// ========== 弹窗关闭 ==========
function wjl_closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

// ========== 初始化：已登录则直接显示 ==========
if (localStorage.getItem('wjl_token')) {
  document.getElementById('wjl_login_view').style.display = 'none';
  document.getElementById('wjl_admin_view').style.display = 'block';
  wjl_loadDashboard();
}
