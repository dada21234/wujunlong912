/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-07 | 大模型：Trae
 * 书架相关接口路由（全部需登录）
 *   GET    /list    查看我的书架（user_id 从 token 取）
 *   POST   /add     加入书架（user_id 从 token 取）
 *   DELETE /delete  移除书架（user_id 从 token 取）
 */
const express = require('express');
const wjl_router = express.Router();
const wjl_pool = require('../db');
const wjl_auth = require('../middleware/auth');

/**
 * GET /api/shelf/list
 * 需登录：获取当前用户的书架
 */
wjl_router.get('/list', wjl_auth, async (req, res) => {
  try {
    const wjl_userId = req.wjl_user.id;
    const [wjl_rows] = await wjl_pool.query(
      `SELECT s.id AS shelf_id, s.last_chapter, s.updated_at, s.created_at,
              c.id AS comic_id, c.title, c.cover, c.author, c.status, c.chapter_count
       FROM wjl_shelf s
       LEFT JOIN wjl_comic c ON s.comic_id = c.id
       WHERE s.user_id = ?
       ORDER BY s.updated_at DESC`,
      [wjl_userId]
    );
    res.json({ code: 0, msg: 'ok', data: wjl_rows });
  } catch (wjl_err) {
    console.error('[wjl_shelf_list]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

/**
 * POST /api/shelf/add
 * 需登录：加入书架（已存在则更新章节）
 * body: { comic_id, last_chapter }
 */
wjl_router.post('/add', wjl_auth, async (req, res) => {
  try {
    const wjl_userId = req.wjl_user.id;
    const { comic_id, last_chapter } = req.body;
    if (!comic_id) {
      return res.json({ code: 400, msg: '参数不完整', data: null });
    }
    await wjl_pool.query(
      `INSERT INTO wjl_shelf (user_id, comic_id, last_chapter)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE last_chapter = ?, updated_at = CURRENT_TIMESTAMP`,
      [wjl_userId, comic_id, last_chapter || 1, last_chapter || 1]
    );
    res.json({ code: 0, msg: '已加入书架', data: { user_id: wjl_userId, comic_id } });
  } catch (wjl_err) {
    console.error('[wjl_shelf_add]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

/**
 * DELETE /api/shelf/delete?comic_id=
 * 需登录：从书架移除
 */
wjl_router.delete('/delete', wjl_auth, async (req, res) => {
  try {
    const wjl_userId = req.wjl_user.id;
    const { comic_id } = req.query;
    if (!comic_id) {
      return res.json({ code: 400, msg: '参数不完整', data: null });
    }
    await wjl_pool.query(
      `DELETE FROM wjl_shelf WHERE user_id = ? AND comic_id = ?`,
      [wjl_userId, comic_id]
    );
    res.json({ code: 0, msg: '已移除', data: null });
  } catch (wjl_err) {
    console.error('[wjl_shelf_delete]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

module.exports = wjl_router;
