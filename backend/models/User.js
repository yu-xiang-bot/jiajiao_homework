import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  // 基本信息
  username: {
    type: String,
    required: [true, '用户名不能为空'],
    unique: true,
    trim: true,
    minlength: [2, '用户名至少2个字符'],
    maxlength: [20, '用户名最多20个字符']
  },
  
  email: {
    type: String,
    required: [true, '邮箱不能为空'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, '请输入有效的邮箱地址']
  },
  
  password: {
    type: String,
    required: [true, '密码不能为空'],
    minlength: [6, '密码至少6个字符'],
    select: false // 查询时不返回密码字段
  },
  
  // 角色和权限
  role: {
    type: String,
    enum: ['student', 'tutor', 'admin'],
    default: 'student'
  },
  
  isVerified: {
    type: Boolean,
    default: false
  },
  
  verificationLevel: {
    type: String,
    enum: ['basic', 'intermediate', 'advanced'],
    default: 'basic'
  },
  
  // 个人信息
  avatar: {
    type: String,
    default: null
  },
  
  phone: {
    type: String,
    match: [/^1[3-9]\d{9}$/, '请输入有效的手机号码']
  },
  
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    default: 'other'
  },
  
  birthday: Date,
  
  // 家教专属信息
  tutorProfile: {
    realName: String,
    idCard: String,
    university: String,
    major: String,
    grade: String,
    teachingExperience: {
      type: Number,
      default: 0
    },
    subjects: [{
      type: String,
      enum: ['数学', '英语', '语文', '物理', '化学', '生物', '历史', '地理', '政治', '其他']
    }],
    teachingMethod: [{
      type: String,
      enum: ['线上', '线下']
    }],
    hourlyRate: Number,
    availableTimes: [{
      dayOfWeek: {
        type: Number,
        min: 0,
        max: 6
      },
      timeSlots: [String]
    }],
    bio: String,
    achievements: [String],
    certificates: [{
      name: String,
      file: String,
      verified: {
        type: Boolean,
        default: false
      }
    }],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  
  // 学生/家长专属信息
  studentProfile: {
    children: [{
      name: String,
      grade: String,
      subjects: [String],
      learningGoals: String
    }],
    preferredTeachingMethod: [{
      type: String,
      enum: ['线上', '线下']
    }],
    budgetRange: {
      min: Number,
      max: Number
    }
  },
  
  // 地址信息
  address: {
    province: String,
    city: String,
    district: String,
    detailedAddress: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  
  // 统计信息
  stats: {
    totalAppointments: {
      type: Number,
      default: 0
    },
    completedAppointments: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    }
  },
  
  // 账户状态
  isActive: {
    type: Boolean,
    default: true
  },
  
  lastLoginAt: Date,
  
  // 时间戳
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// 虚拟字段：完整的用户名
userSchema.virtual('fullName').get(function() {
  if (this.tutorProfile?.realName) {
    return this.tutorProfile.realName;
  }
  return this.username;
});

// 密码加密中间件
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// 密码比较方法
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// 更新统计信息方法
userSchema.methods.updateStats = async function() {
  const Appointment = mongoose.model('Appointment');
  const Review = mongoose.model('Review');
  
  const stats = await Appointment.aggregate([
    { $match: { tutor: this._id, status: 'completed' } },
    {
      $group: {
        _id: null,
        totalHours: { $sum: '$duration' },
        totalAppointments: { $sum: 1 }
      }
    }
  ]);
  
  const reviewStats = await Review.aggregate([
    { $match: { tutor: this._id } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);
  
  this.stats.totalAppointments = stats[0]?.totalAppointments || 0;
  this.stats.completedAppointments = stats[0]?.totalAppointments || 0;
  this.stats.averageRating = reviewStats[0]?.averageRating || 0;
  this.stats.totalReviews = reviewStats[0]?.totalReviews || 0;
  
  await this.save();
};

// 索引优化
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'tutorProfile.subjects': 1 });
userSchema.index({ 'tutorProfile.university': 1 });
userSchema.index({ 'address.city': 1 });
userSchema.index({ createdAt: -1 });

export default mongoose.model('User', userSchema);