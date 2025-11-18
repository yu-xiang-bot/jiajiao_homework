import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { auth } from '../lib/supabase'

interface User {
  id: string
  username: string
  email: string
  role: 'student' | 'tutor' | 'admin'
  avatar_url?: string
  created_at: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, username: string, role: string) => Promise<void>
  logout: () => Promise<void>
  updateUser: (updates: any) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 获取当前用户
    const initializeAuth = async () => {
      try {
        const currentUser = await auth.getCurrentUser()
        setUser(currentUser)
      } catch (error) {
        console.error('获取用户失败:', error)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()

    // 监听认证状态变化
    const { data: { subscription } } = auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user || null)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const login = async (email: string, password: string) => {
    setLoading(true)
    try {
      const { user } = await auth.signIn(email, password)
      setUser(user as User)
    } finally {
      setLoading(false)
    }
  }

  const register = async (email: string, password: string, username: string, role: string) => {
    setLoading(true)
    try {
      const { user } = await auth.signUp(email, password, { username, role })
      setUser(user as User)
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    setLoading(true)
    try {
      await auth.signOut()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const updateUser = async (updates: any) => {
    try {
      const { user: updatedUser } = await auth.updateUser(updates)
      setUser(prev => ({ ...prev!, ...updatedUser } as User))
    } catch (error) {
      console.error('更新用户信息失败:', error)
      throw error
    }
  }

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}