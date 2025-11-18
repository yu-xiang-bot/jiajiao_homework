import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import dotenv from 'dotenv';

// 导入中间件
import { errorHandler } from './middleware/errorHandler.js';
import { logger, errorLogger } from './middleware/logger.js';

// 导入路由
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import tutorRoutes from './routes/tutors.js';
import appointmentRoutes from './routes/appointments.js';
import reviewRoutes from './routes/reviews.js';
import messageRoutes from './routes/messages.js';
import paymentRoutes from './routes/payments.js';
import searchRoutes from './routes/search.js';
import analyticsRoutes from './routes/analytics.js';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// 安全中间件
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS配置
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

// 速率限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 1000, // 限制每个IP在15分钟内最多1000次请求
  message: {
    status: 'error',
    message: '请求过于频繁，请稍后再试'
  }
});
app.use(limiter);

// 压缩中间件
app.use(compression());

// 解析JSON和URL编码数据
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 日志中间件
app.use(logger);

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({
    status: 'success',
    message: '服务运行正常',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tutors', tutorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/analytics', analyticsRoutes);

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: '接口不存在'
  });
});

// 全局错误处理
app.use(errorHandler);

// 数据库连接
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tutor-platform';
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB连接成功');
    
    // 监听数据库连接错误
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB连接错误:', err);
    });
    
    // 监听数据库断开连接
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB连接断开');
    });
    
  } catch (error) {
    console.error('❌ MongoDB连接失败:', error);
    process.exit(1);
  }
};

// 优雅关闭
const gracefulShutdown = () => {
  console.log('🔄 正在关闭服务器...');
  
  // 关闭数据库连接
  mongoose.connection.close(false, () => {
    console.log('✅ MongoDB连接已关闭');
    process.exit(0);
  });
  
  // 如果10秒后还未关闭，强制退出
  setTimeout(() => {
    console.error('❌ 强制关闭服务器');
    process.exit(1);
  }, 10000);
};

// 监听退出信号
process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

// 启动服务器
const startServer = async () => {
  try {
    // 连接数据库
    await connectDB();
    
    // 启动HTTP服务器
    const server = app.listen(PORT, () => {
      console.log(`🚀 服务器运行在端口 ${PORT}`);
      console.log(`📊 环境: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 API地址: http://localhost:${PORT}/api`);
    });
    
    // 服务器错误处理
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ 端口 ${PORT} 已被占用`);
      } else {
        console.error('❌ 服务器启动失败:', error);
      }
      process.exit(1);
    });
    
    // 设置服务器超时
    server.setTimeout(10 * 60 * 1000); // 10分钟超时
    
    // 处理未捕获的异常
    process.on('uncaughtException', (error) => {
      console.error('💥 未捕获的异常:', error);
      gracefulShutdown();
    });
    
    process.on('unhandledRejection', (reason, promise) => {
      console.error('💥 未处理的Promise拒绝:', reason);
      gracefulShutdown();
    });
    
  } catch (error) {
    console.error('❌ 服务器启动失败:', error);
    process.exit(1);
  }
};

// Socket.io集成（可选）
const initializeSocketIO = (server) => {
  const io = require('socket.io')(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      methods: ['GET', 'POST']
    }
  });
  
  // 用户连接映射
  const userConnections = new Map();
  
  io.on('connection', (socket) => {
    console.log('🔌 用户连接:', socket.id);
    
    // 用户认证
    socket.on('authenticate', (userId) => {
      userConnections.set(userId, socket.id);
      socket.join(userId);
      console.log(`✅ 用户 ${userId} 已认证`);
    });
    
    // 实时消息
    socket.on('send_message', async (data) => {
      try {
        const { receiverId, content } = data;
        
        // 保存消息到数据库
        const Message = mongoose.model('Message');
        const message = new Message({
          sender: socket.userId,
          receiver: receiverId,
          content,
          type: 'text'
        });
        
        await message.save();
        
        // 发送给接收者
        const receiverSocketId = userConnections.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('new_message', {
            message,
            sender: socket.userId
          });
        }
        
      } catch (error) {
        console.error('发送消息错误:', error);
        socket.emit('message_error', { error: '发送失败' });
      }
    });
    
    // 预约状态更新通知
    socket.on('appointment_update', (data) => {
      const { appointmentId, status, userId } = data;
      
      const userSocketId = userConnections.get(userId);
      if (userSocketId) {
        io.to(userSocketId).emit('appointment_updated', {
          appointmentId,
          status
        });
      }
    });
    
    // 断开连接
    socket.on('disconnect', () => {
      console.log('🔌 用户断开连接:', socket.id);
      
      // 从连接映射中移除
      for (const [userId, socketId] of userConnections.entries()) {
        if (socketId === socket.id) {
          userConnections.delete(userId);
          break;
        }
      }
    });
  });
  
  // 将io实例设为全局，供其他模块使用
  global.io = io;
  
  return io;
};

// 启动应用
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;