import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  GraduationCap, 
  Users, 
  Star, 
  Clock, 
  Award,
  ArrowRight,
  BookOpen,
  Target,
  Shield
} from 'lucide-react'

export default function Home() {
  const { user } = useAuth()

  const features = [
    {
      icon: Users,
      title: '优质家教',
      description: '严格筛选的家教团队，确保教学质量'
    },
    {
      icon: BookOpen,
      title: '多科目覆盖',
      description: '涵盖中小学各科目，满足不同需求'
    },
    {
      icon: Target,
      title: '个性化教学',
      description: '根据学生特点制定专属教学方案'
    },
    {
      icon: Shield,
      title: '安全保障',
      description: '实名认证，安全可靠的教学环境'
    }
  ]

  const stats = [
    { label: '注册家教', value: '500+', icon: GraduationCap },
    { label: '服务学生', value: '2000+', icon: Users },
    { label: '授课时长', value: '10000+', icon: Clock },
    { label: '满意度', value: '98%', icon: Star }
  ]

  return (
    <div className="space-y-16">
      {/* Hero 区域 */}
      <div className="relative bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative px-6 py-24 sm:px-12 sm:py-32 lg:px-16">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">
              找到最适合的
              <span className="block text-yellow-300">家教老师</span>
            </h1>
            <p className="mt-6 text-xl text-blue-100 max-w-2xl mx-auto">
              专业的家教平台，为学生提供优质的一对一辅导服务，帮助学生提升成绩，实现学习目标
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              {!user ? (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-blue-600 bg-white hover:bg-blue-50 transition-colors"
                  >
                    立即注册
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                  <Link
                    to="/tutors"
                    className="inline-flex items-center justify-center px-8 py-3 border border-white text-base font-medium rounded-md text-white hover:bg-white hover:bg-opacity-10 transition-colors"
                  >
                    浏览家教
                  </Link>
                </>
              ) : (
                <Link
                  to="/tutors"
                  className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-blue-600 bg-white hover:bg-blue-50 transition-colors"
                >
                  寻找家教
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 统计数据 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-4">
                <Icon className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
            </div>
          )
        })}
      </div>

      {/* 特色功能 */}
      <div>
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">为什么选择我们</h2>
          <p className="mt-4 text-lg text-gray-600">
            专业的家教服务平台，为学生和家长提供可靠的教学解决方案
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
                  <Icon className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* 使用流程 */}
      <div className="bg-gray-50 rounded-2xl p-8 lg:p-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">如何使用</h2>
          <p className="mt-4 text-lg text-gray-600">
            简单三步，找到合适的家教老师
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-full text-2xl font-bold mb-4">
              1
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">注册登录</h3>
            <p className="text-gray-600">创建账户，完善个人信息</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-full text-2xl font-bold mb-4">
              2
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">寻找家教</h3>
            <p className="text-gray-600">根据科目需求筛选合适的家教老师</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-full text-2xl font-bold mb-4">
              3
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">预约上课</h3>
            <p className="text-gray-600">选择时间，预约并开始学习之旅</p>
          </div>
        </div>
      </div>

      {/* CTA 区域 */}
      {!user && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 lg:p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            准备开始学习了吗？
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            加入我们的家教平台，找到最适合自己的学习伙伴
          </p>
          <Link
            to="/register"
            className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-blue-600 bg-white hover:bg-blue-50 transition-colors"
          >
            免费注册
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      )}
    </div>
  )
}