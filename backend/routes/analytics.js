import express from 'express';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import Payment from '../models/Payment.js';
import Review from '../models/Review.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// 平台整体统计
router.get('/platform', authenticate, authorize('admin'), async (req, res) => {
  try {
    const [
      userStats,
      appointmentStats,
      paymentStats,
      reviewStats,
      recentGrowth
    ] = await Promise.all([
      // 用户统计
      User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 },
            activeCount: {
              $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
            }
          }
        }
      ]),
      
      // 预约统计
      Appointment.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalRevenue: {
              $sum: {
                $cond: [{ $eq: ['$status', 'completed'] }, '$totalAmount', 0]
              }
            }
          }
        }
      ]),
      
      // 支付统计
      Payment.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' }
          }
        }
      ]),
      
      // 评价统计
      Review.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            avgRating: { $avg: '$rating' }
          }
        }
      ]),
      
      // 近期增长
      getRecentGrowthStats()
    ]);
    
    // 格式化用户统计
    const formattedUserStats = {};
    userStats.forEach(stat => {
      formattedUserStats[stat._id] = {
        total: stat.count,
        active: stat.activeCount
      };
    });
    
    // 格式化预约统计
    const formattedAppointmentStats = {};
    appointmentStats.forEach(stat => {
      formattedAppointmentStats[stat._id] = {
        count: stat.count,
        revenue: stat.totalRevenue
      };
    });
    
    // 格式化支付统计
    const formattedPaymentStats = {};
    paymentStats.forEach(stat => {
      formattedPaymentStats[stat._id] = {
        count: stat.count,
        amount: stat.totalAmount
      };
    });
    
    // 格式化评价统计
    const formattedReviewStats = {};
    reviewStats.forEach(stat => {
      formattedReviewStats[stat._id] = {
        count: stat.count,
        avgRating: Math.round(stat.avgRating * 100) / 100 || 0
      };
    });
    
    res.json({
      status: 'success',
      data: {
        users: formattedUserStats,
        appointments: formattedAppointmentStats,
        payments: formattedPaymentStats,
        reviews: formattedReviewStats,
        growth: recentGrowth
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取平台统计失败'
    });
  }
});

// 业务趋势分析
router.get('/trends', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { period = 'month' } = req.query; // day, week, month
    
    const [appointmentTrends, revenueTrends, userTrends] = await Promise.all([
      // 预约趋势
      getTrendData(Appointment, 'createdAt', period, 'appointments'),
      
      // 收入趋势
      getRevenueTrendData(period),
      
      // 用户增长趋势
      getTrendData(User, 'createdAt', period, 'users')
    ]);
    
    res.json({
      status: 'success',
      data: {
        period,
        appointments: appointmentTrends,
        revenue: revenueTrends,
        users: userTrends
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取趋势分析失败'
    });
  }
});

// 热门科目分析
router.get('/popular-subjects', authenticate, async (req, res) => {
  try {
    const popularSubjects = await User.aggregate([
      {
        $match: {
          role: 'tutor',
          isActive: true,
          'tutorProfile.isActive': true
        }
      },
      { $unwind: '$tutorProfile.subjects' },
      {
        $group: {
          _id: '$tutorProfile.subjects',
          tutorCount: { $sum: 1 },
          avgRating: { $avg: '$stats.averageRating' },
          avgPrice: { $avg: '$tutorProfile.hourlyRate' }
        }
      },
      { $sort: { tutorCount: -1 } },
      { $limit: 20 }
    ]);
    
    // 获取每个科目的预约数量
    const subjectAppointments = await Appointment.aggregate([
      {
        $match: {
          status: { $in: ['completed', 'confirmed', 'in_progress'] }
        }
      },
      {
        $group: {
          _id: '$subject',
          appointmentCount: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' }
        }
      }
    ]);
    
    // 合并数据
    const enrichedSubjects = popularSubjects.map(subject => {
      const appointmentData = subjectAppointments.find(a => a._id === subject._id) || {
        appointmentCount: 0,
        totalRevenue: 0
      };
      
      return {
        subject: subject._id,
        tutorCount: subject.tutorCount,
        avgRating: Math.round(subject.avgRating * 100) / 100 || 0,
        avgPrice: Math.round(subject.avgPrice) || 0,
        appointmentCount: appointmentData.appointmentCount,
        totalRevenue: appointmentData.totalRevenue,
        popularity: subject.tutorCount * appointmentData.appointmentCount
      };
    });
    
    res.json({
      status: 'success',
      data: {
        subjects: enrichedSubjects.sort((a, b) => b.popularity - a.popularity)
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取热门科目分析失败'
    });
  }
});

// 家教表现分析
router.get('/tutor-performance', authenticate, authorize('admin'), async (req, res) => {
  try {
    const topTutors = await User.aggregate([
      {
        $match: {
          role: 'tutor',
          isActive: true,
          'stats.totalReviews': { $gte: 1 }
        }
      },
      {
        $lookup: {
          from: 'appointments',
          localField: '_id',
          foreignField: 'tutor',
          as: 'appointments'
        }
      },
      {
        $project: {
          username: 1,
          avatar: 1,
          verificationLevel: 1,
          'stats.averageRating': 1,
          'stats.totalReviews': 1,
          'stats.totalStudents': 1,
          appointmentCount: { $size: '$appointments' },
          completedAppointments: {
            $size: {
              $filter: {
                input: '$appointments',
                as: 'appt',
                cond: { $eq: ['$$appt.status', 'completed'] }
              }
            }
          },
          totalRevenue: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$appointments',
                    as: 'appt',
                    cond: { $eq: ['$$appt.status', 'completed'] }
                  }
                },
                as: 'appt',
                in: '$$appt.totalAmount'
              }
            }
          }
        }
      },
      {
        $match: {
          completedAppointments: { $gte: 1 }
        }
      },
      {
        $addFields: {
          completionRate: {
            $cond: [
              { $eq: ['$appointmentCount', 0] },
              0,
              { $divide: ['$completedAppointments', '$appointmentCount'] }
            ]
          },
          avgRevenuePerAppointment: {
            $cond: [
              { $eq: ['$completedAppointments', 0] },
              0,
              { $divide: ['$totalRevenue', '$completedAppointments'] }
            ]
          }
        }
      },
      { $sort: { 'stats.averageRating': -1, completedAppointments: -1 } },
      { $limit: 50 }
    ]);
    
    res.json({
      status: 'success',
      data: {
        tutors: topTutors
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取家教表现分析失败'
    });
  }
});

// 收入分析
router.get('/revenue', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    const revenueData = await Payment.aggregate([
      {
        $match: {
          status: 'completed',
          paidAt: { $exists: true }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$paidAt' },
            month: { $month: '$paidAt' },
            day: { $dayOfMonth: '$paidAt' }
          },
          dailyRevenue: { $sum: '$amount' },
          transactionCount: { $sum: 1 },
          avgTransaction: { $avg: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      { $limit: period === 'day' ? 30 : period === 'week' ? 12 : 6 }
    ]);
    
    // 按支付方式分析
    const paymentMethodAnalysis = await Payment.aggregate([
      {
        $match: {
          status: 'completed'
        }
      },
      {
        $group: {
          _id: '$paymentMethod',
          totalAmount: { $sum: '$amount' },
          transactionCount: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      }
    ]);
    
    res.json({
      status: 'success',
      data: {
        revenueTrend: revenueData,
        paymentMethods: paymentMethodAnalysis
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取收入分析失败'
    });
  }
});

// 工具函数：获取趋势数据
async function getTrendData(model, dateField, period, metricName) {
  const groupBy = {};
  const dateFormat = {};
  
  switch (period) {
    case 'day':
      groupBy._id = {
        year: { $year: `$${dateField}` },
        month: { $month: `$${dateField}` },
        day: { $dayOfMonth: `$${dateField}` }
      };
      dateFormat.format = '%Y-%m-%d';
      break;
    case 'week':
      groupBy._id = {
        year: { $year: `$${dateField}` },
        week: { $week: `$${dateField}` }
      };
      dateFormat.format = '%Y-W%U';
      break;
    case 'month':
    default:
      groupBy._id = {
        year: { $year: `$${dateField}` },
        month: { $month: `$${dateField}` }
      };
      dateFormat.format = '%Y-%m';
      break;
  }
  
  const result = await model.aggregate([
    {
      $match: {
        [dateField]: {
          $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) // 最近一年
        }
      }
    },
    { $group: { ...groupBy, count: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1, '_id.week': 1 } }
  ]);
  
  return result.map(item => ({
    date: formatDate(item._id, period),
    [metricName]: item.count
  }));
}

// 工具函数：获取收入趋势数据
async function getRevenueTrendData(period) {
  const groupBy = {};
  
  switch (period) {
    case 'day':
      groupBy._id = {
        year: { $year: '$paidAt' },
        month: { $month: '$paidAt' },
        day: { $dayOfMonth: '$paidAt' }
      };
      break;
    case 'week':
      groupBy._id = {
        year: { $year: '$paidAt' },
        week: { $week: '$paidAt' }
      };
      break;
    case 'month':
    default:
      groupBy._id = {
        year: { $year: '$paidAt' },
        month: { $month: '$paidAt' }
      };
      break;
  }
  
  const result = await Payment.aggregate([
    {
      $match: {
        status: 'completed',
        paidAt: {
          $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000)
        }
      }
    },
    { $group: { ...groupBy, revenue: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1, '_id.week': 1 } }
  ]);
  
  return result.map(item => ({
    date: formatDate(item._id, period),
    revenue: item.revenue,
    transactionCount: item.count
  }));
}

// 工具函数：格式化日期
function formatDate(dateObj, period) {
  const { year, month, day, week } = dateObj;
  
  switch (period) {
    case 'day':
      return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    case 'week':
      return `${year}-W${week.toString().padStart(2, '0')}`;
    case 'month':
    default:
      return `${year}-${month.toString().padStart(2, '0')}`;
  }
}

// 工具函数：获取近期增长统计
async function getRecentGrowthStats() {
  const now = new Date();
  const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const lastMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const [weekStats, monthStats] = await Promise.all([
    // 上周增长
    Promise.all([
      User.countDocuments({ createdAt: { $gte: lastWeek } }),
      Appointment.countDocuments({ createdAt: { $gte: lastWeek } }),
      Payment.aggregate([
        {
          $match: {
            status: 'completed',
            paidAt: { $gte: lastWeek }
          }
        },
        { $group: { _id: null, revenue: { $sum: '$amount' } } }
      ])
    ]),
    
    // 上月增长
    Promise.all([
      User.countDocuments({ createdAt: { $gte: lastMonth } }),
      Appointment.countDocuments({ createdAt: { $gte: lastMonth } }),
      Payment.aggregate([
        {
          $match: {
            status: 'completed',
            paidAt: { $gte: lastMonth }
          }
        },
        { $group: { _id: null, revenue: { $sum: '$amount' } } }
      ])
    ])
  ]);
  
  return {
    week: {
      newUsers: weekStats[0],
      newAppointments: weekStats[1],
      revenue: weekStats[2][0]?.revenue || 0
    },
    month: {
      newUsers: monthStats[0],
      newAppointments: monthStats[1],
      revenue: monthStats[2][0]?.revenue || 0
    }
  };
}

export default router;