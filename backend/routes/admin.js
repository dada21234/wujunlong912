/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-14 | 大模型：Trae
 * 后台管理路由：漫画/分类/用户/评论 CRUD + 统计仪表盘
 */
const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const wjl_authMiddleware = require('../middleware/auth');
const { wjl_JWT_SECRET } = require('../middleware/auth');

// ========== 后台登录（跳过验证码，课程作业简化） ==========
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.json({ code: 2, msg: '用户名和密码不能为空', data: null });
  }
  try {
    const [rows] = await db.query('SELECT * FROM wjl_user WHERE username = ?', [username]);
    if (rows.length === 0) {
      return res.json({ code: 3, msg: '用户不存在', data: null });
    }
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.json({ code: 4, msg: '密码错误', data: null });
    }
    const token = jwt.sign({ id: user.id, username: user.username }, wjl_JWT_SECRET, { expiresIn: '7d' });
    res.json({ code: 0, msg: '登录成功', data: { token, user: { id: user.id, username: user.username, nickname: user.nickname } } });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

// ========== 以下路由需鉴权 ==========
router.use(wjl_authMiddleware);

// ============================================================
// 1. 漫画管理（wjl_comic）
// ============================================================

// 列表（分页 + 搜索）
router.get('/comic/list', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const kw = req.query.kw || '';
  const offset = (page - 1) * size;

  try {
    let sql = 'SELECT c.*, ct.name AS category_name FROM wjl_comic c LEFT JOIN wjl_category ct ON c.category_id = ct.id';
    let countSql = 'SELECT COUNT(*) AS total FROM wjl_comic c';
    let params = [];

    if (kw) {
      sql += ' WHERE c.title LIKE ?';
      countSql += ' WHERE c.title LIKE ?';
      params = [`%${kw}%`];
    }

    sql += ' ORDER BY c.id DESC LIMIT ? OFFSET ?';
    const [rows] = await db.query(sql, [...params, size, offset]);
    const [countResult] = await db.query(countSql, params);

    res.json({ code: 0, msg: 'ok', data: { list: rows, total: countResult[0].total, page, size } });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

// 新增漫画
router.post('/comic/add', async (req, res) => {
  const { title, cover, author, category_id, description, status, score, views, chapter_count } = req.body;
  if (!title || !author || !category_id) {
    return res.json({ code: 2, msg: '标题、作者、分类为必填项', data: null });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO wjl_comic (title, cover, author, category_id, description, status, score, views, chapter_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [title, cover || '/images/default.jpg', author, category_id, description || '', status || 1, score || 0, views || 0, chapter_count || 0]
    );
    res.json({ code: 0, msg: '添加成功', data: { id: result.insertId } });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

// 修改漫画
router.put('/comic/update', async (req, res) => {
  const { id, title, cover, author, category_id, description, status, score, views, chapter_count } = req.body;
  if (!id) return res.json({ code: 2, msg: '缺少id', data: null });
  try {
    await db.query(
      'UPDATE wjl_comic SET title=?, cover=?, author=?, category_id=?, description=?, status=?, score=?, views=?, chapter_count=? WHERE id=?',
      [title, cover, author, category_id, description, status, score, views, chapter_count, id]
    );
    res.json({ code: 0, msg: '更新成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

// 删除漫画
router.delete('/comic/delete/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM wjl_comic WHERE id=?', [req.params.id]);
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

// ============================================================
// 2. 分类管理（wjl_category）
// ============================================================

router.get('/category/list', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM wjl_category ORDER BY sort ASC');
    res.json({ code: 0, msg: 'ok', data: rows });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

router.post('/category/add', async (req, res) => {
  const { name, sort } = req.body;
  if (!name) return res.json({ code: 2, msg: '分类名称为必填', data: null });
  try {
    const [result] = await db.query('INSERT INTO wjl_category (name, sort) VALUES (?, ?)', [name, sort || 0]);
    res.json({ code: 0, msg: '添加成功', data: { id: result.insertId } });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

router.put('/category/update', async (req, res) => {
  const { id, name, sort } = req.body;
  if (!id) return res.json({ code: 2, msg: '缺少id', data: null });
  try {
    await db.query('UPDATE wjl_category SET name=?, sort=? WHERE id=?', [name, sort, id]);
    res.json({ code: 0, msg: '更新成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

router.delete('/category/delete/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM wjl_category WHERE id=?', [req.params.id]);
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

// ============================================================
// 3. 用户管理（wjl_user）
// ============================================================

router.get('/user/list', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const kw = req.query.kw || '';
  const offset = (page - 1) * size;

  try {
    let sql = 'SELECT id, username, nickname, phone, is_vip, created_at FROM wjl_user';
    let countSql = 'SELECT COUNT(*) AS total FROM wjl_user';
    let params = [];

    if (kw) {
      sql += ' WHERE username LIKE ? OR nickname LIKE ?';
      countSql += ' WHERE username LIKE ? OR nickname LIKE ?';
      params = [`%${kw}%`, `%${kw}%`];
    }

    sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    const [rows] = await db.query(sql, [...params, size, offset]);
    const [countResult] = await db.query(countSql, params);

    res.json({ code: 0, msg: 'ok', data: { list: rows, total: countResult[0].total, page, size } });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

router.delete('/user/delete/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM wjl_user WHERE id=?', [req.params.id]);
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

// ============================================================
// 4. 评论管理（wjl_comment）
// ============================================================

router.get('/comment/list', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const offset = (page - 1) * size;

  try {
    const [rows] = await db.query(
      `SELECT cm.*, c.title AS comic_title, u.username 
       FROM wjl_comment cm 
       LEFT JOIN wjl_comic c ON cm.comic_id = c.id 
       LEFT JOIN wjl_user u ON cm.user_id = u.id 
       ORDER BY cm.id DESC LIMIT ? OFFSET ?`,
      [size, offset]
    );
    const [countResult] = await db.query('SELECT COUNT(*) AS total FROM wjl_comment');
    res.json({ code: 0, msg: 'ok', data: { list: rows, total: countResult[0].total, page, size } });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

router.delete('/comment/delete/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM wjl_comment WHERE id=?', [req.params.id]);
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

// ============================================================
// 5. 统计仪表盘（ECharts 数据驱动）
// ============================================================

router.get('/stat/overview', async (req, res) => {
  try {
    // 漫画总数
    const [comicCount] = await db.query('SELECT COUNT(*) AS total FROM wjl_comic');
    // 用户总数
    const [userCount] = await db.query('SELECT COUNT(*) AS total FROM wjl_user');
    // 评论总数
    const [commentCount] = await db.query('SELECT COUNT(*) AS total FROM wjl_comment');
    // 书架总数
    const [shelfCount] = await db.query('SELECT COUNT(*) AS total FROM wjl_shelf');

    // 按分类统计漫画数（饼图）
    const [categoryStats] = await db.query(
      'SELECT ct.name AS category_name, COUNT(c.id) AS count FROM wjl_category ct LEFT JOIN wjl_comic c ON ct.id = c.category_id GROUP BY ct.id'
    );

    // 阅读量 Top 5（柱状图）
    const [topComics] = await db.query(
      'SELECT title, views FROM wjl_comic ORDER BY views DESC LIMIT 5'
    );

    // 用户 VIP 分布
    const [vipStats] = await db.query(
      'SELECT is_vip, COUNT(*) AS count FROM wjl_user GROUP BY is_vip'
    );

    res.json({
      code: 0,
      msg: 'ok',
      data: {
        total: {
          comics: comicCount[0].total,
          users: userCount[0].total,
          comments: commentCount[0].total,
          shelf: shelfCount[0].total
        },
        categoryStats,
        topComics,
        vipStats
      }
    });
  } catch (err) {
    res.json({ code: 1, msg: err.message, data: null });
  }
});

module.exports = router;
