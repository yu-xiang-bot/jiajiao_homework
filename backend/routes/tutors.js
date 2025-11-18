import express from 'express';
import User from '../models/User.js';
import { authenticate, authorize, requireTutor } from '../middleware/auth.js';
import { validateTutorProfile } from '../middleware/validation.js';

const router = express.Router();

// 获取家教列表
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      subject,
      university,
      minRating = 0,
      maxPrice,
      teachingMethod,
      sortBy = 'rating'
    } = req.query;
    
    // 构建查询条件
    const query = {
      role: 'tutor',
      isActive: true,
      'tutorProfile.isActive': true,
      'stats.averageRating': { $gte: parseFloat(minRating) }
    };
    
    if (subject) {
      query['tutorProfile.subjects'] = subject;
    }
    
    if (university) {
      query['tutorProfile.university'] = new RegExp(university, 'i');
    }
    
    if (maxPrice) {
      query['tutorProfile.hourlyRate'] = { $lte: parseFloat(maxPrice) };
    }
    
    if (teachingMethod) {
      query['tutorProfile.teachingMethod'] = teachingMethod;
    }
    
    // 排序选项
    const sortOptions = {
      rating: { 'stats.averageRating': -1, 'stats.totalReviews': -1 },
      price_asc: { 'tutorProfile.hourlyRate': 1 },
      price_desc: { 'tutorProfile.hourlyRate': -1 },
      experience: { 'tutorProfile.teachingExperience': -1 },
      newest: { createdAt: -1 }
    };
    
    const sort = sortOptions[sortBy] || sortOptions.rating;
    
    // 分页查询
    const tutors = await User.find(query)
      .select('username avatar tutorProfile stats verificationLevel createdAt')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await User.countDocuments(query);
    
    // 格式化响应数据
    const formattedTutors = tutors.map(tutor => ({
      id: tutor._id,
      username: tutor.username,
      avatar: tutor.avatar,
      university: tutor.tutorProfile?.university,
      major: tutor.tutorProfile?.major,
      subjects: tutor.tutorProfile?.subjects || [],
      teachingMethod: tutor.tutorProfile?.teachingMethod || [],
      hourlyRate: tutor.tutorProfile?.hourlyRate,
      teachingExperience: tutor.tutorProfile?.teachingExperience || 0,
      bio: tutor.tutorProfile?.bio,
      rating: tutor.stats?.averageRating || 0,
      reviewsCount: tutor.stats?.totalReviews || 0,
      verificationLevel: tutor.verificationLevel,
      isAvailable: tutor.tutorProfile?.isActive || false
    }));
    
    res.json({
      status: 'success',
      data: {
        tutors: formattedTutors,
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
      message: '获取家教列表失败'
    });
  }
});

// 获取家教详情
router.get('/:id', async (req, res) => {
  try {
    const tutor = await User.findOne({
      _id: req.params.id,
      role: 'tutor',
      isActive: true
    })
    .select('-password -email')
    .populate('tutorProfile.certificates')
    .lean();
    
    if (!tutor) {
      return res.status(404).json({
        status: 'error',
        message: '家教不存在'
      });
    }
    
    // 获取家教评价
    const Review = mongoose.model('Review');
    const reviews = await Review.find({
      tutor: tutor._id,
      status: 'approved'
    })
    .populate('student', 'username avatar')
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();
    
    // 获取课程统计数据
    const Appointment = mongoose.model('Appointment');
    const appointmentStats = await Appointment.aggregate([
      { $match: { tutor: tutor._id, status: 'completed' } },
      {
        $group: {
          _id: null,
          totalStudents: { $addToSet: '$student' },
          totalHours: { $sum: '$duration' }
        }
      }
    ]);
    
    const responseData = {
      id: tutor._id,
      username: tutor.username,
      avatar: tutor.avatar,
      verificationLevel: tutor.verificationLevel,
      
      // 家教信息
      tutorProfile: {
        realName: tutor.tutorProfile?.realName,
        university: tutor.tutorProfile?.university,
        major: tutor.tutorProfile?.major,
        grade: tutor.tutorProfile?.grade,
        teachingExperience: tutor.tutorProfile?.teachingExperience || 0,
        subjects: tutor.tutorProfile?.subjects || [],
        teachingMethod: tutor.tutorProfile?.teachingMethod || [],
        hourlyRate: tutor.tutorProfile?.hourlyRate,
        availableTimes: tutor.tutorProfile?.availableTimes || [],
        bio: tutor.tutorProfile?.bio,
        achievements: tutor.tutorProfile?.achievements || [],
        certificates: tutor.tutorProfile?.certificates || [],
        isActive: tutor.tutorProfile?.isActive || false
      },
      
      // 统计信息
      stats: {
        averageRating: tutor.stats?.averageRating || 0,
        totalReviews: tutor.stats?.totalReviews || 0,
        totalStudents: appointmentStats[0]?.totalStudents?.length || 0,
        totalHours: appointmentStats[0]?.totalHours || 0,
        satisfactionRate: Math.round((tutor.stats?.averageRating || 0) / 5 * 100)
      },
      
      // 最近评价
      recentReviews: reviews.map(review => ({
        id: review._id,
        studentName: review.isAnonymous ? '匿名用户' : review.student?.username,
        studentAvatar: review.isAnonymous ? null : review.student?.avatar,
        rating: review.rating,
        content: review.content,
        tags: review.tags,
        createdAt: review.createdAt,
        reply: review.reply
      }))
    };
    
    res.json({
      status: 'success',
      data: responseData
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取家教详情失败'
    });
  }
});

// 创建或更新家教资料
router.put('/profile', authenticate, requireTutor, validateTutorProfile, async (req, res) => {
  try {
    const {
      realName,
      idCard,
      university,
      major,
      grade,
      teachingExperience,
      subjects,
      teachingMethod,
      hourlyRate,
      availableTimes,
      bio,
      achievements
    } = req.body;
    
    // 更新家教资料
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          'tutorProfile.realName': realName,
          'tutorProfile.idCard': idCard,
          'tutorProfile.university': university,
          'tutorProfile.major': major,
          'tutorProfile.grade': grade,
          'tutorProfile.teachingExperience': teachingExperience,
          'tutorProfile.subjects': subjects,
          'tutorProfile.teachingMethod': teachingMethod,
          'tutorProfile.hourlyRate': hourlyRate,
          'tutorProfile.availableTimes': availableTimes,
          'tutorProfile.bio': bio,
          'tutorProfile.achievements': achievements,
          'tutorProfile.isActive': true
        }
      },
      { new: true, runValidators: true }
    ).select('-password');
    
    res.json({
      status: 'success',
      message: '家教资料更新成功',
      data: {
        user: updatedUser
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '更新家教资料失败'
    });
  }
});

// 上传家教证书
router.post('/certificates', authenticate, requireTutor, async (req, res) => {
  try {
    const { name, fileUrl } = req.body;
    
    if (!name || !fileUrl) {
      return res.status(400).json({
        status: 'error',
        message: '证书名称和文件URL不能为空'
      });
    }
    
    const certificate = {
      name,
      file: fileUrl,
      verified: false
    };
    
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        $push: {
          'tutorProfile.certificates': certificate
        }
      },
      { new: true }
    ).select('-password');
    
    res.json({
      status: 'success',
      message: '证书上传成功，等待审核',
      data: {
        certificate
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '上传证书失败'
    });
  }
});

// 获取我的家教资料
router.get('/profile/me', authenticate, requireTutor, async (req, res) => {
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
      message: '获取家教资料失败'
    });
  }
});

// 切换家教可用状态
router.patch('/availability', authenticate, requireTutor, async (req, res) => {
  try {
    const { isAvailable } = req.body;
    
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          'tutorProfile.isActive': isAvailable
        }
      },
      { new: true }
    ).select('-password');
    
    res.json({
      status: 'success',
      message: isAvailable ? '已开始接单' : '已暂停接单',
      data: {
        isAvailable: updatedUser.tutorProfile.isActive
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '更新接单状态失败'
    });
  }
});

// 获取家教预约统计
router.get('/stats/appointments', authenticate, requireTutor, async (req, res) => {
  try {
    const Appointment = mongoose.model('Appointment');
    
    const stats = await Appointment.aggregate([
      { $match: { tutor: req.user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $cond: [
                { $eq: ['$status', 'completed'] },
                '$totalAmount',
                0
              ]
            }
          }
        }
      }
    ]);
    
    // 月度统计
    const monthlyStats = await Appointment.aggregate([
      {
        $match: {
          tutor: req.user._id,
          status: 'completed',
          createdAt: {
            $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      },
      {
        $group: {
          _id: null,
          monthlyAppointments: { $sum: 1 },
          monthlyRevenue: { $sum: '$totalAmount' }
        }
      }
    ]);
    
    const responseData = {
      statusCounts: {},
      totalAppointments: 0,
      totalRevenue: 0,
      monthlyAppointments: monthlyStats[0]?.monthlyAppointments || 0,
      monthlyRevenue: monthlyStats[0]?.monthlyRevenue || 0
    };
    
    stats.forEach(stat => {
      responseData.statusCounts[stat._id] = stat.count;
      responseData.totalAppointments += stat.count;
      responseData.totalRevenue += stat.totalRevenue;
    });
    
    res.json({
      status: 'success',
      data: responseData
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取统计信息失败'
    });
  }
});

export default router;