/* 阅读页：章节内容、目录抽屉、阅读进度、键盘翻页 */
(function () {
  'use strict';
  const Sang = window.Sang;
  const comicId = Sang.query('id') || 'c01';
  const chParam = Number(Sang.query('ch'));

  let comic = null;
  let chapters = [];
  let current = null;
  let index = 0;

  const el = {
    title: Sang.$('#sang_reader_title'),
    meta: Sang.$('#sang_reader_meta'),
    chapterTitle: Sang.$('#sang_reader_chapter_title'),
    chapterMeta: Sang.$('#sang_reader_chapter_meta'),
    pages: Sang.$('#sang_reader_pages'),
    prev: Sang.$('#sang_reader_prev'),
    next: Sang.$('#sang_reader_next'),
    back: Sang.$('#sang_reader_back'),
    progress: Sang.$('#sang_reader_progress'),
    drawer: Sang.$('#sang_reader_drawer'),
    mask: Sang.$('#sang_mask'),
    catalog: Sang.$('#sang_reader_catalog'),
    catalogClose: Sang.$('#sang_reader_drawer_close'),
    chapterList: Sang.$('#sang_reader_chapters')
  };

  Promise.all([
    Sang.fetchJSON('data/comics.json'),
    Sang.fetchJSON('data/chapters.json')
  ]).then(([comics, chapterData]) => {
    comic = comics.find((item) => item.id === comicId) || comics[0];
    chapters = buildChapters(chapterData[comic.id]).sort((a, b) => a.no - b.no);
    index = Math.max(0, chapters.findIndex((ch) => ch.no === chParam));
    if (chParam && index === 0 && chapters[0].no !== chParam) index = chapters.length - 1;
    current = chapters[index];
    render();
    bindEvents();
  }).catch((err) => {
    console.error(err);
    el.pages.innerHTML = `<div class="sang_empty">${Sang.icon('i-alert')}<h4>章节加载失败</h4><p>请通过本地服务器访问项目后重试。</p></div>`;
  });

  function buildChapters(data) {
    if (Array.isArray(data) && data.length) return data.slice();
    const titles = ['新的篇章', '风起云涌', '暗流涌动', '故人重逢', '破局之战', '真相浮现', '意外的援军', '决战前夜', '尘埃落定', '新的旅途', '旧梦重温', '再启征程'];
    const base = new Date('2026-10-18T00:00:00');
    return titles.map((title, i) => ({
      no: comic.chapters - i,
      title: title,
      date: new Date(base.getTime() - i * 7 * 86400000).toISOString().slice(0, 10),
      vip: i > 2 && i % 3 === 0
    }));
  }

  function render() {
    document.title = `${comic.title} 第${current.no}话 · 在线阅读 | 2026001 殇`;
    el.title.textContent = comic.title;
    el.meta.textContent = `第 ${current.no} 话 · 共 ${comic.chapters} 话`;
    el.chapterTitle.textContent = `第${current.no}话 ${current.title}`;
    el.chapterMeta.textContent = `${comic.author} · ${comic.category} · 更新于 ${current.date}`;
    el.back.href = `detail.html?id=${comic.id}`;

    el.pages.innerHTML = Array.from({ length: 6 }).map((_, i) => {
      const pageNo = ((current.no + i) % 6) + 1;
      return `<figure class="sang_reader_page sang_is_loading">
        <img src="assets/img/page/p${pageNo}.svg" alt="第 ${current.no} 话第 ${i + 1} 页" ${i > 1 ? 'loading="lazy"' : ''} data-page-img>
      </figure>`;
    }).join('');

    Sang.$$('[data-page-img]', el.pages).forEach((img) => {
      const done = () => img.closest('.sang_reader_page').classList.remove('sang_is_loading');
      if (img.complete) done(); else img.addEventListener('load', done);
    });

    const prevCh = chapters[index - 1];
    const nextCh = chapters[index + 1];
    setNav(el.prev, prevCh, '上一话');
    setNav(el.next, nextCh, '下一话');

    el.chapterList.innerHTML = chapters.slice().reverse().map((ch) =>
      `<a href="reader.html?id=${comic.id}&ch=${ch.no}" class="${ch.no === current.no ? 'sang_is_active' : ''}">
        第${ch.no}话 ${Sang.escape(ch.title)}
      </a>`
    ).join('');

    Sang.addHistory(comic.id, current.no, comic.title);
    window.scrollTo({ top: 0, behavior: 'auto' });
    updateProgress();
  }

  function setNav(btn, chapter, label) {
    if (chapter) {
      btn.href = `reader.html?id=${comic.id}&ch=${chapter.no}`;
      btn.classList.remove('sang_is_disabled');
      btn.removeAttribute('aria-disabled');
      btn.style.opacity = '';
      btn.style.pointerEvents = '';
      btn.querySelector('[data-nav-label]').textContent = label;
      btn.title = `第${chapter.no}话 ${chapter.title}`;
    } else {
      btn.href = '#';
      btn.setAttribute('aria-disabled', 'true');
      btn.style.opacity = '0.4';
      btn.style.pointerEvents = 'none';
      btn.querySelector('[data-nav-label]').textContent = '没有更多了';
    }
  }

  function bindEvents() {
    const openDrawer = (open) => {
      el.drawer.classList.toggle('sang_is_open', open);
      el.mask.classList.toggle('sang_is_open', open);
      el.drawer.setAttribute('aria-hidden', String(!open));
      el.catalog.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    el.catalog.addEventListener('click', () => openDrawer(true));
    el.catalogClose.addEventListener('click', () => openDrawer(false));
    el.mask.addEventListener('click', () => openDrawer(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') openDrawer(false);
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowLeft' && chapters[index - 1]) {
        window.location.href = `reader.html?id=${comic.id}&ch=${chapters[index - 1].no}`;
      }
      if (e.key === 'ArrowRight' && chapters[index + 1]) {
        window.location.href = `reader.html?id=${comic.id}&ch=${chapters[index + 1].no}`;
      }
    });

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { updateProgress(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', updateProgress);
  }

  function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    el.progress.style.width = percent + '%';
  }
})();
