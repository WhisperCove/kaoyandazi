<template>
  <scroll-view class="page-container" scroll-y="true">
    <!-- Top Green Card (Copied from Home) -->
    <view class="top-card" :style="{ paddingTop: (statusBarHeight + 20) + 'px' }">
      <!-- Date & Notification (Now Menu Trigger) -->
      <view class="top-bar">
        <view class="date-container">
            <image src="/static/UI/icon/date.png" class="calendar-icon"></image>
            <text class="date-text">{{ currentDate }}</text>
        </view>
        <view class="notification-btn" @click="toggleSidebar">
		  <image src="/static/UI/icon/more.png" class="bell-icon" ></image>
        </view>
      </view>

      <!-- User Info -->
      <view class="user-info">
        <view class="avatar-box" @click.stop="onAvatarClick">
          <!-- Use a method to get the full URL to avoid template type issues -->
          <image v-if="user != null && user.avatar != null" class="avatar-img" :src="getAvatarUrl(user.avatar)" mode="aspectFill" />
          <text v-else class="avatar-text">{{ (user != null && user.nickname != null) ? user.nickname.substring(0, 1) : 'U' }}</text>
        </view>
        <view class="user-text">
          <text class="greeting">嗨, {{ (user != null && user.nickname != null) ? user.nickname : '研友' }}</text>
          <view class="tags-row">
            <!-- Dynamic Tags -->
            <text class="tag">{{ (user != null && user.target_school != null && user.target_school != "") ? user.target_school : '目标院校' }}</text>
            <text class="tag">{{ (user != null && user.target_major != null && user.target_major != "") ? user.target_major : '目标专业' }}</text>
            <text class="tag">{{ (user != null && user.stage != null && user.stage != "") ? user.stage : '备考阶段' }}</text>
          </view>
        </view>
      </view>

      <!-- Quote Box (Personal Signature) -->
      <view class="quote-box">
        <text class="quote-title">个性签名</text>
        <text class="quote-content">{{ (user != null && user.signature != null && user.signature != "") ? user.signature : '星光不问赶路人，时光不负有心人。' }}</text>
      </view>
    </view>
    
    <!-- Sidebar Overlay -->
    <view class="sidebar-mask" v-if="showSidebar" @click="closeSidebar"></view>
    
    <!-- Sidebar Panel -->
    <view class="sidebar-panel" :class="{ 'show': showSidebar }">
        <view class="sidebar-header" :style="{ paddingTop: (statusBarHeight + 20) + 'px' }">
            <text class="sidebar-title">设置</text>
        </view>
        <view class="sidebar-menu">
            <view class="sidebar-item" @click="goToReminder">
				<image src="/static/UI/icon/remind.png" class="sidebar-icon"></image>
                <text class="sidebar-text">易忘提醒</text>
            </view>
            <view class="sidebar-item" @click="goToEditProfile">
				<image src="/static/UI/icon/edit.png" class="sidebar-icon"></image>
                <text class="sidebar-text">编辑资料</text>
            </view>
            <view class="sidebar-item logout" @click="handleLogout">
				<image src="/static/UI/icon/exit.png" class="sidebar-icon"></image>
                <text class="sidebar-text">退出登录</text>
            </view>
        </view>
    </view>

  </scroll-view>
</template>

<script>
  import { currentUser, logout, checkLogin } from '@/services/authService.js'
  import { SERVER_BASE_URL } from '@/services/config.js'

  export default {
    data() {
      return {
        user: null,
        currentDate: '',
        serverBase: SERVER_BASE_URL,
        statusBarHeight: 0,
        showSidebar: false
      }
    },
    onShow() {
      checkLogin()
      const user = currentUser.value
      console.log('Profile onShow user:', user)
      this.user = user
      
      const now = new Date()
      const year = now.getFullYear()
      const month = now.getMonth() + 1
      const day = now.getDate()
      this.currentDate = `${year}年${month}月${day}日`
      
      this.statusBarHeight = uni.getSystemInfoSync().statusBarHeight
    },
    methods: {
      fixSchema() {
        uni.request({
            url: `${this.serverBase}/api/auth/debug/update-schema`,
            method: 'POST',
            success: (res) => {
                console.log('Schema update:', res.data);
            }
        });
      },
      toggleSidebar() {
          this.fixSchema(); // Trigger check silently
          this.showSidebar = !this.showSidebar
      },
      closeSidebar() {
          this.showSidebar = false
      },
      getAvatarUrl(avatarPath) {
          if (!avatarPath) return '';
          // If it's a local path (blob: or file:), return as is
          if (avatarPath.startsWith('blob:') || avatarPath.startsWith('file:')) {
              return avatarPath;
          }
          // If it's a full URL (http/https), return as is
          if (avatarPath.startsWith('http')) {
              return avatarPath;
          }
          // Otherwise, it's a server path, prepend base URL
          return this.serverBase + avatarPath
      },
      goToReminder() {
        this.closeSidebar()
        uni.navigateTo({ url: '/pages_kaoyan/reminder/index' })
      },
      goToEditProfile() {
        this.closeSidebar()
        uni.navigateTo({ url: '/pages_kaoyan/profile/edit' })
      },
      handleLogout() {
        this.closeSidebar()
        logout()
      },
      onAvatarClick() {
        uni.showActionSheet({
          itemList: ['更换头像'],
          success: (res) => {
            uni.chooseImage({
              count: 1,
              sourceType: ['album', 'camera'],
              success: (imageRes) => {
                const tempFilePath = imageRes.tempFilePaths[0]
                uni.navigateTo({
                  url: `/pages_kaoyan/profile/crop?path=${tempFilePath}`
                })
              }
            })
          }
        })
      }
    }
  }
</script>

<style>
  .page-container {
    background-color: #F0F4F3;
    height: 100%;
    flex: 1;
    position: relative; /* For sidebar absolute positioning context if needed, though fixed is better */
  }
  
  /* Top Green Card Styles (Copied from Home) */
  .top-card {
    background-color: #3E5C4B;
    border-bottom-left-radius: 30px;
    border-bottom-right-radius: 30px;
    padding: 20px;
    /* padding-top set dynamically */
    margin-bottom: 20px;
  }

  .top-bar {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }
  
  .date-container {
      display: flex;
      flex-direction: row;
      align-items: center;
  }
  
  .calendar-icon {
      width: 30px;
      height: 30px;
      margin-right: 8px;
  }

  .date-text {
    color: #fff;
    font-size: 14px;
    opacity: 0.9;
  }

  .notification-btn {
    position: relative;
    width: 40px;
    height: 40px;
    justify-content: center;
    align-items: center;
    border-radius: 15px;
    border: 1px solid rgba(255,255,255,0.3);
  }

  .bell-icon {
	color: #fff;
    /* font-size: 16px; */
	width: 22px;
	height: 22px;
	margin-left: 9px;
	margin-top: 9px;
  }

  .dot {
    position: absolute;
    top: 5px;
    right: 5px;
    width: 6px;
    height: 6px;
    background-color: #FF6B6B;
    border-radius: 3px;
  }

  .user-info {
    flex-direction: row;
    align-items: center;
    margin-bottom: 25px;
	display: flex;
  }

  .avatar-box {
    width: 50px;
    height: 50px;
    border-radius: 30px;
    background-color: #fff;
    /* display: flex; */
    justify-content: center;
    align-items: center;
    margin-right: 15px;
    border: 2px solid #fff;
    overflow: hidden;
    position: relative;
    z-index: 10;
  }
  
  .avatar-img {
    width: 100%;
    height: 100%;
  }
  
  .avatar-text {
	display: flex;  
    font-size: 24px;
    color: #3E5C4B;
    font-weight: bold;
    text-align: center;
    line-height: 1;
	margin-left: 15px;
	margin-top: 10px;
  }

  .user-text {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .greeting {
    font-size: 20px;
    font-weight: bold;
    color: #fff;
    margin-bottom: 5px;
  }

  .tags-row {
    flex-direction: row;
    flex-wrap: wrap;
    margin-top: 4px;
  }

  .tag {
    font-size: 12px;
    color: #fff;
    margin-right: 4px;
    opacity: 0.9;
    background-color: rgba(0,0,0,0.2);
    padding: 4px 5px;
    border-radius: 4px;
    margin-bottom: 4px;
  }

  .quote-box {
    background-color: rgba(255, 255, 255, 0.9);
    border-radius: 16px;
    padding: 20px;
    margin-top: 10px;
  }

  .quote-title {
    font-size: 14px;
    font-weight: bold;
    color: #3E5C4B;
    margin-bottom: 8px;
  }

  .quote-content {
    font-size: 14px;
    color: #5A7063;
    line-height: 1.6;
    font-style: italic;
	margin-left: 8px;
  }

  /* Sidebar Styles */
  .sidebar-mask {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0,0,0,0.5);
      z-index: 998;
  }
  
  .sidebar-panel {
      position: fixed;
      top: 0;
      left: -280px; /* Hidden by default */
      width: 280px;
      height: 100%;
      background-color: #fff;
      z-index: 999;
      transition: left 0.3s ease;
      box-shadow: 2px 0 10px rgba(0,0,0,0.1);
      display: flex;
      flex-direction: column;
  }
  
  .sidebar-panel.show {
      left: 0;
  }
  
  .sidebar-header {
      padding: 20px;
      background-color: #f9f9f9;
      margin-bottom: 20px;
  }
  
  .sidebar-title {
      font-size: 24px;
      font-weight: bold;
      color: #333;
  }
  
  .sidebar-menu {
      flex: 1;
      padding: 0 20px;
  }
  
  .sidebar-item {
      display: flex;
      flex-direction: row;
      align-items: center;
      padding: 15px 0;
      border-bottom: 1px solid #f5f5f5;
  }
  
  .sidebar-icon {
      font-size: 20px;
	  width: 20px;
	  height: 20px;
      margin-right: 15px;
  }
  
  .sidebar-text {
      font-size: 16px;
      color: #333;
  }
  
  .sidebar-item.logout .sidebar-text {
      color: #ff4d4f;
  }
</style>
