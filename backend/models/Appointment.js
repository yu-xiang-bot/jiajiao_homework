import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  // 预约基本信息
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, '学生不能为空']
  },
  
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, '家教不能为空']
  },
  
  // 课程信息
  subject: {
    type: String,
    required: [true, '科目不能为空'],
    enum: ['数学', '英语', '语文', '物理', '化学', '生物', '历史', '地理', '政治', '其他']
  },
  
  level: {
    type: String,
    enum: ['小学', '初中', '高中', '大学', '成人'],
    default: '高中'
  },
  
  teachingMethod: {
    type: String,
    enum: ['线上', '线下'],
    required: [true, '教学方式不能为空']
  },
  
  location: {
    type: String,
    required: function() {
      return this.teachingMethod === '线下';
    }
  },
  
  onlinePlatform: {
    type: String,
    required: function() {
      return this.teachingMethod === '线上';
    }
  },
  
  // 时间信息
  startTime: {
    type: Date,
    required: [true, '开始时间不能为空']
  },
  
  endTime: {
    type: Date,
    required: [true, '结束时间不能为空']
  },
  
  duration: {
    type: Number, // 小时数
    required: [true, '课时长度不能为空'],
    min: [0.5, '课时最少0.5小时'],
    max: [8, '课时最多8小时']
  },
  
  // 价格信息
  hourlyRate: {
    type: Number,
    required: [true, '课时费不能为空']
  },
  
  totalAmount: {
    type: Number,
    required: [true, '总金额不能为空']
  },
  
  // 预约状态
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'confirmed', 'in_progress', 'completed', 'cancelled', 'expired'],
    default: 'pending'
  },
  
  statusHistory: [{
    status: String,
    changedAt: {
      type: Date,
      default: Date.now
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String
  }],
  
  // 支付信息
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  
  paymentMethod: {
    type: String,
    enum: ['wechat', 'alipay', 'bank'],
    default: 'wechat'
  },
  
  paymentInfo: {
    transactionId: String,
    paidAt: Date,
    amount: Number
  },
  
  // 评价信息
  review: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review'
  },
  
  // 沟通信息
  studentNotes: {
    type: String,
    maxlength: [500, '学生备注不能超过500个字符']
  },
  
  tutorNotes: {
    type: String,
    maxlength: [500, '家教备注不能超过500个字符']
  },
  
  // 系统信息
  isActive: {
    type: Boolean,
    default: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 状态变更中间件
appointmentSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.statusHistory.push({
      status: this.status,
      changedAt: new Date()
    });
  }
  next();
});

// 计算总金额的虚拟字段
appointmentSchema.virtual('calculatedAmount').get(function() {
  return this.hourlyRate * this.duration;
});

// 检查时间冲突的静态方法
appointmentSchema.statics.checkTimeConflict = async function(tutorId, startTime, endTime, excludeAppointmentId = null) {
  const query = {
    tutor: tutorId,
    status: { $in: ['accepted', 'confirmed', 'in_progress'] },
    $or: [
      { startTime: { $lt: endTime, $gte: startTime } },
      { endTime: { $gt: startTime, $lte: endTime } },
      { startTime: { $lte: startTime }, endTime: { $gte: endTime } }
    ]
  };
  
  if (excludeAppointmentId) {
    query._id = { $ne: excludeAppointmentId };
  }
  
  const conflict = await this.findOne(query);
  return !!conflict;
};

// 实例方法：检查是否可取消
appointmentSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const timeDiff = (this.startTime - now) / (1000 * 60 * 60); // 小时数
  
  if (this.status === 'completed' || this.status === 'cancelled') {
    return false;
  }
  
  if (timeDiff < 2) {
    return false; // 课程开始前2小时内不能取消
  }
  
  return true;
};

// 实例方法：更新状态
appointmentSchema.methods.updateStatus = async function(newStatus, changedBy, reason = '') {
  const allowedTransitions = {
    pending: ['accepted', 'rejected'],
    accepted: ['confirmed', 'cancelled'],
    confirmed: ['in_progress', 'cancelled'],
    in_progress: ['completed', 'cancelled'],
    rejected: ['pending'],
    completed: [],
    cancelled: [],
    expired: []
  };
  
  if (!allowedTransitions[this.status].includes(newStatus)) {
    throw new Error(`无法从${this.status}状态转换为${newStatus}状态`);
  }
  
  this.status = newStatus;
  this.statusHistory.push({
    status: newStatus,
    changedAt: new Date(),
    changedBy,
    reason
  });
  
  await this.save();
};

// 索引优化
appointmentSchema.index({ student: 1, status: 1 });
appointmentSchema.index({ tutor: 1, status: 1 });
appointmentSchema.index({ startTime: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ createdAt: -1 });

export default mongoose.model('Appointment', appointmentSchema);