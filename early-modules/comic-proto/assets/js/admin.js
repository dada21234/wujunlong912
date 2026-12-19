/* 后台管理：数据概览、作品增删改查、评论审核、站点设置 */
(function () {
  'use strict';
  const Sang = window.Sang;
  const storeKey = 'sang_admin_comics';

  let comics = [];
  let comments = [];
  let keyword = '';
  let statusFilter = '全部';
  let page = 1;
  const pageSize = 5;

  const el = {
    nav: Sang.$('#sang_admin_nav'),
    stats: Sang.$('#sang_admin_stats'),
    chart: Sang.$('#sang_admin_chart'),
    cats: Sang.$('#sang_admin_cats'),
    top: Sang.$('#sang_admin_top'),
    tbody: Sang.$('#sang_admin_tbody'),
    pager: Sang.$('#sang_admin_pager'),
    count: Sang.$('#sang_admin_count'),
    search: Sang.$('#sang_admin_search'),
    filter: Sang.$('#sang_admin_filter'),
    add: Sang.$('#sang_admin_add'),
    comments: Sang.$('#sang_admin_comments'),
    commentCount: Sang.$('#sang_admin_comment_count'),
    modal: Sang.$('#sang_admin_modal'),
    form: Sang.$('#sang_comic_form'),
    formId: Sang.$('#sang_form_id'),
    formTitle: Sang.$('#sang_form_title'),
    formAuthor: Sang.$('#sang_form_author'),
    formCategory: Sang.$('#sang_form_category'),
    formStatus: Sang.$('#sang_form_status'),
    formRating: Sang.$('#sang_form_rating'),
    formChapters: Sang.$('#sang_form_chapters'),
    formDesc: Sang.$('#sang_form_desc'),
    modalTitle: Sang.$('#sang_comic_modal_title')
  };

  Promise.all([
    Sang.fetchJSON('data/comics.json'),
    Sang.fetchJSON('data/comments.json')
  ]).then(([comicData, commentData]) => {
    const stored = Sang.storage.get(storeKey, null);
    comics = Array.isArray(stored) && stored.length ? stored : comicData;
    comments = flattenComments(commentData, comicData);
    renderAll();
    bindEvents();
  }).catch((err) => {
    console.error(err);
    el.tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--sang_text_3);padding:30px">数据加载失败，请通过本地服务器访问项目</td></tr>`;
  });

  function flattenComments(data, comicList) {
    const rows = [];
    Object.keys(data).forEach((comicId) => {
      const comic = comicList.find((item) => item.id === comicId);
      data[comicId].forEach((comment) => rows.push(Object.assign({ comicTitle: comic ? comic.title : '未知作品' }, comment)));
    });
    return rows;
  }

  function renderAll() {
    renderStats();
    renderChart();
    renderCats();
    renderTop();
    renderTable();
    renderComments();
  }

  function renderStats() {
    const views = comics.reduce((sum, c) => sum + Number(c.views || 0), 0);
    const tickets = comics.reduce((sum, c) => sum + Number(c.monthTicket || 0), 0);
    const items = [
      { label: '在库作品', value: String(comics.length), icon: 'i-layers', delta: '+2 本周', up: true },
      { label: '累计人气', value: Sang.formatNumber(views), icon: 'i-eye', delta: '+8.4%', up: true },
      { label: '今日阅读', value: '48.6万', icon: 'i-book', delta: '+3.2%', up: true },
      { label: '本月月票', value: Sang.formatNumber(tickets), icon: 'i-ticket', delta: '-1.6%', up: false }
    ];
    el.stats.innerHTML = items.map((item) => `<div class="sang_stat">
      <span class="sang_stat__icon">${Sang.icon(item.icon)}</span>
      <div class="sang_stat__label">${item.label}</div>
      <div class="sang_stat__value">${item.value}</div>
      <div class="sang_stat__delta sang_stat__delta--${item.up ? 'up' : 'down'}">
        ${Sang.icon(item.up ? 'i-trend-up' : 'i-trend-down', 'sang_icon--sm')}${item.delta} 较上期
      </div>
    </div>`).join('');
  }

  function renderChart() {
    const values = [62, 78, 55, 90, 72, 96, 84];
    const labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const max = Math.max.apply(null, values);
    el.chart.innerHTML = values.map((value, i) => `<div class="sang_chart__col">
      <span class="sang_chart__value">${value}万</span>
      <div class="sang_chart__bar" style="height:${Math.round((value / max) * 100)}%"></div>
      <span class="sang_chart__label">${labels[i]}</span>
    </div>`).join('');
  }

  function renderCats() {
    const map = {};
    comics.forEach((comic) => { map[comic.category] = (map[comic.category] || 0) + 1; });
    const rows = Object.keys(map).map((name) => ({ name, count: map[name] })).sort((a, b) => b.count - a.count).slice(0, 5);
    const max = rows.length ? rows[0].count : 1;
    el.cats.innerHTML = rows.map((row, i) => `<div>
      <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px">
        <span>${Sang.escape(row.name)}</span><span style="color:var(--sang_text_3)">${row.count} 部</span>
      </div>
      <div style="height:7px;border-radius:99px;background:var(--sang_panel_3);overflow:hidden">
        <div style="width:${Math.round((row.count / max) * 100)}%;height:100%;border-radius:99px;background:linear-gradient(90deg,${i % 2 ? '#7c5cff,#2ee6c5' : '#ff7a3d,#ff2d55'})"></div>
      </div>
    </div>`).join('');
  }

  function renderTop() {
    const rows = comics.slice().sort((a, b) => b.views - a.views).slice(0, 5);
    el.top.innerHTML = rows.map((comic) => `<tr>
      <td><div class="sang_table__comic">
        <img src="${comic.cover}" alt="" loading="lazy">
        <div><b>${Sang.escape(comic.title)}</b><span>${Sang.escape(comic.author)}</span></div>
      </div></td>
      <td>${Sang.escape(comic.category)}</td>
      <td><span class="sang_status ${comic.status === '连载' ? 'sang_status--on' : 'sang_status--end'}">${comic.status === '连载' ? '连载中' : '已完结'}</span></td>
      <td>${Sang.formatNumber(comic.views)}</td>
      <td>${comic.rating}</td>
    </tr>`).join('');
  }

  function getFiltered() {
    return comics.filter((comic) => {
      const hitKeyword = !keyword || (comic.title + comic.author + comic.category).toLowerCase().includes(keyword.toLowerCase());
      const hitStatus = statusFilter === '全部' || comic.status === statusFilter;
      return hitKeyword && hitStatus;
    });
  }

  function renderTable() {
    const list = getFiltered();
    const pages = Math.max(1, Math.ceil(list.length / pageSize));
    if (page > pages) page = pages;
    const rows = list.slice((page - 1) * pageSize, page * pageSize);

    el.count.textContent = `共 ${list.length} 部作品`;
    el.tbody.innerHTML = rows.length ? rows.map((comic) => `<tr>
      <td><div class="sang_table__comic">
        <img src="${comic.cover}" alt="" loading="lazy">
        <div><b>${Sang.escape(comic.title)}</b><span>${comic.id} · ${Sang.escape(comic.author)}</span></div>
      </div></td>
      <td>${Sang.escape(comic.category)}</td>
      <td><span class="sang_status ${comic.status === '连载' ? 'sang_status--on' : 'sang_status--end'}">${comic.status === '连载' ? '连载中' : '已完结'}</span></td>
      <td>${comic.chapters}</td>
      <td>${Sang.formatNumber(comic.views)}</td>
      <td>${comic.rating}</td>
      <td><div class="sang_table__ops">
        <button type="button" data-edit="${comic.id}" aria-label="编辑 ${Sang.escape(comic.title)}" title="编辑">${Sang.icon('i-edit', 'sang_icon--sm')}</button>
        <button type="button" data-del="${comic.id}" aria-label="删除 ${Sang.escape(comic.title)}" title="删除">${Sang.icon('i-trash', 'sang_icon--sm')}</button>
      </div></td>
    </tr>`).join('') : `<tr><td colspan="7" style="text-align:center;color:var(--sang_text_3);padding:34px">没有匹配的作品</td></tr>`;

    el.pager.innerHTML = `<button type="button" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>
        ${Sang.icon('i-arrow-left', 'sang_icon--sm')}
      </button>` +
      Array.from({ length: pages }).map((_, i) =>
        `<button type="button" data-page="${i + 1}" class="${i + 1 === page ? 'sang_is_active' : ''}">${i + 1}</button>`
      ).join('') +
      `<button type="button" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>
        ${Sang.icon('i-arrow-right', 'sang_icon--sm')}
      </button>`;
  }

  function renderComments() {
    el.commentCount.textContent = `共 ${comments.length} 条`;
    el.comments.innerHTML = comments.slice(0, 8).map((comment) => `<div class="sang_comment" style="padding:16px 0">
      <img class="sang_comment__avatar" src="${comment.avatar}" alt="" loading="lazy">
      <div class="sang_comment__main">
        <div class="sang_comment__top">
          <span class="sang_comment__name">${Sang.escape(comment.user)}</span>
          <span class="sang_status sang_status--on">已通过</span>
          <span class="sang_comment__time">${Sang.escape(comment.time)} · 《${Sang.escape(comment.comicTitle)}》</span>
          <span class="sang_comment__stars">${Array.from({ length: comment.rating }).map(() => Sang.icon('i-star', 'sang_icon--sm')).join('')}</span>
        </div>
        <p class="sang_comment__text">${Sang.escape(comment.content)}</p>
        <div class="sang_comment__foot">
          <span>${comment.likes} 点赞</span>
          <button class="sang_comment__like" type="button" data-del-comment="${comment.id}">删除</button>
        </div>
      </div>
    </div>`).join('') || `<div class="sang_empty">${Sang.icon('i-message')}<h4>暂无评论</h4></div>`;
  }

  function persist() {
    Sang.storage.set(storeKey, comics);
  }

  function openModal(comic) {
    el.form.reset();
    if (comic) {
      el.modalTitle.textContent = '编辑作品';
      el.formId.value = comic.id;
      el.formTitle.value = comic.title;
      el.formAuthor.value = comic.author;
      el.formCategory.value = comic.category;
      el.formStatus.value = comic.status;
      el.formRating.value = comic.rating;
      el.formChapters.value = comic.chapters;
      el.formDesc.value = comic.desc;
    } else {
      el.modalTitle.textContent = '新增作品';
      el.formId.value = '';
      el.formRating.value = '9.0';
      el.formChapters.value = '100';
      el.formCategory.value = '热血';
      el.formStatus.value = '连载';
    }
    el.modal.classList.add('sang_is_open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => el.formTitle.focus(), 120);
  }

  function closeModal() {
    el.modal.classList.remove('sang_is_open');
    document.body.style.overflow = '';
  }

  function saveComic(e) {
    e.preventDefault();
    const title = el.formTitle.value.trim();
    const author = el.formAuthor.value.trim();
    if (!title || !author) { Sang.toast('请填写作品名称和作者', 'warn'); return; }
    const id = el.formId.value;
    const data = {
      title: title,
      author: author,
      category: el.formCategory.value,
      status: el.formStatus.value,
      rating: Math.min(10, Math.max(0, Number(el.formRating.value) || 9)),
      chapters: Math.max(1, Number(el.formChapters.value) || 1),
      desc: el.formDesc.value.trim() || '这是一部由后台新增的演示作品，等待补充更多简介内容。'
    };

    if (id) {
      const index = comics.findIndex((item) => item.id === id);
      if (index > -1) comics[index] = Object.assign({}, comics[index], data);
      Sang.toast('作品信息已更新');
    } else {
      const coverIndex = (comics.length % 18) + 1;
      comics.unshift(Object.assign({
        id: 'c' + Date.now().toString().slice(-6),
        tags: [data.category, data.status],
        cover: `assets/img/cover/c${String(coverIndex).padStart(2, '0')}.svg`,
        views: 120000 + Math.floor(Math.random() * 500000),
        monthTicket: 1200 + Math.floor(Math.random() * 8000),
        likes: 800 + Math.floor(Math.random() * 5000),
        updatedAt: new Date().toISOString().slice(0, 10),
        featured: false,
        isNew: true
      }, data));
      page = 1;
      Sang.toast('作品已新增');
    }

    persist();
    closeModal();
    renderStats();
    renderCats();
    renderTop();
    renderTable();
  }

  function bindEvents() {
    el.nav.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-section]');
      if (!btn) return;
      Sang.$$('.sang_admin__link', el.nav).forEach((link) => link.classList.toggle('sang_is_active', link === btn));
      Sang.$$('.sang_admin__section').forEach((section) => section.classList.toggle('sang_is_active', section.id === btn.dataset.section));
    });

    Sang.$('#sang_goto_comics').addEventListener('click', () => {
      const target = Sang.$('[data-section="sang_section_comics"]');
      if (target) target.click();
    });

    el.search.addEventListener('input', Sang.debounce(() => {
      keyword = el.search.value.trim();
      page = 1;
      renderTable();
    }, 220));

    el.filter.addEventListener('change', () => {
      statusFilter = el.filter.value;
      page = 1;
      renderTable();
    });

    el.pager.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      page = Number(btn.dataset.page);
      renderTable();
    });

    el.tbody.addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit]');
      if (editBtn) {
        const comic = comics.find((item) => item.id === editBtn.dataset.edit);
        if (comic) openModal(comic);
        return;
      }
      const delBtn = e.target.closest('[data-del]');
      if (delBtn) {
        const comic = comics.find((item) => item.id === delBtn.dataset.del);
        if (!comic) return;
        const ok = await Sang.confirm(`确定删除《${comic.title}》吗？删除后只能通过恢复默认数据找回。`, '删除作品');
        if (!ok) return;
        comics = comics.filter((item) => item.id !== comic.id);
        persist();
        renderStats();
        renderCats();
        renderTop();
        renderTable();
        Sang.toast('作品已删除');
      }
    });

    el.add.addEventListener('click', () => openModal(null));
    el.form.addEventListener('submit', saveComic);
    Sang.$('#sang_modal_close').addEventListener('click', closeModal);
    Sang.$('#sang_modal_cancel').addEventListener('click', closeModal);
    el.modal.addEventListener('click', (e) => { if (e.target === el.modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    el.comments.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-del-comment]');
      if (!btn) return;
      const ok = await Sang.confirm('确定删除这条评论吗？', '删除评论');
      if (!ok) return;
      comments = comments.filter((item) => item.id !== btn.dataset.delComment);
      renderComments();
      Sang.toast('评论已删除');
    });

    Sang.$$('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('sang_is_active');
        Sang.toast('配置项已修改，记得保存');
      });
    });

    Sang.$('#sang_admin_save').addEventListener('click', () => Sang.toast('站点配置已保存'));
    Sang.$('#sang_admin_reload').addEventListener('click', async () => {
      const ok = await Sang.confirm('将清除后台新增与修改的作品，恢复为初始 Mock 数据，确定继续吗？', '恢复默认数据');
      if (!ok) return;
      Sang.storage.remove(storeKey);
      location.reload();
    });
  }
})();
