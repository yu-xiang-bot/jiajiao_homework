import express from 'express';
import Review from '../models/Review.js';
import Appointment from '../models/Appointment.js';
import { authenticate, requireStudent } from '../middleware/auth.js';
import { validateReview } from '../middleware/validation.js';

const router = express.Router();

// 创建评价
router.post('/', authenticate, requireStudent, validateReview, async (req, res) => {
  try {
    const { appointmentId, rating, content, tags, isAnonymous } = req.body;
    
    // 检查预约是否存在且已完成
    const appointment = await Appointment.findOne({
      _id: appointmentId,
      student: req.user._id,
      status: 'completed'
    });
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在或无法评价'
      });
    }
    
    // 检查是否已评价
    const existingReview = await Review.findOne({
      appointment: appointmentId
    });
    
    if (existingReview) {
      return res.status(400).json({
        status: 'error',
        message: '该预约已评价'
      });
    }
    
    // 创建评价
    const review = new Review({
      appointment: appointmentId,
      student: req.user._id,
      tutor: appointment.tutor,
      rating,
      content,
      tags: tags || [],
      isAnonymous: isAnonymous || false
    });
    
    await review.save();
    
    // 填充关联数据
    await review.populate('student', 'username avatar');
    await review.populate('tutor', 'username');
    
    res.status(201).json({
      status: 'success',
      message: '评价提交成功，等待审核',
      data: {
        review
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '提交评价失败'
    });
  }
});

// 获取家教评价列表
router.get('/tutor/:tutorId', async (req, res) => {
  try {
    const { page = 1, limit = 10, rating } = req.query;
    const { tutorId } = req.params;
    
    // 构建查询条件
    const query = {
      tutor: tutorId,
      status: 'approved',
      isActive: true
    };
    
    if (rating) {
      query.rating = parseInt(rating);
    }
    
    // 查询评价
    const reviews = await Review.find(query)
      .populate('student', 'username avatar')
      .populate('appointment', 'subject')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await Review.countDocuments(query);
    
    // 计算评分统计
    const ratingStats = await Review.aggregate([
      { $match: { tutor: tutorId, status: 'approved' } },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // 格式化响应数据
    const formattedReviews = reviews.map(review => ({
      id: review._id,
      student: review.isAnonymous ? {
        username: '匿名用户',
        avatar: null
      } : {
        username: review.student.username,
        avatar: review.student.avatar
      },
      rating: review.rating,
      content: review.content,
      tags: review.tags,
      subject: review.appointment?.subject,
      reply: review.reply,
      createdAt: review.createdAt
    }));
    
    // 构建评分统计
    const ratingDistribution = {};
    for (let i = 1; i <= 5; i++) {
      ratingDistribution[i] = 0;
    }
    
    ratingStats.forEach(stat => {
      ratingDistribution[stat._id] = stat.count;
    });
    
    res.json({
      status: 'success',
      data: {
        reviews: formattedReviews,
        ratingStats: {
          distribution: ratingDistribution,
          totalReviews: total
        },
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
      message: '获取评价列表失败'
    });
  }
});

// 获取我的评价
router.get('/my-reviews', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const userId = req.user._id;
    
    // 查询作为学生给出的评价
    const studentReviews = await Review.find({
      student: userId,
      isActive: true
    })
    .populate('tutor', 'username avatar')
    .populate('appointment', 'subject')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .lean();
    
    const totalStudent = await Review.countDocuments({ student: userId });
    
    // 查询作为家教收到的评价
    const tutorReviews = await Review.find({
      tutor: userId,
      status: 'approved',
      isActive: true
    })
    .populate('student', 'username avatar')
    .populate('appointment', 'subject')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .lean();
    
    const totalTutor = await Review.countDocuments({ tutor: userId, status: 'approved' });
    
    // 格式化响应数据
    const formatReview = (review, type) => ({
      id: review._id,
      type,
      targetUser: type === 'given' ? {
        id: review.tutor._id,
        username: review.tutor.username,
        avatar: review.tutor.avatar
      } : {
        id: review.student._id,
        username: review.isAnonymous ? '匿名用户' : review.student.username,
        avatar: review.isAnonymous ? null : review.student.avatar
      },
      rating: review.rating,
      content: review.content,
      tags: review.tags,
      subject: review.appointment?.subject,
      status: review.status,
      reply: review.reply,
      createdAt: review.createdAt
    });
    
    res.json({
      status: 'success',
      data: {
        givenReviews: {
          reviews: studentReviews.map(review => formatReview(review, 'given')),
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: totalStudent,
            pages: Math.ceil(totalStudent / limit)
          }
        },
        receivedReviews: {
          reviews: tutorReviews.map(review => formatReview(review, 'received')),
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: totalTutor,
            pages: Math.ceil(totalTutor / limit)
          }
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取评价列表失败'
    });
  }
});

// 家教回复评价
router.patch('/:id/reply', authenticate, async (req, res) => {
  try {
    const { content } = req.body;
    
    const review = await Review.findOne({
      _id: req.params.id,
      tutor: req.user._id
    });
    
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: '评价不存在'
      });
    }
    
    if (review.reply.content) {
      return res.status(400).json({
        status: 'error',
        message: '该评价已有回复'
      });
    }
    
    await review.replyToReview(content, req.user._id);
    
    res.json({
      status: 'success',
      message: '回复成功',
      data: {
        review
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '回复评价失败'
    });
  }
});

// 管理员审核评价
router.patch('/:id/approve', authenticate, async (req, res) => {
  try {
    // 检查用户权限（这里简化处理，实际项目中需要更严格的权限检查）
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: '没有权限执行此操作'
      });
    }
    
    const { action } = req.body; // 'approve' 或 'reject'
    
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: '评价不存在'
      });
    }
    
    if (review.status !== 'pending') {
      return res.status(400).json({
        status: 'error',
        message: '评价已审核'
      });
    }
    
    review.status = action === 'approve' ? 'approved' : 'rejected';
    await review.save();
    
    res.json({
      status: 'success',
      message: action === 'approve' ? '评价审核通过' : '评价已拒绝',
      data: {
        review
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '审核评价失败'
    });
  }
});

// 删除评价（仅限学生自己）
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const review = await Review.findOne({
      _id: req.params.id,
      student: req.user._id
    });
    
    if (!review) {
      return res.status(404).json({
        status: 'error',
        message: '评价不存在'
      });
    }
    
    // 软删除
    review.isActive = false;
    await review.save();
    
    res.json({
      status: 'success',
      message: '评价删除成功'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '删除评价失败'
    });
  }
});

export default router;