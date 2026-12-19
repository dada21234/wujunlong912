/* 个人中心：资料卡、收藏、阅读历史、账号设置 */
(function () {
  'use strict';
  const Sang = window.Sang;
  let comics = [];
  let user = {};
  let tempAvatar = '';

  const el = {
    avatar: Sang.$('#sang_profile_avatar'),
    name: Sang.$('#sang_profile_name'),
    vip: Sang.$('#sang_profile_vip'),
    sign: Sang.$('#sang_profile_sign'),
    lv: Sang.$('#sang_profile_lv'),
    level: Sang.$('#sang_profile_level'),
    join: Sang.$('#sang_profile_join'),
    expIn: Sang.$('#sang_exp_in'),
    expText: Sang.$('#sang_exp_text'),
    statRead: Sang.$('#sang_stat_read'),
    statFav: Sang.$('#sang_stat_fav'),
    statComment: Sang.$('#sang_stat_comment'),
    favNum: Sang.$('#sang_fav_num'),
    historyNum: Sang.$('#sang_history_num'),
    favList: Sang.$('#sang_fav_list'),
    historyList: Sang.$('#sang_history_list'),
    tabs: Sang.$('#sang_mine_tabs'),
    avatarFile: Sang.$('#sang_avatar_file'),
    avatarPreview: Sang.$('#sang_avatar_preview'),
    nickname: Sang.$('#sang_nickname'),
    signInput: Sang.$('#sang_sign'),
    historyClear: Sang.$('#sang_history_clear'),
    reset: Sang.$('#sang_reset_data'),
    save: Sang.$('#sang_save_settings')
  };

  Promise.all([
    Sang.fetchJSON('data/user.json'),
    Sang.fetchJSON('data/comics.json')
  ]).then(([userData, comicData]) => {
    comics = comicData;
    user = Object.assign({}, userData, Sang.storage.get(Sang.userKey, {}));
    renderProfile();
    renderFavorites();
    renderHistory();
    bindEvents();
    const hash = location.hash.replace('#', '');
    if (hash) activatePane(hash);
  }).catch((err) => {
    console.error(err);
    el.favList.innerHTML = `<div class="sang_empty">${Sang.icon('i-alert')}<h4>数据加载失败</h4><p>请通过本地服务器访问项目后重试。</p></div>`;
  });

  function renderProfile() {
    el.avatar.src = user.avatar;
    el.avatarPreview.src = user.avatar;
    el.name.textContent = user.nickname;
    el.vip.textContent = user.vip || '会员';
    el.sign.textContent = user.sign || '这个人很懒，什么也没留下。';
    el.lv.textContent = 'Lv.' + user.level;
    el.level.textContent = user.levelName;
    el.join.textContent = `加入 ${user.days} 天`;
    el.expIn.style.width = Math.min(100, Math.round((user.exp / user.nextExp) * 100)) + '%';
    el.expText.textContent = `${user.exp} / ${user.nextExp}`;
    el.statRead.textContent = user.readCount;
    el.statFav.textContent = Sang.getFavorites().length;
    el.statComment.textContent = user.commentCount;
    el.nickname.value = user.nickname;
    el.signInput.value = user.sign || '';
    el.favNum.textContent = Sang.getFavorites().length;
    el.historyNum.textContent = Sang.getHistory().length;
    highlightTheme();
  }

  function highlightTheme() {
    const theme = Sang.getTheme();
    Sang.$$('[data-theme-choice]').forEach((btn) =>
      btn.classList.toggle('sang_is_active', btn.dataset.themeChoice === theme));
  }

  function renderFavorites() {
    const ids = Sang.getFavorites();
    const items = ids.map((id) => comics.find((comic) => comic.id === id)).filter(Boolean);
    el.favNum.textContent = items.length;
    el.statFav.textContent = items.length;

    if (!items.length) {
      el.favList.innerHTML = `<div class="sang_empty">
        ${Sang.icon('i-heart')}
        <h4>收藏夹还是空的</h4>
        <p>去分类页逛逛，把喜欢的作品收进来吧。</p>
        <a class="sang_btn sang_btn--primary sang_btn--sm" href="category.html" style="margin-top:16px;display:inline-flex">发现作品</a>
      </div>`;
      return;
    }

    el.favList.innerHTML = items.map((comic) => {
      const history = Sang.getHistory().find((item) => item.id === comic.id);
      const ch = history ? history.chapter : 1;
      return `<div class="sang_list_row">
        <img src="${comic.cover}" alt="${Sang.escape(comic.title)}封面" loading="lazy">
        <div class="sang_list_row__info">
          <a class="sang_list_row__title" href="detail.html?id=${comic.id}">${Sang.escape(comic.title)}</a>
          <div class="sang_list_row__meta">
            <span>${Sang.escape(comic.author)}</span>
            <span>·</span>
            <span>${Sang.escape(comic.category)}</span>
            <span>·</span>
            <span>更新至第 ${comic.chapters} 话</span>
            <span class="sang_tag">${comic.rating} 分</span>
          </div>
        </div>
        <div class="sang_list_row__tools">
          <a class="sang_btn sang_btn--primary sang_btn--sm" href="reader.html?id=${comic.id}&ch=${ch}">继续阅读</a>
          <button class="sang_btn sang_btn--ghost sang_btn--sm" type="button" data-remove-fav="${comic.id}">移除</button>
        </div>
      </div>`;
    }).join('');
  }

  function renderHistory() {
    const list = Sang.getHistory();
    el.historyNum.textContent = list.length;
    if (!list.length) {
      el.historyList.innerHTML = `<div class="sang_empty">
        ${Sang.icon('i-clock')}
        <h4>还没有阅读记录</h4>
        <p>打开任意作品开始阅读，进度会自动记录在这里。</p>
        <a class="sang_btn sang_btn--ghost sang_btn--sm" href="index.html" style="margin-top:16px;display:inline-flex">回首页看看</a>
      </div>`;
      return;
    }

    el.historyList.innerHTML = list.map((row) => {
      const comic = comics.find((item) => item.id === row.id);
      if (!comic) return '';
      return `<div class="sang_list_row">
        <img src="${comic.cover}" alt="" loading="lazy">
        <div class="sang_list_row__info">
          <a class="sang_list_row__title" href="reader.html?id=${comic.id}&ch=${row.chapter}">${Sang.escape(comic.title)}</a>
          <div class="sang_list_row__meta">
            <span>读到第 ${row.chapter} 话</span>
            <span>·</span>
            <span>${timeAgo(row.time)}</span>
          </div>
        </div>
        <div class="sang_list_row__tools">
          <a class="sang_btn sang_btn--primary sang_btn--sm" href="reader.html?id=${comic.id}&ch=${row.chapter}">继续阅读</a>
          <button class="sang_btn sang_btn--ghost sang_btn--sm" type="button" data-remove-history="${comic.id}">删除</button>
        </div>
      </div>`;
    }).join('');
  }

  function timeAgo(timestamp) {
    const diff = Date.now() - Number(timestamp || 0);
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
    return Math.floor(diff / 86400000) + ' 天前';
  }

  function activatePane(id) {
    Sang.$$('.sang_tab', el.tabs).forEach((tab) => {
      const active = tab.dataset.pane === id;
      tab.classList.toggle('sang_is_active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    Sang.$$('.sang_pane').forEach((pane) => pane.classList.toggle('sang_is_active', pane.id === id));
    history.replaceState(null, '', '#' + id);
  }

  function bindEvents() {
    el.tabs.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-pane]');
      if (tab) activatePane(tab.dataset.pane);
    });

    el.favList.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-remove-fav]');
      if (!btn) return;
      const ok = await Sang.confirm('确定要移除这部作品的收藏吗？', '移除收藏');
      if (!ok) return;
      Sang.toggleFavorite(btn.dataset.removeFav);
      renderFavorites();
      Sang.toast('已移除收藏');
    });

    el.historyList.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-remove-history]');
      if (!btn) return;
      const list = Sang.getHistory().filter((item) => item.id !== btn.dataset.removeHistory);
      Sang.storage.set(Sang.historyKey, list);
      renderHistory();
      Sang.toast('已删除这条阅读记录');
    });

    el.historyClear.addEventListener('click', async () => {
      const ok = await Sang.confirm('确定清空全部阅读历史吗？该操作不可撤销。', '清空阅读历史');
      if (!ok) return;
      Sang.storage.remove(Sang.historyKey);
      renderHistory();
      Sang.toast('阅读历史已清空');
    });

    el.avatarFile.addEventListener('change', () => {
      const file = el.avatarFile.files && el.avatarFile.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) { Sang.toast('请选择图片文件', 'warn'); return; }
      if (file.size > 2 * 1024 * 1024) { Sang.toast('图片不能超过 2MB', 'warn'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        tempAvatar = reader.result;
        el.avatarPreview.src = tempAvatar;
        Sang.toast('头像已准备好，记得保存设置');
      };
      reader.readAsDataURL(file);
    });

    Sang.$$('[data-theme-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Sang.applyTheme(btn.dataset.themeChoice);
        highlightTheme();
        Sang.toast(btn.dataset.themeChoice === 'dark' ? '已切换到暗色模式' : '已切换到亮色模式');
      });
    });

    el.save.addEventListener('click', () => {
      const nickname = el.nickname.value.trim();
      if (nickname.length < 2 || nickname.length > 12) {
        Sang.toast('昵称需要 2-12 个字符', 'warn');
        el.nickname.focus();
        return;
      }
      user.nickname = nickname;
      user.sign = el.signInput.value.trim() || '这个人很懒，什么也没留下。';
      if (tempAvatar) user.avatar = tempAvatar;
      Sang.saveUser({
        nickname: user.nickname,
        sign: user.sign,
        avatar: user.avatar
      });
      el.avatar.src = user.avatar;
      el.name.textContent = user.nickname;
      el.sign.textContent = user.sign;
      el.avatarPreview.src = user.avatar;
      Sang.toast('个人资料已保存');
    });

    el.reset.addEventListener('click', async () => {
      const ok = await Sang.confirm('将清除本地保存的收藏、阅读历史与评论，账号资料会保留。确定继续吗？', '清除本地数据');
      if (!ok) return;
      Sang.storage.remove(Sang.favKey);
      Sang.storage.remove(Sang.historyKey);
      Sang.storage.remove('sang_comment_likes');
      renderFavorites();
      renderHistory();
      Sang.toast('本地数据已清除');
    });
  }
})();
