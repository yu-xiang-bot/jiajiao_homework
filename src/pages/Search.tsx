import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { motion } from 'framer-motion';

// 模拟家教数据
const mockTutors = [
  {
    id: '1',
    name: '张明',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=portrait_4_3&prompt=Chinese%20male%20university%20student%20smiling&sign=a6933725e5d68782c6e45ade138b6170',
    subjects: ['数学', '物理'],
    rating: 4.9,
    reviews: 128,
    price: 150,
    university: '北京大学',
    level: '本科大四',
    experience: '2年家教经验',
    gender: '男',
    address: '北京市海淀区',
    teachingMethod: ['线上', '线下'],
    bio: '北京大学物理系学生，擅长高中数学和物理教学，有丰富的家教经验，善于用简单的方法解释复杂的概念。'
  },
  {
    id: '2',
    name: '李华',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=portrait_4_3&prompt=Chinese%20female%20university%20student%20smiling&sign=831528816dd18c9e96055b7e1a1c95d0',
    subjects: ['英语', '语文'],
    rating: 4.8,
    reviews: 95,
    price: 130,
    university: '清华大学',
    level: '本科大三',
    experience: '1.5年家教经验',
    gender: '女',
    address: '北京市朝阳区',
    teachingMethod: ['线上'],
    bio: '清华大学英语专业学生，英语专业八级，擅长初中和高中英语教学，注重口语和听力的培养。'
  },
  {
    id: '3',
    name: '王芳',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=portrait_4_3&prompt=Chinese%20female%20university%20student%20smiling&sign=831528816dd18c9e96055b7e1a1c95d0%20glasses',
    subjects: ['化学', '生物'],
    rating: 4.7,
    reviews: 87,
    price: 140,
    university: '复旦大学',
    level: '硕士一年级',
    experience: '3年家教经验',
    gender: '女',
    address: '上海市杨浦区',
    teachingMethod: ['线上', '线下'],
    bio: '复旦大学化学系硕士，有丰富的高中化学和生物教学经验，善于激发学生的学习兴趣。'
  },
  {
    id: '4',
    name: '刘伟',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=portrait_4_3&prompt=Chinese%20male%20university%20student%20smiling&sign=a6933725e5d68782c6e45ade138b6170%20glasses',
    subjects: ['数学', '化学'],
    rating: 4.6,
    reviews: 72,
    price: 120,
    university: '上海交通大学',
    level: '本科大四',
    experience: '2年家教经验',
    gender: '男',
    address: '上海市徐汇区',
    teachingMethod: ['线上', '线下'],
    bio: '上海交通大学数学系学生，擅长初中和高中数学和化学教学，注重解题方法的指导。'
  },
  {
    id: '5',
    name: '陈静',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=portrait_4_3&prompt=Chinese%20female%20university%20student%20smiling&sign=831528816dd18c9e96055b7e1a1c95d0%20long%20hair',
    subjects: ['英语', '历史'],
    rating: 4.8,
    reviews: 103,
    price: 135,
    university: '浙江大学',
    level: '硕士二年级',
    experience: '4年家教经验',
    gender: '女',
    address: '杭州市西湖区',
    teachingMethod: ['线上'],
    bio: '浙江大学英语专业硕士，英语专业八级，有丰富的高中英语和历史教学经验，教学风格亲切耐心。'
  },
  {
    id: '6',
    name: '赵强',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=portrait_4_3&prompt=Chinese%20male%20university%20student%20smiling&sign=a6933725e5d68782c6e45ade138b6170%20athletic',
    subjects: ['物理', '数学'],
    rating: 4.7,
    reviews: 89,
    price: 145,
    university: '南京大学',
    level: '本科大四',
    experience: '2.5年家教经验',
    gender: '男',
    address: '南京市鼓楼区',
    teachingMethod: ['线上', '线下'],
    bio: '南京大学物理系学生，擅长高中物理和数学教学，注重培养学生的逻辑思维能力。'
  }
];

// 科目列表
const subjects = [
  '全部', '数学', '英语', '语文', '物理', '化学', '生物', '历史', '地理', '政治'
];

// 教学方式
const teachingMethods = [
  '全部', '线上', '线下'
];

// 大学列表
const universities = [
  '全部', '北京大学', '清华大学', '复旦大学', '上海交通大学', '浙江大学', '南京大学'
];

// 价格区间
const priceRanges = [
  { label: '全部', min: 0, max: 9999 },
  { label: '100元以下', min: 0, max: 100 },
  { label: '100-150元', min: 100, max: 150 },
  { label: '150-200元', min: 150, max: 200 },
  { label: '200元以上', min: 200, max: 9999 }
];

export default function Search() {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('全部');
  const [selectedTeachingMethod, setSelectedTeachingMethod] = useState('全部');
  const [selectedUniversity, setSelectedUniversity] = useState('全部');
  const [selectedPriceRange, setSelectedPriceRange] = useState(priceRanges[0]);
  const [gender, setGender] = useState('全部');
  const [filteredTutors, setFilteredTutors] = useState(mockTutors);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // 筛选家教
  const filterTutors = () => {
    let result = mockTutors;
    
    // 按关键词筛选
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(tutor => 
        tutor.name.toLowerCase().includes(query) || 
        tutor.subjects.some(subject => subject.toLowerCase().includes(query)) ||
        tutor.university.toLowerCase().includes(query) ||
        tutor.bio.toLowerCase().includes(query)
      );
    }
    
    // 按科目筛选
    if (selectedSubject !== '全部') {
      result = result.filter(tutor => tutor.subjects.includes(selectedSubject));
    }
    
    // 按教学方式筛选
    if (selectedTeachingMethod !== '全部') {
      result = result.filter(tutor => tutor.teachingMethod.includes(selectedTeachingMethod));
    }
    
    // 按大学筛选
    if (selectedUniversity !== '全部') {
      result = result.filter(tutor => tutor.university === selectedUniversity);
    }
    
    // 按价格区间筛选
    result = result.filter(tutor => 
      tutor.price >= selectedPriceRange.min && tutor.price <= selectedPriceRange.max
    );
    
    // 按性别筛选
    if (gender !== '全部') {
      result = result.filter(tutor => tutor.gender === gender);
    }
    
    setFilteredTutors(result);
  };

  // 重置筛选条件
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSubject('全部');
    setSelectedTeachingMethod('全部');
    setSelectedUniversity('全部');
    setSelectedPriceRange(priceRanges[0]);
    setGender('全部');
    setFilteredTutors(mockTutors);
  };

  // 当筛选条件改变时，应用筛选
  React.useEffect(() => {
    filterTutors();
  }, [searchQuery, selectedSubject, selectedTeachingMethod, selectedUniversity, selectedPriceRange, gender]);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      {/* 头部导航 */}
      <header className={`sticky top-0 z-50 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-md`}>
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <i className="fa-solid fa-graduation-cap text-blue-500 mr-2 text-2xl"></i>
            <h1 className="text-xl font-bold">家教帮</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`px-4 py-2 rounded-full ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} transition-colors flex items-center`}
            >
              <i className="fa-solid fa-filter mr-2"></i>
              筛选
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-2xl font-bold mb-6">找家教</h2>

          {/* 搜索框 */}
          <div className={`mb-8 p-1 rounded-full ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-md flex items-center`}>
            <div className="flex-1 p-3 rounded-l-full">
              <div className="flex items-center">
                <i className={`fa-solid fa-search mr-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}></i>
                <input 
                  type="text" 
                  placeholder="搜索家教老师、科目、大学..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full outline-none ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
                />
              </div>
            </div>
            <button 
              onClick={filterTutors}
              className="px-6 py-3 rounded-r-full bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
            >
              搜索
            </button>
          </div>

          {/* 筛选器 */}
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ 
              height: isFilterOpen ? 'auto' : 0,
              opacity: isFilterOpen ? 1 : 0
            }}
            transition={{ duration: 0.3 }}
            className={`overflow-hidden mb-8 ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-md`}
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold">高级筛选</h3>
                <button 
                  onClick={resetFilters}
                  className={`text-sm ${theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                >
                  重置筛选条件
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* 科目筛选 */}
                <div>
                  <h4 className={`text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>科目</h4>
                  <div className="flex flex-wrap gap-2">
                    {subjects.map((subject) => (
                      <button
                        key={subject}
                        onClick={() => setSelectedSubject(subject)}
                        className={`px-3 py-1 rounded-full text-sm ${
                          selectedSubject === subject 
                            ? 'bg-blue-500 text-white' 
                            : theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        } transition-colors`}
                      >
                        {subject}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* 教学方式筛选 */}
                <div>
                  <h4 className={`text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>教学方式</h4>
                  <div className="flex flex-wrap gap-2">
                    {teachingMethods.map((method) => (
                      <button
                        key={method}
                        onClick={() => setSelectedTeachingMethod(method)}
                        className={`px-3 py-1 rounded-full text-sm ${
                          selectedTeachingMethod === method 
                            ? 'bg-blue-500 text-white' 
                            : theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        } transition-colors`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* 大学筛选 */}
                <div>
                  <h4 className={`text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>毕业院校</h4>
                  <div className="flex flex-wrap gap-2">
                    {universities.map((university) => (
                      <button
                        key={university}
                        onClick={() => setSelectedUniversity(university)}
                        className={`px-3 py-1 rounded-full text-sm ${
                          selectedUniversity === university 
                            ? 'bg-blue-500 text-white' 
                            : theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        } transition-colors`}
                      >
                        {university}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* 价格区间筛选 */}
                <div>
                  <h4 className={`text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>价格区间</h4>
                  <div className="flex flex-wrap gap-2">
                    {priceRanges.map((range) => (
                      <button
                        key={range.label}
                        onClick={() => setSelectedPriceRange(range)}
                        className={`px-3 py-1 rounded-full text-sm ${
                          selectedPriceRange.label === range.label 
                            ? 'bg-blue-500 text-white' 
                            : theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        } transition-colors`}
                      >
                        {range.label}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* 性别筛选 */}
                <div>
                  <h4 className={`text-sm font-medium mb-3 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>性别</h4>
                  <div className="flex flex-wrap gap-2">
                    {['全部', '男', '女'].map((g) => (
                      <button
                        key={g}
                        onClick={() => setGender(g)}
                        className={`px-3 py-1 rounded-full text-sm ${
                          gender === g 
                            ? 'bg-blue-500 text-white' 
                            : theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        } transition-colors`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                <button 
                  onClick={filterTutors}
                  className="px-6 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
                >
                  应用筛选
                </button>
              </div>
            </div>
          </motion.div>

          {/* 搜索结果统计 */}
          <div className="flex justify-between items-center mb-6">
            <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              找到 <span className="font-bold text-blue-500">{filteredTutors.length}</span> 位家教老师
            </p>
            
            <div className="flex items-center">
              <span className={`mr-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>排序方式：</span>
              <select 
                className={`${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'} border rounded-lg px-3 py-1 outline-none`}
              >
                <option value="recommended">推荐排序</option>
                <option value="rating">评分最高</option>
                <option value="price-asc">价格从低到高</option>
                <option value="price-desc">价格从高到低</option>
                <option value="experience">经验丰富</option>
              </select>
            </div>
          </div>

          {/* 家教列表 */}
          {filteredTutors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTutors.map((tutor, index) => (
                <motion.div
                  key={tutor.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.05 * index }}
                  whileHover={{ y: -5 }}
                  className={`rounded-xl overflow-hidden shadow-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
                >
                  <div className="p-6">
                    <div className="flex items-center mb-4">
                      <img 
                        src={tutor.avatar} 
                        alt={tutor.name} 
                        className="w-16 h-16 rounded-full object-cover mr-4 border-2 border-blue-500"
                      />
                      <div>
                        <div className="flex items-center">
                          <h4 className="text-xl font-semibold">{tutor.name}</h4>
                          <span className={`ml-2 px-2 py-0.5 rounded text-xs ${
                            theme === 'dark' ? 'bg-blue-900/40 text-blue-300' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {tutor.gender}
                          </span>
                        </div>
                        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{tutor.university} · {tutor.level}</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-2 mb-3">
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
                      </div>
                      
                      <div className="flex flex-wrap gap-2 mb-3">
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
                      
                      <p className={`text-sm line-clamp-2 mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                        {tutor.bio}
                      </p>
                      
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <i className="fa-solid fa-star text-yellow-500 mr-1"></i>
                          <span className="font-medium">{tutor.rating}</span>
                          <span className={`ml-1 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            ({tutor.reviews}条评价)
                          </span>
                        </div>
                        <span className="font-bold text-blue-500">{tutor.price}元/小时</span>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Link 
                        to={`/tutor/${tutor.id}`}
                        className="flex-1 py-2 text-center rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors"
                      >
                        查看详情
                      </Link>
                      <button 
                        className={`py-2 px-4 rounded-lg ${
                          theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        } transition-colors`}
                      >
                        <i className="fa-solid fa-heart"></i>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className={`p-8 rounded-xl text-center ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-md`}>
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'
              }`}>
                <i className="fa-solid fa-search text-2xl text-gray-400"></i>
              </div>
              <h3 className="text-xl font-bold mb-2">未找到匹配的家教老师</h3>
              <p className={`mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                请尝试调整筛选条件，或搜索其他关键词
              </p>
              <button 
                onClick={resetFilters}
                className="px-6 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
              >
                重置筛选条件
              </button>
            </div>
          )}

          {/* 分页 */}
          {filteredTutors.length > 0 && (
            <div className="mt-8 flex justify-center">
              <div className="flex space-x-2">
                <button 
                  className={`px-4 py-2 rounded-lg ${
                    theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                  } transition-colors`}
                >
                  <i className="fa-solid fa-chevron-left"></i>
                </button>
                <button className="px-4 py-2 rounded-lg bg-blue-500 text-white">1</button>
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
                <span className="px-4 py-2 flex items-center">...</span>
                <button 
                  className={`px-4 py-2 rounded-lg ${
                    theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                  } transition-colors`}
                >
                  10
                </button>
                <button 
                  className={`px-4 py-2 rounded-lg ${
                    theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                  } transition-colors`}
                >
                  <i className="fa-solid fa-chevron-right"></i>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </main>

      {/* 页脚 */}
      <footer className={`py-6 mt-12 ${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
        <div className="container mx-auto px-4 text-center text-sm">
          <p>© 2025 家教帮 版权所有</p>
        </div>
      </footer>
    </div>
  );
}