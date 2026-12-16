/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-07 | 大模型：Trae
 * 分类相关接口路由
 */
const express = require('express');
const wjl_router = express.Router();
const wjl_pool = require('../db');

/**
 * GET /api/category/list
 * 获取全部分类（按 sort 排序）
 */
wjl_router.get('/list', async (req, res) => {
  try {
    const [wjl_rows] = await wjl_pool.query(
      `SELECT id, name, sort FROM wjl_category ORDER BY sort ASC`
    );
    res.json({ code: 0, msg: 'ok', data: wjl_rows });
  } catch (wjl_err) {
    console.error('[wjl_category_list]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

module.exports = wjl_router;
