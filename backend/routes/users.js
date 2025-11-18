import express from 'express';
import User from '../models/User.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validateUserUpdate, validatePagination } from '../middleware/validation.js';

const router = express.Router();

// 获取当前用户信息
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('tutorProfile.certificates');
    
    res.json({
      status: 'success',
      data: {
        user
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取用户信息失败'
    });
  }
});

// 更新用户信息
router.put('/me', authenticate, validateUserUpdate, async (req, res) => {
  try {
    const {
      username,
      email,
      phone,
      avatar,
      bio,
      location,
      notificationSettings
    } = req.body;
    
    // 构建更新对象
    const updateData = {
      ...(username && { username }),
      ...(email && { email }),
      ...(phone && { phone }),
      ...(avatar && { avatar }),
      ...(bio && { bio }),
      ...(location && { location }),
      ...(notificationSettings && { notificationSettings })
    };
    
    // 检查用户名是否已被使用
    if (username) {
      const existingUser = await User.findOne({
        username,
        _id: { $ne: req.user._id }
      });
      
      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: '用户名已被使用'
        });
      }
    }
    
    // 检查邮箱是否已被使用
    if (email) {
      const existingUser = await User.findOne({
        email,
        _id: { $ne: req.user._id }
      });
      
      if (existingUser) {
        return res.status(400).json({
          status: 'error',
          message: '邮箱已被使用'
        });
      }
    }
    
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    
    res.json({
      status: 'success',
      message: '用户信息更新成功',
      data: {
        user: updatedUser
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '更新用户信息失败'
    });
  }
});

// 更改密码
router.patch('/password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        status: 'error',
        message: '当前密码和新密码不能为空'
      });
    }
    
    // 验证当前密码
    const user = await User.findById(req.user._id).select('+password');
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        status: 'error',
        message: '当前密码错误'
      });
    }
    
    // 更新密码
    user.password = newPassword;
    await user.save();
    
    res.json({
      status: 'success',
      message: '密码修改成功'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '修改密码失败'
    });
  }
});

// 切换用户角色（学生/家教）
router.patch('/role', authenticate, async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['student', 'tutor'].includes(role)) {
      return res.status(400).json({
        status: 'error',
        message: '角色不合法'
      });
    }
    
    const user = await User.findById(req.user._id);
    
    // 如果切换到家教，确保有家教资料
    if (role === 'tutor' && !user.tutorProfile) {
      user.tutorProfile = {
        isActive: false,
        subjects: [],
        teachingMethod: [],
        availableTimes: []
      };
    }
    
    user.role = role;
    await user.save();
    
    res.json({
      status: 'success',
      message: `已切换为${role === 'tutor' ? '家教' : '学生'}角色`,
      data: {
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '切换角色失败'
    });
  }
});

// 获取用户通知列表
router.get('/notifications', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly } = req.query;
    
    const user = await User.findById(req.user._id).select('notifications');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: '用户不存在'
      });
    }
    
    // 过滤通知
    let notifications = user.notifications.filter(n => n.isActive);
    
    if (unreadOnly) {
      notifications = notifications.filter(n => !n.isRead);
    }
    
    // 排序和分页
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    const startIndex = (page - 1) * limit;
    const paginatedNotifications = notifications.slice(startIndex, startIndex + limit);
    
    res.json({
      status: 'success',
      data: {
        notifications: paginatedNotifications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: notifications.length,
          pages: Math.ceil(notifications.length / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取通知失败'
    });
  }
});

// 标记通知为已读
router.patch('/notifications/read', authenticate, async (req, res) => {
  try {
    const { notificationIds } = req.body;
    
    if (!notificationIds || !Array.isArray(notificationIds)) {
      return res.status(400).json({
        status: 'error',
        message: '通知ID列表不能为空'
      });
    }
    
    await User.findByIdAndUpdate(req.user._id, {
      $set: {
        'notifications.$[elem].isRead': true
      }
    }, {
      arrayFilters: [
        { 'elem._id': { $in: notificationIds } }
      ]
    });
    
    res.json({
      status: 'success',
      message: '通知已标记为已读'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '标记通知失败'
    });
  }
});

// 删除通知
router.delete('/notifications/:notificationId', authenticate, async (req, res) => {
  try {
    const { notificationId } = req.params;
    
    await User.findByIdAndUpdate(req.user._id, {
      $pull: {
        notifications: { _id: notificationId }
      }
    });
    
    res.json({
      status: 'success',
      message: '通知删除成功'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '删除通知失败'
    });
  }
});

// 获取用户统计信息
router.get('/stats', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // 获取预约统计
    const Appointment = mongoose.model('Appointment');
    const appointmentStats = await Appointment.aggregate([
      {
        $match: {
          $or: [{ student: userId }, { tutor: userId }],
          isActive: true
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // 获取支付统计
    const Payment = mongoose.model('Payment');
    const paymentStats = await Payment.getPaymentStats(userId);
    
    // 获取评价统计（家教角色）
    const Review = mongoose.model('Review');
    const reviewStats = await Review.aggregate([
      {
        $match: {
          tutor: userId,
          status: 'approved',
          isActive: true
        }
      },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageRating: { $avg: '$rating' }
        }
      }
    ]);
    
    // 获取消息统计
    const Message = mongoose.model('Message');
    const unreadMessages = await Message.countDocuments({
      receiver: userId,
      isRead: false,
      isActive: true
    });
    
    const stats = {
      appointments: {},
      payments: paymentStats,
      reviews: reviewStats[0] || { totalReviews: 0, averageRating: 0 },
      messages: {
        unread: unreadMessages
      }
    };
    
    appointmentStats.forEach(stat => {
      stats.appointments[stat._id] = stat.count;
    });
    
    res.json({
      status: 'success',
      data: {
        stats
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取统计信息失败'
    });
  }
});

// 管理员功能：获取用户列表
router.get('/', authenticate, authorize('admin'), validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 20, role, isActive, search } = req.query;
    
    // 构建查询条件
    const query = {};
    
    if (role) {
      query.role = role;
    }
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await User.countDocuments(query);
    
    res.json({
      status: 'success',
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取用户列表失败'
    });
  }
});

// 管理员功能：更新用户状态
router.patch('/:userId/status', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: '用户不存在'
      });
    }
    
    res.json({
      status: 'success',
      message: `用户已${isActive ? '激活' : '禁用'}`,
      data: {
        user
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '更新用户状态失败'
    });
  }
});

export default router;