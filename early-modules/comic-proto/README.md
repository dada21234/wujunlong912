# 腾讯动漫（课程仿站）

高级网页设计 I 期末作业 · 选题：**腾讯动漫（漫画阅读平台）** 的网页模仿设计。
项目使用原生 HTML / CSS / JavaScript 实现，不依赖任何框架与第三方库，所有图片、图标、数据均为本地资源。

> 本站为非商业教学演示，与腾讯公司无任何关联。页面中的作品信息、封面插画均为本地生成的演示素材。

---

## 一、项目信息

| 项目 | 内容 |
| --- | --- |
| 选题 | 腾讯动漫（漫画平台）仿站 |
| 学号 | 2026001 |
| 姓名 | 殇 |
| 技术栈 | HTML5 + CSS3 + 原生 JavaScript（ES6）+ Fetch + LocalStorage |
| 数据方案 | 本地 Mock JSON 接口（`data/`），通过 `fetch` 异步获取 |
| 页面数量 | 9 个页面（首页、栏目页、内容页、阅读页、排行榜、搜索、个人中心、后台管理、登录注册） |

> 提交前请把页面标题、页脚与 README 中的「2026001 / 殇」替换为本人真实学号与姓名；类名前缀 `sang_` 取自姓名拼音，如需改成自己的拼音前缀可全局替换（详见第六节）。

---

## 二、运行方式

项目通过 `fetch` 读取本地 JSON，**必须通过 HTTP 服务访问**，直接双击 `index.html`（`file://`）会被浏览器的同源策略拦截。

### 方式一：Node（推荐，零依赖）

```bash
node server.js
# 或
npm start
```

打开 <http://localhost:5173>

### 方式二：Python

```bash
python -m http.server 5173
```

打开 <http://localhost:5173>

### 方式三：VS Code Live Server

右键 `index.html` → `Open with Live Server`。

### 演示账号

- 学号：`2026001`
- 密码：`123456`
- 任意满足长度要求的账号密码也可完成模拟登录（数据仅保存在浏览器本地）

---

## 三、目录结构

```text
tencent-comic-clone/
├─ index.html                 # 一级页面：首页
├─ category.html              # 二级页面：栏目 / 分类页
├─ detail.html                # 三级页面：作品详情页
├─ reader.html                # 在线阅读页
├─ ranking.html               # 排行榜
├─ search.html                # 搜索页（实时联想）
├─ mine.html                  # 个人设置（我的）
├─ admin.html                 # 后台管理
├─ login.html                 # 登录 / 注册
├─ assets/
│  ├─ css/
│  │  ├─ style.css            # 设计系统、公共组件、布局与主题
│  │  └─ pages.css            # 各页面专属样式
│  ├─ js/
│  │  ├─ core.js              # 公共头部/页脚、主题、工具函数、收藏与历史
│  │  ├─ home.js              # 首页轮播、推荐、榜单切换
│  │  ├─ category.js          # 分类筛选、排序、分页
│  │  ├─ detail.js            # 详情、章节、评分评论、收藏
│  │  ├─ reader.js            # 阅读进度、目录抽屉、键盘翻页
│  │  ├─ ranking.js           # 榜单切换与领奖台
│  │  ├─ search.js            # 实时联想、搜索历史
│  │  ├─ mine.js              # 收藏、历史、资料设置
│  │  ├─ admin.js             # 数据概览、作品 CRUD、评论管理
│  │  └─ login.js             # 表单校验、模拟登录
│  └─ img/
│     ├─ icons.svg            # SVG 图标精灵（本地图标）
│     ├─ favicon.svg
│     ├─ cover/               # 作品封面（c01-c18）
│     ├─ banner/              # 首页横幅（b1-b3）
│     ├─ avatar/              # 用户头像（a1-a8）
│     └─ page/                # 阅读页内容图（p1-p6）
├─ data/                      # 本地 Mock 接口
│  ├─ comics.json             # 作品列表
│  ├─ banners.json            # 轮播数据
│  ├─ categories.json         # 分类与图标
│  ├─ rankings.json           # 周榜 / 月榜 / 新作榜
│  ├─ chapters.json           # 章节目录
│  ├─ comments.json           # 评论数据
│  └─ user.json               # 用户资料
├─ tools/
│  └─ gen-assets.js           # 本地 SVG 素材生成脚本
├─ server.js                  # 零依赖静态服务器
├─ package.json
└─ README.md
```

---

## 四、页面与功能清单

| # | 页面 | 层级 | 主要功能 |
| --- | --- | --- | --- |
| 1 | `index.html` | 一级 · 首页 | 横幅轮播、快捷分类、今日推荐、周/月/新作榜切换、新作与完结专区 |
| 2 | `category.html` | 二级 · 栏目页 | 题材筛选、连载状态筛选、5 种排序、分页加载、空状态 |
| 3 | `detail.html` | 三级 · 内容页 | 作品信息、人气统计、简介展开、章节目录正倒序、收藏、星级评分、评论发布 |
| 4 | `reader.html` | 阅读页 | 阅读进度条、章节目录抽屉、上一话/下一话、键盘左右翻页、进度自动记录 |
| 5 | `ranking.html` | 排行榜 | 周榜/月票榜/新作榜、前三名领奖台、涨跌趋势、冲榜新星 |
| 6 | `search.html` | 搜索页 | 关键词搜索、输入实时联想、热门搜索、搜索历史 |
| 7 | `mine.html` | 个人设置 | 资料卡、成长值、我的收藏、阅读历史、头像上传、昵称签名、主题切换、清除数据 |
| 8 | `admin.html` | 后台管理 | 数据概览、阅读趋势图、分类占比、作品增删改查、评论删除、站点配置 |
| 9 | `login.html` | 登录注册 | 登录/注册切换、表单校验、密码显示切换、记住账号、模拟登录 |

### 数据接口（fetch，共 7 个 Mock 接口）

| 接口 | 使用页面 | 说明 |
| --- | --- | --- |
| `data/comics.json` | 首页 / 分类 / 详情 / 搜索 / 排行 / 我的 / 后台 | 18 部作品的主数据 |
| `data/banners.json` | 首页 | 3 条轮播内容 |
| `data/categories.json` | 首页 / 分类 | 题材分类与图标映射 |
| `data/rankings.json` | 首页 / 排行榜 | 周榜、月榜、新作榜 |
| `data/chapters.json` | 详情 / 阅读 | 章节目录，缺省时按规则生成 |
| `data/comments.json` | 详情 / 后台 | 读者评论 |
| `data/user.json` | 我的 | 用户资料与成长值 |

---

## 五、JavaScript 交互（共 11 项）

1. **首页横幅轮播**：自动播放、左右切换、指示器、鼠标悬停暂停、移动端滑动。
2. **榜单 Tab 切换**：周榜 / 月榜 / 新作榜数据无刷新切换。
3. **分类筛选与排序**：题材、状态、5 种排序组合过滤，URL 参数同步。
4. **分页加载**：加载更多、剩余数量提示、回到顶部。
5. **骨架屏**：数据请求期间展示占位骨架，提升加载体验。
6. **收藏系统**：LocalStorage 持久化，详情页与个人中心联动。
7. **星级评分与评论**：悬停预览、点击打分、评论发布、点赞。
8. **阅读进度**：滚动进度条、阅读历史记录、键盘左右翻页、章节目录抽屉。
9. **实时搜索联想**：输入防抖、候选下拉、热门词与搜索历史。
10. **明暗主题切换**：CSS 变量 + LocalStorage，全站持久化。
11. **后台作品管理**：新增 / 编辑 / 删除、搜索筛选、分页、数据持久化、评论删除。

此外还包含滚动显现动画（IntersectionObserver）、Toast 提示、自定义确认弹窗、数字格式化等细节交互。

---

## 六、命名与规范说明

- **类名前缀**：所有自定义类名均以 `sang_` 开头（姓名拼音前缀），BEM 风格，例如 `sang_header`、`sang_hero__title`、`sang_card__cover`、`sang_is_active`。
- **状态类**：统一使用 `sang_is_*` 形式，如 `sang_is_active`、`sang_is_open`、`sang_is_loading`。
- **变量命名**：`comicList`、`chapterData`、`currentIndex` 等语义化驼峰命名，常量使用大写。
- **页面标题**：每个页面 `<title>` 均包含「腾讯动漫 · 页面名 | 学号 姓名」。
- **文件命名**：全部使用英文小写 + 中划线，无中文文件名；图片集中在 `assets/img/` 下的独立子目录。
- **替换姓名前缀**：全局搜索 `sang_` 并替换为本人姓名拼音（如 `zhang_`），同时替换 `data-page` 无关；页面标题、页脚、README 中的学号姓名也需替换。

---

## 七、素材与技术说明

- 所有封面、横幅、头像、阅读页插图均为 `tools/gen-assets.js` 使用 SVG 生成的**本地矢量素材**，不引用任何网络图片。
- 图标采用本地 SVG Sprite（`assets/img/icons.svg`），通过 `<use>` 复用，支持 `currentColor` 跟随主题。
- 字体使用系统字体栈（PingFang SC / 微软雅黑），不加载外部字体文件。
- 响应式断点：1080px / 960px / 820px / 640px，适配桌面、平板与手机。
- 支持 `prefers-reduced-motion`，对动效敏感用户自动降级。

### 重新生成素材

```bash
node tools/gen-assets.js
```

---

## 八、Git 提交规范

```bash
git init
git add .
git commit -m "feat: 初始化腾讯动漫仿站项目结构"
git commit -m "feat(home): 完成首页轮播、推荐与榜单模块"
git commit -m "feat(detail): 完成详情页章节、评分与评论交互"
git commit -m "feat(admin): 完成后台数据概览与作品管理"
git commit -m "docs: 补充 README 与运行说明"
git remote add origin <仓库地址>
git push -u origin main
```

提交信息采用 `feat / fix / docs / style / refactor` 前缀，描述使用中文，保持一次提交一件事。

---

## 九、常见问题

**Q：页面一直显示骨架屏 / 提示数据加载失败？**
A：请通过 `node server.js` 启动本地服务后访问 `http://localhost:5173`，不要直接双击 HTML 文件。

**Q：后台修改的作品刷新后还在吗？**
A：修改保存在浏览器 LocalStorage（`sang_admin_comics`）。点击后台「恢复默认数据」可还原为 `data/comics.json`。

**Q：收藏、历史、主题保存在哪里？**
A：均在 LocalStorage：`sang_favorites`、`sang_history`、`sang_theme`、`sang_user`。
