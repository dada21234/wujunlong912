# wjl_interface.md — 接口文档

> 姓名：吴君龙 | 学号：24001010912 | 时间：2026-12-07 | 大模型：Trae
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，code=0 成功，非 0 失败。

---

## 1. GET /api/health — 健康检查

- **方法**：GET
- **请求参数**：无
- **响应示例**：
```json
{ "code": 0, "msg": "wjl server running", "data": { "port": "8912" } }
```
- **修改时间**：2026-12-07

---

## 2. GET /api/comic/list — 漫画列表（分页+分类筛选）

- **方法**：GET
- **请求参数**：
  - `page`（可选，默认 1）：页码
  - `size`（可选，默认 10）：每页条数
  - `category_id`（可选）：分类 ID 筛选
- **请求示例**：`GET /api/comic/list?page=1&size=3&category_id=3`
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 10,
    "page": 1,
    "size": 3,
    "list": [
      {
        "id": 4,
        "title": "魔道祖师",
        "cover": "/images/modao.jpg",
        "author": "墨香铜臭",
        "category_id": 8,
        "description": "...",
        "status": 2,
        "score": "9.6",
        "views": 1500000,
        "chapter_count": 100,
        "category_name": "古风"
      }
    ]
  }
}
```
- **修改时间**：2026-12-07

---

## 3. GET /api/comic/detail — 漫画详情

- **方法**：GET
- **请求参数**：
  - `id`（必填）：漫画 ID
- **请求示例**：`GET /api/comic/detail?id=1`
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": 1,
    "title": "斗罗大陆",
    "cover": "/images/douluo.jpg",
    "author": "唐家三少",
    "category_id": 3,
    "description": "...",
    "status": 1,
    "score": "9.5",
    "views": 1200001,
    "chapter_count": 300,
    "category_name": "玄幻"
  }
}
```
- **修改时间**：2026-12-07

---

## 4. GET /api/comic/search — 漫画搜索

- **方法**：GET
- **请求参数**：
  - `kw`（可选，默认空）：关键词（匹配标题或作者）
  - `page`（可选，默认 1）：页码
  - `size`（可选，默认 10）：每页条数
- **请求示例**：`GET /api/comic/search?kw=斗罗&page=1&size=5`
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "total": 1,
    "page": 1,
    "size": 5,
    "list": [ { "id": 1, "title": "斗罗大陆", "author": "唐家三少" } ]
  }
}
```
- **修改时间**：2026-12-07

---

## 5. GET /api/comic/rank — 排行榜

- **方法**：GET
- **请求参数**：无（返回阅读量 Top 10）
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    { "id": 4, "title": "魔道祖师", "author": "墨香铜臭", "score": "9.6", "views": 1500000 }
  ]
}
```
- **修改时间**：2026-12-07

---

## 6. GET /api/category/list — 分类列表

- **方法**：GET
- **请求参数**：无（返回全部分类，按 sort 升序）
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    { "id": 1, "name": "热血", "sort": 1 },
    { "id": 2, "name": "恋爱", "sort": 2 }
  ]
}
```
- **修改时间**：2026-12-07

---

## 7. GET /api/comment/list — 评论列表

- **方法**：GET
- **请求参数**：
  - `comic_id`（必填）：漫画 ID
- **请求示例**：`GET /api/comment/list?comic_id=1`
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    {
      "id": 1,
      "content": "唐三太帅了！支持斗罗大陆！",
      "created_at": "2026-12-07T06:44:42.000Z",
      "username": "wujunlong",
      "nickname": "龙哥",
      "avatar": "/images/default_avatar.png"
    }
  ]
}
```
- **修改时间**：2026-12-07

---

## 8. POST /api/comment/add — 发表评论（需登录）

- **方法**：POST
- **鉴权**：需 Header `Authorization: Bearer <token>`
- **请求参数**（JSON body）：
  - `comic_id`（必填）：漫画 ID
  - `content`（必填）：评论内容
  - （user_id 从 token 自动解析，无需前端传）
- **请求示例**：
```json
{ "comic_id": 1, "content": "测试评论" }
```
- **响应示例**：
```json
{ "code": 0, "msg": "评论成功", "data": { "id": 14, "comic_id": 1, "user_id": 9, "content": "测试评论" } }
```
- **错误响应**：`401` 未登录 / token 无效
- **修改时间**：2026-12-07

---

## 9. GET /api/shelf/list — 书架列表（需登录）

- **方法**：GET
- **鉴权**：需 Header `Authorization: Bearer <token>`
- **请求参数**：无（user_id 从 token 解析）
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    {
      "shelf_id": 1,
      "last_chapter": 150,
      "updated_at": "2026-12-07T06:44:42.000Z",
      "comic_id": 1,
      "title": "斗罗大陆",
      "cover": "/images/douluo.jpg",
      "author": "唐家三少",
      "status": 1,
      "chapter_count": 300
    }
  ]
}
```
- **错误响应**：`401` 未登录
- **修改时间**：2026-12-07

---

## 10. POST /api/shelf/add — 加入书架（需登录）

- **方法**：POST
- **鉴权**：需 Header `Authorization: Bearer <token>`
- **请求参数**（JSON body）：
  - `comic_id`（必填）：漫画 ID
  - `last_chapter`（可选，默认 1）：最近阅读章节
  - （user_id 从 token 自动解析）
- **请求示例**：
```json
{ "comic_id": 2, "last_chapter": 100 }
```
- **响应示例**：
```json
{ "code": 0, "msg": "已加入书架", "data": { "user_id": 9, "comic_id": 2 } }
```
- **错误响应**：`401` 未登录
- **修改时间**：2026-12-07

---

## 11. DELETE /api/shelf/delete — 移除书架（需登录）

- **方法**：DELETE
- **鉴权**：需 Header `Authorization: Bearer <token>`
- **请求参数**：
  - `comic_id`（必填）：漫画 ID
  - （user_id 从 token 自动解析）
- **请求示例**：`DELETE /api/shelf/delete?comic_id=2`
- **响应示例**：
```json
{ "code": 0, "msg": "已移除", "data": null }
```
- **错误响应**：`401` 未登录
- **修改时间**：2026-12-07

---

## 12. POST /api/user/register — 用户注册

- **方法**：POST
- **请求参数**（JSON body）：
  - `username`（必填，3-20 位）：用户名
  - `password`（必填，至少 6 位）：密码
  - `nickname`（可选）：昵称
  - `phone`（可选）：手机号
- **请求示例**：
```json
{ "username": "wujunlong_test", "password": "123456", "nickname": "测试用户", "phone": "13900000000" }
```
- **响应示例**：
```json
{ "code": 0, "msg": "注册成功", "data": { "id": 9, "username": "wujunlong_test", "nickname": "测试用户" } }
```
- **错误响应**：`409` 用户名已被注册
- **修改时间**：2026-12-07

---

## 13. POST /api/user/login — 用户登录（需图形验证码）

- **方法**：POST
- **请求参数**（JSON body）：
  - `username`（必填）：用户名
  - `password`（必填）：密码
  - `captchaId`（必填）：验证码 ID（从 `/api/captcha/generate` 获取）
  - `captchaText`（必填）：用户输入的验证码
- **请求示例**：
```json
{ "username": "wujunlong_test", "password": "123456", "captchaId": "wjl_1796881091068_tifven", "captchaText": "a3b2" }
```
- **响应示例**：
```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 9,
      "username": "wujunlong_test",
      "nickname": "测试用户",
      "avatar": "/images/default_avatar.png",
      "is_vip": 0
    }
  }
}
```
- **错误响应**：`400` 请输入图形验证码 / 验证码错误或已过期 / `404` 用户不存在 / `401` 密码错误
- **修改时间**：2026-12-10

---

## 14. GET /api/user/profile — 获取个人信息（需登录）

- **方法**：GET
- **请求参数**：无（通过 Header 携带 token）
- **请求头示例**：`Authorization: Bearer <token>`
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": 9,
    "username": "wujunlong_test",
    "nickname": "测试用户",
    "avatar": "/images/default_avatar.png",
    "phone": "13900000000",
    "is_vip": 0,
    "vip_expire_at": null,
    "created_at": "2026-12-07T06:53:06.000Z"
  }
}
```
- **错误响应**：`401` 未登录 / token 无效或过期
- **修改时间**：2026-12-07

---

## 15. GET /api/captcha/generate — 生成图形验证码

- **方法**：GET
- **请求参数**：无
- **响应示例**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "captchaId": "wjl_1796881091068_tifven",
    "svg": "<svg xmlns='http://www.w3.org/2000/svg' width='150' height='50'>...</svg>"
  }
}
```
- **说明**：
  - 返回 SVG 字符串，前端直接 `innerHTML` 渲染
  - captchaId 5 分钟内有效，一次性使用
  - 字符不区分大小写（后端统一转小写）
- **修改时间**：2026-12-10
