import User from '../models/User.js';

// 通知类型枚举
const NOTIFICATION_TYPES = {
  APPOINTMENT_CREATED: 'appointment_created',
  APPOINTMENT_ACCEPTED: 'appointment_accepted',
  APPOINTMENT_REJECTED: 'appointment_rejected',
  APPOINTMENT_CONFIRMED: 'appointment_confirmed',
  APPOINTMENT_STARTED: 'appointment_started',
  APPOINTMENT_COMPLETED: 'appointment_completed',
  APPOINTMENT_CANCELLED: 'appointment_cancelled',
  PAYMENT_SUCCESS: 'payment_success',
  PAYMENT_FAILED: 'payment_failed',
  REFUND_REQUESTED: 'refund_requested',
  REFUND_APPROVED: 'refund_approved',
  REFUND_REJECTED: 'refund_rejected',
  NEW_MESSAGE: 'new_message',
  NEW_REVIEW: 'new_review',
  REVIEW_REPLY: 'review_reply',
  SYSTEM_ALERT: 'system_alert'
};

// 通知优先级
const PRIORITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
};

class NotificationService {
  constructor() {
    this.notifications = [];
  }
  
  // 创建通知
  async createNotification(userId, type, data, priority = PRIORITY_LEVELS.MEDIUM) {
    try {
      const notification = {
        _id: new mongoose.Types.ObjectId(),
        userId,
        type,
        data,
        priority,
        isRead: false,
        createdAt: new Date(),
        isActive: true
      };
      
      // 保存到用户的通知数组
      await User.findByIdAndUpdate(userId, {
        $push: {
          notifications: {
            $each: [notification],
            $slice: -100 // 只保留最近100条通知
          }
        }
      });
      
      // 发送实时通知（WebSocket）
      await this.sendRealTimeNotification(userId, notification);
      
      // 发送邮件通知（可选）
      if (this.shouldSendEmail(type, priority)) {
        await this.sendEmailNotification(userId, notification);
      }
      
      return notification;
    } catch (error) {
      console.error('创建通知失败:', error);
      throw error;
    }
  }
  
  // 发送预约相关通知
  async sendAppointmentNotification(appointment, action, reason = '') {
    try {
      const { student, tutor, subject, startTime, duration } = appointment;
      
      let studentNotification, tutorNotification;
      
      switch (action) {
        case 'created':
          studentNotification = {
            title: '预约提交成功',
            message: `您已成功预约${subject}课程，等待家教确认`,
            appointmentId: appointment._id
          };
          
          tutorNotification = {
            title: '新的预约请求',
            message: `您收到一个${subject}课程的预约请求`,
            appointmentId: appointment._id
          };
          break;
          
        case 'accepted':
          studentNotification = {
            title: '预约已接受',
            message: `家教已接受您的${subject}课程预约`,
            appointmentId: appointment._id
          };
          break;
          
        case 'rejected':
          studentNotification = {
            title: '预约被拒绝',
            message: `家教拒绝了您的${subject}课程预约${reason ? `，原因：${reason}` : ''}`,
            appointmentId: appointment._id
          };
          break;
          
        case 'confirmed':
          tutorNotification = {
            title: '预约已确认',
            message: `学生已确认${subject}课程预约`,
            appointmentId: appointment._id
          };
          break;
          
        case 'started':
          studentNotification = {
            title: '课程开始提醒',
            message: `${subject}课程即将开始，请做好准备`,
            appointmentId: appointment._id
          };
          
          tutorNotification = {
            title: '课程开始提醒',
            message: `${subject}课程即将开始，请做好准备`,
            appointmentId: appointment._id
          };
          break;
          
        case 'completed':
          studentNotification = {
            title: '课程已完成',
            message: `${subject}课程已完成，请为家教评价`,
            appointmentId: appointment._id
          };
          
          tutorNotification = {
            title: '课程已完成',
            message: `${subject}课程已完成，感谢您的教学`,
            appointmentId: appointment._id
          };
          break;
          
        case 'cancelled':
          studentNotification = {
            title: '预约已取消',
            message: `${subject}课程已被取消${reason ? `，原因：${reason}` : ''}`,
            appointmentId: appointment._id
          };
          
          tutorNotification = {
            title: '预约已取消',
            message: `${subject}课程已被取消${reason ? `，原因：${reason}` : ''}`,
            appointmentId: appointment._id
          };
          break;
      }
      
      // 发送学生通知
      if (studentNotification) {
        await this.createNotification(
          student,
          `appointment_${action}`,
          studentNotification,
          action === 'cancelled' ? PRIORITY_LEVELS.HIGH : PRIORITY_LEVELS.MEDIUM
        );
      }
      
      // 发送家教通知
      if (tutorNotification) {
        await this.createNotification(
          tutor,
          `appointment_${action}`,
          tutorNotification,
          action === 'cancelled' ? PRIORITY_LEVELS.HIGH : PRIORITY_LEVELS.MEDIUM
        );
      }
      
    } catch (error) {
      console.error('发送预约通知失败:', error);
    }
  }
  
  // 发送支付相关通知
  async sendPaymentNotification(payment, action) {
    try {
      const { student, tutor, amount, appointment } = payment;
      
      let notificationData;
      
      switch (action) {
        case 'success':
          notificationData = {
            title: '支付成功',
            message: `您已成功支付￥${amount}元`,
            paymentId: payment._id,
            appointmentId: appointment
          };
          break;
          
        case 'failed':
          notificationData = {
            title: '支付失败',
            message: `支付失败，请重试或更换支付方式`,
            paymentId: payment._id,
            appointmentId: appointment
          };
          break;
          
        case 'refund_requested':
          notificationData = {
            title: '退款申请已提交',
            message: `您的退款申请已提交，等待审核`,
            paymentId: payment._id
          };
          break;
          
        case 'refund_approved':
          notificationData = {
            title: '退款已处理',
            message: `您的退款申请已通过，￥${amount}元将原路退回`,
            paymentId: payment._id
          };
          break;
          
        case 'refund_rejected':
          notificationData = {
            title: '退款申请未通过',
            message: `您的退款申请未通过审核`,
            paymentId: payment._id
          };
          break;
      }
      
      if (notificationData) {
        const priority = action.includes('failed') || action.includes('rejected') ? 
          PRIORITY_LEVELS.HIGH : PRIORITY_LEVELS.MEDIUM;
        
        await this.createNotification(student, `payment_${action}`, notificationData, priority);
      }
      
    } catch (error) {
      console.error('发送支付通知失败:', error);
    }
  }
  
  // 发送消息通知
  async sendMessageNotification(receiverId, senderId, message) {
    try {
      const User = mongoose.model('User');
      const sender = await User.findById(senderId).select('username');
      
      const notificationData = {
        title: '新消息',
        message: `您收到来自${sender.username}的消息`,
        messageId: message._id,
        senderId: sender._id
      };
      
      await this.createNotification(
        receiverId,
        NOTIFICATION_TYPES.NEW_MESSAGE,
        notificationData,
        PRIORITY_LEVELS.LOW
      );
      
    } catch (error) {
      console.error('发送消息通知失败:', error);
    }
  }
  
  // 发送评价通知
  async sendReviewNotification(review, action) {
    try {
      const { tutor, student, rating, appointment } = review;
      
      let notificationData;
      
      switch (action) {
        case 'created':
          notificationData = {
            title: '新的评价',
            message: `您收到一个${rating}星评价`,
            reviewId: review._id,
            appointmentId: appointment
          };
          
          await this.createNotification(
            tutor,
            NOTIFICATION_TYPES.NEW_REVIEW,
            notificationData,
            PRIORITY_LEVELS.MEDIUM
          );
          break;
          
        case 'reply':
          notificationData = {
            title: '评价回复',
            message: `家教回复了您的评价`,
            reviewId: review._id
          };
          
          await this.createNotification(
            student,
            NOTIFICATION_TYPES.REVIEW_REPLY,
            notificationData,
            PRIORITY_LEVELS.LOW
          );
          break;
      }
      
    } catch (error) {
      console.error('发送评价通知失败:', error);
    }
  }
  
  // 发送系统通知
  async sendSystemNotification(userIds, title, message, priority = PRIORITY_LEVELS.MEDIUM) {
    try {
      const notificationData = {
        title,
        message,
        isSystem: true
      };
      
      const promises = userIds.map(userId => 
        this.createNotification(userId, NOTIFICATION_TYPES.SYSTEM_ALERT, notificationData, priority)
      );
      
      await Promise.all(promises);
      
    } catch (error) {
      console.error('发送系统通知失败:', error);
    }
  }
  
  // 发送实时通知（WebSocket）
  async sendRealTimeNotification(userId, notification) {
    try {
      // 这里应该集成WebSocket服务
      // 例如：io.to(userId).emit('notification', notification);
      
      // 模拟实现
      if (global.io) {
        global.io.to(userId.toString()).emit('notification', notification);
      }
      
    } catch (error) {
      console.error('发送实时通知失败:', error);
    }
  }
  
  // 发送邮件通知
  async sendEmailNotification(userId, notification) {
    try {
      const user = await User.findById(userId).select('email notificationSettings');
      
      if (!user.email || !user.notificationSettings?.email) {
        return;
      }
      
      // 这里应该集成邮件服务
      // 例如：sendEmail(user.email, notification.title, notification.message);
      
      console.log(`发送邮件给 ${user.email}: ${notification.title} - ${notification.message}`);
      
    } catch (error) {
      console.error('发送邮件通知失败:', error);
    }
  }
  
  // 判断是否需要发送邮件
  shouldSendEmail(type, priority) {
    // 重要通知默认发送邮件
    if (priority === PRIORITY_LEVELS.HIGH || priority === PRIORITY_LEVELS.URGENT) {
      return true;
    }
    
    // 特定类型的通知发送邮件
    const emailTypes = [
      NOTIFICATION_TYPES.APPOINTMENT_CANCELLED,
      NOTIFICATION_TYPES.PAYMENT_FAILED,
      NOTIFICATION_TYPES.REFUND_APPROVED,
      NOTIFICATION_TYPES.SYSTEM_ALERT
    ];
    
    return emailTypes.includes(type);
  }
  
  // 获取用户通知
  async getUserNotifications(userId, limit = 20, page = 1) {
    try {
      const user = await User.findById(userId).select('notifications');
      
      if (!user) {
        return [];
      }
      
      // 分页处理
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      
      const notifications = user.notifications
        .filter(n => n.isActive)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(startIndex, endIndex);
      
      return notifications;
    } catch (error) {
      console.error('获取用户通知失败:', error);
      return [];
    }
  }
  
  // 标记通知为已读
  async markAsRead(userId, notificationIds) {
    try {
      await User.findByIdAndUpdate(userId, {
        $set: {
          'notifications.$[elem].isRead': true
        }
      }, {
        arrayFilters: [
          { 'elem._id': { $in: notificationIds } }
        ]
      });
      
    } catch (error) {
      console.error('标记通知为已读失败:', error);
      throw error;
    }
  }
  
  // 删除通知
  async deleteNotification(userId, notificationId) {
    try {
      await User.findByIdAndUpdate(userId, {
        $pull: {
          notifications: { _id: notificationId }
        }
      });
      
    } catch (error) {
      console.error('删除通知失败:', error);
      throw error;
    }
  }
}

export default new NotificationService();
export { NOTIFICATION_TYPES, PRIORITY_LEVELS };