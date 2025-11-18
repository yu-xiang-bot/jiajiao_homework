# 家教帮 - 在线家教预约平台

使用 Supabase 和 Netlify 构建的现代化家教预约平台。

## 功能特性

- ✅ 用户认证（登录/注册）
- ✅ 家教列表和筛选
- ✅ 预约管理系统
- ✅ 实时消息交流
- ✅ 个人资料管理
- ✅ 响应式设计

## 技术栈

- **前端**: React 18 + TypeScript + Vite
- **UI**: Tailwind CSS + Lucide Icons
- **后端**: Supabase (数据库 + 认证)
- **部署**: Netlify
- **状态管理**: React Context
- **表单处理**: React Hook Form + Zod
- **通知**: Sonner

## 项目结构

```
src/
├── components/          # 可复用组件
│   ├── Layout.tsx      # 主布局组件
│   └── LoadingSpinner.tsx
├── contexts/           # React Context
│   └── AuthContext.tsx
├── lib/               # 工具库
│   └── supabase.ts    # Supabase 客户端配置
├── pages/             # 页面组件
│   ├── Home.tsx       # 首页
│   ├── Login.tsx      # 登录页
│   ├── Register.tsx   # 注册页
│   ├── Tutors.tsx     # 家教列表
│   ├── TutorDetail.tsx # 家教详情
│   ├── Dashboard.tsx  # 控制台
│   ├── Appointments.tsx # 预约管理
│   ├── Messages.tsx   # 消息中心
│   └── Profile.tsx    # 个人资料
└── App.tsx           # 应用主组件
```

## 数据库设计

### 表结构

1. **users** - 用户基本信息
2. **tutor_profiles** - 家教资料信息
3. **appointments** - 预约记录
4. **reviews** - 评价系统
5. **messages** - 消息交流

详细表结构请查看 `supabase/schema.sql`

## 本地开发

### 环境要求

- Node.js 18+
- npm 或 pnpm

### 安装依赖

\`\`\`bash
npm install
# 或
pnpm install
\`\`\`

### 环境配置

1. 复制环境变量模板：
\`\`\`bash
cp .env.example .env
\`\`\`

2. 在 Supabase 创建项目并获取配置信息
3. 更新 `.env` 文件中的配置：
\`\`\`env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
\`\`\`

### 启动开发服务器

\`\`\`bash
npm run dev
# 或
pnpm dev
\`\`\`

应用将在 `http://localhost:5173` 启动

## 数据库设置

1. 在 Supabase 项目中执行 `supabase/schema.sql` 中的 SQL 语句
2. 设置必要的 RLS (Row Level Security) 策略
3. 配置认证设置

## 部署

### Netlify 部署

1. 将代码推送到 GitHub 仓库
2. 在 Netlify 中连接 GitHub 仓库
3. 配置环境变量：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. 部署设置会自动使用 `netlify.toml` 配置

### 手动部署

\`\`\`bash
npm run build
\`\`\`

生成的 `dist` 文件夹可以部署到任何静态托管服务。

## 主要页面

1. **首页** (`/`) - 平台介绍和快速导航
2. **家教列表** (`/tutors`) - 浏览和筛选家教
3. **家教详情** (`/tutors/:id`) - 查看家教详细信息和评价
4. **登录** (`/login`) - 用户登录
5. **注册** (`/register`) - 新用户注册
6. **控制台** (`/dashboard`) - 个人数据统计和快速操作
7. **预约管理** (`/appointments`) - 管理预约记录
8. **消息中心** (`/messages`) - 实时消息交流
9. **个人资料** (`/profile`) - 管理个人信息

## API 集成

项目使用 Supabase 提供的以下服务：

- **认证**: 用户注册、登录、密码重置
- **数据库**: PostgreSQL 数据存储
- **实时功能**: WebSocket 连接用于实时更新
- **文件存储**: 用户头像等文件存储（可选）

## 开发注意事项

1. 所有 API 调用通过 `src/lib/supabase.ts` 中的封装函数进行
2. 认证状态通过 `AuthContext` 全局管理
3. 表单验证使用 Zod schema 确保类型安全
4. 所有异步操作都有错误处理和用户提示
5. 响应式设计确保移动端体验

## 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 许可证

MIT License