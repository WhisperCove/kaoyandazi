<template>
  <view class="container">
    <!-- Header -->
    <view class="header">
      <view class="header-left">
          <!-- <text class="title">易忘提醒</text> -->
          <text class="subtitle">有些小事，我帮你记着</text>
      </view>
    </view>
    
    <!-- Empty State -->
    <view class="empty-state" v-if="reminderState.reminders.length === 0">
        <text class="empty-icon">🍃</text>
        <text class="empty-text">还没有提醒事项哦~</text>
        <text class="empty-sub">点击右上角添加，让我陪你一起备考</text>
        
        <!-- Debug/Fix Button -->
        <view class="fix-btn" @click="fixDatabase" style="margin-top: 30px; padding: 10px;">
            <text style="color: #bbb; font-size: 12px; text-decoration: underline;">遇到报错？点击此处修复数据</text>
        </view>
    </view>
    
    <!-- List -->
    <scroll-view class="list" scroll-y="true" v-else>
      <view class="item-card" 
            v-for="(item, index) in reminderState.reminders" 
            :key="item.id"
            @click="goToEdit(item)"
            @longpress="showDelete(item)"
            :class="{ 'completed-card': !item.active }">
        
        <view class="card-left">
            <view class="time-box">
                <text class="time-text">{{ formatTime(item.time) }}</text>
                <text class="repeat-tag" v-if="item.repeat_rule && item.repeat_rule !== 'once'">
                    {{ getRepeatText(item.repeat_rule) }}
                </text>
            </view>
            <view class="title-box">
                <text class="item-title" :class="{ completed: !item.active }">{{ item.title }}</text>
                <view class="tags-row" v-if="item.tags">
                    <text class="tag-chip" v-for="(tag, tIndex) in getTags(item.tags)" :key="tIndex">{{ tag }}</text>
                </view>
            </view>
        </view>
        
        <view class="card-right">
            <switch :checked="item.active" @change="toggle(item.id)" color="#FFB6C1" style="transform:scale(0.7)"/>
        </view>
      </view>
      
      <view style="height: 80px;"></view>
    </scroll-view>
    
    <!-- Global Notification Modal (Simulation) -->
    <view class="notification-modal" v-if="showNotification" @click="closeNotification">
        <view class="modal-content" @click.stop>
            <view class="modal-header">
                <text class="modal-icon">🔔</text>
                <text class="modal-title">小提醒来啦～</text>
            </view>
            <text class="modal-body">{{ notificationText }}</text>
            <view class="modal-actions">
                <view class="modal-btn snooze" @click="snooze">稍后提醒</view>
                <view class="modal-btn done" @click="markDone">我知道啦</view>
            </view>
        </view>
    </view>
    
    <!-- Fixed Add Button -->
    <view class="add-btn-fixed" @click="goToAdd">
      <text class="add-icon">+</text>
    </view>
  </view>
</template>

<script>
  import { reminderState, loadReminders, toggleReminder, deleteReminder } from '@/services/reminderService.js'
  import { API_BASE_URL } from '@/services/config.js'

  export default {
    data() {
      return {
        reminderState: reminderState,
        // Notification Simulation
        showNotification: false,
        notificationText: '',
        currentNotificationId: null,
        timer: null,
        lastTriggeredTime: ''
      }
    },
    onShow() {
      loadReminders()
      // Local timer removed, relying on global service in App.vue
    },
    onHide() {
      // No local timer to stop
    },
    onUnload() {
      // No local timer to stop
    },
    methods: {
      goToAdd() {
        uni.navigateTo({ url: '/pages_kaoyan/reminder/add' })
      },
      goToEdit(item) {
        // Pass item data via query params (encoding needed for complex objects)
        // Or store in a global state/service temporarily. 
        // Simple way: pass ID and fetch in edit page, or pass fields.
        uni.navigateTo({ url: `/pages_kaoyan/reminder/add?id=${item.id}` })
      },
      toggle(id) {
        toggleReminder(id)
      },
      showDelete(item) {
        uni.showModal({
            title: '温馨提示',
            content: '确定要删除这条提醒吗？如果想起来了随时可以再添加哦～',
            confirmText: '删除',
            confirmColor: '#FF6B6B',
            cancelText: '点错了',
            success: (res) => {
                if (res.confirm) {
                    deleteReminder(item.id)
                }
            }
        })
      },
      fixDatabase() {
        uni.showModal({
            title: '修复数据',
            content: '这将重置提醒功能的数据结构（删除所有现有提醒），用于解决“Failed to add reminder”报错。是否继续？',
            success: (res) => {
                if (res.confirm) {
                    uni.showLoading({ title: '修复中...' });
                    uni.request({
                        url: `${API_BASE_URL}/reminders/debug/reset-schema`,
                        method: 'POST',
                        success: (res) => {
                            uni.hideLoading();
                            if (res.statusCode === 200) {
                                uni.showToast({ title: '修复成功，请重试添加', icon: 'success' });
                                loadReminders(); 
                            } else {
                                uni.showToast({ title: '修复失败: ' + (res.data.error || '未知错误'), icon: 'none' });
                            }
                        },
                        fail: (err) => {
                            uni.hideLoading();
                            uni.showToast({ title: '网络错误', icon: 'none' });
                            console.error(err);
                        }
                    });
                }
            }
        });
      },
      // Helpers
      formatTime(timeStr) {
          // Input: "2023-01-01 10:00" or just "10:00"
          if (!timeStr) return ''
          if (timeStr.includes(' ')) {
              return timeStr.split(' ')[1] // Return HH:mm
          }
          return timeStr
      },
      getRepeatText(rule) {
          if (rule === 'daily') return '每天'
          if (rule.startsWith('weekly')) return '每周'
          return ''
      },
      getTags(tagStr) {
          if (!tagStr) return []
          return tagStr.split(',').filter(t => t)
      },
      
      // Mock Notification Logic
      // Removed local checkReminders logic to avoid conflict with global service
      triggerNotification(reminder) {
          this.notificationText = this.generateCopywriting(reminder)
          this.currentNotificationId = reminder.id
          this.showNotification = true
      },
      generateCopywriting(reminder) {
          // Simple generator based on style (mock)
          const style = reminder.style || 'gentle'
          const title = reminder.title
          
          if (style === 'energetic') return `叮！${title} 时间到～短暂休息是为了更好地前进，赶紧行动吧！`
          if (style === 'simple') return `提醒：${title}，damn！man！孩子！要按时完成哦~`
          return ` ${title} 到啦～备考再忙也要照顾好自己，加油！` // Gentle default
      },
      closeNotification() {
          this.showNotification = false
      },
      snooze() {
          uni.showToast({ title: '已推迟30分钟', icon: 'none' })
          this.closeNotification()
      },
      markDone() {
          if (this.currentNotificationId) {
              // Optionally toggle active off if it's a one-time reminder
              // toggleReminder(this.currentNotificationId)
          }
          this.closeNotification()
      }
    }
  }
</script>

<style>
  .container {
    padding: 0 0 20px 20px;
    background-color: #FDFBF7; /* Warm background */
    height: 100vh;
    display: flex;
    flex-direction: column;
  }
  
  /* Header */
  .header {
    display: flex;
    flex-direction: row;
    align-items: flex-start; /* Changed from center to align top */
    margin-bottom: 25px;
    padding-top: var(--status-bar-height);
  }
  
  .header-left {
      display: flex;
      flex-direction: column; /* Stack title and subtitle */
  }

  .title {
    font-size: 28px;
    font-weight: 800;
    color: #4A4A4A;
    margin-bottom: 8px; /* Increased margin */
  }
  
  .subtitle {
    font-size: 15px;
    color: #9B9B9B;
  }
  
  .add-btn-fixed {
    position: fixed;
    bottom: 40px;
    right: 30px;
    width: 56px;
    height: 56px;
    background-color: #FFB6C1;
    border-radius: 28px;
    display: flex;
    justify-content: center;
    align-items: center;
    box-shadow: 0 4px 15px rgba(255, 182, 193, 0.6);
    z-index: 99;
  }
  
  .add-icon {
    font-size: 32px;
    color: #fff;
    line-height: 32px;
    margin-top: -4px;
  }
  
  /* Empty State */
  .empty-state {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding-bottom: 100px;
  }
  
  .empty-icon {
      font-size: 60px;
      margin-bottom: 20px;
      opacity: 0.5;
  }
  
  .empty-text {
      font-size: 18px;
      color: #666;
      margin-bottom: 10px;
  }
  
  .empty-sub {
      font-size: 14px;
      color: #999;
  }
  
  /* List */
  .list {
    flex: 1;
  }
  
  .item-card {
 
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    background-color: #fff;
    padding: 20px;
	margin-right: 20px;
    border-radius: 16px;
    margin-bottom: 15px;
    box-shadow: 0 2px 12px rgba(0,0,0,0.03);
    transition: all 0.2s;
  }
  
  .item-card:active {
      transform: scale(0.98);
  }
  
  .completed-card {
      opacity: 0.6;
      background-color: #FAFAFA;
  }
  
  .card-left {
      flex: 1;
      display: flex;
      flex-direction: row;
      align-items: center;
  }
  
  .time-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-right: 15px;
      min-width: 50px;
      border-right: 1px solid #f0f0f0;
      padding-right: 15px;
  }
  
  .time-text {
      font-size: 20px;
      font-weight: bold;
      color: #333;
  }
  
  .repeat-tag {
      font-size: 10px;
      color: #FFB6C1;
      margin-top: 2px;
  }
  
  .title-box {
      flex: 1;
      display: flex;
      flex-direction: column;
  }
  
  .item-title {
    font-size: 16px;
    color: #333;
    margin-bottom: 6px;
    font-weight: 500;
  }
  
  .completed {
    text-decoration: line-through;
    color: #999;
  }
  
  .tags-row {
      display: flex;
      flex-direction: row;
      flex-wrap: wrap;
  }
  
  .tag-chip {
      font-size: 10px;
      padding: 2px 8px;
      background-color: #F0F8FF;
      color: #6495ED;
      border-radius: 10px;
      margin-right: 5px;
  }
  
  /* Modal */
  .notification-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0,0,0,0.4);
      z-index: 999;
      display: flex;
      justify-content: center;
      align-items: center;
  }
  
  .modal-content {
      width: 80%;
      background-color: rgba(255,255,255,0.95);
      backdrop-filter: blur(10px);
      border-radius: 20px;
      padding: 25px;
      display: flex;
      flex-direction: column;
      align-items: center;
      border: 1px solid #FFB6C1;
  }
  
  .modal-header {
      display: flex;
      flex-direction: row;
      align-items: center;
      margin-bottom: 15px;
  }
  
  .modal-icon {
      font-size: 24px;
      margin-right: 8px;
  }
  
  .modal-title {
      font-size: 18px;
      font-weight: bold;
      color: #333;
  }
  
  .modal-body {
      font-size: 16px;
      color: #555;
      text-align: center;
      line-height: 1.6;
      margin-bottom: 25px;
  }
  
  .modal-actions {
      display: flex;
      flex-direction: row;
      width: 100%;
      justify-content: space-between;
  }
  
  .modal-btn {
      flex: 1;
      height: 40px;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 20px;
      font-size: 14px;
      margin: 0 5px;
  }
  
  .snooze {
      background-color: #f5f5f5;
      color: #666;
  }
  
  .done {
      background-color: #FFB6C1;
      color: #fff;
  }
</style>
