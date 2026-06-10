<template>
  <scroll-view class="page-container" scroll-y="true">
    <!-- Top Green Card -->
    <view class="top-card" :style="{ paddingTop: (statusBarHeight + 10) + 'px' }">
      <!-- Top Bar (Back button) -->
      <view class="top-bar">
        <view class="back-btn" @click="goBack">
           <image src="/static/UI/icon/返回.png" class="back-icon"></image>
        </view>
        <view style="flex: 1;"></view>
      </view>

      <!-- User Info -->
      <view class="user-info">
        <view class="avatar-box">
          <image v-if="user && user.avatar" class="avatar-img" :src="getAvatarUrl(user.avatar)" mode="aspectFill" />
          <text v-else class="avatar-text">{{ user ? user.nickname.substring(0, 1) : 'U' }}</text>
        </view>
        <view class="user-text">
          <text class="greeting">{{ user ? user.nickname : '加载中...' }}</text>
          <view class="tags-row" v-if="user">
            <text class="tag" v-if="user.target_school">{{ user.target_school }}</text>
            <text class="tag" v-if="user.target_major">{{ user.target_major }}</text>
            <text class="tag" v-if="user.stage">{{ user.stage }}</text>
          </view>
        </view>
      </view>

      <!-- Quote Box -->
      <view class="quote-box">
        <text class="quote-title">个性签名</text>
        <text class="quote-content">{{ (user && user.signature) ? user.signature : '这个用户很懒，什么都没留下。' }}</text>
      </view>
    </view>
    
    <!-- User's Posts Feed -->
    <view class="feed-section">
        <text class="feed-title">个人动态</text>
        <view v-if="posts.length === 0" class="empty-feed">
            <text>暂无动态</text>
        </view>
        <view class="post-card" v-for="(item, index) in posts" :key="item.id">
            <view class="post-header">
                <text class="time">{{ formatTime(item.created_at) }}</text>
            </view>
            <text class="post-content">{{ item.content }}</text>
            <view class="image-grid" v-if="item.images && item.images != '[]'">
                <view class="grid-img-wrapper" v-for="(img, imgIndex) in getImages(item.images)" :key="imgIndex" @click.stop="previewImage(item.images, imgIndex)">
                    <image class="grid-img" :src="serverBase + img" mode="aspectFill" />
                </view>
            </view>
        </view>
    </view>

  </scroll-view>
</template>

<script>
  import { SERVER_BASE_URL } from '@/services/config.js'
  import { getPosts } from '@/services/socialService.js'

  export default {
    data() {
      return {
        userId: null,
        user: null,
        posts: [],
        serverBase: SERVER_BASE_URL,
        statusBarHeight: 20
      }
    },
    onLoad(options) {
      if (options.id) {
          this.userId = parseInt(options.id);
          this.loadUserProfile();
          this.loadUserPosts();
      }
      const sysInfo = uni.getSystemInfoSync();
      if (sysInfo.statusBarHeight) {
          this.statusBarHeight = sysInfo.statusBarHeight;
      }
    },
    methods: {
      goBack() {
          uni.navigateBack();
      },
      loadUserProfile() {
          uni.request({
              url: `${this.serverBase}/api/auth/profile/${this.userId}`,
              method: 'GET',
              success: (res) => {
                  if (res.statusCode === 200) {
                      this.user = res.data;
                  }
              }
          });
      },
      loadUserPosts() {
          // getPosts(userId, currentUserId, page, success, fail)
          getPosts(this.userId, null, 1, (posts) => {
              this.posts = posts;
          }, (err) => {
              console.error(err);
          });
      },
      getAvatarUrl(avatarPath) {
          if (!avatarPath) return '';
          if (avatarPath.startsWith('http')) return avatarPath;
          return this.serverBase + avatarPath;
      },
      formatTime(timeStr) {
        if (!timeStr) return ''
        return timeStr.substring(0, 16).replace('T', ' ')
      },
      getImages(jsonStr) {
        try {
          const arr = JSON.parse(jsonStr)
          return Array.isArray(arr) ? arr : []
        } catch (e) { return [] }
      },
      isVideo(path) {
          if (!path) return false
          const lower = path.toLowerCase()
          return lower.endsWith('.mp4') || lower.endsWith('.mov') || lower.endsWith('.avi') || lower.endsWith('.m4v')
      },
      previewImage(jsonStr, current) {
         const urls = this.getImages(jsonStr).map(url => this.serverBase + url)
         uni.previewImage({ urls, current })
      }
    }
  }
</script>

<style>
  .page-container { background-color: #F0F4F3; height: 100vh; }
  .top-card { background-color: #3E5C4B; border-radius: 0 0 30px 30px; padding: 20px; margin-bottom: 20px; }
  .top-bar { display: flex; flex-direction: row; align-items: center; margin-bottom: 20px; }
  .back-btn { width: 30px; height: 30px; display: flex; align-items: center; }
  .back-icon { width: 24px; height: 24px; } 
  
  .user-info { display: flex; flex-direction: row; align-items: center; margin-bottom: 25px; }
  .avatar-box { width: 60px; height: 60px; border-radius: 30px; background: #fff; margin-right: 15px; overflow: hidden; display: flex; justify-content: center; align-items: center; }
  .avatar-img { width: 100%; height: 100%; }
  .avatar-text { font-size: 28px; color: #3E5C4B; font-weight: bold; }
  
  .user-text { flex: 1; display: flex; flex-direction: column; }
  .greeting { font-size: 22px; font-weight: bold; color: #fff; margin-bottom: 5px; }
  .tags-row { display: flex; flex-direction: row; flex-wrap: wrap; }
  .tag { font-size: 10px; color: #fff; background: rgba(0,0,0,0.2); padding: 4px 8px; border-radius: 4px; margin-right: 5px; margin-bottom: 5px; }
  
  .quote-box { background: rgba(255,255,255,0.9); border-radius: 12px; padding: 15px; }
  .quote-title { font-size: 12px; font-weight: bold; color: #3E5C4B; margin-bottom: 5px; }
  .quote-content { font-size: 14px; color: #5A7063; font-style: italic; }

  .feed-section { padding: 0 15px; }
  .feed-title { font-size: 16px; font-weight: bold; color: #333; margin-bottom: 10px; display: block; margin-left: 5px; }
  .post-card { background: #fff; border-radius: 8px; padding: 15px; margin-bottom: 10px; }
  .post-header { margin-bottom: 8px; }
  .time { font-size: 12px; color: #999; }
  .post-content { font-size: 15px; color: #333; line-height: 1.5; margin-bottom: 10px; display: block; }
  .image-grid { display: flex; flex-wrap: wrap; }
  .grid-img-wrapper { width: 32%; height: 90px; margin-right: 1%; margin-bottom: 5px; border-radius: 4px; overflow: hidden; }
  .grid-img { width: 100%; height: 100%; }
  .empty-feed { text-align: center; color: #999; padding: 20px; }
  
  .video-wrapper {
      position: relative;
      width: 100%;
      height: 100%;
  }
  
  .video-overlay-transparent {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background-color: transparent; /* Fully transparent to let video show through */
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 10;
  }
  
  .play-icon-img {
      width: 30px;
      height: 30px;
      opacity: 0.8;
      pointer-events: none; /* Let clicks pass through if needed, but here overlay catches it */
  }
</style>
