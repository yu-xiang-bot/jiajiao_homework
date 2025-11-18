import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { db } from '../lib/supabase'
import { Star, MapPin, Clock, DollarSign, GraduationCap, Users, Filter } from 'lucide-react'
import { toast } from 'sonner'

interface Tutor {
  id: string
  user_id: string
  bio: string
  subjects: string[]
  teaching_method: string[]
  hourly_rate: number
  university: string
  major: string
  grade: string
  is_verified: boolean
  is_available: boolean
  average_rating: number
  total_reviews: number
  user: {
    username: string
    avatar_url?: string
    created_at: string
  }
}

export default function Tutors() {
  const [tutors, setTutors] = useState<Tutor[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    subjects: '',
    teaching_method: '',
    min_rate: '',
    max_rate: '',
    university: ''
  })
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    fetchTutors()
  }, [])

  const fetchTutors = async () => {
    try {
      const { data, error } = await db.tutorProfiles.getAll(filters)
      if (error) throw error
      setTutors(data || [])
    } catch (error: any) {
      toast.error('获取家教列表失败')
      console.error('Error fetching tutors:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const applyFilters = () => {
    setLoading(true)
    fetchTutors()
  }

  const clearFilters = () => {
    setFilters({
      subjects: '',
      teaching_method: '',
      min_rate: '',
      max_rate: '',
      university: ''
    })
    setLoading(true)
    setTimeout(fetchTutors, 0)
  }

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">加载家教列表...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 页面标题 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">寻找家教</h1>
        <p className="mt-2 text-gray-600">找到最适合您的家教老师</p>
      </div>

      {/* 筛选区域 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">筛选条件</h3>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center text-blue-600 hover:text-blue-700"
          >
            <Filter className="w-4 h-4 mr-2" />
            {showFilters ? '收起' : '展开'}
          </button>
        </div>
        
        {showFilters && (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                科目
              </label>
              <input
                type="text"
                value={filters.subjects}
                onChange={(e) => handleFilterChange('subjects', e.target.value)}
                placeholder="如：数学、英语"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                授课方式
              </label>
              <select
                value={filters.teaching_method}
                onChange={(e) => handleFilterChange('teaching_method', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">全部</option>
                <option value="线上">线上</option>
                <option value="线下">线下</option>
                <option value="混合">混合</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                最低时薪
              </label>
              <input
                type="number"
                value={filters.min_rate}
                onChange={(e) => handleFilterChange('min_rate', e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                最高时薪
              </label>
              <input
                type="number"
                value={filters.max_rate}
                onChange={(e) => handleFilterChange('max_rate', e.target.value)}
                placeholder="999"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                学校
              </label>
              <input
                type="text"
                value={filters.university}
                onChange={(e) => handleFilterChange('university', e.target.value)}
                placeholder="如：清华大学"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div className="md:col-span-2 lg:col-span-3 flex items-end space-x-4">
              <button
                onClick={applyFilters}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                应用筛选
              </button>
              <button
                onClick={clearFilters}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                清除筛选
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 统计信息 */}
      <div className="mb-6">
        <p className="text-gray-600">
          共找到 <span className="font-semibold text-gray-900">{tutors.length}</span> 位家教老师
        </p>
      </div>

      {/* 家教列表 */}
      {tutors.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">暂无符合条件的家教</h3>
          <p className="text-gray-600">请尝试调整筛选条件</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tutors.map((tutor) => (
            <div key={tutor.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              {/* 头部信息 */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold text-lg">
                        {tutor.user?.username?.charAt(0)?.toUpperCase() || 'T'}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{tutor.user?.username}</h3>
                      <p className="text-sm text-gray-600">{tutor.university} · {tutor.major}</p>
                    </div>
                  </div>
                  {tutor.is_verified && (
                    <div className="flex items-center text-green-600 text-sm">
                      <GraduationCap className="w-4 h-4 mr-1" />
                      已认证
                    </div>
                  )}
                </div>
                
                {/* 评分 */}
                <div className="flex items-center mt-3">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(tutor.average_rating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm text-gray-600">
                      {tutor.average_rating.toFixed(1)} ({tutor.total_reviews} 评价)
                    </span>
                  </div>
                </div>
              </div>
              
              {/* 详细信息 */}
              <div className="p-6">
                {/* 科目标签 */}
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {tutor.subjects.slice(0, 3).map((subject, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                      >
                        {subject}
                      </span>
                    ))}
                    {tutor.subjects.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{tutor.subjects.length - 3}
                      </span>
                    )}
                  </div>
                </div>
                
                {/* 授课方式 */}
                <div className="flex items-center text-sm text-gray-600 mb-2">
                  <MapPin className="w-4 h-4 mr-2" />
                  {tutor.teaching_method.join(' · ')}
                </div>
                
                {/* 时薪 */}
                <div className="flex items-center text-sm text-gray-600 mb-4">
                  <DollarSign className="w-4 h-4 mr-2" />
                  ¥{tutor.hourly_rate}/小时
                </div>
                
                {/* 自我介绍 */}
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {tutor.bio || '暂无自我介绍'}
                </p>
                
                {/* 查看详情按钮 */}
                <Link
                  to={`/tutors/${tutor.id}`}
                  className="block w-full text-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  查看详情
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}