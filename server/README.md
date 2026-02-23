# 登录后端（阶段 1：单用户 + JWT）

## 启动

```bash
cd server
cp .env.example .env
# 编辑 .env：设置 ADMIN_USERNAME、ADMIN_PASSWORD、JWT_SECRET
npm install
npm start
```

浏览器访问 **http://localhost:3000**。定稿、讨论中页面会先校验登录，未登录跳转到登录页。

## 接口

- **POST /api/login**  
  Body: `{ "username", "password" }`  
  成功：200 + `{ ok, token, username }`，并 Set-Cookie(token)  
  失败：401

- **GET /api/me**  
  Header: `Authorization: Bearer <token>` 或 Cookie  
  成功：200 + `{ ok, username }`  
  失败：401

- **POST /api/logout**  
  清除 Cookie，200

## 环境变量

| 变量 | 说明 |
|------|------|
| ADMIN_USERNAME | 账号，默认 admin |
| ADMIN_PASSWORD | 密码（明文，开发用） |
| ADMIN_PASSWORD_HASH | 密码 bcrypt 哈希（与 ADMIN_PASSWORD 二选一，生产建议用哈希） |
| JWT_SECRET | 签发 JWT 的密钥，必填 |
| PORT | 端口，默认 3000 |
