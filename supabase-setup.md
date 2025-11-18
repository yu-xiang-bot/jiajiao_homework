# Supabase 数据库部署指南

## 🚀 快速部署步骤

### 1. 登录 Supabase
访问：https://supabase.com/dashboard
- 登录您的账户
- 选择项目：`cchizxwbxotxrthyfoeg`

### 2. 执行 SQL 脚本

在 Supabase 控制台中：
1. 点击左侧菜单 "SQL Editor"
2. 点击 "New query"
3. 复制 `supabase/schema.sql` 中的所有内容
4. 粘贴到 SQL 编辑器中
5. 点击 "Run" 执行

### 3. 验证表创建

执行完成后，在左侧菜单点击 "Table Editor" 确认以下表已创建：
- ✅ users
- ✅ tutor_profiles  
- ✅ student_profiles
- ✅ appointments
- ✅ reviews
- ✅ messages
- ✅ conversations
- ✅ payments

### 4. 配置认证设置

在 "Authentication" > "Settings" 中：
1. 确保 "Enable email confirmations" 为开启状态
2. 配置邮件模板（可选）
3. 设置重定向 URL：`https://your-netlify-site.netlify.app/**`

### 5. 配置 RLS 策略

数据库脚本已包含 RLS (Row Level Security) 策略，确保：
- 用户只能访问自己的数据
- 家教资料对认证用户可见
- 消息只能被发送方和接收方查看

## 🔧 API 密钥信息

您的 Supabase 配置：
- **URL**: `https://cchizxwbxotxrthyfoeg.supabase.co`
- **Anon Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjaGl6eHdieG90eHJ0aHlmb2VnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyMTgzNTgsImV4cCI6MjA3Nzc5NDM1OH0.0QyO_kgI0Jje6nTRLUEcxgG5m6PZwMtARjEAeyQ1eDY`

## 🧪 测试数据库连接

数据库创建完成后，访问：
`http://localhost:3001`

尝试：
1. 注册新用户（学生/家教）
2. 登录系统
3. 测试基本功能

## 🚨 常见问题

### 问题1: SQL 执行失败
- 检查 SQL 语法错误
- 确保没有表名冲突
- 逐段执行大型 SQL 脚本

### 问题2: 权限错误
- 确保您的 Supabase 账户有管理员权限
- 检查 RLS 策略配置

### 问题3: 连接超时
- 检查 API 密钥是否正确
- 验证网络连接
- 确认项目 ID 正确

## ✅ 完成标志

当您看到以下情况时，表示部署成功：
- [ ] 所有表创建成功
- [ ] RLS 策略生效
- [ ] 可以注册新用户
- [ ] 登录功能正常
- [ ] 页面加载无错误

---

**完成数据库配置后，您的家教平台就完全可以使用了！**