import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  // 对话关系
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: [true, '对话ID不能为空']
  },
  
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, '发送者不能为空']
  },
  
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, '接收者不能为空']
  },
  
  // 消息内容
  content: {
    type: String,
    required: [true, '消息内容不能为空'],
    maxlength: [1000, '消息内容不能超过1000个字符']
  },
  
  messageType: {
    type: String,
    enum: ['text', 'image', 'file', 'system'],
    default: 'text'
  },
  
  // 文件消息
  fileInfo: {
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    url: String
  },
  
  // 消息状态
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read'],
    default: 'sent'
  },
  
  // 定时消息
  scheduledAt: Date,
  
  // 消息引用
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  
  // 系统信息
  isActive: {
    type: Boolean,
    default: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 对话模型
const conversationSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  
  // 对话类型
  conversationType: {
    type: String,
    enum: ['direct', 'group'],
    default: 'direct'
  },
  
  // 群聊信息
  groupInfo: {
    name: String,
    avatar: String,
    description: String,
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  // 最后一条消息
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  
  // 未读消息计数
  unreadCounts: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    count: {
      type: Number,
      default: 0
    }
  }],
  
  // 对话设置
  settings: {
    notifications: {
      type: Boolean,
      default: true
    },
    muted: {
      type: Boolean,
      default: false
    }
  },
  
  // 系统信息
  isActive: {
    type: Boolean,
    default: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 创建或获取对话的静态方法
conversationSchema.statics.findOrCreate = async function(user1Id, user2Id) {
  const participants = [user1Id, user2Id].sort();
  
  let conversation = await this.findOne({
    participants: { $all: participants },
    conversationType: 'direct'
  }).populate('participants', 'username avatar');
  
  if (!conversation) {
    conversation = await this.create({
      participants,
      conversationType: 'direct'
    });
    
    conversation = await this.findById(conversation._id).populate('participants', 'username avatar');
  }
  
  return conversation;
};

// 更新最后一条消息的方法
conversationSchema.methods.updateLastMessage = async function(messageId) {
  this.lastMessage = messageId;
  this.updatedAt = new Date();
  await this.save();
};

// 更新未读消息计数的方法
conversationSchema.methods.updateUnreadCount = async function(userId, increment = true) {
  const unreadIndex = this.unreadCounts.findIndex(item => item.user.toString() === userId.toString());
  
  if (unreadIndex === -1) {
    this.unreadCounts.push({
      user: userId,
      count: increment ? 1 : 0
    });
  } else {
    if (increment) {
      this.unreadCounts[unreadIndex].count += 1;
    } else {
      this.unreadCounts[unreadIndex].count = 0;
    }
  }
  
  await this.save();
};

// 消息发送后的中间件
messageSchema.post('save', async function() {
  // 更新对话的最后一条消息
  const Conversation = mongoose.model('Conversation');
  await Conversation.findByIdAndUpdate(this.conversation, {
    lastMessage: this._id,
    updatedAt: new Date()
  });
  
  // 更新接收者的未读消息计数
  await Conversation.updateOne(
    { _id: this.conversation },
    { $inc: { 'unreadCounts.$[elem].count': 1 } },
    { arrayFilters: [{ 'elem.user': this.receiver }] }
  );
});

// 索引优化
messageSchema.index({ conversation: 1, createdAt: -1 });
messageSchema.index({ sender: 1, receiver: 1 });
messageSchema.index({ createdAt: -1 });

conversationSchema.index({ participants: 1 });
conversationSchema.index({ updatedAt: -1 });

const Message = mongoose.model('Message', messageSchema);
const Conversation = mongoose.model('Conversation', conversationSchema);

export { Message, Conversation };
export default Message;