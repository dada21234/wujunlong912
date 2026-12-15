/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-07 | 大模型：Trae
 * JWT 鉴权中间件（统一导出，供各路由复用）
 */
const jwt = require('jsonwebtoken');

const wjl_JWT_SECRET = 'wjl_tencent_comic_secret_2026';

/**
 * 鉴权中间件：校验 Authorization: Bearer <token>
 * 未登录 / token 无效 → 返回 401
 * 成功 → req.wjl_user = { id, username }
 */
function wjl_authMiddleware(req, res, next) {
  const wjl_auth = req.headers.authorization;
  if (!wjl_auth || !wjl_auth.startsWith('Bearer ')) {
    return res.json({ code: 401, msg: '未登录，请先登录', data: null });
  }
  const wjl_token = wjl_auth.split(' ')[1];
  try {
    const wjl_payload = jwt.verify(wjl_token, wjl_JWT_SECRET);
    req.wjl_user = wjl_payload;
    next();
  } catch (wjl_err) {
    return res.json({ code: 401, msg: 'token 无效或已过期，请重新登录', data: null });
  }
}

module.exports = wjl_authMiddleware;
module.exports.wjl_JWT_SECRET = wjl_JWT_SECRET;
