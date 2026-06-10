<template>
  <view class="container">
    <!-- Custom Navbar -->
    <view class="custom-navbar" :style="{ paddingTop: (statusBarHeight + 10) + 'px' }">
        <view class="nav-left" @click="goBack">
            <!-- <text class="nav-icon">←</text> -->
			<image src="/static/UI/icon/comeback.png" class="nav-icon"></image>
        </view>
        <view class="nav-center">
            <text class="nav-title">编辑笔记</text>
        </view>
        <view class="nav-right" @click="save">
            <!-- <text class="nav-icon">✓</text> -->
			<image src="/static/UI/icon/yes.png" class="nav-icon"></image>
        </view>
    </view>

    <view class="content-body">
        <view class="header-section">
            <input class="title-input" placeholder="请输入标题" v-model="title" />
            
            <!-- Meta Row: Category + Insert Image -->
            <view class="meta-row">
                <view class="category-group">
                    <text class="label">分类：</text>
                    <picker class="category-picker" mode="selector" :range="categories" @change="onCategoryChange">
                        <view class="picker-label">
                        {{ category }} 
                        </view>
                    </picker>
                </view>
                
                <view class="tool-item" @click="insertImage">
                    <image src="/static/UI/icon/picture.png" class="tool-icon"></image>
                    <text class="tool-text">插入图片</text>
                </view>
            </view>

            <!-- Custom Category Input -->
            <view class="custom-cat-row" v-if="category === '自定义'">
                <input class="custom-cat-input" placeholder="自定义你的分类叭~" v-model="customCategory" />
            </view>
        </view>

        <textarea class="content-input" placeholder="靓仔开始记录O(∩_∩)O~" v-model="content" maxlength="-1"></textarea>
    </view>
  </view>
</template>

<script>
  import { addNote, updateNote, getNote } from '@/services/noteService.js'
  import { currentUser } from '@/services/authService.js'
  import { SERVER_BASE_URL } from '@/services/config.js'

  export default {
    data() {
      return {
        statusBarHeight: 20,
        currentId: 0,
        title: '',
        content: '',
        category: '未分类',
        customCategory: '',
        categories: ['未分类', '政治', '英语', '数学', '专业课', '自定义'],
        serverBase: SERVER_BASE_URL
      }
    },
    onLoad(options) {
      const sysInfo = uni.getSystemInfoSync();
      if (sysInfo.statusBarHeight) {
          this.statusBarHeight = sysInfo.statusBarHeight;
      }

      if (options.id != null) {
        this.currentId = parseInt(options.id)
        const note = getNote(this.currentId)
        if (note != null) {
          this.title = note.title
          this.content = note.content
          if (this.categories.includes(note.category)) {
              this.category = note.category
          } else {
              this.category = '自定义'
              this.customCategory = note.category
          }
        }
      }
      if (options.content != null) {
        let decoded = decodeURIComponent(options.content)
        // Ensure standard markdown paragraph spacing
        decoded = decoded.replace(/\n/g, '\n\n')
        this.content = decoded
      }
      if (options.from === 'ocr') {
        if (!this.title) {
            this.title = 'OCR识别笔记'
        }
      }
    },
    methods: {
      goBack() {
          uni.navigateBack();
      },
      onCategoryChange(e) {
        const index = parseInt(e.detail.value)
        this.category = this.categories[index]
      },
      insertImage() {
          uni.chooseImage({
              count: 1,
              success: (res) => {
                  const tempFilePath = res.tempFilePaths[0];
                  uni.showLoading({ title: '上传中...' });
                  
                  uni.uploadFile({
                      url: `${this.serverBase}/api/notes/upload_image`,
                      filePath: tempFilePath,
                      name: 'file',
                      success: (uploadRes) => {
                          uni.hideLoading();
                          try {
                              const data = JSON.parse(uploadRes.data);
                              if (uploadRes.statusCode === 200 && data.url) {
                                  // Insert markdown image
                                  const imgMd = `\n![图片](${this.serverBase}${data.url})\n`;
                                  this.content += imgMd;
                              } else {
                                  uni.showToast({ title: '上传失败', icon: 'none' });
                              }
                          } catch (e) {
                              uni.showToast({ title: '解析失败', icon: 'none' });
                          }
                      },
                      fail: () => {
                          uni.hideLoading();
                          uni.showToast({ title: '网络错误', icon: 'none' });
                      }
                  });
              }
          });
      },
      save() {
        if (this.title == '' && this.content == '') {
          uni.showToast({ title: '内容不能为空', icon: 'none' })
          return
        }
        
        // Ensure user is logged in
        if (currentUser.value == null) {
          uni.showModal({
            title: '未登录',
            content: '请先登录后再保存笔记',
            showCancel: false,
            success: () => {
              uni.reLaunch({ url: '/pages_kaoyan/launch/index' })
            }
          })
          return
        }
        
        const user = currentUser.value
        let finalCategory = this.category;
        if (this.category === '自定义') {
            finalCategory = this.customCategory || '未分类';
        }

        const now = new Date().toISOString().split('T')[0]
        const note = {
          id: this.currentId > 0 ? this.currentId : Date.now(),
          user_id: user.id || 0,
          title: this.title,
          content: this.content,
          desc: this.content.substring(0, 30).replace('\n', ' ') + '...',
          date: now,
          category: finalCategory
        }
        
        const callback = () => {
            uni.showToast({ title: '保存成功' })
            setTimeout(() => {
              uni.navigateBack()
            }, 1000)
        };
        const errCallback = (msg) => {
            uni.showToast({ title: msg, icon: 'none' })
        };

        if (this.currentId > 0) {
          updateNote(note, callback, errCallback)
        } else {
          addNote(note, callback, errCallback)
        }
      }
    }
  }
</script>

<style>
  .container {
    background-color: #fff;
    height: 100vh;
    display: flex;
    flex-direction: column;
  }
  
  .custom-navbar {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      padding: 10px;
      background-color: #fff;
      border-bottom: 1px solid #eee;
      position: sticky;
      top: 0;
      z-index: 100;
  }
  
  .nav-icon {
      font-size: 24px;
	  width: 24px;
	  height: 24px;
      color: #333;
      /* padding: 10px; */
  }
  
  .nav-title {
      font-size: 18px;
      font-weight: 600;
  }
  
  .content-body {
      flex: 1;
      padding: 20px;
      display: flex;
      flex-direction: column;
  }
  
  .header-section {
    border-bottom: 1px solid #f0f0f0;
    padding-bottom: 10px;
    margin-bottom: 10px;
  }
  
  .title-input {
    font-size: 22px;
    font-weight: bold;
    height: 40px;
    margin-bottom: 10px;
  }
  
  .meta-row {
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
  }

  .category-group {
      display: flex;
      flex-direction: row;
      align-items: center;
  }
  
  .label {
      font-size: 14px;
      color: #888;
  }

  .picker-label {
    font-size: 14px;
    color: #333;
    padding: 5px 10px;
    background-color: #f5f5f5;
    border-radius: 5px;
  }
  
  .custom-cat-row {
      margin-top: 10px;
  }
  
  .custom-cat-input {
      background-color: #f9f9f9;
      padding: 8px;
      border-radius: 4px;
      font-size: 14px;
  }
  
  .tool-item {
      display: flex;
      flex-direction: row;
      align-items: center;
      padding: 5px 10px;
      background-color: #f0f8ff;
      border-radius: 5px;
  }
  
  .tool-icon {
      margin-right: 4px;
	  width: 20px;
	  height: 20px;
  }
  
  .tool-text {
      font-size: 15px;
      color: #007aff;
  }

  .content-input {
    flex: 1;
    font-size: 16px;
    line-height: 1.5; /* WPS standard line height is often around 1.5 */
    width: 100%;
    /* padding: 10px; Optional: add padding if needed to mimic paper margin */
  }
</style>
