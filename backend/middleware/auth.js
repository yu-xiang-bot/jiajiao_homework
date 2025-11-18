import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// JWT认证中间件
export const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: '访问被拒绝，请提供有效的token'
      });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        status: 'error',
        message: '用户不存在或账户已被禁用'
      });
    }
    
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        message: 'Token已过期，请重新登录'
      });
    }
    
    return res.status(401).json({
      status: 'error',
      message: '无效的token'
    });
  }
};

// 角色权限验证中间件
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: '您没有权限执行此操作'
      });
    }
    next();
  };
};

// 验证用户是否已验证身份
export const requireVerification = (req, res, next) => {
  if (!req.user.isVerified) {
    return res.status(403).json({
      status: 'error',
      message: '请先完成身份验证'
    });
  }
  next();
};

// 验证家教身份
export const requireTutor = (req, res, next) => {
  if (req.user.role !== 'tutor') {
    return res.status(403).json({
      status: 'error',
      message: '只有家教用户才能执行此操作'
    });
  }
  
  if (!req.user.tutorProfile?.isActive) {
    return res.status(403).json({
      status: 'error',
      message: '您的家教账号尚未激活'
    });
  }
  
  next();
};

// 验证学生身份
export const requireStudent = (req, res, next) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      status: 'error',
      message: '只有学生/家长用户才能执行此操作'
    });
  }
  next();
};

// 生成JWT Token
export const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};