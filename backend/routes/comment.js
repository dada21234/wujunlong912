/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-07 | 大模型：Trae
 * 评论相关接口路由
 *   GET  /list   游客可看
 *   POST /add   需登录（user_id 从 token 取）
 */
const express = require('express');
const wjl_router = express.Router();
const wjl_pool = require('../db');
const wjl_auth = require('../middleware/auth');

/**
 * GET /api/comment/list?comic_id=
 * 游客可看：按漫画 ID 获取评论列表
 */
wjl_router.get('/list', async (req, res) => {
  try {
    const wjl_comicId = req.query.comic_id;
    if (!wjl_comicId) {
      return res.json({ code: 400, msg: '缺少参数 comic_id', data: null });
    }
    const [wjl_rows] = await wjl_pool.query(
      `SELECT cm.id, cm.content, cm.created_at,
              u.username, u.nickname, u.avatar
       FROM wjl_comment cm
       LEFT JOIN wjl_user u ON cm.user_id = u.id
       WHERE cm.comic_id = ?
       ORDER BY cm.created_at DESC`,
      [wjl_comicId]
    );
    res.json({ code: 0, msg: 'ok', data: wjl_rows });
  } catch (wjl_err) {
    console.error('[wjl_comment_list]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

/**
 * POST /api/comment/add
 * 需登录：发表评论（user_id 从 token 解析，不信任前端传参）
 * body: { comic_id, content }
 */
wjl_router.post('/add', wjl_auth, async (req, res) => {
  try {
    const { comic_id, content } = req.body;
    const wjl_userId = req.wjl_user.id; // 从 token 取
    if (!comic_id || !content) {
      return res.json({ code: 400, msg: '参数不完整', data: null });
    }
    const [wjl_result] = await wjl_pool.query(
      `INSERT INTO wjl_comment (comic_id, user_id, content) VALUES (?, ?, ?)`,
      [comic_id, wjl_userId, content]
    );
    res.json({
      code: 0,
      msg: '评论成功',
      data: { id: wjl_result.insertId, comic_id, user_id: wjl_userId, content }
    });
  } catch (wjl_err) {
    console.error('[wjl_comment_add]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

module.exports = wjl_router;
