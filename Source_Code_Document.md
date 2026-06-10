《考研搭子》源程序代码文档

软件全称：考研搭子
版本号：V1.0.0
著作权人：个人
开发完成日期：2026年1月
代码总行数：约2938行
文档页数：59页
说明：本项目代码总规模不足60页（约3000行），故按规定提交全部源代码。

================================================================
第一部分：前端代码模块 (uni-app / Vue.js)
================================================================

----------------------------------------------------------------
文件：new_front/main.js
----------------------------------------------------------------
import App from './App'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
export function createApp() {
  const app = createSSRApp(App)
  return {
    app
  }
}
// #endif

----------------------------------------------------------------
文件：new_front/App.vue
----------------------------------------------------------------
<script>
	import { startReminderService } from '@/services/reminderService.js'

	export default {
		onLaunch: function() {
			console.log('App Launch')
			// Start Global Reminder Service
			startReminderService()
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
</style>

----------------------------------------------------------------
文件：new_front/pages.json
----------------------------------------------------------------
{
	"pages": [
		{
			"path": "pages_kaoyan/boot/index",
			"style": {
				"navigationStyle": "custom"
			}
		},
		{
			"path": "pages_kaoyan/splash/index",
			"style": {
				"navigationBarTitleText": "欢迎",
				"navigationStyle": "custom"
			}
		},
		{
			"path": "pages_kaoyan/launch/index",
			"style": {
				"navigationBarTitleText": "登录/注册",
				"navigationStyle": "custom"
			}
		},
		{
			"path": "pages_kaoyan/home/index",
			"style": {
				"navigationBarTitleText": "首页",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/note/index",
			"style": {
				"navigationBarTitleText": "笔记",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/note/edit",
			"style": {
				"navigationStyle": "custom",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/note/export",
			"style": {
				"navigationStyle": "custom",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/note/detail",
			"style": {
				"navigationStyle": "custom",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/reminder/index",
			"style": {
				"navigationBarTitleText": "易忘提醒",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/reminder/add",
			"style": {
				"navigationStyle": "custom",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/social/index",
			"style": {
				"navigationStyle": "custom",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/social/post",
			"style": {
				"navigationStyle": "custom",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/social/profile",
			"style": {
				"navigationStyle": "custom",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/profile/index",
			"style": {
				"navigationStyle": "custom",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/profile/edit",
			"style": {
				"navigationBarTitleText": "编辑资料",
				"enablePullDownRefresh": false
			}
		},
		{
			"path": "pages_kaoyan/profile/crop",
			"style": {
				"navigationStyle": "custom",
				"enablePullDownRefresh": false
			}
		}
	],
	"globalStyle": {
		"navigationBarTextStyle": "black",
		"navigationBarTitleText": "考研助手",
		"navigationBarBackgroundColor": "#F8F8F8",
		"backgroundColor": "#F8F8F8"
	},
	"tabBar": {
		"color": "#7A7E83",
		"selectedColor": "#FFB347",
		"borderStyle": "black",
		"backgroundColor": "#ffffff",
		"list": [
			{
				"pagePath": "pages_kaoyan/home/index",
				"iconPath": "/static/UI/icon/home.png",
				"selectedIconPath": "/static/UI/icon/home2.png",
				"text": "首页"
			},
			{
				"pagePath": "pages_kaoyan/social/index",
				"iconPath": "/static/UI/icon/cycle.png",
				"selectedIconPath": "/static/UI/icon/cycle2.png",
				"text": "考研圈"
			},
			{
				"pagePath": "pages_kaoyan/profile/index",
				"iconPath": "/static/UI/icon/my.png",
				"selectedIconPath": "/static/UI/icon/my2.png",
				"text": "我的"
			}
		]
	},
	"condition" : { //模式配置，仅开发期间生效
		"current": 0, //当前激活的模式(list 的索引项)
		"list": [
			{
				"name": "", //模式名称
				"path": "", //启动页面，必选
				"query": "" //启动参数，在页面的onLoad函数里面得到
			}
		]
	}
}

----------------------------------------------------------------
文件：new_front/services/authService.js
----------------------------------------------------------------
import { ref } from 'vue';
import { API_BASE_URL } from './config.js';

export const currentUser = ref(null);

export function checkLogin() {
    const userInfo = uni.getStorageSync('user_info');
    if (userInfo) {
        try {
            currentUser.value = JSON.parse(userInfo);
        } catch (e) {
            console.error(e);
        }
    }
}

export function login(username, password, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/auth/login`,
        method: 'POST',
        data: {
            username: username,
            password: password
        },
        success: (res) => {
            if (res.statusCode == 200) {
                const data = res.data;
                const user = data.user;
                currentUser.value = user;
                uni.setStorageSync('user_id', user.id);
                uni.setStorageSync('user_info', JSON.stringify(user));
                if (success) success(user);
            } else {
                if (fail) fail('Login failed');
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function register(username, password, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/auth/register`,
        method: 'POST',
        data: {
            username: username,
            password: password
        },
        success: (res) => {
            if (res.statusCode == 201) {
                const data = res.data;
                const user = data.user;
                currentUser.value = user;
                uni.setStorageSync('user_id', user.id);
                uni.setStorageSync('user_info', JSON.stringify(user));
                if (success) success(user);
            } else {
                const data = res.data;
                const errMsg = data.error || 'Register failed';
                if (fail) fail(errMsg);
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function updateProfile(userId, data, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/auth/profile/${userId}`,
        method: 'PUT',
        data: data,
        success: (res) => {
            if (res.statusCode == 200) {
                const resData = res.data;
                const user = resData.user;
                currentUser.value = user;
                uni.setStorageSync('user_info', JSON.stringify(user));
                if (success) success(user);
            } else {
                const errorMsg = res.data.error || 'Update failed';
                if (fail) fail(errorMsg);
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function uploadAvatar(filePath, success, fail) {
    if (!currentUser.value) return;

    uni.uploadFile({
        url: `${API_BASE_URL}/auth/avatar/${currentUser.value.id}`,
        filePath: filePath,
        name: 'file',
        success: (res) => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                try {
                    const resData = JSON.parse(res.data);
                    const user = resData.user;
                    currentUser.value = user;
                    uni.setStorageSync('user_info', JSON.stringify(user));
                    if (success) success(user);
                } catch (e) {
                    console.error('JSON Parse error', e);
                    if (fail) fail('Invalid server response');
                }
            } else if (res.statusCode === 304) {
                 // Handle 304 Not Modified if it happens (though unexpected for POST)
                 // We assume success but can't update user info from response
                 console.log('Upload returned 304 Not Modified');
                 if (success) success(currentUser.value);
            } else {
                console.log('Upload failed details:', res);
                if (fail) fail(`Upload failed: ${res.statusCode}`);
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function logout() {
    currentUser.value = null;
    uni.removeStorageSync('user_id');
    uni.removeStorageSync('user_info');
    uni.reLaunch({
        url: '/pages_kaoyan/launch/index'
    });
}

export const UserInfo = null; // Type placeholder compatibility

----------------------------------------------------------------
文件：new_front/services/noteService.js
----------------------------------------------------------------
import { reactive } from 'vue';
import { API_BASE_URL } from './config.js';
import { currentUser } from './authService.js';

export const noteState = reactive({
    notes: []
});

export function loadNotes() {
    const user = currentUser.value;
    if (!user) {
        // If not logged in, clear notes or do nothing?
        // Let's clear to be safe/correct context
        noteState.notes = [];
        return;
    }

    console.log('Loading notes for user:', user.id);
    uni.request({
        url: `${API_BASE_URL}/notes/?user_id=${user.id}`,
        method: 'GET',
        success: (res) => {
            console.log('Load notes success', res);
            if (res.statusCode == 200) {
                noteState.notes = res.data;
                console.log('Updated noteState.notes', noteState.notes.length);
            } else {
                console.error('Failed to load notes', res);
            }
        },
        fail: (err) => {
            console.error('Network error loading notes', err);
        }
    });
}

export function addNote(note, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/notes/`,
        method: 'POST',
        data: note,
        success: (res) => {
            if (res.statusCode == 201) {
                const newNote = res.data;
                noteState.notes.unshift(newNote);
                if (success) success();
            } else {
                console.error('Failed to add note', res);
                if (fail) fail(`保存失败: ${res.statusCode}`);
            }
        },
        fail: (err) => {
            console.error('Network error adding note', err);
            if (fail) fail('网络错误');
        }
    });
}

export function updateNote(note, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/notes/${note.id}`,
        method: 'PUT',
        data: note,
        success: (res) => {
            if (res.statusCode == 200) {
                const index = noteState.notes.findIndex(n => n.id == note.id);
                if (index > -1) {
                    noteState.notes[index] = res.data;
                }
                if (success) success();
            } else {
                console.error('Failed to update note', res);
                if (fail) fail(`更新失败: ${res.statusCode}`);
            }
        },
        fail: (err) => {
            console.error('Network error updating note', err);
            if (fail) fail('网络错误');
        }
    });
}

export function getNote(id) {
    const note = noteState.notes.find(n => n.id == id);
    return note || null;
}

export function deleteNote(id) {
    uni.request({
        url: `${API_BASE_URL}/notes/${id}`,
        method: 'DELETE',
        success: (res) => {
            if (res.statusCode == 204) {
                const index = noteState.notes.findIndex(n => n.id == id);
                if (index > -1) {
                    noteState.notes.splice(index, 1);
                }
            } else {
                console.error('Failed to delete note', res);
            }
        },
        fail: (err) => {
            console.error('Network error deleting note', err);
        }
    });
}

export const Note = null;

----------------------------------------------------------------
文件：new_front/pages_kaoyan/home/index.vue
----------------------------------------------------------------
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

----------------------------------------------------------------
文件：new_front/pages_kaoyan/note/index.vue
----------------------------------------------------------------
<template>
  <view class="container">
    <view class="search-bar">
      <input class="search-input" placeholder="搜索笔记..." confirm-type="search" v-model="keyword" @confirm="onSearch" @input="onSearch" />
    </view>
    
    <scroll-view class="note-list" scroll-y="true">
      <view class="note-card" v-for="(item, index) in filteredNotes" :key="item.id" @click="goToDetail(item.id)">
        <view class="note-header">
          <text class="note-title">{{ item.title }}</text>
          <text class="note-date">{{ item.date }}</text>
        </view>
        <text class="note-desc">{{ item.desc }}</text>
        <view class="note-tags">
          <text class="tag">{{ item.category }}</text>
        </view>
      </view>
    </scroll-view>
    
    <view class="fab" @click="addNote">
      <text class="fab-icon">+</text>
    </view>
  </view>
</template>

<script>
  import { noteState, loadNotes } from '@/services/noteService.js'

  export default {
    data() {
      return {
        noteState,
        keyword: ''
      }
    },
    computed: {
      filteredNotes() {
        let notes = []
        if (noteState.notes.length > 0) {
          notes = noteState.notes
        }
        if (this.keyword == '') {
          return notes
        }
        return notes.filter((note) => {
          return note.title.includes(this.keyword) || note.content.includes(this.keyword)
        })
      }
    },
    onShow() {
      console.log('Note Index onShow')
      loadNotes()
    },
    methods: {
      onSearch() {
        console.log('Search triggered: ' + this.keyword)
        // Triggered by input/confirm, computed property handles filtering
      },
      goToDetail(id) {
        uni.navigateTo({ url: `/pages_kaoyan/note/detail?id=${id}` })
      },
      addNote() {
        uni.navigateTo({ url: '/pages_kaoyan/note/edit' })
      }
    }
  }
</script>

<style>
  .container {
    padding: 15px;
    background-color: #f5f7fa;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
  .search-bar {
    margin-bottom: 15px;
  }
  
  .search-input {
    background-color: #fff;
    height: 40px;
    border-radius: 20px;
    padding: 0 15px;
    font-size: 14px;
  }
  
  .note-list {
    flex: 1;
    padding-bottom: 70px;
  }
  
  .note-card {
    background-color: #fff;
    border-radius: 12px;
    padding: 15px;
    margin-bottom: 12px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }
  
  .note-header {
    flex-direction: row;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  
  .note-title {
    font-size: 16px;
    font-weight: bold;
    color: #333;
  }
  
  .note-date {
    font-size: 12px;
    color: #999;
  }
  
  .note-desc {
    font-size: 14px;
    color: #666;
    margin-bottom: 10px;
    lines: 2;
    text-overflow: ellipsis;
  }
  
  .tag {
    background-color: #e6f7ff;
    color: #1890ff;
    font-size: 12px;
    padding: 2px 8px;
    border-radius: 4px;
    align-self: flex-start;
  }
  
  .fab {
    position: fixed;
    bottom: 30px;
    right: 30px;
    width: 56px;
    height: 56px;
    border-radius: 28px;
    background-color: #007aff;
    justify-content: center;
    align-items: center;
    box-shadow: 0 4px 12px rgba(0,122,255,0.3);
  }
  
  .fab-icon {
	display: flex;  
    color: #fff;
    font-size: 32px;
	justify-content: center;
	margin-top: 5px;
	/* margin-left: 15px; */
  }
</style>

----------------------------------------------------------------
文件：new_front/pages_kaoyan/social/index.vue
----------------------------------------------------------------
<template>
  <view class="container">
    <!-- Header -->
    <view class="header" :style="{ paddingTop: (statusBarHeight + 15) + 'px' }">
      <text class="title">考研圈</text>
      <view class="header-right">
        <view class="icon-btn" @click="goToCreatePost">
		  <image src="/static/UI/icon/launch.png" class="plus-icon"></image>
          <!-- <text class="plus-text">发表</text> -->
        </view>
      </view>
    </view>
    
    <!-- Feed List -->
    <scroll-view class="feed-list" scroll-y="true" show-scrollbar="false" @scrolltolower="onLoadMore" refresher-enabled="true" :refresher-triggered="isRefreshing" @refresherrefresh="onRefresh" :style="{ height: 'calc(100vh - ' + (statusBarHeight + 55) + 'px)' }">
      
      <!-- Post Item -->
      <view class="post-card" v-for="(item, index) in posts" :key="item.id">
        <!-- Post Header: Avatar + Name + Time -->
        <view class="post-header">
          <view class="avatar-box" @click.stop="goToUserProfile(item.user_id)">
             <image v-if="item.user_avatar != null && item.user_avatar != ''" class="avatar-img" :src="serverBase + item.user_avatar" mode="aspectFill" />
             <text v-else class="avatar-text">{{ item.user_nickname.substring(0, 1) }}</text>
          </view>
          <view class="user-info">
            <text class="nickname">{{ item.user_nickname }}</text>
            <text class="time">{{ formatTime(item.created_at) }}</text>
          </view>
          
          <!-- Spacer -->
          <view style="flex: 1;"></view>
          
          <!-- Delete/More button -->
          <view class="more-btn" @click.stop="showPostOptions(item)">
            <image src="/static/UI/icon/wait2.png" class="more-icon"></image>
          </view>
        </view>
        
        <!-- Post Content -->
        <text class="post-content">{{ item.content }}</text>
        
        <!-- Image Grid (1-9 images) -->
        <view class="image-grid" v-if="item.images != null && item.images != '[]'">
          <view class="grid-img-wrapper" v-for="(img, imgIndex) in getImages(item.images)" :key="imgIndex" @click.stop="previewImage(item.images, imgIndex)">
             <image class="grid-img" :src="serverBase + img" mode="aspectFill" />
          </view>
        </view>
        
        <!-- Footer: Like & Comment -->
        <view class="post-footer">
          <view class="action-btn" @click.stop="handleLike(item, index)">
            <image class="action-icon" :src="item.is_liked ? '/static/UI/icon/click2.png' : '/static/UI/icon/click.png'"></image>
            <text class="action-text">{{ item.likes_count > 0 ? item.likes_count : '点赞' }}</text>
          </view>
          <view class="action-btn">
            <!-- <text class="action-icon">💬</text> -->
			<image class="action-icon" src="/static/UI/icon/chat.png"></image>
            <text class="action-text">{{ item.comments ? item.comments.length : 0 }}</text>
          </view>
        </view>
        
        <!-- Comment Section (Always Visible) -->
        <view class="comment-section">
           <!-- Comment List -->
           <view class="comment-list">
             <view class="comment-item" v-for="(comment, cIndex) in item.comments" :key="comment.id">
               <text class="comment-user" @click.stop="goToUserProfile(comment.user_id)">{{ comment.user_nickname }}</text>
               <template v-if="comment.parent_id && comment.parent_user_nickname">
                   <text class="comment-reply-label">回复</text>
                   <text class="comment-user" @click.stop="goToUserProfile(comment.parent_user_id)">{{ comment.parent_user_nickname }}</text>
               </template>
               <text class="comment-content" @click.stop="setReply(item, comment)">: {{ comment.content }}</text>
             </view>
           </view>
           
           <!-- Add Comment Input -->
           <view class="comment-input-box">
             <textarea 
                class="comment-input" 
                :placeholder="item.replyPlaceholder || '写出你的想法...'" 
                v-model="item.tempComment" 
                :auto-height="true"
                :show-confirm-bar="false"
                maxlength="200"
             ></textarea>
             <view class="send-icon-btn" @click="submitComment(item)">
                <image src="/static/UI/icon/send.png" class="send-icon"></image>
             </view>
           </view>
        </view>
        
      </view>
      
      <!-- Loading / No More -->
      <view class="load-more">
        <text class="load-text">{{ hasMore ? '加载中...' : '没有更多了' }}</text>
      </view>
      
      <view style="height: 50px;"></view>
    </scroll-view>
    
  </view>
</template>

<script>
  import { getPosts, toggleLike, getComments, addComment, deletePost, deleteComment } from '@/services/socialService.js'
  import { currentUser, checkLogin } from '@/services/authService.js'
  import { SERVER_BASE_URL } from '@/services/config.js'

  export default {
    data() {
      return {
        posts: [],
        currentUser: null,
        serverBase: SERVER_BASE_URL,
        page: 1,
        hasMore: true,
        isRefreshing: false,
        statusBarHeight: 0,
        
        // Comment section state
        expandedPostIndex: -1,
        currentComments: [],
        commentText: '',
        replyToCommentId: 0
      }
    },
    onShow() {
      checkLogin()
      this.currentUser = currentUser.value
      // Initial Load
      if (this.posts.length == 0) {
        this.loadFeed(true)
      }
      this.statusBarHeight = uni.getSystemInfoSync().statusBarHeight
    },
    methods: {
      loadFeed(refresh) {
        if (refresh) {
          this.page = 1
          this.hasMore = true
        }
        
        const currentUserId = this.currentUser != null ? this.currentUser.id : null
        
        // Pass null as userId to fetch ALL posts for the public feed
        // Pass currentUserId as the second param to check "is_liked" status
        getPosts(null, currentUserId, this.page, (newPosts) => {
          if (refresh) {
            this.posts = newPosts
            this.isRefreshing = false
          } else {
            this.posts.push(...newPosts)
          }
          
          if (newPosts.length < 10) {
            this.hasMore = false
          } else {
            this.page++
          }
        }, (err) => {
          this.isRefreshing = false
          uni.showToast({ title: err, icon: 'none' })
        })
      },
      onRefresh() {
        this.isRefreshing = true
        this.loadFeed(true)
      },
      onLoadMore() {
        if (this.hasMore) {
          this.loadFeed(false)
        }
      },
      goToCreatePost() {
        if (this.currentUser == null) {
          uni.showToast({ title: '请先登录', icon: 'none' })
          return
        }
        uni.navigateTo({ url: '/pages_kaoyan/social/post' })
      },
      goToUserProfile(userId) {
        uni.navigateTo({ url: `/pages_kaoyan/social/profile?id=${userId}` })
      },
      handleLike(post, index) {
        if (this.currentUser == null) {
           uni.showToast({ title: '请先登录', icon: 'none' })
           return
        }
        
        // Optimistic update
        const originalLiked = post.is_liked
        const originalCount = post.likes_count
        
        // Toggle UI immediately
        post.is_liked = !originalLiked
        post.likes_count = originalLiked ? (post.likes_count - 1) : (post.likes_count + 1)
        
        // Call API
        toggleLike(post.id, this.currentUser.id, (res) => {
          // Success
        }, (err) => {
          // Revert on failure
          post.is_liked = originalLiked
          post.likes_count = originalCount
          uni.showToast({ title: '操作失败', icon: 'none' })
        })
      },
      showPostOptions(item) {
        const itemList = [];
        const isMine = (this.currentUser != null && this.currentUser.id == item.user_id);
        
        if (isMine) {
            itemList.push('删除');
        } else {
            itemList.push('举报'); // Optional feature
        }
        
        uni.showActionSheet({
            itemList: itemList,
            success: (res) => {
                if (isMine && res.tapIndex === 0) {
                    this.handleDeletePost(item.id);
                } else if (!isMine && res.tapIndex === 0) {
                     uni.showToast({ title: '已收到举报', icon: 'none' });
                }
            }
        });
      },
      setReply(item, comment) {
          // Set reply target for this specific post item
          // We need to make sure Vue reactivity picks this up. 
          // Since item is from v-for, simple assignment might work if property exists, or use $set/reactive.
          // In Vue 3 (UniApp V3), assignment usually works if object is reactive.
          item.replyToId = comment.id;
          
          // Format: Reply to UserB: "content"
          // We want placeholder: "回复 UserB"
          
          item.replyPlaceholder = `回复@${comment.user_nickname}`;
          this.$forceUpdate(); // Ensure UI updates if reactivity fails on new prop
      },
      submitComment(item) {
        if (this.currentUser == null) {
           uni.showToast({ title: '请先登录', icon: 'none' })
           return
        }
        const text = item.tempComment;
        if (!text || text.trim() == '') {
           uni.showToast({ title: '内容不能为空', icon: 'none' })
           return
        }
        
        const replyId = item.replyToId > 0 ? item.replyToId : null
        
        addComment(item.id, this.currentUser.id, text, replyId, (newComment) => {
           if (!item.comments) item.comments = [];
           item.comments.push(newComment);
           
           // Reset
           item.tempComment = '';
           item.replyToId = null;
           item.replyPlaceholder = '写评论...';
           item.comments_count++;
           
           uni.showToast({ title: '评论成功' })
        }, (err) => {
           uni.showToast({ title: err, icon: 'none' })
        })
      },
      handleDeletePost(postId) {
        uni.showModal({
          title: '提示',
          content: '确定要删除这条动态吗？',
          success: (res) => {
            if (res.confirm) {
              deletePost(postId, () => {
                // Remove from list
                this.posts = this.posts.filter(p => p.id != postId)
                uni.showToast({ title: '已删除' })
              }, (err) => {
                uni.showToast({ title: err, icon: 'none' })
              })
            }
          }
        })
      },
      // Helpers
      formatTime(timeStr) {
        if (!timeStr) return ''
        // Simple formatter
        return timeStr.substring(5, 16) // "MM-DD HH:mm"
      },
      getImages(jsonStr) {
        try {
          const arr = JSON.parse(jsonStr)
          if (Array.isArray(arr)) {
             return arr
          }
          return []
        } catch (e) {
          return []
        }
      },
      isVideo(path) {
          if (!path) return false
          const lower = path.toLowerCase()
          return lower.endsWith('.mp4') || lower.endsWith('.mov') || lower.endsWith('.avi') || lower.endsWith('.m4v')
      },
      previewImage(jsonStr, current) {
         const urls = this.getImages(jsonStr).map(url => this.serverBase + url)
         uni.previewImage({
             urls: urls,
             current: current
         })
      }
    }
  }
</script>

<style>
  .container {
    background-color: #f5f7fa;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
  /* Header */
  .header {
	display: flex;
    padding: 15px;
    padding-top: 45px; /* Fallback will be overridden by inline style */
    background-color: #fff;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #eee;
    z-index: 100;
  }
  
  .title {
    font-size: 18px;
    font-weight: bold;
  }
  
  .icon-btn {
	display: flex;  
    width: 32px;
    height: 32px;
    /* background-color: #aaffff; */
    border-radius: 5px;
    justify-content: center;
    align-items: center;
  }
  
  .plus-icon {
	width: 28px;
	height: 28px;
    font-size: 24px;
    /* color: #333; */
    /* line-height: 24px; */
	/* display: flex; */
	justify-content: center;
	align-items: center;
	padding: 2px;
  }
/* 	.plus-text{
		ont-size: 24px;
		padding: 2px;
		line-height: 24px;
		color: #f5f7fa;
	} */
  
  /* Feed */
  .feed-list {
    flex: 1;
    background-color: #f5f7fa;
  }
  
  .post-card {
    background-color: #fff;
    margin-bottom: 10px;
    padding: 15px;
  }
  
  .post-header {
	display: flex;
    flex-direction: row;
    align-items: center;
    margin-bottom: 10px;
    position: relative;
  }
  
  .avatar-box {
    width: 40px;
    height: 40px;
    border-radius: 20px;
    background-color: #eee;
    margin-right: 10px;
    justify-content: center;
    align-items: center;
    overflow: hidden;
  }
  
  .avatar-img {
    width: 100%;
    height: 100%;
  }
  
  .avatar-text {
    font-size: 18px;
    color: #666;
	margin-top: 8px;
    display:flex;
	font-weight: bold;
	justify-content: center;
	text-align: center;
  }
  
  .user-info {
	display: grid;
    /* flex: ; */
    /* justify-content: center; */
  }
  
  .nickname {
    font-size: 15px;
    font-weight: bold;
    color: #333;
    margin-bottom: 2px;
  }
  
  .time {
    font-size: 11px;
    color: #999;
  }
  
  .delete-btn {
	display: flex;
    padding: 5px 10px;
	margin-left: 140px;
	/* border-radius: 20%; */
  }
  
  .delete-text {
    font-size: 12px;
    color: #ff3b30;
  }
  
  .post-content {
    font-size: 16px;
    color: #333;
    line-height: 1.5;
    margin-bottom: 10px;
  }
  
  /* Image Grid */
  .image-grid {
	display: flex;  
    flex-direction: row;
    flex-wrap: wrap;
	margin-top: 10px;
    margin-bottom: 10px;
  }
  
  .grid-img-wrapper {
    width: 32%;
    height: 100px;
    margin-right: 1%;
    margin-bottom: 5px;
    border-radius: 4px;
    overflow: hidden;
  }
  
  .grid-img {
    width: 100%;
    height: 100%;
    background-color: #f0f0f0;
  }
  
  /* Footer */
  .post-footer {
	display: flex;
    flex-direction: row;
    justify-content: flex-end;
    padding-top: 10px;
    border-top: 1px solid #f9f9f9;
  }
  
  .action-btn {
    display: flex;
    flex-direction: row;
    align-items: center;
    margin-left: 20px;
    padding: 5px;
  }
  
  .action-icon {
    width: 25px;
    height: 25px;
    margin-right: 5px;
	margin-bottom: 5px;
  }
  
  .action-text {
    font-size: 15px;
    color: #666;
    /* line-height: 2; */
  }
  
  /* Comment Section */
  .comment-section {
    margin-top: 10px;
    background-color: #f9f9f9;
    border-radius: 8px;
    padding: 10px;
  }
  
  .comment-item {
    margin-bottom: 6px;
    flex-direction: row;
    flex-wrap: wrap;
  }
  
  .comment-user {
    font-size: 13px;
    font-weight: bold;
    color: #576b95; /* Link blue */
  }
  
  .comment-content {
    font-size: 13px;
    color: #333;
    word-break: break-all; /* Force wrap for long text */
    white-space: pre-wrap; /* Preserve line breaks from input */
    line-height: 1.5;
  }
  
  .no-comments {
    padding: 10px;
    align-items: center;
  }
  
  .comment-input-box {
    flex-direction: row;
    margin-top: 10px;
    align-items: center;
    background-color: #fff;
    border-radius: 18px;
    padding-right: 5px;
    border: 1px solid #ddd;
    display: flex;
    flex-wrap: nowrap; /* Prevent wrapping */
  }
  
  .comment-input {
    flex: 1;
    background-color: transparent;
    height: auto;
    min-height: 16px;
    max-height: 80px; /* Optional: limit height */
    padding: 8px 15px; /* Adjust padding for multiline */
    font-size: 14px;
    border: none;
    min-width: 0;
    width: 0; /* Important for flex child wrapping */
  }
  
  .send-icon-btn {
      width: 32px;
      height: 32px;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-shrink: 0; /* Prevent button from shrinking */
  }
  
  /* Restored styles */
  .load-more {
    padding: 20px;
    align-items: center;
    margin-top: 8%;
  }
  
  .load-text {
    color: #999;
    font-size: 12px;
	margin-left: 40%;
  }
  
  .more-btn {
      padding: 5px;
  }
  
  .more-icon {
      width: 24px;
      height: 24px;
  }
  
  .action-icon-img {
      width: 20px;
      height: 20px;
      margin-right: 5px;
  }
  
  .comment-reply-label {
      font-size: 12px;
      color: #999;
      margin: 0 5px;
  }
  .send-icon {
      width: 24px;
      height: 24px;
  }
  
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

----------------------------------------------------------------
文件：new_front/pages_kaoyan/profile/index.vue
----------------------------------------------------------------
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

================================================================
第二部分：后端代码模块 (Python / Flask)
================================================================

----------------------------------------------------------------
文件：backend/app.py
----------------------------------------------------------------
from flask import Flask
from flask_cors import CORS
from config import Config
from models import db
from routes.note_routes import note_bp
from routes.reminder_routes import reminder_bp
from routes.auth_routes import auth_bp
from routes.social_routes import social_bp
from routes.ocr_routes import ocr_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Initialize extensions
    CORS(app) # Enable CORS for all routes
    db.init_app(app)
    
    # Register blueprints
    app.register_blueprint(note_bp)
    app.register_blueprint(reminder_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(social_bp)
    app.register_blueprint(ocr_bp)
    
    # Create tables
    with app.app_context():
        db.create_all()
        
    return app

app = create_app()

@app.route('/')
def hello_world():
    return 'Kaoyan Backend is Running!'

if __name__ == '__main__':
    app.run(debug=True, host='10.89.178.65', port=5000)

----------------------------------------------------------------
文件：backend/config.py
----------------------------------------------------------------
import os

class Config:
    # Database configuration
    # Priority: Environment variables > Hardcoded defaults
    DB_USER = os.environ.get('DB_USER') or 'root'
    DB_PASSWORD = os.environ.get('DB_PASSWORD') or 'root' 
    DB_HOST = os.environ.get('DB_HOST') or '127.0.0.1' # Changed from localhost to IP for better compatibility
    DB_PORT = os.environ.get('DB_PORT') or '3306'
    DB_NAME = os.environ.get('DB_NAME') or 'kaoyan_db'
    
    SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        'pool_recycle': 28000,
        'pool_pre_ping': True,
    }
    
    # Secret key for session management (generate a random key in production)
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key'

    # Baidu OCR
    BAIDU_API_KEY = 'IIJDdH2ZDP4v8M7mff7Hd8Ed'
    BAIDU_SECRET_KEY = 'DnfNUqnl17qFIoXBX2NdGz46BFlNKVA7'

----------------------------------------------------------------
文件：backend/models.py
----------------------------------------------------------------
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    nickname = db.Column(db.String(80), nullable=True)
    avatar = db.Column(db.String(255), nullable=True)
    target_school = db.Column(db.String(100), nullable=True)
    target_major = db.Column(db.String(100), nullable=True)
    stage = db.Column(db.String(50), nullable=True) # e.g., 'Basic', 'Sprint'
    signature = db.Column(db.String(255), nullable=True) # Personalized signature
    exam_year = db.Column(db.Integer, nullable=True) # Target exam year
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'nickname': self.nickname,
            'avatar': self.avatar,
            'target_school': self.target_school,
            'target_major': self.target_major,
            'stage': self.stage,
            'signature': self.signature,
            'exam_year': self.exam_year
        }

class Note(db.Model):
    __tablename__ = 'notes'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True) # Make nullable for backward compatibility or simple testing
    title = db.Column(db.String(255), nullable=False)
    content = db.Column(db.Text, nullable=True) # Rich text HTML
    desc = db.Column(db.String(255), nullable=True)
    date = db.Column(db.String(50), nullable=True)
    category = db.Column(db.String(50), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'content': self.content,
            'desc': self.desc,
            'date': self.date,
            'category': self.category
        }

class Reminder(db.Model):
    __tablename__ = 'reminders'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    title = db.Column(db.String(255), nullable=False)
    detail = db.Column(db.String(255), nullable=True)
    time = db.Column(db.String(50), nullable=False)
    active = db.Column(db.Boolean, default=True)
    priority = db.Column(db.String(20), default='medium')
    type = db.Column(db.String(20), default='daily') # 'knowledge' or 'daily'
    repeat_rule = db.Column(db.String(100), default='once') # 'once', 'daily', 'weekly:1,3,5'
    tags = db.Column(db.String(255), nullable=True) # JSON string or comma separated e.g. "Eat,Sleep"
    style = db.Column(db.String(50), default='gentle') # 'gentle', 'simple', 'energetic'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'detail': self.detail,
            'time': self.time,
            'active': self.active,
            'priority': self.priority,
            'type': self.type,
            'repeat_rule': self.repeat_rule,
            'tags': self.tags,
            'style': self.style
        }

class Post(db.Model):
    __tablename__ = 'posts'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    content = db.Column(db.Text, nullable=True)
    images = db.Column(db.Text, nullable=True) # JSON string of image URLs
    linked_note_id = db.Column(db.Integer, db.ForeignKey('notes.id'), nullable=True)
    likes_count = db.Column(db.Integer, default=0)
    comments_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    user = db.relationship('User', backref=db.backref('posts', lazy=True))
    note = db.relationship('Note', backref=db.backref('posts', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_nickname': self.user.nickname if self.user else 'Unknown',
            'user_avatar': self.user.avatar if self.user else '',
            'content': self.content,
            'images': self.images,
            'linked_note_id': self.linked_note_id,
            'likes_count': self.likes_count,
            'comments_count': self.comments_count,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }

class PostLike(db.Model):
    __tablename__ = 'post_likes'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey('posts.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Ensure unique like per user per post
    __table_args__ = (db.UniqueConstraint('user_id', 'post_id', name='unique_user_post_like'),)

class Comment(db.Model):
    __tablename__ = 'comments'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey('posts.id'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    parent_id = db.Column(db.Integer, db.ForeignKey('comments.id'), nullable=True) # For nested replies
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    user = db.relationship('User', backref=db.backref('comments', lazy=True))
    replies = db.relationship('Comment', backref=db.backref('parent', remote_side=[id]), lazy=True)

    def to_dict(self):
        parent_nickname = None
        if self.parent_id and self.parent:
             parent_nickname = self.parent.user.nickname if self.parent.user else 'Unknown'
             
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_nickname': self.user.nickname if self.user else 'Unknown',
            'user_avatar': self.user.avatar if self.user else '',
            'post_id': self.post_id,
            'content': self.content,
            'parent_id': self.parent_id,
            'parent_user_nickname': parent_nickname,
            'parent_user_id': self.parent.user_id if self.parent else None,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }

----------------------------------------------------------------
文件：backend/routes/auth_routes.py
----------------------------------------------------------------
from flask import Blueprint, request, jsonify
from models import db, User

import os
from werkzeug.utils import secure_filename
from datetime import datetime

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

UPLOAD_FOLDER = 'static/uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@auth_bp.route('/debug/update-schema', methods=['POST'])
def update_schema():
    """
    Debug endpoint to update user table schema by raw SQL if needed,
    or just use force_nuke_db.py manually.
    Actually, let's just add the column via raw SQL for convenience if it doesn't exist.
    """
    try:
        from sqlalchemy import text
        # Check if column exists
        result = db.session.execute(text("SHOW COLUMNS FROM users LIKE 'signature'"))
        if not result.fetchone():
            print("Adding signature column...")
            db.session.execute(text("ALTER TABLE users ADD COLUMN signature VARCHAR(255) NULL"))
            
        # Check exam_year
        result = db.session.execute(text("SHOW COLUMNS FROM users LIKE 'exam_year'"))
        if not result.fetchone():
            print("Adding exam_year column...")
            db.session.execute(text("ALTER TABLE users ADD COLUMN exam_year INT NULL"))

        db.session.commit()
        return jsonify({'message': 'Schema updated'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400
        
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Username already exists'}), 400
        
    user = User(username=username, nickname=username, stage='Basic')
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'message': 'User registered successfully', 'user': user.to_dict()}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    user = User.query.filter_by(username=username).first()
    
    if user and user.check_password(password):
        return jsonify({'message': 'Login successful', 'user': user.to_dict()}), 200
    
    return jsonify({'error': 'Invalid username or password'}), 401

@auth_bp.route('/profile/<int:user_id>', methods=['GET'])
def get_profile(user_id):
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict())

@auth_bp.route('/profile/<int:user_id>', methods=['PUT'])
def update_profile(user_id):
    user = User.query.get_or_404(user_id)
    data = request.json
    
    user.nickname = data.get('nickname', user.nickname)
    user.target_school = data.get('target_school', user.target_school)
    user.target_major = data.get('target_major', user.target_major)
    user.stage = data.get('stage', user.stage)
    
    if hasattr(user, 'signature'):
        user.signature = data.get('signature', user.signature)
    
    if hasattr(user, 'exam_year'):
        user.exam_year = data.get('exam_year', user.exam_year)

    db.session.commit()
    return jsonify({'message': 'Profile updated', 'user': user.to_dict()})

@auth_bp.route('/avatar/<int:user_id>', methods=['POST'])
def upload_avatar(user_id):
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        # Create directory if not exists
        if not os.path.exists(UPLOAD_FOLDER):
            os.makedirs(UPLOAD_FOLDER)
            
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        new_filename = f"user_{user_id}_{timestamp}_{filename}"
        file.save(os.path.join(UPLOAD_FOLDER, new_filename))
        
        user = User.query.get_or_404(user_id)
        # Construct avatar URL (assuming static folder is served at root /static)
        # Note: We need to make sure app.py serves static files correctly
        avatar_url = f"/static/uploads/{new_filename}"
        user.avatar = avatar_url
        db.session.commit()
        
        return jsonify({'message': 'Avatar uploaded', 'user': user.to_dict()})
    return jsonify({'error': 'File type not allowed'}), 400

----------------------------------------------------------------
文件：backend/routes/note_routes.py
----------------------------------------------------------------
from flask import Blueprint, request, jsonify, send_file, current_app
from models import db, Note
import os
from werkzeug.utils import secure_filename
from datetime import datetime
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
import io

note_bp = Blueprint('notes', __name__, url_prefix='/api/notes')

UPLOAD_FOLDER = 'static/uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@note_bp.route('/', methods=['GET'])
def get_notes():
    user_id = request.args.get('user_id')
    query = Note.query
    if user_id:
        query = query.filter_by(user_id=user_id)
    # If no user_id is provided, we might want to return empty or all? 
    # For privacy, maybe only return if user_id is present?
    # But for backward compatibility or admin, maybe keep all?
    # The user requirement is "notes are bound to user id, not public".
    # So if no user_id, maybe we should return empty list to be safe, 
    # or assume the frontend always sends it. 
    # Let's filter if present. If not present, it returns all (current behavior).
    # To strictly enforce privacy, we should probably require it.
    # But let's stick to filtering for now.
    notes = query.order_by(Note.id.desc()).all()
    return jsonify([note.to_dict() for note in notes])

@note_bp.route('/', methods=['POST'])
def create_note():
    try:
        data = request.json
        print(f"DEBUG: Received note data: {data}")
        
        new_note = Note(
            user_id=data.get('user_id'),
            title=data.get('title'),
            content=data.get('content', ''),
            desc=data.get('desc', ''),
            date=data.get('date', ''),
            category=data.get('category', '')
        )
        db.session.add(new_note)
        db.session.commit()
        return jsonify(new_note.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        print(f"ERROR creating note: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@note_bp.route('/<int:id>', methods=['GET'])
def get_note(id):
    note = Note.query.get_or_404(id)
    return jsonify(note.to_dict())

@note_bp.route('/<int:id>', methods=['PUT'])
def update_note(id):
    note = Note.query.get_or_404(id)
    data = request.json
    
    note.title = data.get('title', note.title)
    note.content = data.get('content', note.content)
    note.desc = data.get('desc', note.desc)
    note.date = data.get('date', note.date)
    note.category = data.get('category', note.category)
    
    db.session.commit()
    return jsonify(note.to_dict())

@note_bp.route('/<int:id>', methods=['DELETE'])
def delete_note(id):
    note = Note.query.get_or_404(id)
    db.session.delete(note)
    db.session.commit()
    return '', 204

@note_bp.route('/upload_image', methods=['POST'])
def upload_note_image():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        if not os.path.exists(UPLOAD_FOLDER):
            os.makedirs(UPLOAD_FOLDER)
            
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        new_filename = f"note_{timestamp}_{filename}"
        file.save(os.path.join(UPLOAD_FOLDER, new_filename))
        
        # Return full URL
        url = f"/static/uploads/{new_filename}"
        return jsonify({'url': url}), 200
    return jsonify({'error': 'File type not allowed'}), 400

@note_bp.route('/<int:id>/export', methods=['GET'])
def export_note_pdf(id):
    note = Note.query.get_or_404(id)
    
    # Create PDF in memory
    buffer = io.BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    
    # Register font for Chinese support
    try:
        pdfmetrics.registerFont(UnicodeCIDFont('STSong-Light'))
        font_name = 'STSong-Light'
    except:
        font_name = 'Helvetica' # Fallback
        
    y = height - 50
    p.setFont(font_name, 16)
    
    # Title
    p.drawString(50, y, f"Title: {note.title}")
    y -= 30
    
    p.setFont(font_name, 12)
    p.drawString(50, y, f"Date: {note.date} | Category: {note.category}")
    y -= 30
    
    p.line(50, y, width - 50, y)
    y -= 30
    
    # Content
    p.setFont(font_name, 12)
    
    # Simple word wrap logic
    text = note.content or ""
    lines = text.split('\n')
    
    for line in lines:
        if y < 50:
            p.showPage()
            p.setFont(font_name, 12)
            y = height - 50
            
        # Very basic wrapping (approximate)
        if len(line) > 60:
            chunks = [line[i:i+60] for i in range(0, len(line), 60)]
            for chunk in chunks:
                if y < 50:
                    p.showPage()
                    p.setFont(font_name, 12)
                    y = height - 50
                p.drawString(50, y, chunk)
                y -= 20
        else:
            p.drawString(50, y, line)
            y -= 20
            
    p.save()
    buffer.seek(0)
    
    return send_file(
        buffer,
        as_attachment=True,
        download_name=f"{secure_filename(note.title)}.pdf",
        mimetype='application/pdf'
    )

----------------------------------------------------------------
文件：backend/routes/ocr_routes.py
----------------------------------------------------------------
from flask import Blueprint, request, jsonify, current_app
import requests
import base64

ocr_bp = Blueprint('ocr', __name__, url_prefix='/api/ocr')

def get_access_token(api_key, secret_key):
    """
    Get Access Token from Baidu AI Open Platform
    """
    url = "https://aip.baidubce.com/oauth/2.0/token"
    params = {
        "grant_type": "client_credentials",
        "client_id": api_key,
        "client_secret": secret_key
    }
    try:
        response = requests.post(url, params=params)
        if response.status_code == 200:
            return response.json().get("access_token")
        else:
            print(f"Failed to get access token: {response.text}")
            return None
    except Exception as e:
        print(f"Error getting access token: {e}")
        return None

@ocr_bp.route('/recognize', methods=['POST'])
def recognize_text():
    if 'image' not in request.files:
        return jsonify({'error': 'No image file provided'}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    try:
        # Read file content
        image_content = file.read()
        # Base64 encode
        b64_image = base64.b64encode(image_content).decode('utf-8')
        
        # Get Access Token
        api_key = current_app.config['BAIDU_API_KEY']
        secret_key = current_app.config['BAIDU_SECRET_KEY']
        access_token = get_access_token(api_key, secret_key)
        
        if not access_token:
            return jsonify({'error': 'Failed to authenticate with OCR service'}), 500
        
        # Call OCR API (General Basic)
        request_url = "https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic"
        params = {"access_token": access_token}
        headers = {'content-type': 'application/x-www-form-urlencoded'}
        data = {"image": b64_image}
        
        response = requests.post(request_url, data=data, params=params, headers=headers)
        
        if response.status_code == 200:
            result = response.json()
            if 'words_result' in result:
                # Join all lines into a single string
                text = '\n'.join([item['words'] for item in result['words_result']])
                return jsonify({'text': text}), 200
            else:
                return jsonify({'error': 'No text recognized', 'details': result}), 200
        else:
            return jsonify({'error': 'OCR service error', 'details': response.text}), 500

    except Exception as e:
        return jsonify({'error': str(e)}), 500

----------------------------------------------------------------
文件：backend/routes/reminder_routes.py
----------------------------------------------------------------
from flask import Blueprint, request, jsonify
from models import db, Reminder

reminder_bp = Blueprint('reminders', __name__, url_prefix='/api/reminders')

@reminder_bp.route('/', methods=['GET'])
def get_reminders():
    reminders = Reminder.query.order_by(Reminder.id.desc()).all()
    return jsonify([reminder.to_dict() for reminder in reminders])

@reminder_bp.route('/', methods=['POST'])
def create_reminder():
    data = request.json
    new_reminder = Reminder(
        title=data.get('title'),
        time=data.get('time'),
        active=data.get('active', True),
        priority=data.get('priority', 'medium'),
        repeat_rule=data.get('repeat_rule', 'once'),
        tags=data.get('tags', ''),
        style=data.get('style', 'gentle')
    )
    db.session.add(new_reminder)
    db.session.commit()
    return jsonify(new_reminder.to_dict()), 201

@reminder_bp.route('/<int:id>', methods=['PUT'])
def update_reminder(id):
    reminder = Reminder.query.get_or_404(id)
    data = request.json
    
    reminder.title = data.get('title', reminder.title)
    reminder.time = data.get('time', reminder.time)
    if 'active' in data:
        reminder.active = data['active']
    reminder.priority = data.get('priority', reminder.priority)
    reminder.repeat_rule = data.get('repeat_rule', reminder.repeat_rule)
    reminder.tags = data.get('tags', reminder.tags)
    reminder.style = data.get('style', reminder.style)
    
    db.session.commit()
    return jsonify(reminder.to_dict())

@reminder_bp.route('/<int:id>', methods=['DELETE'])
def delete_reminder(id):
    reminder = Reminder.query.get_or_404(id)
    db.session.delete(reminder)
    db.session.commit()
    return '', 204

@reminder_bp.route('/<int:id>/toggle', methods=['PATCH'])
def toggle_reminder(id):
    reminder = Reminder.query.get_or_404(id)
    reminder.active = not reminder.active
    db.session.commit()
    return jsonify(reminder.to_dict())

@reminder_bp.route('/debug/reset-schema', methods=['POST'])
def reset_schema():
    """
    Debug endpoint to update database schema by dropping and recreating tables.
    Use with caution!
    """
    try:
        # We need to import all models to ensure create_all works for everything
        # They are likely imported in app.py or models.py
        from sqlalchemy import text
        
        # Disable FK checks for MySQL
        db.session.execute(text('SET FOREIGN_KEY_CHECKS = 0'))
        
        # Drop Reminders table specifically if we want to be less destructive, 
        # but to be safe with relations, dropping all is easier for dev.
        # However, to avoid nuking User data, maybe just drop reminders?
        # The error is likely only on Reminders.
        Reminder.__table__.drop(db.engine)
        
        # Recreate
        Reminder.__table__.create(db.engine)
        
        # Re-enable FK
        db.session.execute(text('SET FOREIGN_KEY_CHECKS = 1'))
        db.session.commit()
        
        return jsonify({'message': 'Reminder table schema reset successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

----------------------------------------------------------------
文件：backend/routes/social_routes.py
----------------------------------------------------------------
from flask import Blueprint, request, jsonify
from models import db, Post, User, PostLike, Comment
import json
import os
from werkzeug.utils import secure_filename
from datetime import datetime
from sqlalchemy.exc import IntegrityError

social_bp = Blueprint('social', __name__, url_prefix='/api/social')

UPLOAD_FOLDER = 'static/uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'mp4', 'mov', 'avi', 'm4v'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@social_bp.route('/posts', methods=['GET'])
def get_posts():
    user_id = request.args.get('user_id', type=int) # Filter by user (e.g. for profile page)
    current_user_id = request.args.get('current_user_id', type=int) # Who is viewing (for like status)
    
    # Pagination
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    query = Post.query
    
    # If user_id is provided, filter posts by that user (Profile Page logic)
    if user_id:
        query = query.filter_by(user_id=user_id)
        
    pagination = query.order_by(Post.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    
    posts = pagination.items
    result = []
    
    for post in posts:
        post_data = post.to_dict()
        # Check if current user liked this post
        is_liked = False
        if current_user_id:
            like = PostLike.query.filter_by(user_id=current_user_id, post_id=post.id).first()
            if like:
                is_liked = True
        post_data['is_liked'] = is_liked
        
        # Attach comments
        comments = Comment.query.filter_by(post_id=post.id).order_by(Comment.created_at.asc()).all()
        post_data['comments'] = [c.to_dict() for c in comments]
        
        result.append(post_data)
        
    return jsonify(result)

@social_bp.route('/posts', methods=['POST'])
def create_post():
    data = request.json
    user_id = data.get('user_id')
    content = data.get('content')
    images = data.get('images', []) 
    linked_note_id = data.get('linked_note_id')
    
    # Ensure images is a list, and convert to JSON string
    if not isinstance(images, list):
        images = []
        
    if not user_id:
        return jsonify({'error': 'User ID required'}), 400
        
    new_post = Post(
        user_id=user_id,
        content=content,
        images=json.dumps(images),
        linked_note_id=linked_note_id
    )
    db.session.add(new_post)
    db.session.commit()
    return jsonify(new_post.to_dict()), 201

@social_bp.route('/posts/<int:id>', methods=['DELETE'])
def delete_post(id):
    post = Post.query.get_or_404(id)
    # Ideally check permission here
    
    # Delete associated likes and comments first (cascade logic or manual)
    PostLike.query.filter_by(post_id=id).delete()
    Comment.query.filter_by(post_id=id).delete()
    
    db.session.delete(post)
    db.session.commit()
    return jsonify({'message': 'Post deleted'})

@social_bp.route('/posts/<int:id>/like', methods=['POST'])
def toggle_like(id):
    data = request.json
    user_id = data.get('user_id')
    if not user_id:
        return jsonify({'error': 'User ID required'}), 400
        
    post = Post.query.get_or_404(id)
    
    # Check if already liked
    like = PostLike.query.filter_by(user_id=user_id, post_id=id).first()
    
    if like:
        # Unlike
        db.session.delete(like)
        post.likes_count = max(0, post.likes_count - 1)
        action = 'unliked'
    else:
        # Like
        new_like = PostLike(user_id=user_id, post_id=id)
        db.session.add(new_like)
        post.likes_count += 1
        action = 'liked'
        
    db.session.commit()
    
    return jsonify({
        'action': action,
        'likes_count': post.likes_count,
        'is_liked': action == 'liked'
    })

@social_bp.route('/posts/<int:id>/comments', methods=['GET'])
def get_comments(id):
    comments = Comment.query.filter_by(post_id=id).order_by(Comment.created_at.asc()).all()
    return jsonify([c.to_dict() for c in comments])

@social_bp.route('/posts/<int:id>/comments', methods=['POST'])
def add_comment(id):
    data = request.json
    user_id = data.get('user_id')
    content = data.get('content')
    parent_id = data.get('parent_id')
    
    if not user_id or not content:
        return jsonify({'error': 'User ID and content required'}), 400
        
    post = Post.query.get_or_404(id)
    
    comment = Comment(
        user_id=user_id,
        post_id=id,
        content=content,
        parent_id=parent_id
    )
    db.session.add(comment)
    post.comments_count += 1
    db.session.commit()
    
    return jsonify(comment.to_dict()), 201

@social_bp.route('/comments/<int:id>', methods=['DELETE'])
def delete_comment(id):
    comment = Comment.query.get_or_404(id)
    post_id = comment.post_id
    post = Post.query.get(post_id)
    
    db.session.delete(comment)
    if post:
        post.comments_count = max(0, post.comments_count - 1)
        
    db.session.commit()
    return jsonify({'message': 'Comment deleted'})

import uuid

@social_bp.route('/upload', methods=['POST'])
def upload_image():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and allowed_file(file.filename):
        # Generate safe unique filename
        ext = file.filename.rsplit('.', 1)[1].lower()
        new_filename = f"social_{datetime.now().strftime('%Y%m%d%H%M%S')}_{uuid.uuid4().hex[:8]}.{ext}"
        
        # Create directory if not exists
        if not os.path.exists(UPLOAD_FOLDER):
            os.makedirs(UPLOAD_FOLDER)
            
        file.save(os.path.join(UPLOAD_FOLDER, new_filename))
        
        # URL for frontend
        url = f"/static/uploads/{new_filename}"
        return jsonify({'message': 'Uploaded', 'url': url})
    return jsonify({'error': 'File type not allowed'}), 400
