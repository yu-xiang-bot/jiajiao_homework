import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { auth } from '../lib/supabase'
import { User, Mail, Phone, MapPin, GraduationCap, BookOpen, DollarSign, Save, Camera } from 'lucide-react'
import { toast } from 'sonner'

interface TutorProfile {
  subjects: string[]
  teaching_method: string[]
  hourly_rate: number
  university: string
  major: string
  grade: string
  bio: string
}

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState<'basic' | 'tutor'>('basic')
  const [isLoading, setIsLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    address: '',
    avatar_url: ''
  })

  const [tutorData, setTutorData] = useState<TutorProfile>({
    subjects: [],
    teaching_method: [],
    hourly_rate: 0,
    university: '',
    major: '',
    grade: '',
    bio: ''
  })

  const [subjectsInput, setSubjectsInput] = useState('')
  const [teachingMethodInput, setTeachingMethodInput] = useState('')

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.user_metadata?.username || '',
        email: user.email || '',
        phone: user.user_metadata?.phone || '',
        address: user.user_metadata?.address || '',
        avatar_url: user.user_metadata?.avatar_url || ''
      })
      
      setTutorData({
        subjects: user.user_metadata?.subjects || [],
        teaching_method: user.user_metadata?.teaching_method || [],
        hourly_rate: user.user_metadata?.hourly_rate || 0,
        university: user.user_metadata?.university || '',
        major: user.user_metadata?.major || '',
        grade: user.user_metadata?.grade || '',
        bio: user.user_metadata?.bio || ''
      })
      
      setSubjectsInput(user.user_metadata?.subjects?.join(', ') || '')
      setTeachingMethodInput(user.user_metadata?.teaching_method?.join(', ') || '')
    }
  }, [user])

  const handleBasicInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      await updateUser({
        ...formData,
        username: formData.username
      })
      toast.success('基本信息更新成功')
    } catch (error: any) {
      toast.error(error.message || '更新失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleTutorInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      const subjects = subjectsInput.split(',').map(s => s.trim()).filter(s => s)
      const teachingMethod = teachingMethodInput.split(',').map(s => s.trim()).filter(s => s)
      
      await updateUser({
        ...tutorData,
        subjects,
        teaching_method: teachingMethod
      })
      toast.success('家教信息更新成功')
    } catch (error: any) {
      toast.error(error.message || '更新失败')
    } finally {
      setIsLoading(false)
    }
  }

  const isTutor = user?.user_metadata?.role === 'tutor'

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">个人资料</h1>
        <p className="mt-2 text-gray-600">管理您的个人信息和偏好设置</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* 头像区域 */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-6">
            <div className="relative">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-3xl font-bold text-blue-600">
                  {formData.username?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <button className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700">
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{formData.username}</h2>
              <p className="text-gray-600">{formData.email}</p>
              <p className="text-sm text-gray-500 mt-1">
                {isTutor ? '家教老师' : '学生'} · 加入于 {new Date(user?.created_at || '').toLocaleDateString('zh-CN')}
              </p>
            </div>
          </div>
        </div>

        {/* 标签页 */}
        {isTutor && (
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('basic')}
                className={`px-6 py-3 text-sm font-medium ${
                  activeTab === 'basic'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                基本信息
              </button>
              <button
                onClick={() => setActiveTab('tutor')}
                className={`px-6 py-3 text-sm font-medium ${
                  activeTab === 'tutor'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                家教信息
              </button>
            </div>
          </div>
        )}

        {/* 表单内容 */}
        <div className="p-6">
          {activeTab === 'basic' && (
            <form onSubmit={handleBasicInfoSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="inline w-4 h-4 mr-1" />
                    用户名
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="inline w-4 h-4 mr-1" />
                    邮箱地址
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">邮箱地址不可更改</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="inline w-4 h-4 mr-1" />
                    手机号码
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入手机号码"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="inline w-4 h-4 mr-1" />
                    地址
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入地址"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isLoading ? '保存中...' : '保存基本信息'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'tutor' && isTutor && (
            <form onSubmit={handleTutorInfoSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <GraduationCap className="inline w-4 h-4 mr-1" />
                    学校
                  </label>
                  <input
                    type="text"
                    value={tutorData.university}
                    onChange={(e) => setTutorData({...tutorData, university: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="如：清华大学"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <BookOpen className="inline w-4 h-4 mr-1" />
                    专业
                  </label>
                  <input
                    type="text"
                    value={tutorData.major}
                    onChange={(e) => setTutorData({...tutorData, major: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="如：计算机科学"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    年级
                  </label>
                  <select
                    value={tutorData.grade}
                    onChange={(e) => setTutorData({...tutorData, grade: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">请选择年级</option>
                    <option value="大一">大一</option>
                    <option value="大二">大二</option>
                    <option value="大三">大三</option>
                    <option value="大四">大四</option>
                    <option value="研一">研一</option>
                    <option value="研二">研二</option>
                    <option value="研三">研三</option>
                    <option value="博士">博士</option>
                    <option value="已毕业">已毕业</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="inline w-4 h-4 mr-1" />
                    时薪（元/小时）
                  </label>
                  <input
                    type="number"
                    value={tutorData.hourly_rate}
                    onChange={(e) => setTutorData({...tutorData, hourly_rate: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                    min="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  教授科目
                </label>
                <input
                  type="text"
                  value={subjectsInput}
                  onChange={(e) => setSubjectsInput(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="如：数学, 物理, 英语（用逗号分隔）"
                />
                <p className="text-xs text-gray-500 mt-1">请用逗号分隔多个科目</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  授课方式
                </label>
                <input
                  type="text"
                  value={teachingMethodInput}
                  onChange={(e) => setTeachingMethodInput(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="如：线上, 线下, 混合（用逗号分隔）"
                />
                <p className="text-xs text-gray-500 mt-1">请用逗号分隔多种授课方式</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  自我介绍
                </label>
                <textarea
                  value={tutorData.bio}
                  onChange={(e) => setTutorData({...tutorData, bio: e.target.value})}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="介绍一下您的教学经验和特长..."
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isLoading ? '保存中...' : '保存家教信息'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}