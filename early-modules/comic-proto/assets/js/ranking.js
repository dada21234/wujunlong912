/* 排行榜：周榜 / 月榜 / 新作榜，前三名领奖台 */
(function () {
  'use strict';
  const Sang = window.Sang;
  let comics = [];
  let rankings = {};

  const el = {
    tabs: Sang.$('#sang_ranking_tabs'),
    podium: Sang.$('#sang_podium'),
    full: Sang.$('#sang_rank_full'),
    rising: Sang.$('#sang_rank_rising'),
    update: Sang.$('#sang_rank_update')
  };

  el.podium.innerHTML = `<div class="sang_skeleton" style="height:260px"></div>`;

  Promise.all([
    Sang.fetchJSON('data/comics.json'),
    Sang.fetchJSON('data/rankings.json')
  ]).then(([comicData, rankData]) => {
    comics = comicData;
    rankings = rankData;
    render('weekly');
  }).catch((err) => {
    console.error(err);
    el.full.innerHTML = `<div class="sang_empty">${Sang.icon('i-alert')}<h4>榜单加载失败</h4><p>请通过本地服务器访问项目后重试。</p></div>`;
  });

  function render(key) {
    const rows = rankings[key] || [];
    renderPodium(rows.slice(0, 3));
    renderFull(rows.slice(3));
    renderRising(key);
    const label = key === 'weekly' ? '周人气榜' : key === 'monthly' ? '月票榜' : '新作榜';
    el.update.textContent = `${label} · 统计至 2026-10-19`;
  }

  function trendHTML(trend) {
    if (trend > 0) return `<span class="sang_trend sang_trend--up">${Sang.icon('i-trend-up', 'sang_icon--sm')}${trend}</span>`;
    if (trend < 0) return `<span class="sang_trend sang_trend--down">${Sang.icon('i-trend-down', 'sang_icon--sm')}${Math.abs(trend)}</span>`;
    return '<span class="sang_trend sang_trend--flat">持平</span>';
  }

  function renderPodium(rows) {
    el.podium.innerHTML = rows.map((row, i) => {
      const comic = comics.find((item) => item.id === row.id);
      if (!comic) return '';
      const rank = i + 1;
      return `<a class="sang_podium__item ${rank === 1 ? 'sang_podium__item--first' : ''}" href="detail.html?id=${comic.id}">
        ${rank === 1 ? `<span class="sang_podium__crown">${Sang.icon('i-trophy')}</span>` : ''}
        <span class="sang_podium__rank">${rank}</span>
        <img class="sang_podium__cover" src="${comic.cover}" alt="${Sang.escape(comic.title)}封面">
        <h3 class="sang_podium__title">${Sang.escape(comic.title)}</h3>
        <p class="sang_podium__meta">${Sang.escape(comic.author)} · ${Sang.escape(comic.category)}</p>
        <p class="sang_podium__ticket">月票 ${Sang.formatNumber(row.ticket)} ${trendHTML(row.trend)}</p>
      </a>`;
    }).join('');
  }

  function renderFull(rows) {
    if (!rows.length) {
      el.full.innerHTML = `<div class="sang_empty" style="margin:10px">${Sang.icon('i-trophy')}<h4>暂无更多上榜作品</h4></div>`;
      return;
    }
    el.full.innerHTML = rows.map((row, i) => {
      const comic = comics.find((item) => item.id === row.id);
      if (!comic) return '';
      return `<a class="sang_rank_item" href="detail.html?id=${comic.id}">
        <span class="sang_rank_item__no">${String(i + 4).padStart(2, '0')}</span>
        <img class="sang_rank_item__cover" src="${comic.cover}" alt="${Sang.escape(comic.title)}封面" loading="lazy">
        <span class="sang_rank_item__info">
          <span class="sang_rank_item__title">${Sang.escape(comic.title)}</span>
          <span class="sang_rank_item__meta">${Sang.escape(comic.category)} · ${Sang.escape(comic.author)} ${trendHTML(row.trend)}</span>
        </span>
        <span class="sang_rank_item__ticket"><b>${Sang.formatNumber(row.ticket)}</b>月票</span>
      </a>`;
    }).join('');
  }

  function renderRising(key) {
    const rows = (rankings[key] || []).slice().sort((a, b) => b.trend - a.trend).slice(0, 3);
    el.rising.innerHTML = rows.map((row) => {
      const comic = comics.find((item) => item.id === row.id);
      if (!comic) return '';
      return `<a href="detail.html?id=${comic.id}" style="display:flex;align-items:center;gap:10px">
        <img src="${comic.cover}" alt="" style="width:36px;height:48px;border-radius:6px;object-fit:cover" loading="lazy">
        <span style="flex:1;min-width:0">
          <span style="display:block;font-size:13px;font-weight:600">${Sang.escape(comic.title)}</span>
          <span style="display:block;font-size:11px;color:var(--sang_text_3)">${Sang.escape(comic.category)} · ${Sang.formatNumber(row.ticket)} 月票</span>
        </span>
        ${trendHTML(row.trend)}
      </a>`;
    }).join('');
  }

  el.tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rank]');
    if (!btn) return;
    Sang.$$('.sang_rank_tab', el.tabs).forEach((tab) => {
      const active = tab === btn;
      tab.classList.toggle('sang_is_active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    render(btn.dataset.rank);
    Sang.toast('已切换：' + btn.textContent.trim());
  });
})();
