-- 更新管理员密码为 bcrypt 加密
USE wjl_tencent_comic;
UPDATE wjl_user SET password='$2b$10$W2.Z47RIAzaj1oiBMnyHsuFfGakjB04INUVkKMEoevg0BFgfXpswK' WHERE username='wujunlong';
