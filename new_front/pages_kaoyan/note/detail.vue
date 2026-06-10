<template>
  <view class="container">
    <!-- Custom Navbar -->
    <view class="custom-navbar" :style="{ paddingTop: (statusBarHeight + 10) + 'px' }">
        <view class="nav-left" @click="goBack">
            <!-- <text class="nav-icon">←</text> -->
			<image src="/static/UI/icon/comeback.png" class="nav-icon"></image>
        </view>
        <view class="nav-center">
            <text class="nav-title">笔记详情</text>
        </view>
        <view class="nav-right" @click="showMenu">
            <!-- <text class="nav-icon">...</text>  -->
			<image src="/static/UI/icon/more2.png" class="nav-icon"></image>
        </view>
    </view>

    <view class="content-body" v-if="note != null">
      <text class="title">{{ note.title }}</text>
      <view class="meta-row">
          <text class="date">{{ note.date }}</text>
          <text class="category-tag">{{ note.category }}</text>
      </view>
      
      <!-- Content Rendering (Simple MD) -->
      <view class="content-area">
          <block v-for="(block, index) in parsedContent" :key="index">
              <image v-if="block.type === 'image'" 
                     :src="block.src" 
                     mode="widthFix" 
                     class="content-image"
                     @click="previewImage(block.src)"></image>
              <text v-else class="content-text" space="nbsp">{{ block.text }}</text>
          </block>
      </view>
    </view>
    
    <view v-else class="loading">
      <text>加载中...</text>
    </view>

    <!-- Fixed Export Button -->
    <view class="export-btn" @click="goExport">
        <!-- <text class="export-icon">💾</text> -->
		<image src="/static/UI/icon/download.png" class="export-icon" ></image>
    </view>
  </view>
</template>

<script>
  import { getNote, deleteNote } from '@/services/noteService.js'

  export default {
    data() {
      return {
        statusBarHeight: 20,
        note: null,
        parsedContent: []
      }
    },
    onLoad(options) {
      const sysInfo = uni.getSystemInfoSync();
      if (sysInfo.statusBarHeight) {
          this.statusBarHeight = sysInfo.statusBarHeight;
      }

      if (options.id != null) {
        const id = parseInt(options.id)
        this.loadNoteData(id);
      }
    },
    onShow() {
        // Reload if coming back from edit
        if (this.note) {
            this.loadNoteData(this.note.id);
        }
    },
    methods: {
      loadNoteData(id) {
          const note = getNote(id);
          if (note) {
              this.note = note;
              this.parseContent(note.content);
          }
      },
      goBack() {
          uni.navigateBack();
      },
      parseContent(content) {
          if (!content) {
              this.parsedContent = [];
              return;
          }
          
          const lines = content.split('\n');
          const result = [];
          
          // Regex for ![alt](url)
          const imgRegex = /!\[(.*?)\]\((.*?)\)/;
          
          lines.forEach(line => {
              const match = line.match(imgRegex);
              if (match) {
                  // If line is exactly an image or contains one?
                  // For simplicity, assume image is on its own line or splits text
                  // This is a simple parser
                  result.push({ type: 'image', src: match[2] });
              } else {
                  result.push({ type: 'text', text: line });
              }
          });
          
          this.parsedContent = result;
      },
      previewImage(url) {
          uni.previewImage({
              urls: [url]
          });
      },
      showMenu() {
          uni.showActionSheet({
              itemList: ['编辑', '删除'],
              itemColor: '#000000',
              success: (res) => {
                  if (res.tapIndex === 0) {
                      this.goEdit();
                  } else if (res.tapIndex === 1) {
                      this.doDelete();
                  }
              }
          });
      },
      goEdit() {
        if (this.note != null) {
          uni.navigateTo({ url: `/pages_kaoyan/note/edit?id=${this.note.id}` })
        }
      },
      doDelete() {
        if (this.note != null) {
          // Confirm again or just delete? User asked for "Delete in red text" in action sheet.
          // Native action sheet usually doesn't support individual item color, but some platforms do.
          // We'll proceed with standard confirmation.
          uni.showModal({
            title: '确认删除',
            content: '确定要删除这条笔记吗？',
            confirmColor: '#ff3b30',
            success: (res) => {
              if (res.confirm) {
                deleteNote(this.note.id)
                uni.navigateBack()
              }
            }
          })
        }
      },
      goExport() {
          if (this.note) {
              uni.navigateTo({ url: `/pages_kaoyan/note/export?id=${this.note.id}` });
          }
      }
    }
  }
</script>

<style>
  .container {
    background-color: #fff;
    min-height: 100vh;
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
      padding: 20px;
      padding-bottom: 80px; /* Space for FAB */
  }
  
  .title {
    font-size: 24px;
    font-weight: bold;
    color: #333;
    margin-bottom: 15px;
    line-height: 1.4;
  }
  
  .meta-row {
      display: flex;
      flex-direction: row;
      align-items: center;
      margin-bottom: 25px;
  }
  
  .date {
    font-size: 14px;
    color: #999;
    margin-right: 15px;
  }
  
  .category-tag {
      font-size: 12px;
      color: #007aff;
      background-color: #f0f8ff;
      padding: 2px 8px;
      border-radius: 4px;
  }
  
  .content-area {
      display: flex;
      flex-direction: column;
  }
  
  .content-text {
      font-size: 16px;
      line-height: 1.8;
      color: #333;
      margin-bottom: 10px;
  }
  
  .content-image {
      width: 100%;
      border-radius: 8px;
      margin: 10px 0;
  }
  
  .loading {
    align-items: center;
    margin-top: 50px;
  }
  
  .export-btn {
      position: fixed;
      bottom: 40px;
      right: 30px;
      width: 56px;
      height: 56px;
      background-color: #e4e4e4; /* Orange theme */
      border-radius: 28px;
      display: flex;
      justify-content: center;
      align-items: center;
      box-shadow: 0 4px 15px rgba(218, 218, 218, 0.4);
      z-index: 99;
  }
  
  .export-icon {
      font-size: 28px;
      color: #fff;
	  width: 28px;
	  height: 28px;
  }
</style>
