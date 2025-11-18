import express from 'express';
import User from '../models/User.js';
import { validatePagination } from '../middleware/validation.js';

const router = express.Router();

// 高级搜索功能
router.get('/', validatePagination, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      q, // 搜索关键词
      subject,
      university,
      minRating = 0,
      maxPrice,
      minExperience = 0,
      teachingMethod,
      location,
      sortBy = 'rating',
      availableOnly = true
    } = req.query;
    
    // 构建查询条件
    const query = {
      role: 'tutor',
      isActive: true,
      'tutorProfile.isActive': availableOnly,
      'stats.averageRating': { $gte: parseFloat(minRating) },
      'tutorProfile.teachingExperience': { $gte: parseInt(minExperience) }
    };
    
    // 关键词搜索
    if (q) {
      query.$or = [
        { username: { $regex: q, $options: 'i' } },
        { 'tutorProfile.bio': { $regex: q, $options: 'i' } },
        { 'tutorProfile.major': { $regex: q, $options: 'i' } },
        { 'tutorProfile.achievements': { $regex: q, $options: 'i' } }
      ];
    }
    
    // 科目筛选
    if (subject) {
      query['tutorProfile.subjects'] = subject;
    }
    
    // 学校筛选
    if (university) {
      query['tutorProfile.university'] = new RegExp(university, 'i');
    }
    
    // 价格筛选
    if (maxPrice) {
      query['tutorProfile.hourlyRate'] = { $lte: parseFloat(maxPrice) };
    }
    
    // 教学方式筛选
    if (teachingMethod) {
      query['tutorProfile.teachingMethod'] = teachingMethod;
    }
    
    // 位置筛选
    if (location) {
      query['tutorProfile.availableLocations'] = new RegExp(location, 'i');
    }
    
    // 排序选项
    const sortOptions = {
      rating: { 'stats.averageRating': -1, 'stats.totalReviews': -1 },
      price_asc: { 'tutorProfile.hourlyRate': 1 },
      price_desc: { 'tutorProfile.hourlyRate': -1 },
      experience: { 'tutorProfile.teachingExperience': -1 },
      newest: { createdAt: -1 },
      popularity: { 'stats.totalStudents': -1 }
    };
    
    const sort = sortOptions[sortBy] || sortOptions.rating;
    
    // 执行搜索
    const tutors = await User.find(query)
      .select('username avatar tutorProfile stats verificationLevel createdAt')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();
    
    const total = await User.countDocuments(query);
    
    // 获取搜索筛选条件统计
    const filterStats = await getFilterStats(query);
    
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
      studentsCount: tutor.stats?.totalStudents || 0,
      verificationLevel: tutor.verificationLevel,
      isAvailable: tutor.tutorProfile?.isActive || false,
      location: tutor.tutorProfile?.availableLocations || []
    }));
    
    res.json({
      status: 'success',
      data: {
        tutors: formattedTutors,
        filters: filterStats,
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
      message: '搜索失败'
    });
  }
});

// 热门搜索关键词
router.get('/hot-keywords', async (req, res) => {
  try {
    // 获取热门搜索关键词（这里可以集成缓存或分析系统）
    const hotKeywords = [
      { keyword: '数学', count: 1289 },
      { keyword: '英语', count: 985 },
      { keyword: '物理', count: 756 },
      { keyword: '化学', count: 643 },
      { keyword: '编程', count: 532 },
      { keyword: '清华大学', count: 489 },
      { keyword: '北京大学', count: 476 },
      { keyword: '线上教学', count: 412 }
    ];
    
    res.json({
      status: 'success',
      data: {
        keywords: hotKeywords
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取热门关键词失败'
    });
  }
});

// 搜索建议
router.get('/suggestions', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.json({
        status: 'success',
        data: {
          suggestions: []
        }
      });
    }
    
    // 科目建议
    const subjectSuggestions = await User.distinct('tutorProfile.subjects', {
      'tutorProfile.subjects': { $regex: q, $options: 'i' }
    });
    
    // 学校建议
    const universitySuggestions = await User.distinct('tutorProfile.university', {
      'tutorProfile.university': { $regex: q, $options: 'i' }
    });
    
    // 家教用户名建议
    const tutorSuggestions = await User.find({
      role: 'tutor',
      username: { $regex: q, $options: 'i' }
    })
    .select('username avatar')
    .limit(5)
    .lean();
    
    const suggestions = [
      ...subjectSuggestions.map(s => ({ type: 'subject', value: s })),
      ...universitySuggestions.map(u => ({ type: 'university', value: u })),
      ...tutorSuggestions.map(t => ({ type: 'tutor', value: t.username, avatar: t.avatar }))
    ];
    
    res.json({
      status: 'success',
      data: {
        suggestions: suggestions.slice(0, 10) // 限制返回数量
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取搜索建议失败'
    });
  }
});

// 获取筛选条件统计
async function getFilterStats(baseQuery) {
  try {
    const stats = await Promise.all([
      // 科目统计
      User.aggregate([
        { $match: baseQuery },
        { $unwind: '$tutorProfile.subjects' },
        {
          $group: {
            _id: '$tutorProfile.subjects',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      
      // 价格区间统计
      User.aggregate([
        { $match: baseQuery },
        {
          $bucket: {
            groupBy: '$tutorProfile.hourlyRate',
            boundaries: [0, 50, 100, 150, 200, 300, 500],
            default: '500+',
            output: {
              count: { $sum: 1 }
            }
          }
        }
      ]),
      
      // 评分分布
      User.aggregate([
        { $match: baseQuery },
        {
          $bucket: {
            groupBy: '$stats.averageRating',
            boundaries: [0, 3, 3.5, 4, 4.5, 5],
            output: {
              count: { $sum: 1 }
            }
          }
        }
      ]),
      
      // 教学经验分布
      User.aggregate([
        { $match: baseQuery },
        {
          $bucket: {
            groupBy: '$tutorProfile.teachingExperience',
            boundaries: [0, 1, 2, 3, 5, 10],
            default: '10+',
            output: {
              count: { $sum: 1 }
            }
          }
        }
      ])
    ]);
    
    return {
      subjects: stats[0],
      priceRanges: stats[1],
      ratingRanges: stats[2],
      experienceRanges: stats[3]
    };
  } catch (error) {
    console.error('获取筛选统计失败:', error);
    return {};
  }
}

export default router;