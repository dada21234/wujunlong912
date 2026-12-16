/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-07 | 大模型：Trae
 * 漫画相关接口路由
 */
const express = require('express');
const wjl_router = express.Router();
const wjl_pool = require('../db');

/**
 * GET /api/comic/list
 * 分页获取漫画列表，支持按分类筛选
 * query: page=1, size=10, category_id=（可选）
 */
wjl_router.get('/list', async (req, res) => {
  try {
    const wjl_page = parseInt(req.query.page) || 1;
    const wjl_size = parseInt(req.query.size) || 10;
    const wjl_categoryId = req.query.category_id;
    const wjl_offset = (wjl_page - 1) * wjl_size;

    let wjl_where = '';
    const wjl_params = [];
    if (wjl_categoryId) {
      wjl_where = 'WHERE category_id = ?';
      wjl_params.push(wjl_categoryId);
    }

    const [wjl_total] = await wjl_pool.query(
      `SELECT COUNT(*) AS total FROM wjl_comic ${wjl_where}`,
      wjl_params
    );
    const [wjl_list] = await wjl_pool.query(
      `SELECT c.*, cat.name AS category_name
       FROM wjl_comic c
       LEFT JOIN wjl_category cat ON c.category_id = cat.id
       ${wjl_where}
       ORDER BY c.views DESC
       LIMIT ? OFFSET ?`,
      [...wjl_params, wjl_size, wjl_offset]
    );

    res.json({
      code: 0,
      msg: 'ok',
      data: {
        total: wjl_total[0].total,
        page: wjl_page,
        size: wjl_size,
        list: wjl_list
      }
    });
  } catch (wjl_err) {
    console.error('[wjl_comic_list]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

/**
 * GET /api/comic/detail?id=
 * 按 ID 获取漫画详情
 */
wjl_router.get('/detail', async (req, res) => {
  try {
    const wjl_id = req.query.id;
    if (!wjl_id) {
      return res.json({ code: 400, msg: '缺少参数 id', data: null });
    }
    const [wjl_rows] = await wjl_pool.query(
      `SELECT c.*, cat.name AS category_name
       FROM wjl_comic c
       LEFT JOIN wjl_category cat ON c.category_id = cat.id
       WHERE c.id = ?`,
      [wjl_id]
    );
    if (wjl_rows.length === 0) {
      return res.json({ code: 404, msg: '漫画不存在', data: null });
    }
    // 增加阅读量
    await wjl_pool.query('UPDATE wjl_comic SET views = views + 1 WHERE id = ?', [wjl_id]);
    res.json({ code: 0, msg: 'ok', data: wjl_rows[0] });
  } catch (wjl_err) {
    console.error('[wjl_comic_detail]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

/**
 * GET /api/comic/search?kw=&page=
 * 按关键词搜索漫画
 */
wjl_router.get('/search', async (req, res) => {
  try {
    const wjl_kw = req.query.kw || '';
    const wjl_page = parseInt(req.query.page) || 1;
    const wjl_size = parseInt(req.query.size) || 10;
    const wjl_offset = (wjl_page - 1) * wjl_size;
    const wjl_like = `%${wjl_kw}%`;

    const [wjl_total] = await wjl_pool.query(
      `SELECT COUNT(*) AS total FROM wjl_comic WHERE title LIKE ? OR author LIKE ?`,
      [wjl_like, wjl_like]
    );
    const [wjl_list] = await wjl_pool.query(
      `SELECT * FROM wjl_comic
       WHERE title LIKE ? OR author LIKE ?
       ORDER BY views DESC
       LIMIT ? OFFSET ?`,
      [wjl_like, wjl_like, wjl_size, wjl_offset]
    );

    res.json({
      code: 0,
      msg: 'ok',
      data: { total: wjl_total[0].total, page: wjl_page, size: wjl_size, list: wjl_list }
    });
  } catch (wjl_err) {
    console.error('[wjl_comic_search]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

/**
 * GET /api/comic/rank
 * 排行榜（按阅读量排序）
 */
wjl_router.get('/rank', async (req, res) => {
  try {
    const [wjl_list] = await wjl_pool.query(
      `SELECT id, title, cover, author, score, views, category_id
       FROM wjl_comic
       ORDER BY views DESC
       LIMIT 10`
    );
    res.json({ code: 0, msg: 'ok', data: wjl_list });
  } catch (wjl_err) {
    console.error('[wjl_comic_rank]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

module.exports = wjl_router;
