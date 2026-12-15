/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-07 | 大模型：Trae
 * Express 服务入口
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const wjl_app = express();
const wjl_port = process.env.PORT || 8912;

// 中间件
wjl_app.use(cors()); // 课程作业：开放全部跨域
wjl_app.use(express.json());
wjl_app.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
wjl_app.use(express.static(path.join(__dirname, '../frontend')));

// 接口路由
wjl_app.use('/api/comic', require('./routes/comic'));
wjl_app.use('/api/category', require('./routes/category'));
wjl_app.use('/api/comment', require('./routes/comment'));
wjl_app.use('/api/shelf', require('./routes/shelf'));
wjl_app.use('/api/user', require('./routes/user'));
wjl_app.use('/api/captcha', require('./routes/captcha'));
wjl_app.use('/api/admin', require('./routes/admin'));
wjl_app.use('/api/ai', require('./routes/ai'));

// 健康检查
wjl_app.get('/api/health', (req, res) => {
  res.json({ code: 0, msg: 'wjl server running', data: { port: wjl_port } });
});

// 启动服务
wjl_app.listen(wjl_port, () => {
  console.log(`[wjl_server] http://localhost:${wjl_port}`);
});
