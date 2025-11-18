import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce', // 推荐用于网页应用
  },
  realtime: {
    params: {
      eventsPerSecond: 2,
    },
  },
});

// 认证相关函数
export const auth = {
  // 注册
  signUp: async (email: string, password: string, metadata?: { username: string; role: string }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });
    
    if (error) throw error;
    return data;
  },

  // 登录
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) throw error;
    return data;
  },

  // 登出
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // 获取当前用户
  getCurrentUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  },

  // 监听认证状态变化
  onAuthStateChange: (callback: (event: string, session: any) => void) => {
    return supabase.auth.onAuthStateChange(callback);
  },

  // 重置密码
  resetPassword: async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    
    if (error) throw error;
  },

  // 更新用户信息
  updateUser: async (updates: any) => {
    const { data, error } = await supabase.auth.updateUser(updates);
    if (error) throw error;
    return data;
  },
};

// 数据库操作相关函数
export const db = {
  // 通用查询
  from: (table: string) => supabase.from(table),
  
  // 用户相关
  users: {
    get: (id: string) => supabase.from('users').select('*').eq('id', id).single(),
    update: (id: string, updates: any) => supabase.from('users').update(updates).eq('id', id),
    create: (userData: any) => supabase.from('users').insert(userData),
  },

  // 家教资料
  tutorProfiles: {
    getAll: (filters?: any) => {
      let query = supabase
        .from('tutor_profiles')
        .select(`
          *,
          user:users!tutor_profiles_user_id_fkey (
            username,
            avatar_url,
            created_at
          )
        `)
        .eq('is_verified', true)
        .eq('is_available', true)
        .order('average_rating', { ascending: false });
      
      if (filters?.subjects) {
        query = query.contains('subjects', filters.subjects);
      }
      if (filters?.teaching_method) {
        query = query.contains('teaching_method', [filters.teaching_method]);
      }
      if (filters?.min_rate) {
        query = query.gte('hourly_rate', filters.min_rate);
      }
      if (filters?.max_rate) {
        query = query.lte('hourly_rate', filters.max_rate);
      }
      if (filters?.university) {
        query = query.ilike('university', `%${filters.university}%`);
      }
      
      return query;
    },
    
    getById: (id: string) => supabase
      .from('tutor_profiles')
      .select(`
        *,
        user:users!tutor_profiles_user_id_fkey (*)
      `)
      .eq('id', id)
      .single(),
    
    create: (profileData: any) => supabase.from('tutor_profiles').insert(profileData),
    update: (id: string, updates: any) => supabase.from('tutor_profiles').update(updates).eq('id', id),
    delete: (id: string) => supabase.from('tutor_profiles').delete().eq('id', id),
  },

  // 预约相关
  appointments: {
    getByStudent: (studentId: string) => supabase
      .from('appointments')
      .select(`
        *,
        tutor:tutor_profiles!appointments_tutor_id_fkey (
          *,
          user:users!tutor_profiles_user_id_fkey (*)
        )
      `)
      .eq('student_id', studentId)
      .order('created_at', { ascending: false }),
    
    getByTutor: (tutorId: string) => supabase
      .from('appointments')
      .select(`
        *,
        student:users!appointments_student_id_fkey (*)
      `)
      .eq('tutor_id', tutorId)
      .order('created_at', { ascending: false }),
    
    create: (appointmentData: any) => supabase.from('appointments').insert(appointmentData),
    update: (id: string, updates: any) => supabase.from('appointments').update(updates).eq('id', id),
    updateStatus: (id: string, status: string) => supabase
      .from('appointments')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id),
  },

  // 评价相关
  reviews: {
    getByTutor: (tutorId: string) => supabase
      .from('reviews')
      .select(`
        *,
        student:users!reviews_student_id_fkey (username, avatar_url)
      `)
      .eq('tutor_id', tutorId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false }),
    
    create: (reviewData: any) => supabase.from('reviews').insert(reviewData),
    update: (id: string, updates: any) => supabase.from('reviews').update(updates).eq('id', id),
  },

  // 消息相关
  messages: {
    getConversations: (userId: string) => supabase
      .from('conversations')
      .select(`
        *,
        other_user:users!conversations_participant_1_fkey (*)
      `)
      .or(`participant_1.eq.${userId},participant_2.eq.${userId}`)
      .order('updated_at', { ascending: false }),
    
    getMessages: (conversationId: string) => supabase
      .from('messages')
      .select(`
        *,
        sender:users!messages_sender_id_fkey (username, avatar_url)
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true }),
    
    send: (messageData: any) => supabase.from('messages').insert(messageData),
    markAsRead: (messageIds: string[]) => supabase
      .from('messages')
      .update({ is_read: true })
      .in('id', messageIds),
  },
};

// 实时订阅相关
export const realtime = {
  // 订阅表变化
  subscribe: (table: string, filter?: string, callback: (payload: any) => void) => {
    const subscription = supabase
      .channel(`${table}-changes`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: table,
          filter: filter
        }, 
        callback
      )
      .subscribe();
    
    return subscription;
  },

  // 订阅消息变化
  subscribeMessages: (conversationId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`conversation-${conversationId}`)
      .on('postgres_changes', 
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        callback
      )
      .subscribe();
  },

  // 订阅预约状态变化
  subscribeAppointments: (userId: string, callback: (payload: any) => void) => {
    return supabase
      .channel(`appointments-${userId}`)
      .on('postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'appointments',
          filter: `student_id=eq.${userId}`
        },
        callback
      )
      .subscribe();
  },
};

export default supabase;