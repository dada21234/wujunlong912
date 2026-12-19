/* 首页：轮播、快捷分类、推荐网格、榜单切换 */
(function () {
  'use strict';
  const Sang = window.Sang;
  const heroState = { index: 0, total: 0, timer: null };

  const el = {
    slides: Sang.$('#sang_hero_slides'),
    dots: Sang.$('#sang_hero_dots'),
    featured: Sang.$('#sang_featured'),
    newList: Sang.$('#sang_new'),
    finished: Sang.$('#sang_finished'),
    quick: Sang.$('#sang_quick'),
    rank: Sang.$('#sang_home_rank'),
    rankTabs: Sang.$('#sang_home_rank_tabs')
  };

  if (el.featured) el.featured.innerHTML = Sang.skeletonCards(10);
  if (el.newList) el.newList.innerHTML = Sang.skeletonCards(5);
  if (el.finished) el.finished.innerHTML = Sang.skeletonCards(3);

  Promise.all([
    Sang.fetchJSON('data/banners.json'),
    Sang.fetchJSON('data/comics.json'),
    Sang.fetchJSON('data/rankings.json'),
    Sang.fetchJSON('data/categories.json')
  ]).then(([banners, comics, rankings, categories]) => {
    renderHero(banners, comics);
    renderQuick(categories);
    renderFeatured(comics);
    renderNew(comics);
    renderFinished(comics);
    bindRankTabs(rankings, comics);
    Sang.observeReveal();
  }).catch((err) => {
    console.error(err);
    Sang.toast('数据加载失败，请用本地服务器打开项目', 'warn');
    if (el.featured) el.featured.innerHTML = emptyHTML();
  });

  function emptyHTML() {
    return `<div class="sang_empty" style="grid-column:1/-1">
      ${Sang.icon('i-alert')}
      <h4>暂时没有拿到数据</h4>
      <p>请通过 <code>node server.js</code> 或本地服务器访问项目，再刷新页面。</p>
    </div>`;
  }

  /* ---------------------------------------------------------- 轮播 */
  function renderHero(banners, comics) {
    heroState.total = banners.length;
    el.slides.innerHTML = banners.map((item, i) => {
      const comic = Sang.comicById(comics, item.comicId);
      return `<article class="sang_hero__slide ${i === 0 ? 'sang_is_active' : ''}" data-index="${i}" aria-hidden="${i !== 0}">
        <img class="sang_hero__bg" src="${item.image}" alt="${Sang.escape(item.title)}横幅插画">
        <div class="sang_hero__content">
          <span class="sang_hero__tag"><i></i>${Sang.escape(item.tag)}</span>
          <h2 class="sang_hero__title">${Sang.escape(item.title)}</h2>
          <p class="sang_hero__subtitle">${Sang.escape(item.subtitle)}</p>
          <p class="sang_hero__desc">${Sang.escape(item.desc)}</p>
          <div class="sang_hero__actions">
            <a class="sang_btn sang_btn--primary" href="reader.html?id=${comic.id}&ch=1">
              ${Sang.icon('i-play', 'sang_icon--sm')}开始阅读
            </a>
            <a class="sang_btn sang_btn--ghost" href="detail.html?id=${comic.id}">查看详情</a>
          </div>
        </div>
      </article>`;
    }).join('');

    el.dots.innerHTML = banners.map((item, i) =>
      `<button class="sang_hero__dot ${i === 0 ? 'sang_is_active' : ''}" type="button" data-dot="${i}" aria-label="切换到第 ${i + 1} 张：${Sang.escape(item.title)}"></button>`
    ).join('');

    el.dots.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-dot]');
      if (dot) { goTo(Number(dot.dataset.dot)); restart(); }
    });

    const hero = Sang.$('#sang_hero');
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop(); else start();
    });

    Sang.$('#sang_hero_prev').addEventListener('click', () => { goTo(heroState.index - 1); restart(); });
    Sang.$('#sang_hero_next').addEventListener('click', () => { goTo(heroState.index + 1); restart(); });

    let touchX = 0;
    hero.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].clientX - touchX;
      if (Math.abs(diff) > 42) { goTo(heroState.index + (diff < 0 ? 1 : -1)); restart(); }
    }, { passive: true });

    start();
  }

  function goTo(index) {
    if (!heroState.total) return;
    const next = (index + heroState.total) % heroState.total;
    heroState.index = next;
    Sang.$$('.sang_hero__slide').forEach((slide, i) => {
      slide.classList.toggle('sang_is_active', i === next);
      slide.setAttribute('aria-hidden', String(i !== next));
    });
    Sang.$$('.sang_hero__dot').forEach((dot, i) => dot.classList.toggle('sang_is_active', i === next));
  }

  function start() {
    stop();
    if (heroState.total < 2) return;
    heroState.timer = setInterval(() => goTo(heroState.index + 1), 5500);
  }
  function stop() { if (heroState.timer) { clearInterval(heroState.timer); heroState.timer = null; } }
  function restart() { stop(); start(); }

  /* ---------------------------------------------------------- 快捷分类 */
  function renderQuick(categories) {
    el.quick.innerHTML = categories.slice(0, 8).map((cat) => {
      const href = cat.key === '全部' ? 'category.html' : `category.html?cat=${encodeURIComponent(cat.key)}`;
      return `<a class="sang_quick__item" href="${href}" title="${Sang.escape(cat.desc)}">
        <span class="sang_quick__icon">${Sang.icon(cat.icon)}</span>
        <span>${Sang.escape(cat.key)}</span>
      </a>`;
    }).join('');
  }

  /* ---------------------------------------------------------- 推荐 / 新作 / 完结 */
  function renderFeatured(comics) {
    const list = comics.filter((item) => item.featured).slice(0, 10);
    el.featured.innerHTML = list.map(Sang.comicCard).join('');
  }

  function renderNew(comics) {
    const list = comics.filter((item) => item.isNew).concat(comics.filter((item) => !item.isNew)).slice(0, 5);
    el.newList.innerHTML = list.map(Sang.comicCard).join('');
  }

  function renderFinished(comics) {
    const list = comics.filter((item) => item.status === '完结');
    el.finished.innerHTML = list.map(Sang.comicCard).join('') || emptyHTML();
  }

  /* ---------------------------------------------------------- 榜单 */
  function renderRank(key, rankings, comics) {
    const rows = (rankings[key] || []).slice(0, 6);
    el.rank.innerHTML = rows.map((row, i) => {
      const comic = comics.find((item) => item.id === row.id);
      if (!comic) return '';
      const trend = row.trend > 0
        ? `<span class="sang_trend sang_trend--up">${Sang.icon('i-trend-up', 'sang_icon--sm')}${row.trend}</span>`
        : row.trend < 0
          ? `<span class="sang_trend sang_trend--down">${Sang.icon('i-trend-down', 'sang_icon--sm')}${Math.abs(row.trend)}</span>`
          : '<span class="sang_trend sang_trend--flat">—</span>';
      return `<a class="sang_rank_item" href="detail.html?id=${comic.id}">
        <span class="sang_rank_item__no">${String(i + 1).padStart(2, '0')}</span>
        <img class="sang_rank_item__cover" src="${comic.cover}" alt="${Sang.escape(comic.title)}封面" loading="lazy">
        <span class="sang_rank_item__info">
          <span class="sang_rank_item__title">${Sang.escape(comic.title)}</span>
          <span class="sang_rank_item__meta">${Sang.escape(comic.category)} · ${Sang.escape(comic.author)} ${trend}</span>
        </span>
        <span class="sang_rank_item__ticket"><b>${Sang.formatNumber(row.ticket)}</b>月票</span>
      </a>`;
    }).join('');
  }

  function bindRankTabs(rankings, comics) {
    renderRank('weekly', rankings, comics);
    el.rankTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-rank]');
      if (!btn) return;
      Sang.$$('.sang_rank_tab', el.rankTabs).forEach((tab) => {
        const active = tab === btn;
        tab.classList.toggle('sang_is_active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      renderRank(btn.dataset.rank, rankings, comics);
      Sang.toast('已切换到' + btn.textContent.trim());
    });
  }
})();
