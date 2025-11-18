import { useParams } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { motion } from 'framer-motion';
import { useState } from 'react';

// 模拟家教详情数据
const mockTutorDetail = {
  id: '1',
  name: '张明',
  avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=portrait_4_3&prompt=Chinese%20male%20university%20student%20smiling&sign=a6933725e5d68782c6e45ade138b6170',
  banner: 'https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=Classroom%20with%20blackboard%20and%20students&sign=74b8b1870f6c9462d28e7a86ec29b2d7',
  subjects: ['数学', '物理'],
  rating: 4.9,
  reviewsCount: 128,
  price: 150,
  university: '北京大学',
  level: '本科大四',
  major: '物理学',
  gender: '男',
  address: '北京市海淀区',
  teachingMethod: ['线上', '线下'],
  experience: '2年家教经验，已教授50+学生',
  bio: '北京大学物理系学生，连续三年获得一等奖学金，拥有丰富的家教经验。擅长高中数学和物理教学，特别是针对高考难点的讲解。我注重培养学生的逻辑思维能力和解题方法，善于用简单的方式解释复杂的概念，让学生真正理解和掌握知识。',
  education: [
    {
      id: 'edu_1',
      school: '北京大学',
      degree: '本科',
      major: '物理学',
      startDate: '2021-09',
      endDate: '2025-06',
      description: '连续三年获得一等奖学金，担任物理学习委员'
    }
  ],
  teachingExperience: [
    {
      id: 'exp_1',
      subject: '高中数学',
      level: '高中三年级',
      duration: '1年',
      description: '辅导高三学生数学，帮助其从80分提升到120分，成功考入理想大学'
    },
    {
      id: 'exp_2',
      subject: '高中物理',
      level: '高中二年级',
      duration: '8个月',
      description: '辅导高二学生物理，重点攻克力学和电磁学难点，学生成绩显著提升'
    }
  ],
  certifications: [
    {
      id: 'cert_1',
      name: '大学英语六级',
      level: '优秀',
      date: '2023-06'
    },
    {
      id: 'cert_2',
      name: '高中物理教师资格证',
      date: '2024-03'
    }
  ],
  schedules: [
    { day: '周一', time: '19:00-21:00', available: true },
    { day: '周二', time: '18:00-20:00', available: true },
    { day: '周三', time: '20:00-22:00', available: false },
    { day: '周四', time: '19:00-21:00', available: true },
    { day: '周五', time: '18:00-20:00', available: true },
    { day: '周六', time: '09:00-12:00, 14:00-17:00', available: true },
    { day: '周日', time: '10:00-12:00, 15:00-18:00', available: true }
  ],
  reviews: [
    {
      id: 'rev_1',
      studentName: '李同学',
      avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=portrait_4_3&prompt=Chinese%20high%20school%20student%20male&sign=6c49dd25b91f42bf5f77004a71a16d04',
      rating: 5,
      date: '2025-11-15',
      content: '张老师的物理课非常生动有趣，之前我对物理一窍不通，经过他的辅导，现在我的物理成绩有了很大的提高。他很有耐心，总是一遍一遍地给我讲解直到我理解为止。'
    },
    {
      id: 'rev_2',
      studentName: '王同学',
      avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=portrait_4_3&prompt=Chinese%20high%20school%20student%20female&sign=85ca00fb7ab6d0673a59319b79b9feb2',
      rating: 5,
      date: '2025-11-10',
      content: '张老师的数学教学方法很独特，他注重解题思路的培养，而不仅仅是答案。在他的帮助下，我的数学成绩从班级中等提升到了前几名。非常感谢张老师！'
    },
    {
      id: 'rev_3',
      studentName: '陈同学',
      avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=portrait_4_3&prompt=Chinese%20high%20school%20student%20male&sign=6c49dd25b91f42bf5f77004a71a16d04',
      rating: 4,
      date: '2025-11-05',
      content: '张老师很专业，教学认真负责。唯一的建议是希望能够增加一些练习题的讲解，帮助我们更好地巩固所学知识。'
    }
  ],
  stats: {
    students: 50,
    completedLessons: 200,
    satisfactionRate: 98,
    responseTime: '15分钟'
  }
};

export default function TutorProfile() {
  const { id } = useParams();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('about');
  const [showBookingModal, setShowBookingModal] = useState(false);
  
  // 实际项目中这里应该根据id从API获取家教详情
  const tutor = mockTutorDetail;

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      {/* 头部导航 */}
      <header className={`sticky top-0 z-50 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-md`}>
        <div className="container mx-auto px-4 py-4 flex items-center">
          <a 
            href="#" 
            className={`mr-6 ${theme === 'dark' ? 'hover:text-gray-300' : 'hover:text-gray-700'}`}
          >
            <i className="fa-solid fa-arrow-left text-lg"></i>
          </a>
          <h1 className="text-xl font-bold">家教详情</h1>
        </div>
      </header>

      <main>
        {/* 家教基本信息 */}
        <div className="relative">
          <img 
            src={tutor.banner} 
            alt="教学环境" 
            className="w-full h-64 object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
            <div className="container mx-auto">
              <div className="flex flex-wrap items-end">
                <div className="relative">
                  <img 
                    src={tutor.avatar} 
                    alt={tutor.name} 
                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                  <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-green-500 border-2 border-white flex items-center justify-center">
                    <i className="fa-solid fa-check text-white"></i>
                  </div>
                </div>
                <div className="ml-4 mb-2">
                  <div className="flex items-center">
                    <h2 className="text-2xl font-bold text-white">{tutor.name}</h2>
                    <span className="ml-2 px-2 py-0.5 rounded text-xs bg-blue-500 text-white">
                      {tutor.gender}
                    </span>
                  </div>
                  <p className="text-white/90">{tutor.university} · {tutor.major} · {tutor.level}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 关键信息 */}
        <div className={`container mx-auto px-4 -mt-6`}>
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            transition={{ duration: 0.6 }}
            className={`p-6 rounded-xl shadow-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
          >
            <div className="flex flex-wrap justify-between items-center mb-6">
              <div className="flex items-center">
                <div className="flex items-center bg-yellow-100 text-yellow-800 rounded-lg px-3 py-1 mr-3">
                  <i className="fa-solid fa-star text-yellow-500 mr-1"></i>
                  <span className="font-bold">{tutor.rating}</span>
                  <span className={`text-xs ml-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    ({tutor.reviewsCount}条评价)
                  </span>
                </div>
                <div className="flex items-center">
                  <i className={`fa-solid fa-graduation-cap mr-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}></i>
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{tutor.experience}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}>
                  <i className="fa-solid fa-share-alt"></i>
                </button>
                <button className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}>
                  <i className="fa-solid fa-heart"></i>
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} text-center`}>
                <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>学员数量</p>
                <p className="text-xl font-bold">{tutor.stats.students}+</p>
              </div>
              <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} text-center`}>
                <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>完成课时</p>
                <p className="text-xl font-bold">{tutor.stats.completedLessons}+</p>
              </div>
              <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} text-center`}>
                <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>满意度</p>
                <p className="text-xl font-bold">{tutor.stats.satisfactionRate}%</p>
              </div>
              <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} text-center`}>
                <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>响应时间</p>
                <p className="text-xl font-bold">{tutor.stats.responseTime}</p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-6">
              {tutor.subjects.map((subject) => (
                <span 
                  key={subject} 
                  className={`px-3 py-1 rounded-full text-xs ${
                    theme === 'dark' ? 'bg-blue-900/40 text-blue-300' : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {subject}
                </span>
              ))}
              {tutor.teachingMethod.map((method) => (
                <span 
                  key={method} 
                  className={`px-3 py-1 rounded-full text-xs ${
                    theme === 'dark' ? 'bg-green-900/40 text-green-300' : 'bg-green-100 text-green-800'
                  }`}
                >
                  {method}
                </span>
              ))}
            </div>
            
            <div className="flex flex-wrap gap-4">
              <div className="flex-1">
                <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>价格</p>
                <p className="text-2xl font-bold text-blue-500">{tutor.price}元/小时</p>
              </div>
              <div className="flex-1">
                <p className={`text-sm mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>授课地区</p>
                <p className="text-lg">{tutor.address}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* 操作按钮 */}
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-wrap gap-4">
            <button 
              className={`flex-1 py-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors flex items-center justify-center`}
            >
              <i className="fa-solid fa-comment mr-2"></i>
              在线咨询
            </button>
            <button 
              onClick={() => setShowBookingModal(true)}
              className="flex-1 py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors flex items-center justify-center"
            >
              <i className="fa-solid fa-calendar-plus mr-2"></i>
              立即预约
            </button>
          </div>
        </div>

        {/* 选项卡内容 */}
        <div className="container mx-auto px-4 pb-8">
          {/* 选项卡导航 */}
          <div className={`rounded-xl overflow-hidden mb-6 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-md`}>
            <div className="flex">
              <button
                onClick={() => setActiveTab('about')}
                className={`flex-1 py-4 text-center font-medium ${
                  activeTab === 'about' 
                    ? 'bg-blue-500 text-white' 
                    : theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                } transition-colors`}
              >
                个人简介
              </button>
              <button
                onClick={() => setActiveTab('experience')}
                className={`flex-1 py-4 text-center font-medium ${
                  activeTab === 'experience' 
                    ? 'bg-blue-500 text-white' 
                    : theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                } transition-colors`}
              >
                教学经验
              </button>
              <button
                onClick={() => setActiveTab('schedule')}
                className={`flex-1 py-4 text-center font-medium ${
                  activeTab === 'schedule' 
                    ? 'bg-blue-500 text-white' 
                    : theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                } transition-colors`}
              >
                授课时间
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`flex-1 py-4 text-center font-medium ${
                  activeTab === 'reviews' 
                    ? 'bg-blue-500 text-white' 
                    : theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                } transition-colors`}
              >
                学员评价
              </button>
            </div>
          </div>

          {/* 选项卡内容 */}
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className={`rounded-xl p-6 shadow-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
          >
            {/* 个人简介 */}
            {activeTab === 'about' && (
              <motion.div variants={fadeIn}>
                <h3 className="text-xl font-bold mb-4">个人简介</h3>
                <p className={`mb-6 leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  {tutor.bio}
                </p>
                
                <h3 className="text-xl font-bold mb-4">教育背景</h3>
                {tutor.education.map((edu) => (
                  <div key={edu.id} className={`mb-4 p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold">{edu.school}</h4>
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {edu.startDate} - {edu.endDate}
                      </span>
                    </div>
                    <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {edu.degree} · {edu.major}
                    </p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      {edu.description}
                    </p>
                  </div>
                ))}
                
                <h3 className="text-xl font-bold mb-4">资格证书</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {tutor.certifications.map((cert) => (
                    <div key={cert.id} className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} flex justify-between items-center`}>
                      <div>
                        <h4 className="font-semibold">{cert.name}</h4>
                        {cert.level && (
                          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            等级: {cert.level}
                          </p>
                        )}
                      </div>
                      <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {cert.date}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* 教学经验 */}
            {activeTab === 'experience' && (
              <motion.div variants={fadeIn}>
                <div className="space-y-6">
                  {tutor.teachingExperience.map((exp) => (
                    <div key={exp.id} className={`p-4 rounded-lg border-l-4 border-blue-500 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">{exp.subject}</h4>
                        <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          {exp.duration}
                        </span>
                      </div>
                      <p className={`text-sm mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        教学对象: {exp.level}
                      </p>
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {exp.description}
                      </p>
                    </div>
                  ))}
                </div>
                
                {/* 教学特点 */}
                <div className="mt-8">
                  <h3 className="text-xl font-bold mb-4">教学特点</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { title: '注重理解', desc: '不死记硬背，注重概念理解和应用' },
                      { title: '因材施教', desc: '根据学生特点制定个性化教学计划' },
                      { title: '耐心细致', desc: '耐心解答问题，直到学生完全理解' },
                      { title: '方法引导', desc: '教授解题思路和学习方法，而非仅仅答案' }
                    ].map((feature, index) => (
                      <div key={index} className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <h4 className="font-semibold mb-2">{feature.title}</h4>
                        <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                          {feature.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 授课时间 */}
            {activeTab === 'schedule' && (
              <motion.div variants={fadeIn}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {tutor.schedules.map((schedule) => (
                    <div 
                      key={schedule.day} 
                      className={`p-4 rounded-lg flex justify-between items-center ${
                        theme === 'dark' 
                          ? schedule.available ? 'bg-gray-700' : 'bg-gray-800 text-gray-500' 
                          : schedule.available ? 'bg-gray-50' : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      <div className="font-medium">{schedule.day}</div>
                      <div className="flex items-center">
                        <span className="mr-3">{schedule.time}</span>
                        <span className={`w-3 h-3 rounded-full ${
                          schedule.available 
                            ? 'bg-green-500' 
                            : 'bg-red-500'
                        }`}></span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className={`mt-6 p-4 rounded-lg ${theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50'} border ${theme === 'dark' ? 'border-blue-800' : 'border-blue-200'}`}>
                  <div className="flex items-start">
                    <i className="fa-solid fa-info-circle text-blue-500 mt-1 mr-3"></i>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      以上是老师的常规授课时间，如您有特殊时间需求，可通过在线咨询与老师协商。
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 学员评价 */}
            {activeTab === 'reviews' && (
              <motion.div variants={fadeIn}>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-bold">学员评价</h3>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                     共 {tutor.reviewsCount} 条评价
                    </p>
                  </div>
                  <div className="flex items-center">
                    <span className="text-3xl font-bold text-blue-500">{tutor.rating}</span>
                    <div className="ml-2">
                      <div className="flex text-yellow-500">
                        {[...Array(5)].map((_, i) => (
                          <i key={i} className="fa-solid fa-star"></i>
                        ))}
                      </div>
                      <span className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                        综合评分
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* 评价标签 */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {[
                    { name: '教学认真', count: 86 },
                    { name: '有耐心', count: 78 },
                    { name: '方法独特', count: 65 },
                    { name: '通俗易懂', count: 59 },
                    { name: '责任心强', count: 52 }
                  ].map((tag, index) => (
                    <span 
                      key={index} 
                      className={`px-3 py-1 rounded-full text-xs ${
                        theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
                      }`}
                    >
                      {tag.name} ({tag.count})
                    </span>
                  ))}
                </div>
                
                {/* 评价列表 */}
                <div className="space-y-6">
                  {tutor.reviews.map((review) => (
                    <div key={review.id} className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className="flex items-center mb-4">
                        <img 
                          src={review.avatar} 
                          alt={review.studentName} 
                          className="w-10 h-10 rounded-full object-cover mr-3"
                        />
                        <div>
                          <h4 className="font-medium">{review.studentName}</h4>
                          <div className="flex items-center">
                            <div className="flex text-yellow-500">
                              {[...Array(review.rating)].map((_, i) => (
                                <i key={i} className="fa-solid fa-star text-xs"></i>
                              ))}
                            </div>
                            <span className={`text-xs ml-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                              {review.date}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {review.content}
                      </p>
                    </div>
                  ))}
                </div>
                
                {/* 分页 */}
                <div className="mt-8 flex justify-center">
                  <div className="flex space-x-2">
                    <button className={`px-4 py-2 rounded-lg bg-blue-500 text-white`}>1</button>
                    <button 
                      className={`px-4 py-2 rounded-lg ${
                        theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                      } transition-colors`}
                    >
                      2
                    </button>
                    <button 
                      className={`px-4 py-2 rounded-lg ${
                        theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                      } transition-colors`}
                    >
                      3
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </main>

      {/* 预约弹窗 */}
      {showBookingModal && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowBookingModal(false)}
        >
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className={`w-full max-w-lg rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-lg p-6`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">预约课程</h3>
              <button 
                onClick={() => setShowBookingModal(false)}
                className={`p-2 rounded-full ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
              ><i className="fa-solid fa-times"></i>
              </button>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">选择日期</label>
              <input 
                type="date" 
                className={`w-full px-3 py-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border outline-none`}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">选择时间</label>
              <select 
                className={`w-full px-3 py-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border outline-none`}
              >
                <option value="">请选择时间段</option>
                <option value="19:00-21:00">周一 19:00-21:00</option>
                <option value="18:00-20:00">周二 18:00-20:00</option>
                <option value="19:00-21:00">周四 19:00-21:00</option>
                <option value="18:00-20:00">周五 18:00-20:00</option>
                <option value="09:00-12:00">周六 09:00-12:00</option>
                <option value="14:00-17:00">周六 14:00-17:00</option>
                <option value="10:00-12:00">周日 10:00-12:00</option>
                <option value="15:00-18:00">周日 15:00-18:00</option>
              </select>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">选择科目</label>
              <select 
                className={`w-full px-3 py-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border outline-none`}
              >
                <option value="">请选择科目</option>
                {tutor.subjects.map((subject) => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">教学方式</label>
              <div className="flex space-x-4">
                {tutor.teachingMethod.map((method) => (
                  <label key={method} className="flex items-center">
                    <input 
                      type="radio" 
                      name="teachingMethod" 
                      value={method}
                      className="mr-2"
                    />
                    <span>{method}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">备注信息</label>
              <textarea 
                className={`w-full px-3 py-2 rounded-lg ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'} border outline-none`}
                rows={3}
                placeholder="请输入您的特殊需求或其他备注信息"
              ></textarea>
            </div>
            
            <div className={`p-4 rounded-lg mb-6 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex justify-between mb-2">
                <span>课程单价</span>
                <span>{tutor.price}元/小时</span>
              </div>
              <div className="flex justify-between mb-2">
                <span>课时数</span>
                <span>2小时</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>总计金额</span>
                <span className="text-blue-500">{tutor.price * 2}元</span>
              </div>
            </div>
            
            <button className="w-full py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors">
              确认预约并支付
            </button>
          </motion.div>
        </motion.div>
      )}

      {/* 页脚 */}
      <footer className={`py-6 mt-12 ${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
        <div className="container mx-auto px-4 text-center text-sm">
          <p>© 2025 家教帮 版权所有</p>
        </div>
      </footer>
    </div>
  );
}