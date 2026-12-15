-- =====================================================================
-- 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-07 | 大模型：Trae
-- 腾讯动漫三级项目 - 数据库建表脚本（MySQL 8.0）
-- 数据库名：wjl_tencent_comic
-- =====================================================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS wjl_tencent_comic
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE wjl_tencent_comic;

-- ---------------------------------------------------------------------
-- 表 1：wjl_category（漫画分类表）
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS wjl_category;
CREATE TABLE wjl_category (
  id         INT AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
  name       VARCHAR(50)  NOT NULL COMMENT '分类名称',
  sort       INT          DEFAULT 0 COMMENT '排序（越小越靠前）',
  created_at DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='漫画分类表';

INSERT INTO wjl_category (name, sort) VALUES
('热血',   1),
('恋爱',   2),
('玄幻',   3),
('都市',   4),
('搞笑',   5),
('悬疑',   6),
('科幻',   7),
('古风',   8);

-- ---------------------------------------------------------------------
-- 表 2：wjl_comic（漫画主表）
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS wjl_comic;
CREATE TABLE wjl_comic (
  id            INT AUTO_INCREMENT PRIMARY KEY COMMENT '漫画ID',
  title         VARCHAR(100) NOT NULL COMMENT '漫画标题',
  cover         VARCHAR(255) NOT NULL COMMENT '封面图路径',
  author        VARCHAR(50)  NOT NULL COMMENT '作者',
  category_id   INT          NOT NULL COMMENT '分类ID',
  description   TEXT         COMMENT '简介',
  status        TINYINT      DEFAULT 1 COMMENT '状态：1连载中 2已完结',
  score         DECIMAL(2,1) DEFAULT 0.0 COMMENT '评分（0-10）',
  views         INT          DEFAULT 0 COMMENT '阅读量',
  chapter_count INT          DEFAULT 0 COMMENT '章节数',
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at    DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_category (category_id),
  INDEX idx_views (views)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='漫画主表';

INSERT INTO wjl_comic (title, cover, author, category_id, description, status, score, views, chapter_count) VALUES
('斗罗大陆',     '/images/douluo.jpg',     '唐家三少',   3, '唐门外门弟子唐三，因偷学内门绝学为唐门所不容，跳崖明志时却发现没有死，反而以另外一个身份来到了另一个世界。', 1, 9.5, 1200000, 300),
('狐妖小红娘',   '/images/huyao.jpg',      '小新',       2, '讲述了以红娘为职业的狐妖在为前世恋人牵红线过程当中发生的一系列有趣、神秘的故事。',                     1, 9.2,  980000, 250),
('一人之下',     '/images/yiren.jpg',      '米二',       1, '随着爷爷尸体被盗，神秘少女冯宝宝的造访，少年张楚岚的平静校园生活被彻底颠覆。',                           1, 9.3,  1100000, 180),
('魔道祖师',     '/images/modao.jpg',      '墨香铜臭',   8, '前世的魏无羡万人唾骂，声名狼藉。被护持长大的道侣江澄带人端了老巢，真是大快人心。',                     2, 9.6,  1500000, 100),
('快把我哥带走', '/images/kuaige.jpg',     '幽·灵',      5, '拥有一个每天耍贱整蛊妹妹、毫无家庭感的哥哥是一种什么感受？',                                             2, 8.5,  600000,  80),
('尸兄',         '/images/shixiong.jpg',   '七度鱼',     6, '一次意外的自来水污染事件，让普通上班族白小飞的生活发生了天翻地覆的变化。',                                 1, 8.8,  750000,  200),
('从前有座灵剑山','/images/lingjian.jpg',   '国王陛下',   7, '东晋年间，灵剑派掌门王舞在灵剑山上开坛讲学，主角王陆因缘际会进入灵剑派。',                                 1, 8.9,  820000,  150),
('王牌御史',     '/images/wangpai.jpg',    '佟遥',       4, '高二学生叶言，是打更人一族的后裔，肩负着维护城市阴阳平衡的职责。',                                         1, 8.6,  680000,  120),
('中国惊奇先生', '/images/qijing.jpg',     '权迎升',     4, '小道士刘幽枝来到大城市，与好友王二狗一起经历的种种灵异事件。',                                           1, 8.7,  720000,  130),
('妖神记',       '/images/yaoshen.jpg',    '发飙的蜗牛', 3, '妖灵师聂离重生回到年少时代，这一世他要保护所有他想保护的人。',                                               1, 9.0,  950000,  220);

-- ---------------------------------------------------------------------
-- 表 3：wjl_user（用户表）
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS wjl_user;
CREATE TABLE wjl_user (
  id            INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
  username      VARCHAR(50)  NOT NULL UNIQUE COMMENT '用户名',
  password      VARCHAR(255) NOT NULL COMMENT '密码（bcrypt 加密）',
  nickname      VARCHAR(50)  COMMENT '昵称',
  avatar        VARCHAR(255) DEFAULT '/images/default_avatar.png' COMMENT '头像',
  phone         VARCHAR(20)  COMMENT '手机号',
  is_vip        TINYINT      DEFAULT 0 COMMENT '是否VIP：0否 1是',
  vip_expire_at DATETIME    NULL COMMENT 'VIP到期时间',
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

INSERT INTO wjl_user (username, password, nickname, phone, is_vip) VALUES
('wujunlong',  '$2b$10$examplehashvalue0001', '龙哥',     '13800000001', 1),
('testuser01', '$2b$10$examplehashvalue0002', '漫迷小王', '13800000002', 0),
('testuser02', '$2b$10$examplehashvalue0003', '二次元少女','13800000003', 1),
('testuser03', '$2b$10$examplehashvalue0004', '追更狂魔', '13800000004', 0),
('testuser04', '$2b$10$examplehashvalue0005', '老漫画迷', '13800000005', 1),
('testuser05', '$2b$10$examplehashvalue0006', '萌新小白', '13800000006', 0),
('testuser06', '$2b$10$examplehashvalue0007', '泡面番',   '13800000007', 0),
('testuser07', '$2b$10$examplehashvalue0008', '国漫之光', '13800000008', 1);

-- ---------------------------------------------------------------------
-- 表 4：wjl_comment（评论表）
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS wjl_comment;
CREATE TABLE wjl_comment (
  id         INT AUTO_INCREMENT PRIMARY KEY COMMENT '评论ID',
  comic_id   INT      NOT NULL COMMENT '漫画ID',
  user_id    INT      NOT NULL COMMENT '用户ID',
  content    VARCHAR(500) NOT NULL COMMENT '评论内容',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  INDEX idx_comic (comic_id),
  CONSTRAINT fk_comment_comic FOREIGN KEY (comic_id) REFERENCES wjl_comic(id) ON DELETE CASCADE,
  CONSTRAINT fk_comment_user  FOREIGN KEY (user_id)  REFERENCES wjl_user(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表';

INSERT INTO wjl_comment (comic_id, user_id, content) VALUES
(1, 1, '唐三太帅了！支持斗罗大陆！'),
(1, 2, '更新太慢了，催更！'),
(2, 3, '狐妖小红娘真的很好看，颜如玉篇哭死我了'),
(3, 4, '一人之下的冯宝宝太可爱了'),
(3, 5, '张楚岚这个角色塑造得很立体'),
(4, 6, '魔道祖师百看不腻，蓝忘机我老公'),
(5, 7, '快把我哥带走，我也想要这样的哥哥'),
(6, 8, '尸兄第一季好吓人啊哈哈哈'),
(7, 1, '灵剑山王陆太逗了，笑死'),
(8, 2, '王牌御史叶言帅炸'),
(9, 3, '中国惊奇先生剧情很紧凑'),
(10, 4, '妖神记聂离重生流鼻祖');

-- ---------------------------------------------------------------------
-- 表 5：wjl_shelf（书架表 - 含收藏 + 阅读进度）
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS wjl_shelf;
CREATE TABLE wjl_shelf (
  id            INT AUTO_INCREMENT PRIMARY KEY COMMENT '书架记录ID',
  user_id       INT NOT NULL COMMENT '用户ID',
  comic_id      INT NOT NULL COMMENT '漫画ID',
  last_chapter  INT DEFAULT 1 COMMENT '最近阅读到第几话',
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '加入书架时间',
  updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后阅读时间',
  UNIQUE KEY uk_user_comic (user_id, comic_id),
  CONSTRAINT fk_shelf_user  FOREIGN KEY (user_id)  REFERENCES wjl_user(id)  ON DELETE CASCADE,
  CONSTRAINT fk_shelf_comic FOREIGN KEY (comic_id) REFERENCES wjl_comic(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='书架表（收藏+阅读进度）';

INSERT INTO wjl_shelf (user_id, comic_id, last_chapter) VALUES
(1, 1, 150),
(1, 4, 80),
(1, 10, 50),
(2, 3, 60),
(2, 5, 30),
(3, 2, 120),
(3, 4, 100),
(4, 3, 90),
(5, 6, 45),
(6, 7, 20),
(7, 8, 10),
(8, 9, 25);
