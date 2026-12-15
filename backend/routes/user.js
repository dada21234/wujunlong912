/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-07 | 大模型：Trae
 * 用户相关接口路由（注册、登录、个人信息）
 */
const express = require('express');
const wjl_router = express.Router();
const wjl_pool = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const wjl_auth = require('../middleware/auth');

const wjl_JWT_SECRET = require('../middleware/auth').wjl_JWT_SECRET;
const wjl_JWT_EXPIRES = '7d';

/**
 * POST /api/user/register
 * 注册：用户名唯一性校验 + bcrypt 加密密码
 * body: { username, password, nickname, phone }
 */
wjl_router.post('/register', async (req, res) => {
  try {
    const { username, password, nickname, phone } = req.body;

    if (!username || !password) {
      return res.json({ code: 400, msg: '用户名和密码不能为空', data: null });
    }
    if (username.length < 3 || username.length > 20) {
      return res.json({ code: 400, msg: '用户名长度需 3-20 位', data: null });
    }
    if (password.length < 6) {
      return res.json({ code: 400, msg: '密码长度至少 6 位', data: null });
    }

    const [wjl_exist] = await wjl_pool.query(
      'SELECT id FROM wjl_user WHERE username = ?',
      [username]
    );
    if (wjl_exist.length > 0) {
      return res.json({ code: 409, msg: '用户名已被注册', data: null });
    }

    const wjl_hash = await bcrypt.hash(password, 10);
    const [wjl_result] = await wjl_pool.query(
      `INSERT INTO wjl_user (username, password, nickname, phone)
       VALUES (?, ?, ?, ?)`,
      [username, wjl_hash, nickname || username, phone || null]
    );

    res.json({
      code: 0,
      msg: '注册成功',
      data: { id: wjl_result.insertId, username, nickname: nickname || username }
    });
  } catch (wjl_err) {
    console.error('[wjl_user_register]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

/**
 * POST /api/user/login
 * 登录：校验图形验证码 + 校验密码 + 签发 JWT token
 * body: { username, password, captchaId, captchaText }
 */
wjl_router.post('/login', async (req, res) => {
  try {
    const { username, password, captchaId, captchaText } = req.body;
    if (!username || !password) {
      return res.json({ code: 400, msg: '用户名和密码不能为空', data: null });
    }

    // 图形验证码校验（一次性）
    const { wjl_verifyCaptcha } = require('./captcha');
    if (!captchaId || !captchaText) {
      return res.json({ code: 400, msg: '请输入图形验证码', data: null });
    }
    if (!wjl_verifyCaptcha(captchaId, captchaText)) {
      return res.json({ code: 400, msg: '验证码错误或已过期', data: null });
    }

    const [wjl_rows] = await wjl_pool.query(
      'SELECT * FROM wjl_user WHERE username = ?',
      [username]
    );
    if (wjl_rows.length === 0) {
      return res.json({ code: 404, msg: '用户不存在', data: null });
    }

    const wjl_user = wjl_rows[0];
    const wjl_valid = await bcrypt.compare(password, wjl_user.password);
    if (!wjl_valid) {
      return res.json({ code: 401, msg: '密码错误', data: null });
    }

    const wjl_token = jwt.sign(
      { id: wjl_user.id, username: wjl_user.username },
      wjl_JWT_SECRET,
      { expiresIn: wjl_JWT_EXPIRES }
    );

    res.json({
      code: 0,
      msg: '登录成功',
      data: {
        token: wjl_token,
        user: {
          id: wjl_user.id,
          username: wjl_user.username,
          nickname: wjl_user.nickname,
          avatar: wjl_user.avatar,
          is_vip: wjl_user.is_vip
        }
      }
    });
  } catch (wjl_err) {
    console.error('[wjl_user_login]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

/**
 * GET /api/user/profile
 * 需登录：获取当前登录用户信息
 */
wjl_router.get('/profile', wjl_auth, async (req, res) => {
  try {
    const [wjl_rows] = await wjl_pool.query(
      `SELECT id, username, nickname, avatar, phone, is_vip, vip_expire_at, created_at
       FROM wjl_user WHERE id = ?`,
      [req.wjl_user.id]
    );
    if (wjl_rows.length === 0) {
      return res.json({ code: 404, msg: '用户不存在', data: null });
    }
    res.json({ code: 0, msg: 'ok', data: wjl_rows[0] });
  } catch (wjl_err) {
    console.error('[wjl_user_profile]', wjl_err);
    res.json({ code: 500, msg: '服务器错误', data: null });
  }
});

module.exports = wjl_router;
