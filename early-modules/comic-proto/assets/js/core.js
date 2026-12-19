/* ==========================================================================
   核心脚本：公共布局、主题、工具函数、全局交互
   ========================================================================== */
(function (window, document) {
  'use strict';

  const Sang = {
    icons: 'assets/img/icons.svg',
    themeKey: 'sang_theme',
    favKey: 'sang_favorites',
    historyKey: 'sang_history',
    userKey: 'sang_user',
    activePage: document.body.dataset.page || 'home'
  };

  /* ------------------------------------------------------------- 基础工具 */
  Sang.$ = (sel, scope) => (scope || document).querySelector(sel);
  Sang.$$ = (sel, scope) => Array.from((scope || document).querySelectorAll(sel));

  Sang.escape = (str) => String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  Sang.icon = (name, cls) =>
    `<svg class="sang_icon ${cls || ''}" aria-hidden="true"><use href="${Sang.icons}#${name}"></use></svg>`;

  Sang.fetchJSON = (url) =>
    fetch(url, { cache: 'no-store' }).then((res) => {
      if (!res.ok) throw new Error('接口请求失败：' + res.status);
      return res.json();
    });

  Sang.formatNumber = (n) => {
    const num = Number(n) || 0;
    if (num >= 1e8) return (num / 1e8).toFixed(1).replace(/\.0$/, '') + '亿';
    if (num >= 1e4) return (num / 1e4).toFixed(1).replace(/\.0$/, '') + '万';
    return String(num);
  };

  Sang.formatTicket = (n) => (Number(n) || 0).toLocaleString('zh-CN');

  Sang.debounce = (fn, wait) => {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait || 200);
    };
  };

  Sang.storage = {
    get(key, fallback) {
      try {
        const val = localStorage.getItem(key);
        return val ? JSON.parse(val) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 忽略隐私模式异常 */ }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch (e) { /* noop */ }
    }
  };

  Sang.toast = (message, type) => {
    let wrap = Sang.$('.sang_toast_wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'sang_toast_wrap';
      wrap.setAttribute('role', 'status');
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'sang_toast' + (type === 'warn' ? ' sang_toast--warn' : '');
    el.innerHTML = Sang.icon(type === 'warn' ? 'i-alert' : 'i-check-circle') + `<span>${Sang.escape(message)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.classList.add('sang_is_out');
      setTimeout(() => el.remove(), 320);
    }, 2400);
  };

  Sang.confirm = (message, title) => new Promise((resolve) => {
    const modal = document.createElement('div');
    modal.className = 'sang_modal';
    modal.innerHTML = `<div class="sang_modal__dialog" role="dialog" aria-modal="true" style="width:min(420px,100%)">
      <div class="sang_modal__head">
        <h3 class="sang_modal__title">${Sang.escape(title || '操作确认')}</h3>
        <button class="sang_iconbtn sang_iconbtn--plain" type="button" data-cancel aria-label="关闭">${Sang.icon('i-close')}</button>
      </div>
      <p style="color:var(--sang_text_2);font-size:13px;line-height:1.8">${Sang.escape(message)}</p>
      <div class="sang_modal__foot">
        <button class="sang_btn sang_btn--ghost" type="button" data-cancel>取消</button>
        <button class="sang_btn sang_btn--primary" type="button" data-ok>确定</button>
      </div>
    </div>`;
    document.body.appendChild(modal);

    const close = (value) => {
      modal.classList.remove('sang_is_open');
      document.removeEventListener('keydown', onKey);
      setTimeout(() => modal.remove(), 320);
      resolve(value);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(false); };

    requestAnimationFrame(() => modal.classList.add('sang_is_open'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-cancel]')) close(false);
      if (e.target.closest('[data-ok]')) close(true);
    });
    document.addEventListener('keydown', onKey);
  });

  /* ------------------------------------------------------------- 主题 */
  Sang.getTheme = () => document.documentElement.dataset.theme || 'dark';
  Sang.applyTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(Sang.themeKey, theme); } catch (e) { /* 忽略隐私模式异常 */ }
    document.querySelectorAll('[data-sang-theme-icon]').forEach((node) => {
      node.innerHTML = Sang.icon(theme === 'dark' ? 'i-sun' : 'i-moon');
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#07080d' : '#f5f6fa');
  };
  Sang.toggleTheme = () => {
    const next = Sang.getTheme() === 'dark' ? 'light' : 'dark';
    Sang.applyTheme(next);
    Sang.toast(next === 'dark' ? '已切换到暗色模式' : '已切换到亮色模式');
  };

  /* ------------------------------------------------------------- 用户与收藏 */
  Sang.defaultUser = {
    nickname: '殇',
    studentNo: '2026001',
    avatar: 'assets/img/avatar/a1.svg',
    levelName: '资深追漫人',
    vip: '年度会员'
  };
  Sang.getUser = () => Object.assign({}, Sang.defaultUser, Sang.storage.get(Sang.userKey, {}));
  Sang.saveUser = (user) => {
    Sang.storage.set(Sang.userKey, user);
    Sang.updateUserUI();
  };
  Sang.updateUserUI = () => {
    const user = Sang.getUser();
    document.querySelectorAll('[data-sang-user-name]').forEach((n) => { n.textContent = user.nickname; });
    document.querySelectorAll('[data-sang-user-avatar]').forEach((n) => { n.src = user.avatar; });
  };

  Sang.getFavorites = () => Sang.storage.get(Sang.favKey, ['c01', 'c03', 'c16']);
  Sang.isFavorite = (id) => Sang.getFavorites().includes(id);
  Sang.toggleFavorite = (id) => {
    const list = Sang.getFavorites();
    const idx = list.indexOf(id);
    if (idx > -1) list.splice(idx, 1); else list.unshift(id);
    Sang.storage.set(Sang.favKey, list);
    return idx === -1;
  };

  Sang.getHistory = () => Sang.storage.get(Sang.historyKey, []);
  Sang.addHistory = (id, chapter, title) => {
    const list = Sang.getHistory().filter((item) => item.id !== id);
    list.unshift({ id, chapter: chapter || 1, title: title || '', time: Date.now() });
    Sang.storage.set(Sang.historyKey, list.slice(0, 12));
  };

  /* ------------------------------------------------------------- 公共布局 */
  const navItems = [
    { key: 'home', href: 'index.html', label: '首页' },
    { key: 'category', href: 'category.html', label: '分类' },
    { key: 'ranking', href: 'ranking.html', label: '排行榜' },
    { key: 'mine', href: 'mine.html', label: '我的' },
    { key: 'admin', href: 'admin.html', label: '后台' }
  ];

  Sang.headerHTML = () => {
    const user = Sang.getUser();
    const links = navItems.map((item) =>
      `<a class="sang_nav__link ${Sang.activePage === item.key ? 'sang_is_active' : ''}" href="${item.href}">${item.label}</a>`
    ).join('');
    const drawerLinks = navItems.map((item) =>
      `<a class="sang_drawer__link ${Sang.activePage === item.key ? 'sang_is_active' : ''}" href="${item.href}">${Sang.icon(item.key === 'home' ? 'i-home' : item.key === 'category' ? 'i-compass' : item.key === 'ranking' ? 'i-trophy' : item.key === 'mine' ? 'i-user' : 'i-layers')}${item.label}</a>`
    ).join('');

    return `<a class="sang_skip" href="#sang_main">跳到主要内容</a>
<header class="sang_header" id="sang_header">
  <div class="sang_container sang_header__inner">
    <a class="sang_logo" href="index.html" aria-label="腾讯动漫首页">
      <span class="sang_logo__mark">${Sang.icon('i-play', 'sang_icon--sm')}</span>
      <span class="sang_logo__text">
        <span class="sang_logo__name">腾讯动漫</span>
        <span class="sang_logo__sub">TENCENT COMIC</span>
      </span>
    </a>
    <nav class="sang_nav" aria-label="主导航">${links}</nav>
    <div class="sang_tools">
      <form class="sang_search" action="search.html" method="get" role="search">
        ${Sang.icon('i-search', 'sang_icon--sm')}
        <input type="search" name="q" placeholder="搜索漫画 / 作者" aria-label="搜索漫画或作者">
        <button type="submit" aria-label="搜索">${Sang.icon('i-arrow-right', 'sang_icon--sm')}</button>
      </form>
      <button class="sang_iconbtn" type="button" data-sang-theme-icon aria-label="切换明暗主题" title="切换主题">${Sang.icon(Sang.getTheme() === 'dark' ? 'i-sun' : 'i-moon')}</button>
      <a class="sang_user" href="mine.html" aria-label="个人中心">
        <img class="sang_avatar" src="${user.avatar}" alt="${Sang.escape(user.nickname)}的头像" data-sang-user-avatar>
        <span class="sang_user__name" data-sang-user-name>${Sang.escape(user.nickname)}</span>
        <span class="sang_vip">VIP</span>
      </a>
      <button class="sang_iconbtn sang_menu_btn" type="button" id="sang_menu_btn" aria-label="打开菜单" aria-expanded="false">${Sang.icon('i-menu')}</button>
    </div>
  </div>
</header>
<div class="sang_drawer" id="sang_drawer" aria-hidden="true">
  <div class="sang_drawer__head">
    <span class="sang_logo__name">导航</span>
    <button class="sang_iconbtn sang_iconbtn--plain" type="button" id="sang_drawer_close" aria-label="关闭菜单">${Sang.icon('i-close')}</button>
  </div>
  ${drawerLinks}
  <div class="sang_drawer__foot">
    <p>腾讯动漫 · 课程仿站</p>
    <p>2026001 殇</p>
  </div>
</div>
<div class="sang_mask" id="sang_mask"></div>`;
  };

  Sang.footerHTML = () => {
    const year = new Date().getFullYear();
    return `<footer class="sang_footer">
  <div class="sang_container">
    <div class="sang_footer__grid">
      <div>
        <div class="sang_footer__brand">
          <span class="sang_logo__mark">${Sang.icon('i-play', 'sang_icon--sm')}</span>
          <span class="sang_logo__text"><span class="sang_logo__name">腾讯动漫</span><span class="sang_logo__sub">TENCENT COMIC</span></span>
        </div>
        <p class="sang_footer__desc">腾讯动漫风格仿站，高级网页设计 I 课程作业。全站图文素材均由本地脚本生成，使用原生 HTML / CSS / JavaScript 与本地 Mock 接口完成。</p>
      </div>
      <div>
        <h4 class="sang_footer__title">探索</h4>
        <a class="sang_footer__link" href="index.html">首页推荐</a>
        <a class="sang_footer__link" href="category.html">全部分类</a>
        <a class="sang_footer__link" href="ranking.html">人气榜单</a>
        <a class="sang_footer__link" href="search.html">搜索作品</a>
      </div>
      <div>
        <h4 class="sang_footer__title">我的</h4>
        <a class="sang_footer__link" href="mine.html">个人中心</a>
        <a class="sang_footer__link" href="mine.html#sang_pane_fav">我的收藏</a>
        <a class="sang_footer__link" href="mine.html#sang_pane_history">阅读历史</a>
        <a class="sang_footer__link" href="login.html">登录 / 注册</a>
      </div>
      <div>
        <h4 class="sang_footer__title">关于</h4>
        <a class="sang_footer__link" href="admin.html">后台管理</a>
        <a class="sang_footer__link" href="reader.html?id=c01&ch=1">开始阅读</a>
        <span class="sang_footer__link">学号：2026001</span>
        <span class="sang_footer__link">姓名：殇</span>
      </div>
    </div>
    <div class="sang_footer__bottom">
      <span>© ${year} 腾讯动漫（课程仿站）· 2026001 殇</span>
      <span>本站为非商业教学演示，与腾讯公司无关联</span>
    </div>
  </div>
</footer>`;
  };

  Sang.mountLayout = () => {
    const headerSlot = document.querySelector('[data-sang-header]');
    if (headerSlot) headerSlot.outerHTML = Sang.headerHTML();

    const footerSlot = document.querySelector('[data-sang-footer]');
    if (footerSlot) footerSlot.outerHTML = Sang.footerHTML();

    if (!document.querySelector('.sang_backtop')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sang_backtop';
      btn.setAttribute('aria-label', '回到顶部');
      btn.innerHTML = Sang.icon('i-arrow-up');
      document.body.appendChild(btn);
      btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    Sang.bindGlobal();
  };

  Sang.bindGlobal = () => {
    const header = Sang.$('#sang_header');
    const backtop = Sang.$('.sang_backtop');
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (header) header.classList.toggle('sang_is_scrolled', y > 8);
        if (backtop) backtop.classList.toggle('sang_is_show', y > 420);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const themeBtn = document.querySelector('[data-sang-theme-icon]');
    if (themeBtn) themeBtn.addEventListener('click', Sang.toggleTheme);

    const drawer = Sang.$('#sang_drawer');
    const mask = Sang.$('#sang_mask');
    const menuBtn = Sang.$('#sang_menu_btn');
    const closeBtn = Sang.$('#sang_drawer_close');

    const setDrawer = (open) => {
      if (!drawer) return;
      drawer.classList.toggle('sang_is_open', open);
      if (mask) mask.classList.toggle('sang_is_open', open);
      if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    if (menuBtn) menuBtn.addEventListener('click', () => setDrawer(true));
    if (closeBtn) closeBtn.addEventListener('click', () => setDrawer(false));
    if (mask) mask.addEventListener('click', () => setDrawer(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setDrawer(false); });

    Sang.updateUserUI();
    Sang.observeReveal();
  };

  /* ------------------------------------------------------------- 滚动显现 */
  let revealObserver = null;
  Sang.observeReveal = (scope) => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.sang_reveal').forEach((n) => n.classList.add('sang_is_in'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('sang_is_in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    }
    document.querySelectorAll('.sang_reveal').forEach((node) => {
      if (!node.classList.contains('sang_is_in')) revealObserver.observe(node);
    });
  };

  /* ------------------------------------------------------------- 骨架屏 */
  Sang.skeletonCards = (count) =>
    Array.from({ length: count || 8 }).map(() =>
      `<div class="sang_skeleton sang_skeleton--card">
        <div class="sang_skeleton__box"></div>
        <div class="sang_skeleton__line sang_skeleton__box"></div>
        <div class="sang_skeleton__line sang_skeleton__box" style="width:52%"></div>
      </div>`
    ).join('');

  /* ------------------------------------------------------------- 卡片模板 */
  Sang.comicCard = (comic) => `<a class="sang_card sang_reveal" href="detail.html?id=${comic.id}" data-sang-comic="${comic.id}" aria-label="${Sang.escape(comic.title)}">
    <div class="sang_card__cover">
      <img src="${comic.cover}" alt="${Sang.escape(comic.title)}封面" loading="lazy">
      <span class="sang_badge ${comic.isNew ? 'sang_badge--hot' : ''}">${comic.isNew ? '新作' : '编辑精选'}</span>
      <span class="sang_card__status">${comic.status}</span>
      <div class="sang_card__hover">
        <p>${Sang.escape(comic.desc)}</p>
        <span>${Sang.icon('i-play', 'sang_icon--sm')}开始阅读</span>
      </div>
    </div>
    <div class="sang_card__body">
      <h3 class="sang_card__title">${Sang.escape(comic.title)}</h3>
      <div class="sang_card__meta">
        <span>${Sang.escape(comic.author)}</span>
        <i class="sang_dot"></i>
        <span class="sang_card__rating">★ ${comic.rating}</span>
      </div>
    </div>
  </a>`;

  Sang.comicById = (list, id) => list.find((item) => item.id === id) || list[0];

  Sang.query = (name) => new URLSearchParams(window.location.search).get(name);

  Sang.mountLayout();
  window.Sang = Sang;
})(window, document);
