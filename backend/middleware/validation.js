import { body, param, query } from 'express-validator';
import { validationResult } from 'express-validator';

// 验证结果处理中间件
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: '数据验证失败',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg,
        value: err.value
      }))
    });
  }
  
  next();
};

// 用户更新验证
export const validateUserUpdate = [
  body('username')
    .optional()
    .isLength({ min: 3, max: 30 })
    .withMessage('用户名长度应在3-30个字符之间'),
  
  body('email')
    .optional()
    .isEmail()
    .withMessage('请输入有效的邮箱地址'),
  
  body('phone')
    .optional()
    .isMobilePhone('zh-CN')
    .withMessage('请输入有效的手机号码'),
  
  body('university')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('学校名称长度应在2-50个字符之间'),
  
  body('major')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('专业名称长度应在2-50个字符之间'),
  
  body('hourlyRate')
    .optional()
    .isFloat({ min: 10, max: 1000 })
    .withMessage('时薪应在10-1000之间'),
  
  handleValidationErrors
];

// 分页验证
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('页码必须是大于0的整数'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('每页数量必须是1-100之间的整数'),
  
  handleValidationErrors
];

// 用户注册验证
export const validateRegister = [
  body('username')
    .isLength({ min: 2, max: 20 })
    .withMessage('用户名长度必须在2-20个字符之间')
    .matches(/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/)
    .withMessage('用户名只能包含字母、数字、下划线和中文字符'),
    
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址')
    .normalizeEmail(),
    
  body('password')
    .isLength({ min: 6 })
    .withMessage('密码长度至少6个字符')
    .matches(/^(?=.*[a-zA-Z])(?=.*\d)/)
    .withMessage('密码必须包含字母和数字'),
    
  body('role')
    .isIn(['student', 'tutor'])
    .withMessage('角色必须是student或tutor'),
    
  handleValidationErrors
];

// 用户登录验证
export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址'),
    
  body('password')
    .notEmpty()
    .withMessage('密码不能为空'),
    
  handleValidationErrors
];

// 家教信息验证
export const validateTutorProfile = [
  body('realName')
    .isLength({ min: 2, max: 20 })
    .withMessage('真实姓名长度必须在2-20个字符之间'),
    
  body('idCard')
    .matches(/^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/)
    .withMessage('请输入有效的身份证号码'),
    
  body('university')
    .notEmpty()
    .withMessage('毕业院校不能为空'),
    
  body('major')
    .notEmpty()
    .withMessage('专业不能为空'),
    
  body('teachingExperience')
    .isInt({ min: 0 })
    .withMessage('教学经验必须是大于等于0的整数'),
    
  body('subjects')
    .isArray({ min: 1 })
    .withMessage('至少选择一个教学科目'),
    
  body('subjects.*')
    .isIn(['数学', '英语', '语文', '物理', '化学', '生物', '历史', '地理', '政治', '其他'])
    .withMessage('科目选择无效'),
    
  body('hourlyRate')
    .isFloat({ min: 50, max: 500 })
    .withMessage('课时费必须在50-500元之间'),
    
  body('bio')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('个人简介长度不能超过1000个字符'),
    
  handleValidationErrors
];

// 预约验证
export const validateAppointment = [
  body('tutorId')
    .isMongoId()
    .withMessage('无效的家教ID'),
    
  body('subject')
    .notEmpty()
    .withMessage('科目不能为空'),
    
  body('startTime')
    .isISO8601()
    .withMessage('开始时间格式无效')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('开始时间必须大于当前时间');
      }
      return true;
    }),
    
  body('duration')
    .isInt({ min: 1, max: 8 })
    .withMessage('课时长度必须在1-8小时之间'),
    
  body('teachingMethod')
    .isIn(['线上', '线下'])
    .withMessage('教学方式必须是线上或线下'),
    
  handleValidationErrors
];

// 评价验证
export const validateReview = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('评分必须在1-5分之间'),
    
  body('content')
    .isLength({ min: 10, max: 500 })
    .withMessage('评价内容长度必须在10-500个字符之间'),
    
  body('appointmentId')
    .isMongoId()
    .withMessage('无效的预约ID'),
    
  handleValidationErrors
];

// 搜索验证
export const validateSearch = [
  query('q')
    .optional()
    .isLength({ max: 100 })
    .withMessage('搜索关键词长度不能超过100个字符'),
    
  query('subject')
    .optional()
    .isIn(['数学', '英语', '语文', '物理', '化学', '生物', '历史', '地理', '政治', '其他'])
    .withMessage('科目选择无效'),
    
  query('teachingMethod')
    .optional()
    .isIn(['线上', '线下'])
    .withMessage('教学方式必须是线上或线下'),
    
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('最低价格必须大于等于0'),
    
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('最高价格必须大于等于0'),
    
  query('university')
    .optional()
    .isLength({ max: 50 })
    .withMessage('学校名称长度不能超过50个字符'),
    
  handleValidationErrors
];

// 消息验证
export const validateMessage = [
  body('content')
    .isLength({ min: 1, max: 1000 })
    .withMessage('消息内容长度必须在1-1000个字符之间'),
    
  body('receiver')
    .isMongoId()
    .withMessage('接收者ID格式无效'),
    
  body('messageType')
    .optional()
    .isIn(['text', 'image', 'file'])
    .withMessage('消息类型必须是text、image或file'),
    
  handleValidationErrors
];

// 支付验证
export const validatePayment = [
  body('appointmentId')
    .isMongoId()
    .withMessage('预约ID格式无效'),
    
  body('paymentMethod')
    .isIn(['wechat', 'alipay', 'bank_card'])
    .withMessage('支付方式必须是wechat、alipay或bank_card'),
    
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('支付金额必须大于0'),
    
  handleValidationErrors
];