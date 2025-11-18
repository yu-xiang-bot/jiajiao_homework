import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { auth } from './lib/supabase'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Tutors from './pages/Tutors'
import TutorDetail from './pages/TutorDetail'
import Dashboard from './pages/Dashboard'
import Appointments from './pages/Appointments'
import Messages from './pages/Messages'
import Profile from './pages/Profile'
import LoadingSpinner from './components/LoadingSpinner'

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <Layout>
      <Routes>
        {/* 公共路由 */}
        <Route path="/" element={<Home />} />
        <Route path="/tutors" element={<Tutors />} />
        <Route path="/tutors/:id" element={<TutorDetail />} />
        
        {/* 认证路由 */}
        <Route 
          path="/login" 
          element={user ? <Navigate to="/dashboard" /> : <Login />} 
        />
        <Route 
          path="/register" 
          element={user ? <Navigate to="/dashboard" /> : <Register />} 
        />
        
        {/* 受保护的路由 */}
        <Route 
          path="/dashboard" 
          element={user ? <Dashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/appointments" 
          element={user ? <Appointments /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/messages" 
          element={user ? <Messages /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/profile" 
          element={user ? <Profile /> : <Navigate to="/login" />} 
        />
        
          {/* 默认重定向 */}
          <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}

export default App