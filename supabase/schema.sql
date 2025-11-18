-- ========================================
-- 家教平台 Supabase 数据库设计
-- ========================================

-- 用户表
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'tutor', 'admin')) DEFAULT 'student',
  avatar_url TEXT,
  phone VARCHAR(20),
  gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')) DEFAULT 'other',
  birthday DATE,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  auth_provider VARCHAR(50) DEFAULT 'email'
);

-- 家教资料表
CREATE TABLE tutor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  real_name VARCHAR(50) NOT NULL,
  id_card VARCHAR(18) UNIQUE,
  university VARCHAR(100) NOT NULL,
  major VARCHAR(50) NOT NULL,
  grade_level VARCHAR(20),
  teaching_experience INTEGER DEFAULT 0, -- 教学经验年数
  subjects TEXT[] NOT NULL, -- 教学科目数组
  teaching_method TEXT[] DEFAULT ARRAY['线上', '线下'], -- 教学方式
  hourly_rate DECIMAL(10,2) NOT NULL, -- 时薪
  available_times JSONB, -- 可用时间表 {day: [time_slots]}
  education_background TEXT, -- 教育背景
  achievements TEXT[], -- 获奖证书
  certificates TEXT[], -- 证书信息
  verification_level VARCHAR(20) DEFAULT 'basic' CHECK (verification_level IN ('basic', 'intermediate', 'advanced')),
  is_verified BOOLEAN DEFAULT false,
  is_available BOOLEAN DEFAULT true,
  total_students INTEGER DEFAULT 0,
  total_hours INTEGER DEFAULT 0,
  average_rating DECIMAL(3,2) DEFAULT 0.00,
  total_reviews INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 学生资料表
CREATE TABLE student_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  grade_level VARCHAR(20), -- 年级
  target_subjects TEXT[], -- 需要辅导的科目
  learning_goals TEXT, -- 学习目标
  preferred_method TEXT[] DEFAULT ARRAY['线上', '线下'],
  budget_min DECIMAL(10,2),
  budget_max DECIMAL(10,2),
  address_province VARCHAR(50),
  address_city VARCHAR(50),
  address_district VARCHAR(50),
  address_detail TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 预约表
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tutor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  subject VARCHAR(50) NOT NULL,
  level VARCHAR(20) DEFAULT '高中',
  teaching_method VARCHAR(10) NOT NULL CHECK (teaching_method IN ('线上', '线下')),
  location TEXT,
  online_platform VARCHAR(50),
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  duration DECIMAL(3,1) NOT NULL, -- 课时长度（小时）
  hourly_rate DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'confirmed', 'in_progress', 'completed', 'cancelled', 'expired')),
  payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded', 'failed')),
  payment_method VARCHAR(20) DEFAULT 'wechat' CHECK (payment_method IN ('wechat', 'alipay', 'bank_card')),
  student_notes TEXT,
  tutor_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- 评价表
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID REFERENCES appointments(id) ON DELETE CASCADE UNIQUE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tutor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  content TEXT NOT NULL,
  tags TEXT[], -- 标签化评价 ['教学认真', '有耐心', ...]
  is_anonymous BOOLEAN DEFAULT false,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reply_content TEXT,
  replied_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 消息表
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL, -- 对话ID
  sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file', 'system')),
  file_info JSONB, -- 文件信息 {name, url, size, type}
  is_read BOOLEAN DEFAULT false,
  reply_to UUID REFERENCES messages(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 对话表（用于管理消息对话）
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_1 UUID REFERENCES users(id) ON DELETE CASCADE,
  participant_2 UUID REFERENCES users(id) ON DELETE CASCADE,
  last_message_id UUID REFERENCES messages(id),
  unread_count_1 INTEGER DEFAULT 0,
  unread_count_2 INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(participant_1, participant_2)
);

-- 支付记录表
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID REFERENCES appointments(id) ON DELETE CASCADE UNIQUE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tutor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  transaction_id VARCHAR(100) UNIQUE,
  paid_at TIMESTAMP WITH TIME ZONE,
  refund_reason TEXT,
  refunded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- 索引创建
-- ========================================

-- 用户表索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);

-- 家教资料索引
CREATE INDEX idx_tutor_profiles_user_id ON tutor_profiles(user_id);
CREATE INDEX idx_tutor_profiles_subjects ON tutor_profiles USING GIN(subjects);
CREATE INDEX idx_tutor_profiles_university ON tutor_profiles(university);
CREATE INDEX idx_tutor_profiles_rating ON tutor_profiles(average_rating DESC);
CREATE INDEX idx_tutor_profiles_availability ON tutor_profiles(is_available, verification_level);

-- 预约索引
CREATE INDEX idx_appointments_student_id ON appointments(student_id);
CREATE INDEX idx_appointments_tutor_id ON appointments(tutor_id);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_time ON appointments(start_time, end_time);
CREATE INDEX idx_appointments_created_at ON appointments(created_at DESC);

-- 评价索引
CREATE INDEX idx_reviews_tutor_id ON reviews(tutor_id);
CREATE INDEX idx_reviews_appointment_id ON reviews(appointment_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_status ON reviews(status);

-- 消息索引
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_messages_unread ON messages(receiver_id, is_read);

-- 对话索引
CREATE INDEX idx_conversations_participants ON conversations(participant_1, participant_2);
CREATE INDEX idx_conversations_updated_at ON conversations(updated_at DESC);

-- 支付索引
CREATE INDEX idx_payments_appointment_id ON payments(appointment_id);
CREATE INDEX idx_payments_student_id ON payments(student_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_created_at ON payments(created_at DESC);

-- ========================================
-- 触发器和函数
-- ========================================

-- 更新时间戳函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为需要的表添加更新时间戳触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tutor_profiles_updated_at BEFORE UPDATE ON tutor_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_student_profiles_updated_at BEFORE UPDATE ON student_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON conversations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 更新家教统计函数
CREATE OR REPLACE FUNCTION update_tutor_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.status = 'completed' THEN
        UPDATE tutor_profiles 
        SET 
            total_hours = total_hours + NEW.duration,
            total_students = total_students + 1
        WHERE user_id = NEW.tutor_id;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 创建更新家教统计的触发器
CREATE TRIGGER trigger_update_tutor_stats AFTER INSERT OR UPDATE ON appointments
    FOR EACH ROW EXECUTE FUNCTION update_tutor_stats();

-- 更新家教评分函数
CREATE OR REPLACE FUNCTION update_tutor_rating()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.status = 'approved' THEN
        UPDATE tutor_profiles 
        SET 
            average_rating = (
                SELECT COALESCE(AVG(rating), 0)
                FROM reviews 
                WHERE tutor_id = NEW.tutor_id AND status = 'approved'
            ),
            total_reviews = (
                SELECT COUNT(*)
                FROM reviews 
                WHERE tutor_id = NEW.tutor_id AND status = 'approved'
            )
        WHERE user_id = NEW.tutor_id;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 创建更新家教评分的触发器
CREATE TRIGGER trigger_update_tutor_rating AFTER INSERT OR UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_tutor_rating();

-- ========================================
-- RLS (行级安全) 策略
-- ========================================

-- 启用 RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tutor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- 用户表 RLS 策略
CREATE POLICY "用户只能查看和修改自己的信息" ON users
    FOR ALL USING (auth.uid() = id);

-- 家教资料 RLS 策略
CREATE POLICY "所有人可以查看家教资料" ON tutor_profiles
    FOR SELECT USING (is_verified = true);

CREATE POLICY "只有家教本人可以修改资料" ON tutor_profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- 预约表 RLS 策略
CREATE POLICY "参与者可以查看预约" ON appointments
    FOR SELECT USING (auth.uid() IN (student_id, tutor_id));

CREATE POLICY "学生可以创建预约" ON appointments
    FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "参与者可以修改预约" ON appointments
    FOR UPDATE USING (auth.uid() IN (student_id, tutor_id));

-- 消息表 RLS 策略
CREATE POLICY "消息参与者可以查看消息" ON messages
    FOR SELECT USING (auth.uid() IN (sender_id, receiver_id));

CREATE POLICY "用户可以发送消息" ON messages
    FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- 评价表 RLS 策略
CREATE POLICY "评价可见性策略" ON reviews
    FOR SELECT USING (
        status = 'approved' OR 
        auth.uid() IN (student_id, tutor_id) OR
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
    );

CREATE POLICY "学生可以创建评价" ON reviews
    FOR INSERT WITH CHECK (auth.uid() = student_id);

-- 支付表 RLS 策略
CREATE POLICY "支付参与者可以查看支付" ON payments
    FOR SELECT USING (auth.uid() IN (student_id, tutor_id));

-- ========================================
-- 初始数据
-- ========================================

-- 插入管理员用户
INSERT INTO users (id, username, email, password_hash, role, is_active, email_verified)
VALUES (
    gen_random_uuid(),
    'admin',
    'admin@tutorhelp.com',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6ukx.LYd6',
    'admin',
    true,
    true
) ON CONFLICT (email) DO NOTHING;