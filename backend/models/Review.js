import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  // 基本信息
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: [true, '预约ID不能为空'],
    unique: true // 每个预约只能有一个评价
  },
  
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
  
  // 评价内容
  rating: {
    type: Number,
    required: [true, '评分不能为空'],
    min: [1, '评分不能低于1分'],
    max: [5, '评分不能高于5分']
  },
  
  content: {
    type: String,
    required: [true, '评价内容不能为空'],
    maxlength: [500, '评价内容不能超过500个字符']
  },
  
  // 标签化评价
  tags: [{
    type: String,
    enum: ['教学认真', '有耐心', '方法独特', '通俗易懂', '责任心强', '经验丰富', '沟通顺畅', '准时守约', '知识渊博', '态度友好']
  }],
  
  // 匿名设置
  isAnonymous: {
    type: Boolean,
    default: false
  },
  
  // 审核状态
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  
  // 回复信息
  reply: {
    content: {
      type: String,
      maxlength: [500, '回复内容不能超过500个字符']
    },
    repliedAt: Date,
    repliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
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

// 创建评价后更新预约和家教的统计信息
reviewSchema.post('save', async function() {
  if (this.status === 'approved') {
    // 更新家教评分统计
    const Tutor = mongoose.model('User');
    await Tutor.findByIdAndUpdate(this.tutor, [
      {
        $set: {
          'stats.averageRating': {
            $cond: [
              { $eq: ['$stats.totalReviews', 0] },
              this.rating,
              {
                $divide: [
                  { $add: [{ $multiply: ['$stats.averageRating', '$stats.totalReviews'] }, this.rating] },
                  { $add: ['$stats.totalReviews', 1] }
                ]
              }
            ]
          },
          'stats.totalReviews': { $add: ['$stats.totalReviews', 1] }
        }
      }
    ]);
    
    // 标记预约已评价
    const Appointment = mongoose.model('Appointment');
    await Appointment.findByIdAndUpdate(this.appointment, {
      review: this._id
    });
  }
});

// 更新评价时同步更新统计信息
reviewSchema.post('findOneAndUpdate', async function() {
  const review = await this.model.findOne(this.getQuery());
  if (review && review.status === 'approved') {
    // 重新计算家教评分
    const Review = mongoose.model('Review');
    const stats = await Review.aggregate([
      { $match: { tutor: review.tutor, status: 'approved' } },
      {
        $group: {
          _id: '$tutor',
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 }
        }
      }
    ]);
    
    if (stats.length > 0) {
      const Tutor = mongoose.model('User');
      await Tutor.findByIdAndUpdate(review.tutor, {
        'stats.averageRating': stats[0].averageRating,
        'stats.totalReviews': stats[0].totalReviews
      });
    }
  }
});

// 实例方法：回复评价
reviewSchema.methods.replyToReview = async function(content, repliedBy) {
  if (this.reply.content) {
    throw new Error('该评价已有回复');
  }
  
  this.reply = {
    content,
    repliedAt: new Date(),
    repliedBy
  };
  
  await this.save();
};

// 索引优化
reviewSchema.index({ tutor: 1, status: 1 });
reviewSchema.index({ appointment: 1 });
reviewSchema.index({ rating: -1 });
reviewSchema.index({ createdAt: -1 });

export default mongoose.model('Review', reviewSchema);