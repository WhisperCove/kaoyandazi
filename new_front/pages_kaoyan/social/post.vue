<template>
  <view class="container">
    <!-- Navbar -->
    <view class="navbar" :style="{ paddingTop: (statusBarHeight + 10) + 'px' }">
        <text class="nav-cancel" @click="goBack">取消</text>
        <text class="nav-title">写说说</text>
        <button class="nav-publish" :disabled="isPublishing" @click="submitPost">发表</button>
    </view>

    <!-- Main Content -->
    <view class="editor-area">
        <textarea class="content-input" placeholder="分享新鲜事..." v-model="content" maxlength="1000" :show-confirm-bar="false"></textarea>
        
        <view class="image-grid">
            <view class="grid-item" v-for="(img, index) in images" :key="index">
                <image class="preview-img" :src="img" mode="aspectFill" @click="previewImage(index)" />
                <view class="delete-btn" @click.stop="deleteImage(index)">×</view>
            </view>
            <view class="grid-item add-btn" v-if="images.length < 9" @click="chooseImage">
                <image src="/static/UI/icon/photo.png" class="add-icon-img"></image>
                <text class="add-text">照片</text>
            </view>
        </view>
    </view>
    
    <!-- Bottom Toolbar (Visual) -->
    <!-- <view class="toolbar">
        <view class="tool-item">
            <image src="/static/UI/icon/圈子.png" class="tool-icon"></image>
            <text>所在位置</text>
        </view>
        <view class="tool-item">
            <image src="/static/UI/icon/我的.png" class="tool-icon"></image>
            <text>谁可以看</text>
        </view>
    </view> -->

  </view>
</template>

<script>
  import { createPost } from '@/services/socialService.js'
  import { currentUser } from '@/services/authService.js'
  import { API_BASE_URL } from '@/services/config.js'

  export default {
    data() {
      return {
        content: '',
        images: [], // Local file paths
        uploadedImages: [], // Server paths
        isPublishing: false,
        statusBarHeight: 0
      }
    },
    onLoad() {
      const sysInfo = uni.getSystemInfoSync()
      if (sysInfo.statusBarHeight) {
          this.statusBarHeight = sysInfo.statusBarHeight
      }
    },
    methods: {
      goBack() {
        uni.navigateBack()
      },
      chooseImage() {
        uni.chooseImage({
          count: 9 - this.images.length,
          success: (res) => {
            this.images.push(...res.tempFilePaths)
          }
        })
      },
      deleteImage(index) {
        this.images.splice(index, 1)
      },
      previewImage(current) {
        uni.previewImage({
          urls: this.images,
          current: this.images[current] // current expects URL in some versions, or index. standard is index or url.
          // uni.previewImage current: current index (Number) or current url (String)
          // To be safe and consistent with previous simple impl:
        })
      },
      async submitPost() {
        if (this.content.trim() == '' && this.images.length == 0) {
          uni.showToast({ title: '内容不能为空', icon: 'none' })
          return
        }
        
        if (currentUser.value == null) {
          uni.showToast({ title: '请先登录', icon: 'none' })
          return
        }
        
        this.isPublishing = true
        uni.showLoading({ title: '发布中...' })
        
        // 1. Upload images sequentially
        this.uploadedImages = []
        try {
          for (const localPath of this.images) {
            const serverPath = await this.uploadImage(localPath)
            if (serverPath != '') {
              this.uploadedImages.push(serverPath)
            }
          }
          
          // 2. Create Post
          const imagesToSend = this.uploadedImages.slice()
          createPost(currentUser.value.id, this.content, imagesToSend, (post) => {
            uni.hideLoading()
            uni.showToast({ title: '发布成功' })
            setTimeout(() => {
              uni.navigateBack()
            }, 1000)
          }, (err) => {
            uni.hideLoading()
            this.isPublishing = false
            uni.showToast({ title: err, icon: 'none' })
          })
          
        } catch (e) {
          uni.hideLoading()
          this.isPublishing = false
          uni.showToast({ title: '图片上传失败', icon: 'none' })
        }
      },
      
      // Helper to upload single image
      uploadImage(filePath) {
        return new Promise((resolve, reject) => {
          uni.uploadFile({
            url: `${API_BASE_URL}/social/upload`, 
            filePath: filePath,
            name: 'file',
            success: (res) => {
              if (res.statusCode == 200 || res.statusCode == 201) {
                 try {
                     const data = JSON.parse(res.data)
                     const url = data.url
                     resolve(url)
                 } catch (e) {
                     console.error('JSON Parse error', e)
                     reject('Upload response error')
                 }
              } else {
                 console.error('Upload failed', res)
                 reject(`Upload failed: ${res.statusCode}`)
              }
            },
            fail: (err) => {
              console.error('Network error', err)
              reject('Network error')
            }
          })
        })
      },
      isVideo(path) {
        // Deprecated, keeping false to ensure cleanup
        return false
      }
    }
  }
</script>

<style>
  .container { background-color: #F5F7FA; height: 100vh; display: flex; flex-direction: column; }
  .navbar { 
      display: flex; 
      flex-direction: row; 
      justify-content: space-between; 
      align-items: center; 
      padding: 10px 15px; 
      background-color: #F5F7FA;
      position: relative; /* For absolute centering of title */
  }
  .nav-cancel { 
      font-size: 16px; 
      color: #333; 
      z-index: 10;
  }
  .nav-title { 
      font-size: 18px; 
      font-weight: bold; 
      color: #000;
      position: absolute;
      left: 0;
      right: 0;
      text-align: center;
      z-index: 1;
  }
  .nav-publish { 
      background-color: #00aaff; 
      color: #ffffff; 
      font-size: 14px; 
      padding: 0 15px; 
      height: 32px; 
      line-height: 32px; 
      border-radius: 4px; 
      border: none; 
      font-weight: bold; 
      margin: 0; /* Reset default button margin */
      z-index: 10;
  }
  .nav-publish[disabled] { opacity: 0.6; }

  .editor-area { background-color: #fff; padding: 15px; margin-top: 10px; flex: 1; }
  .content-input { width: 100%; height: 150px; font-size: 16px; line-height: 1.5; color: #333; margin-bottom: 20px; }
  
  .image-grid { display: flex; flex-direction: row; flex-wrap: wrap; }
  .grid-item { width: 31%; aspect-ratio: 1; margin-right: 2%; margin-bottom: 10px; position: relative; border-radius: 4px; overflow: hidden; }
  .grid-item:nth-child(3n) { margin-right: 0; }
  .preview-img { width: 100%; height: 100%; }
  .delete-btn { position: absolute; top: 0; right: 0; width: 20px; height: 20px; background: rgba(0,0,0,0.5); color: #fff; text-align: center; line-height: 18px; border-bottom-left-radius: 4px; font-size: 16px; z-index: 20; }
  
  .add-btn { 
	  background-color: #F0F0F0; 
	  display: flex; 
      flex-direction: column; /* Vertical layout */
	  justify-content: center; 
	  align-items: center; 
  }
  
  .add-icon-img {
      width: 32px;
      height: 32px;
      margin-bottom: 5px;
  }
  
  .add-text {
      font-size: 12px;
      color: #999;
  }

  .toolbar { 
	  display: flex; 
	  flex-direction: row; 
	  padding: 15px; 
	  background-color: #F5F7FA; 
	  justify-content: space-between; 
	  border-top: 1px solid #eee; 
}
  .tool-item { 
	  display: flex; 
	  flex-direction: row; 
	  align-items: center; 
	  color: #666; 
	  font-size: 14px; 
	  background: #fff; 
	  padding: 8px 12px; 
	  border-radius: 20px; 
}
  .tool-icon {
	  width: 18px; 
	  height: 18px; 
	  margin-right: 5px; 
	  opacity: 0.6; 
}
</style>
