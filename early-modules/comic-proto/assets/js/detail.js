/* 详情页：作品信息、章节目录、收藏、评分与评论 */
(function () {
  'use strict';
  const Sang = window.Sang;
  const comicId = Sang.query('id') || 'c01';

  let comic = null;
  let allComics = [];
  let chapters = [];
  let descOrder = true;
  let myRating = 5;
  let baseComments = [];
  const localKey = 'sang_comments_' + comicId;

  const el = {
    cover: Sang.$('#sang_detail_cover'),
    head: Sang.$('#sang_detail_head'),
    stats: Sang.$('#sang_detail_stats'),
    synopsis: Sang.$('#sang_synopsis'),
    synopsisBtn: Sang.$('#sang_synopsis_toggle'),
    tags: Sang.$('#sang_detail_tags'),
    chapters: Sang.$('#sang_chapters'),
    chapterCount: Sang.$('#sang_chapter_count'),
    chapterUpdate: Sang.$('#sang_chapter_update'),
    chapterSort: Sang.$('#sang_chapter_sort'),
    favBtn: Sang.$('#sang_fav_btn'),
    readBtn: Sang.$('#sang_read_btn'),
    note: Sang.$('#sang_detail_note'),
    crumbCat: Sang.$('#sang_crumb_cat'),
    crumbTitle: Sang.$('#sang_crumb_title'),
    related: Sang.$('#sang_related'),
    commentList: Sang.$('#sang_comments'),
    commentCount: Sang.$('#sang_comment_count'),
    commentForm: Sang.$('#sang_comment_form'),
    commentInput: Sang.$('#sang_comment_input'),
    typed: Sang.$('#sang_comment_typed'),
    ratingStars: Sang.$('#sang_rating_stars'),
    ratingText: Sang.$('#sang_rating_text')
  };

  Promise.all([
    Sang.fetchJSON('data/comics.json'),
    Sang.fetchJSON('data/comments.json'),
    Sang.fetchJSON('data/chapters.json')
  ]).then(([comics, commentsData, chaptersData]) => {
    allComics = comics;
    comic = comics.find((item) => item.id === comicId) || comics[0];
    baseComments = commentsData[comic.id] || [];
    chapters = buildChapters(chaptersData[comic.id]);
    render();
    bindEvents();
    renderComments();
    Sang.observeReveal();
    Sang.addHistory(comic.id, chapters[0] ? chapters[0].no : comic.chapters, comic.title);
  }).catch((err) => {
    console.error(err);
    el.head.innerHTML = `<div class="sang_empty">${Sang.icon('i-alert')}<h4>作品数据加载失败</h4><p>请通过本地服务器访问项目后重试。</p></div>`;
  });

  function buildChapters(data) {
    if (Array.isArray(data) && data.length) return data;
    const titles = ['新的篇章', '风起云涌', '暗流涌动', '故人重逢', '破局之战', '真相浮现', '意外的援军', '决战前夜', '尘埃落定', '新的旅途', '旧梦重温', '再启征程'];
    const base = new Date('2026-10-18T00:00:00');
    return titles.map((title, i) => {
      const date = new Date(base.getTime() - i * 7 * 86400000);
      return {
        no: comic.chapters - i,
        title: title,
        date: date.toISOString().slice(0, 10),
        vip: i > 2 && i % 3 === 0
      };
    });
  }

  function render() {
    document.title = `${comic.title} · 作品详情 | 2026001 殇`;
    el.crumbCat.textContent = comic.category;
    el.crumbCat.href = 'category.html?cat=' + encodeURIComponent(comic.category);
    el.crumbTitle.textContent = comic.title;

    el.cover.innerHTML = `<img src="${comic.cover}" alt="${Sang.escape(comic.title)}封面">
      <span class="sang_detail__cover_tag">${Sang.icon('i-sparkle', 'sang_icon--sm')}${Sang.escape(comic.status)} · ${comic.chapters}话</span>`;

    el.head.innerHTML = `<div class="sang_detail__head">
      <div style="flex:1;min-width:0">
        <h1 class="sang_detail__title">${Sang.escape(comic.title)}</h1>
        <div class="sang_detail__author">
          <span>作者 <b>${Sang.escape(comic.author)}</b></span>
          <i class="sang_dot" style="width:3px;height:3px;border-radius:50%;background:currentColor"></i>
          <span>${Sang.escape(comic.tags.join(' / '))}</span>
        </div>
        <div class="sang_detail__note">
          <span>${comic.status === '连载' ? '连载中' : '已完结'}</span>
          <i class="sang_dot" style="width:3px;height:3px;border-radius:50%;background:currentColor"></i>
          <span>共 ${comic.chapters} 话</span>
          <i class="sang_dot" style="width:3px;height:3px;border-radius:50%;background:currentColor"></i>
          <span>更新至 ${comic.updatedAt}</span>
        </div>
      </div>
      <span class="sang_chip sang_is_active" style="height:38px">★ ${comic.rating} 分</span>
    </div>`;

    el.stats.innerHTML = [
      { label: '累计人气', value: Sang.formatNumber(comic.views) },
      { label: '读者评分', value: comic.rating.toFixed(1) },
      { label: '收藏人数', value: Sang.formatNumber(comic.likes) },
      { label: '本月月票', value: Sang.formatNumber(comic.monthTicket) }
    ].map((item) => `<div class="sang_detail__stat"><b>${item.value}</b><span>${item.label}</span></div>`).join('');

    el.synopsis.innerHTML = `<p>${Sang.escape(comic.desc)} 本作连载至今已更新 ${comic.chapters} 话，累计人气 ${Sang.formatNumber(comic.views)}，长期位列站内 ${comic.category} 分类前列。画面与分镜均为本地生成的演示素材，仅用于课程作业展示。</p>`;
    el.tags.innerHTML = comic.tags.map((tag) => `<span class="sang_tag">${Sang.escape(tag)}</span>`).join('');

    el.note.textContent = `最后更新 ${comic.updatedAt}`;
    const latest = chapters[0] ? chapters[0].no : comic.chapters;
    el.readBtn.href = `reader.html?id=${comic.id}&ch=${latest}`;
    el.readBtn.addEventListener('click', () => Sang.addHistory(comic.id, latest, comic.title));

    el.chapterCount.textContent = `共 ${comic.chapters} 话`;
    el.chapterUpdate.textContent = '最近更新 ' + comic.updatedAt;
    renderChapters();
    syncFav();
    renderRelated();
  }

  function renderChapters() {
    const list = descOrder ? chapters.slice() : chapters.slice().reverse();
    el.chapters.innerHTML = list.map((ch) => `<a class="sang_chapter" href="reader.html?id=${comic.id}&ch=${ch.no}">
      <span class="sang_chapter__no">第${ch.no}话</span>
      <span class="sang_chapter__title">${Sang.escape(ch.title)}</span>
      ${ch.vip ? '<span class="sang_chapter__vip">付费</span>' : ''}
      <span class="sang_chapter__date">${ch.date ? ch.date.slice(5) : ''}</span>
    </a>`).join('');
    el.chapters.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => Sang.addHistory(comic.id, Number(link.href.split('ch=')[1]), comic.title));
    });
  }

  function syncFav() {
    const on = Sang.isFavorite(comic.id);
    el.favBtn.classList.toggle('sang_is_active', on);
    el.favBtn.querySelector('span').textContent = on ? '已收藏' : '收藏';
  }

  function renderRelated() {
    const list = allComics
      .filter((item) => item.id !== comic.id)
      .sort((a, b) => {
        const scoreA = (a.category === comic.category ? 2 : 0) + a.tags.filter((t) => comic.tags.includes(t)).length;
        const scoreB = (b.category === comic.category ? 2 : 0) + b.tags.filter((t) => comic.tags.includes(t)).length;
        return scoreB - scoreA;
      })
      .slice(0, 5);
    el.related.innerHTML = list.map(Sang.comicCard).join('');
  }

  function bindEvents() {
    el.synopsisBtn.addEventListener('click', () => {
      const clamped = el.synopsis.classList.toggle('sang_is_clamped');
      el.synopsisBtn.innerHTML = clamped
        ? '展开全部 ' + Sang.icon('i-chevron-down', 'sang_icon--sm')
        : '收起 ' + Sang.icon('i-chevron-down', 'sang_icon--sm');
      if (!clamped) el.synopsisBtn.querySelector('svg').style.transform = 'rotate(180deg)';
      else el.synopsisBtn.querySelector('svg').style.transform = '';
    });

    el.chapterSort.addEventListener('click', () => {
      descOrder = !descOrder;
      el.chapterSort.querySelector('span').textContent = descOrder ? '倒序' : '正序';
      renderChapters();
      Sang.toast(descOrder ? '已按最新章节排序' : '已按最早章节排序');
    });

    el.favBtn.addEventListener('click', () => {
      const added = Sang.toggleFavorite(comic.id);
      syncFav();
      Sang.toast(added ? '已加入我的收藏' : '已从收藏中移除');
      const stat = el.stats.querySelectorAll('b')[2];
      if (stat) {
        const current = Number(stat.textContent) || 0;
        stat.textContent = Sang.formatNumber(comic.likes + (added ? 1 : 0));
      }
    });

    el.commentInput.addEventListener('input', () => {
      el.typed.textContent = el.commentInput.value.length;
    });

    const stars = Sang.$$('.sang_rating__star', el.ratingStars);
    const paint = (score) => stars.forEach((star, i) => star.classList.toggle('sang_is_on', i < score));
    paint(myRating);
    stars.forEach((star) => {
      star.addEventListener('mouseenter', () => paint(Number(star.dataset.score)));
      star.addEventListener('click', () => {
        myRating = Number(star.dataset.score);
        paint(myRating);
        el.ratingText.textContent = ['很差', '一般', '还行', '不错', '超好看'][myRating - 1] + ` · ${myRating} 星`;
      });
    });
    el.ratingStars.addEventListener('mouseleave', () => paint(myRating));

    el.commentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const content = el.commentInput.value.trim();
      if (content.length < 5) {
        Sang.toast('评论至少写 5 个字吧', 'warn');
        el.commentInput.focus();
        return;
      }
      const user = Sang.getUser();
      const comment = {
        id: 'local-' + Date.now(),
        user: user.nickname,
        avatar: user.avatar,
        rating: myRating,
        content: content,
        time: '刚刚',
        likes: 0,
        mine: true
      };
      const locals = Sang.storage.get(localKey, []);
      locals.unshift(comment);
      Sang.storage.set(localKey, locals);
      el.commentInput.value = '';
      el.typed.textContent = '0';
      renderComments();
      Sang.toast('评论发布成功');
    });

    el.commentList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-like]');
      if (!btn) return;
      const likes = Sang.storage.get('sang_comment_likes', {});
      const key = btn.dataset.like;
      const countNode = btn.querySelector('span');
      const current = Number(countNode.textContent) || 0;
      if (likes[key]) {
        delete likes[key];
        countNode.textContent = String(Math.max(0, current - 1));
        btn.classList.remove('sang_is_on');
      } else {
        likes[key] = true;
        countNode.textContent = String(current + 1);
        btn.classList.add('sang_is_on');
        Sang.toast('已点赞这条评论');
      }
      Sang.storage.set('sang_comment_likes', likes);
    });
  }

  function renderComments() {
    const locals = Sang.storage.get(localKey, []);
    const all = locals.concat(baseComments);
    el.commentCount.textContent = `共 ${all.length} 条`;
    if (!all.length) {
      el.commentList.innerHTML = `<div class="sang_empty" style="padding:34px 16px">${Sang.icon('i-message')}<h4>还没有人评论</h4><p>来抢第一个沙发吧。</p></div>`;
      return;
    }
    const likes = Sang.storage.get('sang_comment_likes', {});
    el.commentList.innerHTML = all.map((comment) => {
      const liked = !!likes[comment.id];
      const stars = Array.from({ length: 5 }).map((_, i) => `<svg class="sang_icon" style="opacity:${i < comment.rating ? 1 : 0.22}"><use href="assets/img/icons.svg#i-star"></use></svg>`).join('');
      return `<article class="sang_comment">
        <img class="sang_comment__avatar" src="${comment.avatar}" alt="${Sang.escape(comment.user)}的头像" loading="lazy">
        <div class="sang_comment__main">
          <div class="sang_comment__top">
            <span class="sang_comment__name">${Sang.escape(comment.user)}</span>
            ${comment.mine ? '<span class="sang_tag" style="font-size:10px">我的评论</span>' : ''}
            <span class="sang_comment__time">${Sang.escape(comment.time)}</span>
            <span class="sang_comment__stars">${stars}</span>
          </div>
          <p class="sang_comment__text">${Sang.escape(comment.content)}</p>
          <div class="sang_comment__foot">
            <button class="sang_comment__like ${liked ? 'sang_is_on' : ''}" type="button" data-like="${comment.id}">
              ${Sang.icon('i-heart', 'sang_icon--sm')}<span>${comment.likes + (liked ? 1 : 0)}</span>
            </button>
            <span>分享</span>
            <span>举报</span>
          </div>
        </div>
      </article>`;
    }).join('');
  }
})();
