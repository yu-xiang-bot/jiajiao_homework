import express from 'express';
import Payment from '../models/Payment.js';
import Appointment from '../models/Appointment.js';
import { authenticate, requireStudent } from '../middleware/auth.js';
import { validatePayment } from '../middleware/validation.js';

const router = express.Router();

// 创建支付订单
router.post('/', authenticate, requireStudent, validatePayment, async (req, res) => {
  try {
    const { appointmentId, paymentMethod } = req.body;
    
    // 检查预约是否存在且状态正确
    const appointment = await Appointment.findOne({
      _id: appointmentId,
      student: req.user._id,
      status: { $in: ['accepted', 'pending'] }
    });
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在或无法支付'
      });
    }
    
    // 检查是否已支付
    if (appointment.paymentStatus === 'paid') {
      return res.status(400).json({
        status: 'error',
        message: '该预约已支付'
      });
    }
    
    // 创建支付订单
    const payment = new Payment({
      appointment: appointmentId,
      student: req.user._id,
      tutor: appointment.tutor,
      amount: appointment.totalAmount,
      paymentMethod,
      status: 'pending'
    });
    
    await payment.save();
    
    // 集成第三方支付API（这里简化处理）
    const paymentResult = await processPayment({
      amount: payment.amount,
      paymentMethod,
      orderId: payment._id,
      userId: req.user._id
    });
    
    if (paymentResult.success) {
      // 支付成功
      payment.status = 'completed';
      payment.paidAt = new Date();
      payment.transactionId = paymentResult.transactionId;
      
      // 更新预约状态
      appointment.paymentStatus = 'paid';
      appointment.paymentInfo = {
        paymentId: payment._id,
        paidAt: payment.paidAt,
        amount: payment.amount
      };
      
      await Promise.all([payment.save(), appointment.save()]);
      
      res.json({
        status: 'success',
        message: '支付成功',
        data: {
          payment,
          appointment
        }
      });
    } else {
      // 支付失败
      payment.status = 'failed';
      payment.failureReason = paymentResult.error;
      await payment.save();
      
      res.status(400).json({
        status: 'error',
        message: paymentResult.error || '支付失败'
      });
    }
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '创建支付订单失败'
    });
  }
});

// 获取支付订单详情
router.get('/:paymentId', authenticate, async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    const payment = await Payment.findOne({
      _id: paymentId,
      $or: [{ student: req.user._id }, { tutor: req.user._id }]
    })
    .populate('appointment', 'subject startTime duration')
    .populate('student', 'username')
    .populate('tutor', 'username');
    
    if (!payment) {
      return res.status(404).json({
        status: 'error',
        message: '支付订单不存在'
      });
    }
    
    res.json({
      status: 'success',
      data: {
        payment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取支付订单失败'
    });
  }
});

// 获取我的支付记录
router.get('/', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    // 构建查询条件
    const query = {
      $or: [{ student: req.user._id }, { tutor: req.user._id }]
    };
    
    if (status) {
      query.status = status;
    }
    
    const payments = await Payment.find(query)
      .populate('appointment', 'subject startTime')
      .populate('student', 'username')
      .populate('tutor', 'username')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await Payment.countDocuments(query);
    
    // 计算统计信息
    const stats = await Payment.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);
    
    // 格式化统计信息
    const paymentStats = {};
    stats.forEach(stat => {
      paymentStats[stat._id] = {
        count: stat.count,
        totalAmount: stat.totalAmount
      };
    });
    
    res.json({
      status: 'success',
      data: {
        payments: payments.map(payment => ({
          id: payment._id,
          amount: payment.amount,
          status: payment.status,
          paymentMethod: payment.paymentMethod,
          appointment: payment.appointment,
          paidAt: payment.paidAt,
          createdAt: payment.createdAt
        })),
        stats: paymentStats,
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
      message: '获取支付记录失败'
    });
  }
});

// 申请退款
router.post('/:paymentId/refund', authenticate, requireStudent, async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { reason } = req.body;
    
    const payment = await Payment.findOne({
      _id: paymentId,
      student: req.user._id,
      status: 'completed'
    });
    
    if (!payment) {
      return res.status(404).json({
        status: 'error',
        message: '支付订单不存在或无法退款'
      });
    }
    
    // 检查预约状态
    const appointment = await Appointment.findById(payment.appointment);
    if (!appointment || appointment.status === 'completed') {
      return res.status(400).json({
        status: 'error',
        message: '课程已完成，无法退款'
      });
    }
    
    // 检查退款时间限制（课程开始前2小时）
    if (appointment.startTime - new Date() < 2 * 60 * 60 * 1000) {
      return res.status(400).json({
        status: 'error',
        message: '课程开始前2小时内无法退款'
      });
    }
    
    // 创建退款申请
    payment.refundRequest = {
      reason,
      requestedAt: new Date(),
      status: 'pending'
    };
    
    await payment.save();
    
    res.json({
      status: 'success',
      message: '退款申请已提交，等待审核',
      data: {
        payment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '申请退款失败'
    });
  }
});

// 处理退款申请（管理员）
router.patch('/:paymentId/refund', authenticate, async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { action, reason } = req.body; // 'approve' 或 'reject'
    
    // 检查管理员权限
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: '没有权限执行此操作'
      });
    }
    
    const payment = await Payment.findOne({
      _id: paymentId,
      'refundRequest.status': 'pending'
    });
    
    if (!payment) {
      return res.status(404).json({
        status: 'error',
        message: '退款申请不存在'
      });
    }
    
    if (action === 'approve') {
      // 执行退款
      const refundResult = await processRefund({
        paymentId: payment._id,
        amount: payment.amount,
        transactionId: payment.transactionId
      });
      
      if (refundResult.success) {
        payment.status = 'refunded';
        payment.refundRequest.status = 'approved';
        payment.refundRequest.processedAt = new Date();
        payment.refundRequest.processedBy = req.user._id;
        
        // 更新预约状态
        const appointment = await Appointment.findById(payment.appointment);
        if (appointment) {
          appointment.paymentStatus = 'refunded';
          await appointment.save();
        }
      } else {
        return res.status(400).json({
          status: 'error',
          message: refundResult.error || '退款处理失败'
        });
      }
    } else {
      // 拒绝退款
      payment.refundRequest.status = 'rejected';
      payment.refundRequest.rejectionReason = reason;
      payment.refundRequest.processedAt = new Date();
      payment.refundRequest.processedBy = req.user._id;
    }
    
    await payment.save();
    
    res.json({
      status: 'success',
      message: action === 'approve' ? '退款已处理' : '退款申请已拒绝',
      data: {
        payment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '处理退款申请失败'
    });
  }
});

// 支付处理函数（模拟）
async function processPayment(paymentData) {
  // 这里应该集成实际的支付网关API
  // 例如：微信支付、支付宝、Stripe等
  
  // 模拟支付处理
  return new Promise((resolve) => {
    setTimeout(() => {
      // 模拟80%的成功率
      if (Math.random() > 0.2) {
        resolve({
          success: true,
          transactionId: 'TXN_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
        });
      } else {
        resolve({
          success: false,
          error: '支付失败，请重试或更换支付方式'
        });
      }
    }, 1000);
  });
}

// 退款处理函数（模拟）
async function processRefund(refundData) {
  // 这里应该集成实际的退款API
  
  // 模拟退款处理
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        refundId: 'REF_' + Date.now()
      });
    }, 500);
  });
}

export default router;