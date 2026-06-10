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
