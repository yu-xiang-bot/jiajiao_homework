// 全局错误处理中间件
export const errorHandler = (error, req, res, next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || '服务器内部错误';
  
  // MongoDB错误处理
  if (error.name === 'CastError') {
    statusCode = 400;
    message = '无效的资源ID格式';
  }
  
  if (error.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(error.errors).map(err => err.message);
    message = `数据验证失败: ${errors.join(', ')}`;
  }
  
  if (error.code === 11000) {
    statusCode = 400;
    const field = Object.keys(error.keyValue)[0];
    message = `${field}已存在，请使用其他值`;
  }
  
  // JWT错误
  if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = '无效的token';
  }
  
  if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'token已过期';
  }
  
  // 文件上传错误
  if (error.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = '文件大小超过限制';
  }
  
  if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    statusCode = 400;
    message = '文件类型不支持';
  }
  
  // 响应错误信息
  res.status(statusCode).json({
    status: 'error',
    message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
      error: error.name
    })
  });
};