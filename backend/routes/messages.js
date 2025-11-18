import express from 'express';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';
import { validateMessage } from '../middleware/validation.js';

const router = express.Router();

// 获取对话列表
router.get('/conversations', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // 获取所有与当前用户相关的对话
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [
            { sender: userId },
            { receiver: userId }
          ],
          isActive: true
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ['$sender', userId] },
              '$receiver',
              '$sender'
            ]
          },
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [
                { 
                  $and: [
                    { $eq: ['$receiver', userId] },
                    { $eq: ['$isRead', false] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $sort: { 'lastMessage.createdAt': -1 }
      }
    ]);
    
    // 获取对话用户信息
    const conversationIds = conversations.map(c => c._id);
    const users = await User.find({ _id: { $in: conversationIds } })
      .select('username avatar role verificationLevel');
    
    const userMap = {};
    users.forEach(user => {
      userMap[user._id] = user;
    });
    
    // 格式化响应数据
    const formattedConversations = conversations.map(conversation => {
      const user = userMap[conversation._id];
      return {
        userId: user._id,
        username: user.username,
        avatar: user.avatar,
        role: user.role,
        verificationLevel: user.verificationLevel,
        lastMessage: {
          id: conversation.lastMessage._id,
          content: conversation.lastMessage.content,
          type: conversation.lastMessage.type,
          isRead: conversation.lastMessage.isRead,
          createdAt: conversation.lastMessage.createdAt
        },
        unreadCount: conversation.unreadCount
      };
    });
    
    res.json({
      status: 'success',
      data: {
        conversations: formattedConversations
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取对话列表失败'
    });
  }
});

// 获取与特定用户的对话记录
router.get('/conversation/:userId', authenticate, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;
    
    // 检查对方用户是否存在
    const targetUser = await User.findById(userId).select('username avatar role');
    if (!targetUser) {
      return res.status(404).json({
        status: 'error',
        message: '用户不存在'
      });
    }
    
    // 获取消息记录
    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId }
      ],
      isActive: true
    })
    .sort({ createdAt: 1 })
    .limit(100)
    .lean();
    
    // 标记为已读
    await Message.updateMany({
      sender: userId,
      receiver: currentUserId,
      isRead: false
    }, {
      isRead: true,
      readAt: new Date()
    });
    
    res.json({
      status: 'success',
      data: {
        targetUser: {
          id: targetUser._id,
          username: targetUser.username,
          avatar: targetUser.avatar,
          role: targetUser.role
        },
        messages: messages.map(msg => ({
          id: msg._id,
          senderId: msg.sender,
          receiverId: msg.receiver,
          content: msg.content,
          type: msg.type,
          isRead: msg.isRead,
          isMyMessage: msg.sender.equals(currentUserId),
          createdAt: msg.createdAt
        }))
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取对话记录失败'
    });
  }
});

// 发送消息
router.post('/', authenticate, validateMessage, async (req, res) => {
  try {
    const { receiverId, content, type = 'text' } = req.body;
    
    // 检查接收者是否存在
    const receiver = await User.findById(receiverId).select('username');
    if (!receiver) {
      return res.status(404).json({
        status: 'error',
        message: '接收者不存在'
      });
    }
    
    // 创建消息
    const message = new Message({
      sender: req.user._id,
      receiver: receiverId,
      content,
      type
    });
    
    await message.save();
    
    // WebSocket 通知（这里只是占位，实际需要集成Socket.io）
    // notifyMessage(receiverId, message);
    
    res.status(201).json({
      status: 'success',
      message: '消息发送成功',
      data: {
        message: {
          id: message._id,
          content: message.content,
          type: message.type,
          isRead: message.isRead,
          createdAt: message.createdAt
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '发送消息失败'
    });
  }
});

// 删除消息
router.delete('/:messageId', authenticate, async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await Message.findOne({
      _id: messageId,
      sender: req.user._id
    });
    
    if (!message) {
      return res.status(404).json({
        status: 'error',
        message: '消息不存在'
      });
    }
    
    // 软删除
    message.isActive = false;
    await message.save();
    
    res.json({
      status: 'success',
      message: '消息删除成功'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '删除消息失败'
    });
  }
});

// 获取未读消息数量
router.get('/unread-count', authenticate, async (req, res) => {
  try {
    const unreadCount = await Message.countDocuments({
      receiver: req.user._id,
      isRead: false,
      isActive: true
    });
    
    res.json({
      status: 'success',
      data: {
        unreadCount
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '获取未读消息数量失败'
    });
  }
});

// 预约相关消息（预约确认、提醒等）
router.post('/appointment/:appointmentId', authenticate, validateMessage, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { content, type = 'system' } = req.body;
    
    // 检查用户是否有权限发送预约消息
    const Appointment = mongoose.model('Appointment');
    const appointment = await Appointment.findOne({
      _id: appointmentId,
      $or: [{ student: req.user._id }, { tutor: req.user._id }]
    });
    
    if (!appointment) {
      return res.status(404).json({
        status: 'error',
        message: '预约不存在或没有权限'
      });
    }
    
    // 确定接收者（对方的用户ID）
    const receiverId = appointment.student.equals(req.user._id) ? 
      appointment.tutor : appointment.student;
    
    // 创建预约相关消息
    const message = new Message({
      sender: req.user._id,
      receiver: receiverId,
      content,
      type,
      appointment: appointmentId
    });
    
    await message.save();
    
    res.status(201).json({
      status: 'success',
      message: '消息发送成功',
      data: {
        message
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: '发送预约消息失败'
    });
  }
});

export default router;