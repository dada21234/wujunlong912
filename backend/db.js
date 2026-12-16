/**
 * 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-07 | 大模型：Trae
 * MySQL 连接池配置
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

const wjl_pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'wjl_tencent_comic',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // MySQL 8.0 caching_sha2_password 兼容（课程作业本地环境）
  allowPublicKeyRetrieval: true
});

// 测试连接
wjl_pool.getConnection()
  .then(conn => {
    console.log('[wjl_db] MySQL connected successfully');
    conn.release();
  })
  .catch(err => {
    console.error('[wjl_db] MySQL connection failed:', err.message);
  });

module.exports = wjl_pool;
