import express from 'express';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { authenticate, requireStudent, requireTutor } from '../middleware/auth.js';
import { validateAppointment, validatePagination } from '../middleware/validation.js';

const router = express.Router();

// 创建预约
router.post('/', authenticate, requireStudent, validateAppointment, async (req, res) => {
  try {
    const {
      tutorId,
      subject,
      level,
      teachingMethod,
      location,
      onlinePlatform,
      startTime,
      duration,
      studentNotes
    } = req.body;
    
    // 检查家教是否存在且可用
    const tutor = await User.findOne({
      _id: tutorId,
      role: 'tutor',
      isActive: true,
      'tutorProfile.isActive': true
    });
    
    if (!tutor) {
      return res.status(404).json({
        status: 'error',
        message: '家教不存在或已暂停接单'
      });
    }
    
    // 检查时间冲突
    const endTime = new Date(new Date(startTime).getTime() + duration * 60 * 60 * 1000);
    const hasConflict = await Appointment.checkTimeConflict(tutorId, new Date(startTime), endTime);
    
    if (hasConflict) {
      return res.status(400).json({
        status: 'error',
        message: '该时间段家教已有其他预约'
      });
    }
    
    // 计算价格
    const hourlyRate = tutor.tutorProfile.hourlyRate;
    const totalAmount = hourlyRate * duration;
    
    // 创建预约
    const appointment = new Appointment({
      student: req.user._id,
      tutor: tutorId,
      subject,
      level,
      teachingMethod,
      location: teachingMethod === '线下' ? location : undefined,
      onlinePlatform: teachingMethod === '线上' ? onlinePlatform : undefined,
      startTime: new Date(startTime),
      endTime,
      duration,
      hourlyRate,
      totalAmount,
      studentNotes
    });
    
    await appointment.save();
    
    // 填充关联数据
    await appointment.populate('student', 'username avatar');
    await appointment.populate('tutor', 'username avatar tutorProfile');
    
    res.status(201).json({
      status: 'success',
      message: '预约创建成功，等待家教确认',
      data: {
        appointment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '创建预约失败'
    });
  }
});

// 获取我的预约列表
router.get('/my-appointments', authenticate, validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const userId = req.user._id;
    
    // 构建查询条件
    const query = {
      $or: [{ student: userId }, { tutor: userId }],
      isActive: true
    };
    
    if (status) {
      query.status = status;
    }
    
    // 查询预约
    const appointments = await Appointment.find(query)
      .populate('student', 'username avatar')
      .populate('tutor', 'username avatar tutorProfile')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await Appointment.countDocuments(query);
    
    // 格式化响应数据
    const formattedAppointments = appointments.map(appointment => ({
      id: appointment._id,
      student: {
        id: appointment.student._id,
        username: appointment.student.username,
        avatar: appointment.student.avatar
      },
      tutor: {
        id: appointment.tutor._id,
        username: appointment.tutor.username,
        avatar: appointment.tutor.avatar,
        hourlyRate: appointment.tutor.tutorProfile?.hourlyRate
      },
      subject: appointment.subject,
      level: appointment.level,
      teachingMethod: appointment.teachingMethod,
      location: appointment.location,
      onlinePlatform: appointment.onlinePlatform,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      duration: appointment.duration,
      hourlyRate: appointment.hourlyRate,
      totalAmount: appointment.totalAmount,
      status: appointment.status,
      paymentStatus: appointment.paymentStatus,
      studentNotes: appointment.studentNotes,
      tutorNotes: appointment.tutorNotes,
      canBeCancelled: appointment.status !== 'completed' && appointment.status !== 'cancelled' && 
                     (new Date(appointment.startTime) - new Date() > 2 * 60 * 60 * 1000),
      createdAt: appointment.createdAt
    }));
    
    res.json({
      status: 'success',
      data: {
        appointments: formattedAppointments,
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
      message: '获取预约列表失败'
    });
  }
});

// 获取预约详情
router.get('/:id', authenticate, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      $or: [{ student: req.user._id }, { tutor: req.user._id }],
      isActive: true
    })
    .populate('student', 'username avatar phone')
    .populate('tutor', 'username avatar tutorProfile phone')
    .populate('review');
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在'
      });
    }
    
    res.json({
      status: 'success',
      data: {
        appointment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取预约详情失败'
    });
  }
});

// 家教接受预约
router.patch('/:id/accept', authenticate, requireTutor, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      tutor: req.user._id,
      status: 'pending'
    });
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在或无法接受'
      });
    }
    
    // 检查时间冲突
    const hasConflict = await Appointment.checkTimeConflict(
      req.user._id,
      appointment.startTime,
      appointment.endTime,
      appointment._id
    );
    
    if (hasConflict) {
      return res.status(400).json({
        status: 'error',
        message: '该时间段已有其他预约，无法接受'
      });
    }
    
    await appointment.updateStatus('accepted', req.user._id, '家教已接受预约');
    
    res.json({
      status: 'success',
      message: '预约已接受',
      data: {
        appointment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '接受预约失败'
    });
  }
});

// 家教拒绝预约
router.patch('/:id/reject', authenticate, requireTutor, async (req, res) => {
  try {
    const { reason } = req.body;
    
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      tutor: req.user._id,
      status: 'pending'
    });
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在或无法拒绝'
      });
    }
    
    await appointment.updateStatus('rejected', req.user._id, reason || '家教拒绝预约');
    
    res.json({
      status: 'success',
      message: '预约已拒绝',
      data: {
        appointment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '拒绝预约失败'
    });
  }
});

// 确认预约（学生支付后）
router.patch('/:id/confirm', authenticate, requireStudent, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      student: req.user._id,
      status: 'accepted'
    });
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在或无法确认'
      });
    }
    
    await appointment.updateStatus('confirmed', req.user._id, '学生已确认预约');
    
    // 更新支付状态
    appointment.paymentStatus = 'paid';
    appointment.paymentInfo = {
      paidAt: new Date(),
      amount: appointment.totalAmount
    };
    await appointment.save();
    
    res.json({
      status: 'success',
      message: '预约确认成功',
      data: {
        appointment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '确认预约失败'
    });
  }
});

// 开始课程
router.patch('/:id/start', authenticate, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      $or: [{ student: req.user._id }, { tutor: req.user._id }],
      status: 'confirmed'
    });
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在或无法开始'
      });
    }
    
    // 检查是否在课程开始时间附近（前后15分钟）
    const now = new Date();
    const startTime = new Date(appointment.startTime);
    const timeDiff = Math.abs(now - startTime);
    
    if (timeDiff > 15 * 60 * 1000) {
      return res.status(400).json({
        status: 'error',
        message: '只能在课程开始前后15分钟内开始课程'
      });
    }
    
    await appointment.updateStatus('in_progress', req.user._id, '课程开始');
    
    res.json({
      status: 'success',
      message: '课程已开始',
      data: {
        appointment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '开始课程失败'
    });
  }
});

// 完成课程
router.patch('/:id/complete', authenticate, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      $or: [{ student: req.user._id }, { tutor: req.user._id }],
      status: 'in_progress'
    });
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在或无法完成'
      });
    }
    
    await appointment.updateStatus('completed', req.user._id, '课程完成');
    
    // 更新家教统计信息
    const tutor = await User.findById(appointment.tutor);
    if (tutor) {
      await tutor.updateStats();
    }
    
    res.json({
      status: 'success',
      message: '课程已完成',
      data: {
        appointment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '完成课程失败'
    });
  }
});

// 取消预约
router.patch('/:id/cancel', authenticate, async (req, res) => {
  try {
    const { reason } = req.body;
    
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      $or: [{ student: req.user._id }, { tutor: req.user._id }],
      isActive: true
    });
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在'
      });
    }
    
    // 检查是否可取消
    if (!appointment.canBeCancelled()) {
      return res.status(400).json({
        status: 'error',
        message: '课程开始前2小时内不能取消预约'
      });
    }
    
    const cancelReason = req.user._id.equals(appointment.student) ? 
      `学生取消: ${reason || '无原因'}` : 
      `家教取消: ${reason || '无原因'}`;
    
    await appointment.updateStatus('cancelled', req.user._id, cancelReason);
    
    // 如果是已支付的预约，处理退款
    if (appointment.paymentStatus === 'paid') {
      appointment.paymentStatus = 'refunded';
      await appointment.save();
    }
    
    res.json({
      status: 'success',
      message: '预约已取消',
      data: {
        appointment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '取消预约失败'
    });
  }
});

// 添加备注
router.patch('/:id/notes', authenticate, async (req, res) => {
  try {
    const { notes } = req.body;
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      $or: [{ student: req.user._id }, { tutor: req.user._id }]
    });
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在'
      });
    }
    
    if (req.user._id.equals(appointment.student)) {
      appointment.studentNotes = notes;
    } else {
      appointment.tutorNotes = notes;
    }
    
    await appointment.save();
    
    res.json({
      status: 'success',
      message: '备注添加成功',
      data: {
        appointment
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '添加备注失败'
    });
  }
});

export default router;