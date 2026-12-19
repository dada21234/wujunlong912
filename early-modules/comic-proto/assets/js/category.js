/* 分类页：题材 / 状态筛选、排序、分页加载 */
(function () {
  'use strict';
  const Sang = window.Sang;

  const state = {
    comics: [],
    categories: [],
    cat: Sang.query('cat') || '全部',
    status: Sang.query('status') || '全部',
    sort: Sang.query('sort') || 'popular',
    visible: 8,
    pageSize: 8
  };

  const el = {
    grid: Sang.$('#sang_category_grid'),
    chips: Sang.$('#sang_cat_chips'),
    statusChips: Sang.$('#sang_status_chips'),
    sort: Sang.$('#sang_sort'),
    count: Sang.$('#sang_result_count'),
    more: Sang.$('#sang_category_more')
  };

  if (!el.grid) return;
  el.grid.innerHTML = Sang.skeletonCards(8);

  Promise.all([
    Sang.fetchJSON('data/comics.json'),
    Sang.fetchJSON('data/categories.json')
  ]).then(([comics, categories]) => {
    state.comics = comics;
    state.categories = categories;
    if (!categories.some((c) => c.key === state.cat)) state.cat = '全部';
    if (!['全部', '连载', '完结'].includes(state.status)) state.status = '全部';
    if (el.sort) el.sort.value = state.sort;
    renderChips();
    bindEvents();
    applyFilter(true);
  }).catch((err) => {
    console.error(err);
    el.grid.innerHTML = `<div class="sang_empty" style="grid-column:1/-1">
      ${Sang.icon('i-alert')}<h4>数据加载失败</h4><p>请通过本地服务器访问项目后重试。</p>
    </div>`;
  });

  function renderChips() {
    el.chips.innerHTML = state.categories.map((cat) =>
      `<button class="sang_chip ${state.cat === cat.key ? 'sang_is_active' : ''}" type="button" data-cat="${Sang.escape(cat.key)}">
        ${Sang.icon(cat.icon, 'sang_icon--sm')}${Sang.escape(cat.key)}
      </button>`
    ).join('');
    Sang.$$('.sang_chip', el.statusChips).forEach((chip) => {
      chip.classList.toggle('sang_is_active', chip.dataset.status === state.status);
    });
  }

  function bindEvents() {
    el.chips.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.cat = btn.dataset.cat;
      state.visible = state.pageSize;
      renderChips();
      applyFilter(true);
    });

    el.statusChips.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-status]');
      if (!btn) return;
      state.status = btn.dataset.status;
      state.visible = state.pageSize;
      Sang.$$('.sang_chip', el.statusChips).forEach((chip) =>
        chip.classList.toggle('sang_is_active', chip === btn));
      applyFilter(true);
    });

    el.sort.addEventListener('change', () => {
      state.sort = el.sort.value;
      state.visible = state.pageSize;
      applyFilter(true);
    });

    el.more.addEventListener('click', (e) => {
      if (!e.target.closest('#sang_load_more')) return;
      state.visible += state.pageSize;
      renderList();
      updateUrl();
    });
  }

  function filtered() {
    let list = state.comics.slice();
    if (state.cat !== '全部') list = list.filter((c) => c.category === state.cat || c.tags.includes(state.cat));
    if (state.status !== '全部') list = list.filter((c) => c.status === state.status);

    const sorters = {
      popular: (a, b) => b.views - a.views,
      rating: (a, b) => b.rating - a.rating,
      ticket: (a, b) => b.monthTicket - a.monthTicket,
      update: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
      new: (a, b) => (Number(b.isNew) - Number(a.isNew)) || b.updatedAt.localeCompare(a.updatedAt)
    };
    return list.sort(sorters[state.sort] || sorters.popular);
  }

  function applyFilter(syncUrl) {
    const list = filtered();
    el.count.textContent = list.length;
    el.grid.innerHTML = Sang.skeletonCards(Math.min(state.pageSize, Math.max(list.length, 4)));
    setTimeout(() => {
      renderList();
      if (syncUrl) updateUrl();
      Sang.observeReveal();
    }, 220);
  }

  function renderList() {
    const list = filtered();
    const shown = list.slice(0, state.visible);
    el.count.textContent = list.length;

    if (!list.length) {
      el.grid.innerHTML = `<div class="sang_empty" style="grid-column:1/-1">
        ${Sang.icon('i-search')}
        <h4>没有找到符合条件的作品</h4>
        <p>换个题材或状态试试，也可以看看全部分类。</p>
        <button class="sang_btn sang_btn--ghost sang_btn--sm" type="button" id="sang_reset_filter" style="margin-top:16px">重置筛选</button>
      </div>`;
      el.more.innerHTML = '';
      const reset = Sang.$('#sang_reset_filter');
      if (reset) reset.addEventListener('click', () => {
        state.cat = '全部'; state.status = '全部'; state.sort = 'popular'; state.visible = state.pageSize;
        renderChips(); if (el.sort) el.sort.value = 'popular'; applyFilter(true);
      });
      return;
    }

    el.grid.innerHTML = shown.map(Sang.comicCard).join('');
    const rest = list.length - shown.length;
    el.more.innerHTML = rest > 0
      ? `<button class="sang_load_more" type="button" id="sang_load_more">
          ${Sang.icon('i-plus', 'sang_icon--sm')}加载更多（还有 ${rest} 部）
        </button>`
      : `<p style="text-align:center;color:var(--sang_text_3);font-size:12px;margin-top:28px">— 已经到底啦 —</p>`;
    Sang.observeReveal();
  }

  function updateUrl() {
    const params = new URLSearchParams();
    if (state.cat !== '全部') params.set('cat', state.cat);
    if (state.status !== '全部') params.set('status', state.status);
    if (state.sort !== 'popular') params.set('sort', state.sort);
    const query = params.toString();
    history.replaceState(null, '', 'category.html' + (query ? '?' + query : ''));
  }
})();
