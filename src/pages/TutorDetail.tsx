import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { db } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { 
  Star, 
  MapPin, 
  Clock, 
  DollarSign, 
  GraduationCap,
  BookOpen,
  Calendar,
  MessageCircle,
  ArrowLeft
} from 'lucide-react'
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

interface Review {
  id: string
  rating: number
  comment: string
  created_at: string
  student: {
    username: string
    avatar_url?: string
  }
}

export default function TutorDetail() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [tutor, setTutor] = useState<Tutor | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [bookingModalOpen, setBookingModalOpen] = useState(false)

  useEffect(() => {
    if (id) {
      fetchTutorDetails()
      fetchReviews()
    }
  }, [id])

  const fetchTutorDetails = async () => {
    if (!id) return
    
    try {
      const { data, error } = await db.tutorProfiles.getById(id)
      if (error) throw error
      setTutor(data)
    } catch (error: any) {
      toast.error('获取家教详情失败')
      console.error('Error fetching tutor:', error)
    }
  }

  const fetchReviews = async () => {
    if (!id) return
    
    try {
      const { data, error } = await db.reviews.getByTutor(id)
      if (error) throw error
      setReviews(data || [])
    } catch (error: any) {
      console.error('Error fetching reviews:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBooking = () => {
    if (!user) {
      toast.error('请先登录')
      return
    }
    setBookingModalOpen(true)
  }

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  if (!tutor) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">未找到该家教信息</p>
          <Link to="/tutors" className="mt-4 inline-flex items-center text-blue-600 hover:text-blue-700">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回家教列表
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 返回按钮 */}
      <Link 
        to="/tutors" 
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        返回家教列表
      </Link>

      {/* 家教基本信息 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
            {/* 头像 */}
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-blue-600">
                {tutor.user?.username?.charAt(0)?.toUpperCase() || 'T'}
              </span>
            </div>
            
            {/* 基本信息 */}
            <div className="flex-1">
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-gray-900">{tutor.user?.username}</h1>
                {tutor.is_verified && (
                  <div className="flex items-center text-green-600 text-sm">
                    <GraduationCap className="w-4 h-4 mr-1" />
                    已认证
                  </div>
                )}
                {tutor.is_available && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    可预约
                  </span>
                )}
              </div>
              
              <p className="text-gray-600 mt-1">{tutor.university} · {tutor.major} · {tutor.grade}</p>
              
              {/* 评分 */}
              <div className="flex items-center mt-2">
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
            
            {/* 预约按钮 */}
            <div className="w-full sm:w-auto">
              <button
                onClick={handleBooking}
                disabled={!user || !tutor.is_available}
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                立即预约
              </button>
              <p className="text-sm text-gray-600 text-center sm:text-left mt-2">
                ¥{tutor.hourly_rate}/小时
              </p>
            </div>
          </div>
          
          {/* 自我介绍 */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">自我介绍</h3>
            <p className="text-gray-600">
              {tutor.bio || '暂无自我介绍'}
            </p>
          </div>
          
          {/* 详细信息网格 */}
          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">教授科目</h3>
              <div className="flex flex-wrap gap-2">
                {tutor.subjects.map((subject, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                  >
                    {subject}
                  </span>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">授课方式</h3>
              <div className="flex flex-wrap gap-2">
                {tutor.teaching_method.map((method, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 评价列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">学生评价</h2>
        </div>
        
        {reviews.length === 0 ? (
          <div className="p-8 text-center">
            <Star className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无评价</h3>
            <p className="text-gray-600">成为第一个评价这位家教的学生</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {reviews.map((review) => (
              <div key={review.id} className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-medium text-gray-600">
                      {review.student?.username?.charAt(0)?.toUpperCase() || 'S'}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-gray-900">{review.student?.username}</h4>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(review.created_at).toLocaleDateString('zh-CN')}
                    </p>
                    <p className="text-gray-700 mt-2">{review.comment}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}