import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['wechat', 'alipay', 'bank_card', 'balance']
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded', 'cancelled'],
    default: 'pending'
  },
  transactionId: {
    type: String,
    unique: true,
    sparse: true
  },
  paidAt: {
    type: Date
  },
  failureReason: {
    type: String
  },
  // 退款相关字段
  refundRequest: {
    reason: String,
    requestedAt: Date,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: null
    },
    rejectionReason: String,
    processedAt: Date,
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  // 系统字段
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// 索引优化
paymentSchema.index({ student: 1, createdAt: -1 });
paymentSchema.index({ tutor: 1, createdAt: -1 });
paymentSchema.index({ appointment: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ transactionId: 1 });

// 虚拟字段和方法
paymentSchema.virtual('isRefundable').get(function() {
  return this.status === 'completed' && 
         (!this.refundRequest || this.refundRequest.status !== 'approved');
});

paymentSchema.methods.canRefund = function() {
  const appointment = this.populated('appointment') || this.appointment;
  if (!appointment || appointment.status === 'completed') {
    return false;
  }
  
  // 课程开始前2小时内不能退款
  return appointment.startTime - new Date() > 2 * 60 * 60 * 1000;
};

paymentSchema.methods.getRefundInfo = function() {
  if (this.refundRequest) {
    return {
      status: this.refundRequest.status,
      reason: this.refundRequest.reason,
      requestedAt: this.refundRequest.requestedAt,
      processedAt: this.refundRequest.processedAt,
      rejectionReason: this.refundRequest.rejectionReason
    };
  }
  return null;
};

// 静态方法
paymentSchema.statics.getPaymentStats = async function(userId, period = 'month') {
  const startDate = new Date();
  
  switch (period) {
    case 'week':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case 'month':
      startDate.setMonth(startDate.getMonth() - 1);
      break;
    case 'year':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
    default:
      startDate.setMonth(startDate.getMonth() - 1);
  }
  
  const stats = await this.aggregate([
    {
      $match: {
        $or: [{ student: userId }, { tutor: userId }],
        createdAt: { $gte: startDate },
        status: 'completed'
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$amount' },
        totalPayments: { $sum: 1 },
        averageAmount: { $avg: '$amount' }
      }
    }
  ]);
  
  return stats[0] || { totalRevenue: 0, totalPayments: 0, averageAmount: 0 };
};

export default mongoose.model('Payment', paymentSchema);