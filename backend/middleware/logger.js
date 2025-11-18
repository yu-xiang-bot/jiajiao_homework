import moment from 'moment';

// 自定义日志中间件
export const logger = (req, res, next) => {
  const start = Date.now();
  
  // 请求信息
  const logInfo = {
    timestamp: moment().format('YYYY-MM-DD HH:mm:ss'),
    method: req.method,
    url: req.originalUrl,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent'),
    userId: req.user?._id || 'anonymous',
    query: Object.keys(req.query).length > 0 ? req.query : undefined,
    body: req.method !== 'GET' ? req.body : undefined
  };
  
  // 响应信息
  res.on('finish', () => {
    const duration = Date.now() - start;
    logInfo.statusCode = res.statusCode;
    logInfo.duration = `${duration}ms`;
    
    // 根据状态码决定日志级别
    if (res.statusCode >= 400) {
      console.error('❌ 请求失败:', JSON.stringify(logInfo, null, 2));
    } else {
      console.log('✅ 请求成功:', JSON.stringify(logInfo, null, 2));
    }
  });
  
  next();
};

// 错误日志中间件
export const errorLogger = (error, req, res, next) => {
  const errorLog = {
    timestamp: moment().format('YYYY-MM-DD HH:mm:ss'),
    method: req.method,
    url: req.originalUrl,
    ip: req.ip || req.connection.remoteAddress,
    userId: req.user?._id || 'anonymous',
    errorName: error.name,
    errorMessage: error.message,
    errorStack: process.env.NODE_ENV === 'development' ? error.stack : undefined
  };
  
  console.error('💥 服务器错误:', JSON.stringify(errorLog, null, 2));
  next(error);
};