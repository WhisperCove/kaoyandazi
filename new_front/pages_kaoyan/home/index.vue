<template>
  <scroll-view class="page-container" scroll-y="true">
    <!-- Top Banner (Carousel) -->
    <!-- You can customize images in the 'banners' array in data() -->
    <swiper class="banner-swiper" circular indicator-dots autoplay :interval="4000" :duration="500">
      <swiper-item v-for="(item, index) in banners" :key="index">
        <image class="banner-image" :src="item" mode="aspectFill" />
      </swiper-item>
    </swiper>

    <view class="content-wrapper">
      <!-- Member Card -->
      <view class="member-card">
        <view class="member-left">
          <view class="member-avatar">
            <image v-if="user != null && user.avatar != null" class="avatar-img" :src="getAvatarUrl(user.avatar)" mode="aspectFill" />
            <text v-else class="member-avatar-text">{{ (user != null && user.nickname != null && user.nickname.length > 0) ? user.nickname.substring(0, 1) : 'U' }}</text>
          </view>
          <view class="member-info">
            <view class="member-title-row">
              <text class="member-title">嗨, {{ (user != null && user.nickname != null) ? user.nickname : '研友' }}</text>
            </view>
            <text class="member-subtitle">星光不问赶路人，时光不负有心人。</text>
          </view>
        </view>
        <view class="member-right">
          <view class="coin-icon-box">
             <text class="coin-text" v-if="user && user.exam_year">距<text class="highlight-year">{{ user.exam_year }}</text>考研</text>
             <text class="coin-text" v-else>备考倒计时</text>
          </view>
          <text class="coin-value">{{ daysRemaining }}</text>
        </view>
      </view>

      <!-- Main Action Card (Order) -->
      <view class="order-card" @click="startOCR">
        <view class="order-left">
           <!-- <text class="order-img-icon">😫</text> -->
           <image src="/static/UI/qute.png" class="order-img-icon"></image>
           <view class="order-text-box">
             <text class="order-title">拍照取字</text>
             <text class="order-subtitle">高效识别，存为笔记</text>
           </view>
        </view>
        <view class="order-right-btn">
          <!-- <text class="arrow-right">></text> -->
		  <image class="arrow-right" src="/static/UI/icon/search.png" mode=""></image>
        </view>
      </view>

      <!-- Bottom Grid (3 items) -->
      <view class="bottom-grid">
        <view class="grid-item" @click="goToNote">
          <text class="grid-title">知识笔记</text>
          <text class="grid-desc">记录重点</text>
          <!-- <text class="grid-icon">🖊</text> -->
		  <image src="/static/UI/icon/note.png" class="grid-icon"></image>
        </view>
        <view class="grid-item" @click="goToReminder">
          <text class="grid-title">易忘提醒</text>
          <text class="grid-desc">不再遗忘</text>
          <!-- <text class="grid-icon">⏰</text> -->
		  <image src="/static/UI/icon/remind.png" class="grid-icon"></image>
        </view>
        <view class="grid-item" @click="goToSocial">
          <text class="grid-title">考研圈</text>
          <text class="grid-desc">研友交流</text>
          <!-- <text class="grid-icon">💬</text> -->
		  <image src="/static/UI/icon/cycle.png" class="grid-icon"></image>
        </view>
      </view>
    </view>
    
    <view style="height: 50px;"></view>
  </scroll-view>
</template>

<script>
  import { currentUser, checkLogin, UserInfo } from '@/services/authService.js'
  import { SERVER_BASE_URL } from '@/services/config.js'

  export default {
    data() {
      return {
        user: null,
        daysRemaining: '...',
        serverBase: SERVER_BASE_URL,
        // CUSTOMIZE YOUR BANNER IMAGES HERE
        banners: [
          '/static/UI/1.jpg', // Replace with your image URLs
          '/static/UI/2.jpg',
          '/static/UI/3.jpg',
          '/static/UI/4.jpg',
          '/static/UI/5.jpg',
          '/static/UI/6.jpg'
        ]
      }
    },
    onShow() {
      checkLogin()
      // Use explicit cast if the compiler still complains about Any? mismatch
      // But now that currentUser is a class instance, it might be better.
      // To be safe, I'll add the cast as 'UserInfo | null'
      this.user = currentUser.value
      this.calculateDays();
    },
    methods: {
      calculateDays() {
          if (this.user && this.user.exam_year) {
              const targetDate = new Date(this.user.exam_year, 11, 20); // Month is 0-indexed, so 11 is Dec
              const now = new Date();
              // Reset time part to ensure day diff is accurate
              targetDate.setHours(0,0,0,0);
              now.setHours(0,0,0,0);
              
              const diffTime = targetDate - now;
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              
              if (diffDays > 0) {
                  this.daysRemaining = `DAY ${diffDays}`;
              } else if (diffDays === 0) {
                  this.daysRemaining = '今天!';
              } else {
                  this.daysRemaining = '已结束';
              }
          } else {
              this.daysRemaining = '待设置';
          }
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
      goToNote() {
        // Mapped "Order" to Notes for now, as requested to update layout logic
        uni.navigateTo({ url: '/pages_kaoyan/note/index' })
      },
      goToReminder() {
        uni.navigateTo({ url: '/pages_kaoyan/reminder/index' })
      },
      goToSocial() {
        uni.switchTab({ url: '/pages_kaoyan/social/index' })
      },
      startOCR() {
        uni.showActionSheet({
          itemList: ['拍照', '从相册选择'],
          success: (res) => {
            const sourceType = res.tapIndex === 0 ? ['camera'] : ['album'];
            uni.chooseImage({
                count: 1,
                sourceType: sourceType,
                success: (imageRes) => {
                    const tempFilePath = imageRes.tempFilePaths[0];
                    uni.showLoading({ title: '正在识别中...', mask: true });
                    
                    uni.uploadFile({
                        url: `${this.serverBase}/api/ocr/recognize`,
                        filePath: tempFilePath,
                        name: 'image',
                        success: (uploadRes) => {
                            uni.hideLoading();
                            try {
                                const data = JSON.parse(uploadRes.data);
                                if (uploadRes.statusCode === 200 && data.text) {
                                    // Navigate to Note Edit page with recognized text
                                    // Need to encode text to pass in URL
                                    uni.navigateTo({
                                        url: `/pages_kaoyan/note/edit?content=${encodeURIComponent(data.text)}&from=ocr`
                                    });
                                } else {
                                    uni.showToast({ title: '识别失败: ' + (data.error || '未知错误'), icon: 'none' });
                                }
                            } catch (e) {
                                uni.showToast({ title: '解析结果失败', icon: 'none' });
                            }
                        },
                        fail: (err) => {
                            uni.hideLoading();
                            uni.showToast({ title: '网络请求失败', icon: 'none' });
                        }
                    });
                }
            });
          }
        })
      }
    }
  }
</script>

<style>
  .page-container {
    background-color: #F5F5F5;
    height: 100%;
    flex: 1;
  }

  /* Banner */
  .banner-swiper {
    width: 100%;
    height: 250px;
  }
  
  .banner-image {
    width: 100%;
    height: 100%;
  }

  /* Content Wrapper (Overlapping the banner) */
  .content-wrapper {
    padding: 0 15px;
    margin-top: -40px; /* Overlap effect */
    position: relative;
    z-index: 10;
  }

  /* Member Card */
  .member-card {
    background-color: #fff;
    border-radius: 12px;
    padding: 15px;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }
  
  .member-left {
    display: flex;
    flex-direction: row;
    align-items: center;
    flex: 1;
  }
  
  .member-avatar {
    width: 40px;
    height: 40px;
    border-radius: 20px;
    background-color: #FFF0F0;
    justify-content: center;
    align-items: center;
    margin-right: 10px;
    border: 1px solid #FFDEDE;
    overflow: hidden; /* Added to clip image */
  }
  
  .avatar-img {
    width: 100%;
    height: 100%;
  }
  
  .member-avatar-text {
    display: flex;
	font-size: 20px;
    text-align: center;
    /* line-height: 40px; */
	margin-left: 15px;
	margin-top: 5px;
  }
  
  .member-info {
    justify-content: center;
  }
  
  .member-title {
    font-size: 16px;
    font-weight: bold;
    color: #333;
  }
  
  .member-subtitle {
    font-size: 10px;
    color: #999;
    margin-top: 4px;
  }
  
  .member-right {
    align-items: center;
    border-left: 1px solid #eee;
    padding-left: 15px;
  }
  
  .coin-icon-box {
    display: flex;
    flex-direction: row;
    align-items: center;
  }
  
  .coin-text {
    font-size: 14px;
    color: #666; /* Normal color */
    margin-left: 2px;
  }
  
  .highlight-year {
	  font-size: 18px;
      color: #DAA520; /* Highlight color */
      font-weight: bold;
      margin: 0 2px;
  }
  
  .coin-value {
    display: flex;
	font-size: 22px;
    color: #FF4500;
    font-weight: bold;
    margin-top: 2px;
	align-self: center;
	justify-content: center;
  }

  /* Order Card */
  .order-card {
    background-color: #fff;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }
  
  .order-left {
    display: flex;
    flex-direction: row;
    align-items: center;
  }
  
  .order-img-icon {
	width: 80px;
	height: 80px;  
    /* font-size: 40px; */
    margin-right: 5px;
  }

  .order-text-box {
    margin-left: 15px;
	display: grid;
  }
  
  .order-title {
    font-size: 20px;
    font-weight: bold;
    color: #333;
    margin-bottom: 5px;
  }
  
  .order-subtitle {
    font-size: 12px;
    color: #999;
  }
  
  .order-right-btn {
    width: 60px;
    height: 60px;
    border-radius: 20px;
    background-color: #aaffff; /* Cyan/Teal to match screenshot */
    justify-content: center;
    align-items: center;
    box-shadow: 0 4px 10px rgba(102, 204, 204, 0.3);
  }
  
  .arrow-right {
    color: #fff;
    /* font-size: 18px; */
	height: 40px;
	width: 40px;
    font-weight: bold;
	margin-top: 10px;
	margin-left: 10px;	
  }

  /* Bottom Grid */
  .bottom-grid {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
  }
  
  .grid-item {
    width: 25%;
	height: 80px;
    background-color: #fff;
    border-radius: 12px;
    padding: 15px 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }
  
  .grid-title {
    font-size: 14px;
    font-weight: bold;
    color: #333;
    margin-bottom: 4px;
  }
  
  .grid-desc {
    font-size: 10px;
    color: #999;
    margin-bottom: 8px;
  }
  
  .grid-icon {
    /* font-size: 24px; */
	width: 30px;
	height: 30px;
    margin-top: 5px;
  }
</style>
