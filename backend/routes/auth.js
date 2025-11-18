import express from 'express';
import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';
import { validateRegister, validateLogin } from '../middleware/validation.js';

const router = express.Router();

// 用户注册
router.post('/register', validateRegister, async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    
    // 检查用户是否已存在
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });
    
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: '用户名或邮箱已被注册'
      });
    }
    
    // 创建新用户
    const user = new User({
      username,
      email,
      password,
      role
    });
    
    await user.save();
    
    // 生成token
    const token = generateToken(user._id);
    
    res.status(201).json({
      status: 'success',
      message: '注册成功',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          avatar: user.avatar,
          createdAt: user.createdAt
        },
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '注册失败，请稍后重试'
    });
  }
});

// 用户登录
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 查找用户（包含密码字段）
    const user = await User.findOne({ email }).select('+password');
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        status: 'error',
        message: '用户不存在或账户已被禁用'
      });
    }
    
    // 验证密码
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: '密码错误'
      });
    }
    
    // 更新最后登录时间
    user.lastLoginAt = new Date();
    await user.save();
    
    // 生成token
    const token = generateToken(user._id);
    
    res.json({
      status: 'success',
      message: '登录成功',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          avatar: user.avatar,
          verificationLevel: user.verificationLevel,
          createdAt: user.createdAt
        },
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '登录失败，请稍后重试'
    });
  }
});

// 获取当前用户信息
router.get('/me', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: '请提供有效的token'
      });
    }
    
    const jwt = await import('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: '用户不存在'
      });
    }
    
    res.json({
      status: 'success',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          avatar: user.avatar,
          verificationLevel: user.verificationLevel,
          tutorProfile: user.tutorProfile,
          studentProfile: user.studentProfile,
          stats: user.stats,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        message: 'Token已过期，请重新登录'
      });
    }
    
    res.status(401).json({
      status: 'error',
      message: '无效的token'
    });
  }
});

// 刷新token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(400).json({
        status: 'error',
        message: '请提供refresh token'
      });
    }
    
    const jwt = await import('jsonwebtoken');
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: '用户不存在'
      });
    }
    
    const newToken = generateToken(user._id);
    
    res.json({
      status: 'success',
      data: {
        token: newToken
      }
    });
  } catch (error) {
    res.status(401).json({
      status: 'error',
      message: '无效的refresh token'
    });
  }
});

// 发送验证邮件
router.post('/send-verification', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        status: 'error',
        message: '请提供邮箱地址'
      });
    }
    
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: '用户不存在'
      });
    }
    
    if (user.isVerified) {
      return res.status(400).json({
        status: 'error',
        message: '用户已通过验证'
      });
    }
    
    // 在实际项目中这里会发送验证邮件
    // const verificationCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    res.json({
      status: 'success',
      message: '验证邮件已发送'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '发送验证邮件失败'
    });
  }
});

// 重置密码请求
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({
        status: 'error',
        message: '请提供邮箱地址'
      });
    }
    
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: '用户不存在'
      });
    }
    
    // 在实际项目中这里会发送密码重置邮件
    
    res.json({
      status: 'success',
      message: '密码重置邮件已发送，请查收'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '发送重置邮件失败'
    });
  }
});

// 重置密码
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    if (!token || !newPassword) {
      return res.status(400).json({
        status: 'error',
        message: '请提供重置token和新密码'
      });
    }
    
    // 在实际项目中这里会验证重置token
    
    const jwt = await import('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_RESET_SECRET || process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: '用户不存在'
      });
    }
    
    user.password = newPassword;
    await user.save();
    
    res.json({
      status: 'success',
      message: '密码重置成功'
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: '密码重置失败，请检查重置链接是否有效'
    });
  }
});

export default router;