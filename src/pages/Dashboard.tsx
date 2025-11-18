import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { db, realtime } from '../lib/supabase'
import { 
  Calendar, 
  Clock, 
  Star, 
  MessageSquare, 
  Users,
  DollarSign,
  TrendingUp,
  BookOpen,
  AlertCircle
} from 'lucide-react'
import { toast } from 'sonner'

interface Appointment {
  id: string
  student_id: string
  tutor_id: string
  subject: string
  scheduled_time: string
  duration: number
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes: string
  hourly_rate: number
  created_at: string
  tutor?: {
    user?: {
      username: string
    }
  }
  student?: {
    username: string
  }
}

export default function Dashboard() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    cancelled: 0
  })

  useEffect(() => {
    fetchAppointments()
    
    // 订阅预约状态变化
    if (user) {
      const subscription = realtime.subscribeAppointments(
        user.id,
        (payload) => {
          if (payload.eventType === 'UPDATE') {
            fetchAppointments()
          }
        }
      )
      
      return () => {
        subscription?.unsubscribe()
      }
    }
  }, [user])

  const fetchAppointments = async () => {
    if (!user) return
    
    try {
      let response
      if (user.user_metadata?.role === 'tutor') {
        response = await db.appointments.getByTutor(user.id)
      } else {
        response = await db.appointments.getByStudent(user.id)
      }
      
      const { data, error } = response
      if (error) throw error
      
      const appointments = data || []
      setAppointments(appointments)
      
      // 计算统计数据
      setStats({
        total: appointments.length,
        completed: appointments.filter(a => a.status === 'completed').length,
        pending: appointments.filter(a => a.status === 'pending').length,
        cancelled: appointments.filter(a => a.status === 'cancelled').length
      })
    } catch (error: any) {
      toast.error('获取预约信息失败')
      console.error('Error fetching appointments:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'confirmed':
        return 'bg-blue-100 text-blue-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待确认'
      case 'confirmed':
        return '已确认'
      case 'completed':
        return '已完成'
      case 'cancelled':
        return '已取消'
      default:
        return status
    }
  }

  const formatDateTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isUserTutor = user?.user_metadata?.role === 'tutor'

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">加载数据中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 页面标题 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {isUserTutor ? '家教管理台' : '学生控制台'}
        </h1>
        <p className="mt-2 text-gray-600">
          {isUserTutor ? '管理您的预约和教学安排' : '查看您的学习进度和预约记录'}
        </p>
      </div>

      {/* 统计卡片 */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">总预约</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-green-100 rounded-lg p-3">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">已完成</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.completed}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-yellow-100 rounded-lg p-3">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">待处理</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.pending}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-red-100 rounded-lg p-3">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">已取消</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.cancelled}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 快速操作 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
            <BookOpen className="w-5 h-5 mr-2" />
            {isUserTutor ? '更新资料' : '寻找家教'}
          </button>
          
          <button className="flex items-center justify-center px-4 py-3 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500">
            <Calendar className="w-5 h-5 mr-2" />
            新建预约
          </button>
          
          <button className="flex items-center justify-center px-4 py-3 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500">
            <MessageSquare className="w-5 h-5 mr-2" />
            查看消息
          </button>
          
          <button className="flex items-center justify-center px-4 py-3 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500">
            <Star className="w-5 h-5 mr-2" />
            评价管理
          </button>
        </div>
      </div>

      {/* 最近预约 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">最近预约</h2>
        </div>
        
        {appointments.length === 0 ? (
          <div className="p-8 text-center">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无预约记录</h3>
            <p className="text-gray-600">
              {isUserTutor ? '您还没有收到任何预约' : '您还没有预约任何家教'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {appointments.slice(0, 10).map((appointment) => (
              <div key={appointment.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {appointment.subject}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {isUserTutor 
                            ? `学生: ${appointment.student?.username || '未知'}`
                            : `家教: ${appointment.tutor?.user?.username || '未知'}`
                          }
                        </p>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-sm text-gray-600">
                          {formatDateTime(appointment.scheduled_time)}
                        </p>
                        <p className="text-sm text-gray-600">
                          {appointment.duration} 分钟 · ¥{appointment.hourly_rate}/小时
                        </p>
                      </div>
                    </div>
                    
                    {appointment.notes && (
                      <p className="mt-2 text-sm text-gray-600 line-clamp-1">
                        备注: {appointment.notes}
                      </p>
                    )}
                  </div>
                  
                  <div className="ml-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                      {getStatusText(appointment.status)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {appointments.length > 10 && (
          <div className="px-6 py-3 bg-gray-50 text-center">
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              查看全部预约 ({appointments.length})
            </button>
          </div>
        )}
      </div>
    </div>
  )
}