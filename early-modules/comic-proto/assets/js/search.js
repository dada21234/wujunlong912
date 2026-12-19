/* 搜索页：实时联想、热门关键词、搜索历史与结果展示 */
(function () {
  'use strict';
  const Sang = window.Sang;
  const historyKey = 'sang_search_history';
  let comics = [];
  let keyword = (Sang.query('q') || '').trim();

  const el = {
    form: Sang.$('#sang_search_form'),
    input: Sang.$('#sang_search_input'),
    suggest: Sang.$('#sang_search_suggest'),
    hot: Sang.$('#sang_hot'),
    history: Sang.$('#sang_history'),
    title: Sang.$('#sang_search_title'),
    count: Sang.$('#sang_search_count'),
    results: Sang.$('#sang_search_results')
  };

  el.input.value = keyword;
  el.results.innerHTML = Sang.skeletonCards(8);

  Promise.all([
    Sang.fetchJSON('data/comics.json')
  ]).then(([data]) => {
    comics = data;
    renderHot();
    renderHistory();
    runSearch(keyword, false);
    bindEvents();
  }).catch((err) => {
    console.error(err);
    el.results.innerHTML = `<div class="sang_empty" style="grid-column:1/-1">${Sang.icon('i-alert')}<h4>搜索数据加载失败</h4><p>请通过本地服务器访问项目后重试。</p></div>`;
  });

  function matches(comic, q) {
    if (!q) return false;
    const text = [comic.title, comic.author, comic.category, comic.tags.join(' ')].join(' ').toLowerCase();
    return text.includes(q.toLowerCase());
  }

  function runSearch(q, record) {
    keyword = (q || '').trim();
    const list = keyword ? comics.filter((comic) => matches(comic, keyword)) : comics.filter((c) => c.featured).slice(0, 8);
    el.title.textContent = keyword ? `“${keyword}” 的搜索结果` : '为你推荐';
    el.count.textContent = keyword ? `找到 ${list.length} 部相关作品` : '输入关键词，发现更多作品';

    if (!list.length) {
      el.results.innerHTML = `<div class="sang_empty" style="grid-column:1/-1">
        ${Sang.icon('i-search')}
        <h4>没有找到「${Sang.escape(keyword)}」</h4>
        <p>换一个关键词试试，或者从下面的热门作品开始。</p>
        <div class="sang_hot" style="margin-top:18px">
          ${['斗破苍穹', '一人之下', '热血', '玄幻'].map((word) => `<button class="sang_chip" type="button" data-hot="${word}">${word}</button>`).join('')}
        </div>
      </div>`;
    } else {
      el.results.innerHTML = list.map(Sang.comicCard).join('');
    }

    if (record && keyword) pushHistory(keyword);
    el.results.querySelectorAll('[data-hot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        el.input.value = btn.dataset.hot;
        runSearch(btn.dataset.hot, true);
        renderHistory();
      });
    });
    Sang.observeReveal();
  }

  function renderHot() {
    const hotWords = ['斗破苍穹', '一人之下', '狐妖小红娘', '热血', '玄幻', '米二'];
    el.hot.innerHTML = `<span style="font-size:12px;color:var(--sang_text_3);width:100%">热门搜索</span>` +
      hotWords.map((word, i) => `<button class="sang_chip" type="button" data-hot="${word}">
        <b style="color:${i < 3 ? 'var(--sang_primary)' : 'var(--sang_text_3)'};font-size:12px">${i + 1}</b>${word}
      </button>`).join('');
    el.hot.querySelectorAll('[data-hot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        el.input.value = btn.dataset.hot;
        runSearch(btn.dataset.hot, true);
        renderHistory();
      });
    });
  }

  function renderHistory() {
    const list = Sang.storage.get(historyKey, []);
    if (!list.length) { el.history.innerHTML = ''; return; }
    el.history.innerHTML = `<span>最近搜索</span>` +
      list.map((word) => `<button type="button" data-history="${Sang.escape(word)}">${Sang.escape(word)}</button>`).join('') +
      `<button type="button" id="sang_history_clear" style="color:var(--sang_text_3)">清空</button>`;
    el.history.querySelectorAll('[data-history]').forEach((btn) => {
      btn.addEventListener('click', () => {
        el.input.value = btn.dataset.history;
        runSearch(btn.dataset.history, true);
        renderHistory();
      });
    });
    const clear = Sang.$('#sang_history_clear');
    if (clear) clear.addEventListener('click', () => {
      Sang.storage.remove(historyKey);
      renderHistory();
      Sang.toast('已清空搜索历史');
    });
  }

  function pushHistory(word) {
    const list = Sang.storage.get(historyKey, []).filter((item) => item !== word);
    list.unshift(word);
    Sang.storage.set(historyKey, list.slice(0, 8));
  }

  function bindEvents() {
    el.form.addEventListener('submit', () => {
      if (el.input.value.trim()) pushHistory(el.input.value.trim());
    });

    el.input.addEventListener('input', Sang.debounce(() => {
      const q = el.input.value.trim();
      if (!q) { el.suggest.hidden = true; return; }
      const list = comics.filter((comic) => matches(comic, q)).slice(0, 5);
      if (!list.length) {
        el.suggest.hidden = false;
        el.suggest.innerHTML = `<div class="sang_search_suggest__empty">没有匹配的作品，换个词试试</div>`;
        return;
      }
      el.suggest.hidden = false;
      el.suggest.innerHTML = list.map((comic) => `<a class="sang_search_suggest__item" href="detail.html?id=${comic.id}">
        <img src="${comic.cover}" alt="" loading="lazy">
        <span style="min-width:0">
          <b>${Sang.escape(comic.title)}</b>
          <small>${Sang.escape(comic.author)} · ${Sang.escape(comic.category)}</small>
        </span>
        <span class="sang_tag">${comic.rating} 分</span>
      </a>`).join('');
    }, 180));

    el.input.addEventListener('focus', () => {
      if (el.input.value.trim()) el.input.dispatchEvent(new Event('input'));
    });

    el.input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') el.suggest.hidden = true;
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.sang_search_wrap')) el.suggest.hidden = true;
    });
  }
})();
