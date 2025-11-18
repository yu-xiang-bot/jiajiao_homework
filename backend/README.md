# 家教平台后端 API

基于 Node.js + Express + MongoDB 的家教平台后端服务。

## 功能特性

### 用户认证系统
- JWT Token 认证
- 用户注册/登录
- 密码加密存储
- 角色管理（学生/家教/管理员）

### 家教管理
- 家教资料创建和编辑
- 多科目支持
- 教学经验管理
- 证书上传和验证
- 家教状态管理（接单/暂停）

### 预约系统
- 智能时间冲突检测
- 多状态管理（待处理/已接受/已确认/进行中/已完成/已取消）
- 预约提醒功能
- 取消和退款流程

### 支付系统
- 多支付方式支持（微信/支付宝/银行卡）
- 支付状态跟踪
- 退款申请和管理
- 收入统计

### 评价系统
- 5星评价机制
- 匿名评价选项
- 评价回复功能
- 评价审核机制

### 实时沟通
- WebSocket 实时消息
- 预约相关消息
- 未读消息统计
- 消息历史记录

### 搜索功能
- 高级搜索筛选
- 热门关键词推荐
- 搜索建议
- 分页和排序

### 数据分析
- 平台运营统计
- 业务趋势分析
- 热门科目分析
- 家教表现评估

## 技术栈

- **运行时**: Node.js 16+
- **框架**: Express.js
- **数据库**: MongoDB
- **认证**: JWT
- **安全**: Helmet, CORS, Rate Limiting
- **开发**: ESLint, Prettier

## 快速开始

### 环境要求

- Node.js 16+ 
- MongoDB 4.4+
- npm 或 yarn

### 安装依赖

```bash
cd backend
npm install
```

### 环境配置

复制环境变量文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置数据库连接等：

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tutor-platform
JWT_SECRET=your-jwt-secret-key
CLIENT_URL=http://localhost:3000
```

### 启动服务

```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

## API 文档

### 认证相关

#### 用户注册
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "user123",
  "email": "user@example.com",
  "password": "password123",
  "role": "student"
}
```

#### 用户登录
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### 家教相关

#### 获取家教列表
```http
GET /api/tutors?page=1&limit=10&subject=数学&minRating=4
```

#### 创建家教资料
```http
PUT /api/tutors/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "realName": "张三",
  "university": "清华大学",
  "subjects": ["数学", "物理"],
  "hourlyRate": 100
}
```

### 预约相关

#### 创建预约
```http
POST /api/appointments
Authorization: Bearer <token>
Content-Type: application/json

{
  "tutorId": "507f1f77bcf86cd799439011",
  "subject": "数学",
  "startTime": "2024-01-20T14:00:00Z",
  "duration": 2
}
```

### 支付相关

#### 创建支付订单
```http
POST /api/payments
Authorization: Bearer <token>
Content-Type: application/json

{
  "appointmentId": "507f1f77bcf86cd799439011",
  "paymentMethod": "wechat"
}
```

## 数据库设计

### 用户表 (User)
- 基本信息：用户名、邮箱、密码、头像
- 角色管理：学生/家教/管理员
- 家教资料：科目、教学经验、时薪等
- 统计信息：评分、预约数、学生数

### 预约表 (Appointment)
- 关联信息：学生、家教
- 课程信息：科目、时间、时长、地点
- 状态管理：待处理、已接受、已确认、进行中、已完成、已取消
- 支付信息：金额、支付状态

### 支付表 (Payment)
- 订单信息：预约、金额、支付方式
- 状态跟踪：待支付、已支付、已退款、已取消
- 退款管理：退款申请、审批流程

### 评价表 (Review)
- 评价内容：评分、文字评价、标签
- 关联信息：预约、学生、家教
- 状态管理：待审核、已通过、已拒绝
- 回复功能：家教回复

### 消息表 (Message)
- 发送信息：发送者、接收者、内容、类型
- 状态管理：已读/未读
- 关联信息：预约相关的消息

## 项目结构

```
backend/
├── models/           # 数据模型
│   ├── User.js       # 用户模型
│   ├── Appointment.js # 预约模型
│   ├── Review.js     # 评价模型
│   ├── Message.js    # 消息模型
│   └── Payment.js    # 支付模型
├── routes/           # API路由
│   ├── auth.js       # 认证路由
│   ├── users.js      # 用户路由
│   ├── tutors.js     # 家教路由
│   ├── appointments.js # 预约路由
│   ├── reviews.js    # 评价路由
│   ├── messages.js   # 消息路由
│   ├── payments.js   # 支付路由
│   ├── search.js     # 搜索路由
│   └── analytics.js  # 分析路由
├── middleware/       # 中间件
│   ├── auth.js       # 认证中间件
│   ├── validation.js # 验证中间件
│   ├── errorHandler.js # 错误处理
│   └── logger.js     # 日志中间件
├── utils/            # 工具函数
│   └── notification.js # 通知服务
├── server.js         # 服务器入口
├── package.json      # 项目配置
└── README.md         # 项目说明
```

## 开发指南

### 添加新API

1. 在 `routes/` 目录下创建新的路由文件
2. 在 `server.js` 中注册路由
3. 如果需要新的数据模型，在 `models/` 目录下创建

### 添加中间件

1. 在 `middleware/` 目录下创建中间件
2. 在路由中引用或全局注册

### 数据库操作

所有数据库操作使用 Mongoose 模型：

```javascript
import User from '../models/User.js';

// 查询用户
const user = await User.findById(userId);

// 更新用户
await User.findByIdAndUpdate(userId, updateData);
```

## 部署

### Docker 部署

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### 环境变量配置

生产环境需要配置以下环境变量：

```env
NODE_ENV=production
MONGODB_URI=mongodb://production-db/tutor-platform
JWT_SECRET=strong-production-secret
CLIENT_URL=https://your-frontend-domain.com
```

## 性能优化

- 数据库索引优化
- API 响应缓存
- 图片压缩和CDN
- 负载均衡配置

## 安全考虑

- 密码加密存储
- JWT Token 过期时间
- API 速率限制
- SQL 注入防护
- XSS 攻击防护
- CORS 配置

## 许可证

MIT License