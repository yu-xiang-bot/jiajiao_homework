import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'
import { db, realtime } from '../lib/supabase'
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  Filter, 
  Plus,
  Check,
  X,
  AlertCircle,
  User,
  BookOpen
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
    id: string
    user?: {
      username: string
    }
    university: string
    major: string
  }
  student?: {
    username: string
  }
}

interface BookingFormData {
  tutor_id: string
  subject: string
  scheduled_time: string
  duration: number
  notes: string
}

export default function Appointments() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [availableTutors, setAvailableTutors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isTutor, setIsTutor] = useState(false)

  const [bookingForm, setBookingForm] = useState<BookingFormData>({
    tutor_id: '',
    subject: '',
    scheduled_time: '',
    duration: 60,
    notes: ''
  })

  useEffect(() => {
    if (user) {
      setIsTutor(user.user_metadata?.role === 'tutor')
      fetchAppointments()
      fetchAvailableTutors()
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
      
      let filteredAppointments = data || []
      if (statusFilter !== 'all') {
        filteredAppointments = filteredAppointments.filter(a => a.status === statusFilter)
      }
      
      setAppointments(filteredAppointments)
    } catch (error: any) {
      toast.error('获取预约列表失败')
      console.error('Error fetching appointments:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAvailableTutors = async () => {
    try {
      const { data, error } = await db.tutorProfiles.getAll()
      if (error) throw error
      setAvailableTutors(data || [])
    } catch (error: any) {
      console.error('Error fetching tutors:', error)
    }
  }

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const appointmentData = {
        ...bookingForm,
        student_id: user?.id,
        hourly_rate: availableTutors.find(t => t.id === bookingForm.tutor_id)?.hourly_rate || 0
      }
      
      const { error } = await db.appointments.create(appointmentData)
      if (error) throw error
      
      toast.success('预约创建成功')
      setShowBookingModal(false)
      setBookingForm({
        tutor_id: '',
        subject: '',
        scheduled_time: '',
        duration: 60,
        notes: ''
      })
      fetchAppointments()
    } catch (error: any) {
      toast.error(error.message || '预约创建失败')
    }
  }

  const handleStatusUpdate = async (appointmentId: string, status: string) => {
    try {
      const { error } = await db.appointments.updateStatus(appointmentId, status)
      if (error) throw error
      
      toast.success(`预约${status === 'confirmed' ? '确认' : status === 'cancelled' ? '取消' : '完成'}成功`)
      fetchAppointments()
    } catch (error: any) {
      toast.error('状态更新失败')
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

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">加载预约列表...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 页面标题 */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">预约管理</h1>
          <p className="mt-2 text-gray-600">
            {isTutor ? '管理学生的预约请求' : '查看和管理您的学习预约'}
          </p>
        </div>
        
        {!isTutor && (
          <button
            onClick={() => setShowBookingModal(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Plus className="w-4 h-4 mr-2" />
            新建预约
          </button>
        )}
      </div>

      {/* 筛选器 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex items-center space-x-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <label className="text-sm font-medium text-gray-700">状态筛选:</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setTimeout(fetchAppointments, 0)
            }}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">全部</option>
            <option value="pending">待确认</option>
            <option value="confirmed">已确认</option>
            <option value="completed">已完成</option>
            <option value="cancelled">已取消</option>
          </select>
        </div>
      </div>

      {/* 预约列表 */}
      {appointments.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">暂无预约记录</h3>
          <p className="text-gray-600 mb-4">
            {isTutor ? '您还没有收到任何预约请求' : '您还没有创建任何预约'}
          </p>
          {!isTutor && (
            <button
              onClick={() => setShowBookingModal(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              创建第一个预约
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6">
          {appointments.map((appointment) => (
            <div key={appointment.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* 基本信息 */}
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex items-center text-lg font-semibold text-gray-900">
                      <BookOpen className="w-5 h-5 mr-2" />
                      {appointment.subject}
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                      {getStatusText(appointment.status)}
                    </span>
                  </div>
                  
                  {/* 参与者信息 */}
                  <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                    <div className="flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      {isTutor ? `学生: ${appointment.student?.username}` : `家教: ${appointment.tutor?.user?.username}`}
                    </div>
                    {appointment.tutor?.university && (
                      <div className="flex items-center">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        {appointment.tutor.university} · {appointment.tutor.major}
                      </div>
                    )}
                  </div>
                  
                  {/* 时间和费用信息 */}
                  <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {formatDateTime(appointment.scheduled_time)}
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {appointment.duration} 分钟
                    </div>
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      ¥{appointment.hourly_rate}/小时
                    </div>
                  </div>
                  
                  {/* 备注 */}
                  {appointment.notes && (
                    <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                      <strong>备注:</strong> {appointment.notes}
                    </div>
                  )}
                </div>
                
                {/* 操作按钮 */}
                <div className="ml-6 flex flex-col space-y-2">
                  {appointment.status === 'pending' && isTutor && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(appointment.id, 'confirmed')}
                        className="inline-flex items-center px-3 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                      >
                        <Check className="w-4 h-4 mr-1" />
                        确认
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(appointment.id, 'cancelled')}
                        className="inline-flex items-center px-3 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700"
                      >
                        <X className="w-4 h-4 mr-1" />
                        拒绝
                      </button>
                    </>
                  )}
                  
                  {appointment.status === 'confirmed' && (
                    <button
                      onClick={() => handleStatusUpdate(appointment.id, 'completed')}
                      className="inline-flex items-center px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      标记完成
                    </button>
                  )}
                  
                  <Link
                    to="/messages"
                    className="inline-flex items-center px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300 text-center"
                  >
                    发送消息
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 预约模态框 */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">创建新预约</h2>
            
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择家教
                </label>
                <select
                  value={bookingForm.tutor_id}
                  onChange={(e) => setBookingForm({...bookingForm, tutor_id: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">请选择家教</option>
                  {availableTutors.map((tutor) => (
                    <option key={tutor.id} value={tutor.id}>
                      {tutor.user?.username} - {tutor.university} - ¥{tutor.hourly_rate}/小时
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  科目
                </label>
                <input
                  type="text"
                  value={bookingForm.subject}
                  onChange={(e) => setBookingForm({...bookingForm, subject: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="如：高中数学"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  预约时间
                </label>
                <input
                  type="datetime-local"
                  value={bookingForm.scheduled_time}
                  onChange={(e) => setBookingForm({...bookingForm, scheduled_time: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  时长（分钟）
                </label>
                <select
                  value={bookingForm.duration}
                  onChange={(e) => setBookingForm({...bookingForm, duration: Number(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={60}>60分钟</option>
                  <option value={90}>90分钟</option>
                  <option value={120}>120分钟</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  备注（可选）
                </label>
                <textarea
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm({...bookingForm, notes: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="请输入特殊要求或备注..."
                />
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  创建预约
                </button>
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}