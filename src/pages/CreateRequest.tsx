import { useState } from 'react';
import { useTheme } from '../hooks/useTheme';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

// 科目列表
const subjects = [
  '数学', '英语', '语文', '物理', '化学', '生物', '历史', '地理', '政治', '计算机', '艺术', '体育'
];

// 年级列表
const grades = [
  '小学一年级', '小学二年级', '小学三年级', '小学四年级', '小学五年级', '小学六年级',
  '初中一年级', '初中二年级', '初中三年级',
  '高中一年级', '高中二年级', '高中三年级'
];

// 教学方式
const teachingMethods = [
  '线上', '线下', '线上+线下'
];

// 价格区间
const priceRanges = [
  '100元以下', '100-150元', '150-200元', '200-250元', '250-300元', '300元以上'
];

// 个性化标签
const tags = [
  '有耐心', '教学经验丰富', '擅长应试', '注重基础', '善于沟通', '有亲和力',
  '名校毕业', '专业教师', '幽默风趣', '责任心强', '教学方法独特'
];

export default function CreateRequest() {
  const { theme } = useTheme();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    childName: '',
    grade: '',
    subjects: [] as string[],
    teachingMethod: '',
    priceRange: '',
    location: '',
    preferredTime: '',
    requirements: '',
    selectedTags: [] as string[],
    contactName: '',
    contactPhone: ''
  });
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubjectToggle = (subject: string) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject]
    }));
  };

  const handleTagToggle = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      selectedTags: prev.selectedTags.includes(tag)
        ? prev.selectedTags.filter(t => t !== tag)
        : [...prev.selectedTags, tag]
    }));
  };

  const handleNextStep = () => {
    // 简单的表单验证
    if (step === 1) {
      if (!formData.childName || !formData.grade || formData.subjects.length === 0) {
        toast.error('请填写必要的学生信息');
        return;
      }
    } else if (step === 2) {
      if (!formData.teachingMethod || !formData.priceRange) {
        toast.error('请选择教学方式和价格区间');
        return;
      }
    }
    
    setStep(prevStep => prevStep + 1);
  };

  const handlePrevStep = () => {
    setStep(prevStep => prevStep - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 提交表单验证
    if (!formData.contactName || !formData.contactPhone) {
      toast.error('请填写联系人信息');
      return;
    }
    
    // 模拟提交请求
    setTimeout(() => {
      toast.success('需求发布成功！我们将尽快为您匹配合适的家教老师');
      navigate('/');
    }, 1500);
  };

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
          <h1 className="text-xl font-bold">发布家教需求</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          transition={{ duration: 0.6 }}
          className={`max-w-3xl mx-auto p-6 rounded-2xl shadow-md ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}
        >
          {/* 步骤指示器 */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step >= 1 ? 'bg-blue-500 text-white' : theme === 'dark' ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-500'
              }`}>
                <span>1</span>
              </div>
              <span className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>学生信息</span>
            </div>
            <div className={`flex-1 h-1 mx-2 ${
              step >= 2 ? 'bg-blue-500' : theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
            }`}></div>
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step >= 2 ? 'bg-blue-500 text-white' : theme === 'dark' ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-500'
              }`}>
                <span>2</span>
              </div>
              <span className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>需求详情</span>
            </div>
            <div className={`flex-1 h-1 mx-2 ${
              step >= 3 ? 'bg-blue-500' : theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
            }`}></div>
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step >= 3 ? 'bg-blue-500 text-white' : theme === 'dark' ? 'bg-gray-700 text-gray-400' : 'bg-gray-200 text-gray-500'
              }`}>
                <span>3</span>
              </div>
              <span className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>联系方式</span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-xl font-bold mb-6">学生基本信息</h2>
                
                <div className="mb-6">
                  <label htmlFor="childName" className="block text-sm font-medium mb-2">学生姓名</label>
                  <div className={`relative ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg overflow-hidden`}>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fa-solid fa-user-graduate text-gray-400"></i>
                    </div>
                    <input
                      type="text"
                      id="childName"
                      name="childName"
                      value={formData.childName}
                      onChange={handleInputChange}
                      placeholder="请输入学生姓名"
                      className={`w-full pl-10 pr-3 py-3 outline-none ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}
                      required
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label htmlFor="grade" className="block text-sm font-medium mb-2">所在年级</label>
                  <div className={`relative ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg overflow-hidden`}>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fa-solid fa-graduation-cap text-gray-400"></i>
                    </div>
                    <select
                      id="grade"
                      name="grade"
                      value={formData.grade}
                      onChange={handleInputChange}
                      className={`w-full pl-10 pr-3 py-3 outline-none appearance-none ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}
                      required
                    >
                      <option value="">请选择年级</option>
                      {grades.map((grade) => (
                        <option key={grade} value={grade}>{grade}</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <i className="fa-solid fa-chevron-down text-gray-400"></i>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium mb-3">需要辅导的科目（可多选）</label>
                  <div className="flex flex-wrap gap-2">
                    {subjects.map((subject) => (
                      <label
                        key={subject}
                        className={`px-3 py-2 rounded-lg cursor-pointer transition-all text-sm ${
                          formData.subjects.includes(subject)
                            ? 'bg-blue-500 text-white'
                            : theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.subjects.includes(subject)}
                          onChange={() => handleSubjectToggle(subject)}
                          className="sr-only"
                        />
                        {subject}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <label htmlFor="requirements" className="block text-sm font-medium mb-2">学习情况说明</label>
                  <textarea
                    id="requirements"
                    name="requirements"
                    value={formData.requirements}
                    onChange={handleInputChange}
                    placeholder="请简要描述学生的学习情况、薄弱环节、学习目标等"
                    rows={4}
                    className={`w-full px-3 py-3 rounded-lg outline-none ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}
                  ></textarea>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-xl font-bold mb-6">家教需求详情</h2>
                
                <div className="mb-6">
                  <label htmlFor="teachingMethod" className="block text-sm font-medium mb-2">教学方式</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {teachingMethods.map((method) => (
                      <label
                        key={method}
                        className={`p-4 rounded-lg cursor-pointer transition-all border-2 ${
                          formData.teachingMethod === method
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : theme === 'dark' ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center">
                          <input
                            type="radio"
                            name="teachingMethod"
                            value={method}
                            checked={formData.teachingMethod === method}
                            onChange={handleInputChange}
                            className="mr-3"
                          />
                          <span>{method}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <label htmlFor="priceRange" className="block text-sm font-medium mb-2">每小时预算</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {priceRanges.map((range) => (
                      <label
                        key={range}
                        className={`p-4 rounded-lg cursor-pointer transition-all border-2 ${
                          formData.priceRange === range
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : theme === 'dark' ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center">
                          <input
                            type="radio"
                            name="priceRange"
                            value={range}
                            checked={formData.priceRange === range}
                            onChange={handleInputChange}
                            className="mr-3"
                          />
                          <span>{range}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {formData.teachingMethod === '线下' || formData.teachingMethod === '线上+线下' ? (
                  <div className="mb-6">
                    <label htmlFor="location" className="block text-sm font-medium mb-2">上课地点</label>
                    <div className={`relative ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg overflow-hidden`}>
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <i className="fa-solid fa-map-marker-alt text-gray-400"></i>
                      </div>
                      <input
                        type="text"
                        id="location"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="请输入上课地点"
                        className={`w-full pl-10 pr-3 py-3 outline-none ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}
                      />
                    </div>
                  </div>
                ) : null}

                <div className="mb-6">
                  <label htmlFor="preferredTime" className="block text-sm font-medium mb-2">期望上课时间</label>
                  <div className={`relative ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg overflow-hidden`}>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fa-solid fa-calendar-alt text-gray-400"></i>
                    </div>
                    <textarea
                      id="preferredTime"
                      name="preferredTime"
                      value={formData.preferredTime}
                      onChange={handleInputChange}
                      placeholder="请描述期望的上课时间，如：周一、周三晚上19:00-21:00，周六上午9:00-12:00"
                      rows={3}
                      className={`w-full pl-10 pr-3 py-3 rounded-lg outline-none ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}
                    ></textarea>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium mb-3">对家教老师的期望（可多选）</label>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <label
                        key={tag}
                        className={`px-3 py-2 rounded-lg cursor-pointer transition-all text-sm ${
                          formData.selectedTags.includes(tag)
                            ? 'bg-blue-500 text-white'
                            : theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.selectedTags.includes(tag)}
                          onChange={() => handleTagToggle(tag)}
                          className="sr-only"
                        />
                        {tag}
                      </label>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-xl font-bold mb-6">联系方式</h2>
                
                <div className={`p-4 rounded-lg mb-6 ${theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50'} border ${theme === 'dark' ? 'border-blue-800' : 'border-blue-200'}`}>
                  <div className="flex items-start">
                    <i className="fa-solid fa-info-circle text-blue-500 mt-1 mr-3"></i>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      请填写真实有效的联系方式，我们将在匹配到合适的家教老师后第一时间与您联系。
                    </p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <label htmlFor="contactName" className="block text-sm font-medium mb-2">联系人姓名</label>
                  <div className={`relative ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg overflow-hidden`}>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fa-solid fa-user text-gray-400"></i>
                    </div>
                    <input
                      type="text"
                      id="contactName"
                      name="contactName"
                      value={formData.contactName}
                      onChange={handleInputChange}
                      placeholder="请输入联系人姓名"
                      className={`w-full pl-10 pr-3 py-3 outline-none ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}
                      required
                    />
                  </div>
                </div>

                <div className="mb-6">
                  <label htmlFor="contactPhone" className="block text-sm font-medium mb-2">联系电话</label>
                  <div className={`relative ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg overflow-hidden`}>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fa-solid fa-phone-alt text-gray-400"></i>
                    </div>
                    <input
                      type="tel"
                      id="contactPhone"
                      name="contactPhone"
                      value={formData.contactPhone}
                      onChange={handleInputChange}
                      placeholder="请输入联系电话"
                      className={`w-full pl-10 pr-3 py-3 outline-none ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}
                      required
                    />
                  </div>
                </div>

                {/* 订单预览 */}
                <div className={`p-6 rounded-lg mb-6 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className="text-lg font-semibold mb-4">需求预览</h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>学生姓名</span>
                      <span>{formData.childName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>所在年级</span>
                      <span>{formData.grade}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>辅导科目</span>
                      <span>{formData.subjects.join('、')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>教学方式</span>
                      <span>{formData.teachingMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>预算范围</span>
                      <span>{formData.priceRange}</span>
                    </div>
                    {formData.location && (
                      <div className="flex justify-between">
                        <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>上课地点</span>
                        <span>{formData.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            <div className="flex space-x-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className={`flex-1 py-3 rounded-lg ${
                    theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'
                  } font-medium transition-colors`}
                >
                  上一步
                </button>
              ) : (
                <div className="flex-1"></div>
              )}
              
              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="flex-1 py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors flex items-center justify-center"
                >
                  下一步
                  <i className="fa-solid fa-arrow-right ml-2"></i>
                </button>
              ) : (
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors flex items-center justify-center"
                >
                  发布需求
                  <i className="fa-solid fa-paper-plane ml-2"></i>
                </button>
              )}
            </div>
          </form>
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