<template>
  <view class="container">
    <!-- Custom Navbar -->
    <view class="custom-navbar" :style="{ paddingTop: (statusBarHeight + 10) + 'px' }">
        <view class="nav-left" @click="goBack">
            <text class="nav-icon">←</text>
        </view>
        <view class="nav-center">
            <text class="nav-title">导出预览</text>
        </view>
        <view class="nav-right"></view>
    </view>

    <view class="preview-area">
        <!-- A4 Paper Simulation -->
        <view class="a4-container">
            <block v-for="(page, pIndex) in pages" :key="pIndex">
                <view class="a4-paper-wrapper">
                    <view class="a4-paper">
                        <view class="paper-header" v-if="pIndex === 0">
                            <text class="paper-title">{{ note ? note.title : '加载中...' }}</text>
                            <view class="paper-meta" v-if="note">
                                <text>Date: {{ note.date }}</text>
                                <text>Category: {{ note.category }}</text>
                            </view>
                            <view class="paper-line"></view>
                        </view>
                        <view class="paper-content">
                             <!-- Simple rendering of split content -->
                             <text class="paper-text">{{ page }}</text>
                        </view>
                        <view class="page-footer">
                            <text class="page-num">- {{ pIndex + 1 }} -</text>
                        </view>
                    </view>
                </view>
                <!-- Gap between pages (Removed inline style as we use wrapper margin now) -->
                <!-- <view style="height: 20px;" v-if="pIndex < pages.length - 1"></view> -->
            </block>
        </view>
    </view>

    <view class="footer-action">
        <view class="info-text">
            <text>✓ 格式：PDF (A4)</text>
            <text>✓ 大小：自动适配</text>
        </view>
        <button class="download-btn" @click="downloadPDF" :disabled="isDownloading">
            {{ isDownloading ? '生成中...' : '确认下载' }}
        </button>
    </view>
  </view>
</template>

<script>
  import { getNote } from '@/services/noteService.js'
  import { SERVER_BASE_URL } from '@/services/config.js'

  export default {
    data() {
      return {
        statusBarHeight: 20,
        noteId: null,
        note: null,
        pages: [], // Split content pages
        isDownloading: false,
        serverBase: SERVER_BASE_URL
      }
    },
    onLoad(options) {
      const sysInfo = uni.getSystemInfoSync();
      if (sysInfo.statusBarHeight) {
          this.statusBarHeight = sysInfo.statusBarHeight;
      }

      if (options.id) {
          this.noteId = parseInt(options.id);
          this.note = getNote(this.noteId);
          this.paginateContent();
      }
    },
    methods: {
      paginateContent() {
          if (!this.note || !this.note.content) {
              this.pages = [''];
              return;
          }
          
          // More accurate pagination for A4
          // Standard A4 is roughly 35-40 lines per page with 12pt font and standard margins
          // Each line ~40-50 CJK chars depending on width
          // Total capacity ~1000-1200 chars/page, BUT newlines reduce this.
          // Let's use a line-based estimation instead of pure char count.
          
          const MAX_LINES_PER_PAGE = 35; 
          const CHARS_PER_LINE = 40;
          
          const lines = this.note.content.split('\n');
          let currentPageContent = '';
          let currentLineCount = 0;
          const pages = [];
          
          lines.forEach(line => {
              // Calculate visual lines for this paragraph (wrapping)
              const visualLines = Math.ceil((line.length || 1) / CHARS_PER_LINE);
              
              if (currentLineCount + visualLines > MAX_LINES_PER_PAGE) {
                  // Push current page
                  pages.push(currentPageContent);
                  // Start new page
                  currentPageContent = line + '\n';
                  currentLineCount = visualLines;
              } else {
                  currentPageContent += line + '\n';
                  currentLineCount += visualLines;
              }
          });
          
          if (currentPageContent) {
              pages.push(currentPageContent);
          }
          
          this.pages = pages;
      },
      goBack() {
          uni.navigateBack();
      },
      downloadPDF() {
          if (!this.noteId || this.isDownloading) return;
          
          this.isDownloading = true;
          uni.showLoading({ title: '正在生成PDF...' });
          
          const downloadUrl = `${this.serverBase}/api/notes/${this.noteId}/export`;
          
          uni.downloadFile({
              url: downloadUrl,
              success: (res) => {
                  uni.hideLoading();
                  this.isDownloading = false;
                  if (res.statusCode === 200) {
                      const tempFilePath = res.tempFilePath;
                      // Save or Open
                      uni.saveFile({
                          tempFilePath: tempFilePath,
                          success: (saveRes) => {
                              uni.showModal({
                                  title: '下载成功',
                                  content: `文件已保存至: ${saveRes.savedFilePath}`,
                                  showCancel: false,
                                  confirmText: '打开查看',
                                  success: (modalRes) => {
                                      if (modalRes.confirm) {
                                          uni.openDocument({
                                              filePath: saveRes.savedFilePath,
                                              fileType: 'pdf'
                                          });
                                      }
                                  }
                              });
                          },
                          fail: () => {
                              // If save fails, try opening directly (temp file)
                              uni.openDocument({
                                  filePath: tempFilePath,
                                  fileType: 'pdf',
                                  success: () => console.log('Opened temp file'),
                                  fail: (e) => uni.showToast({ title: '打开失败', icon: 'none' })
                              });
                          }
                      });
                  } else {
                      uni.showToast({ title: '生成失败', icon: 'none' });
                  }
              },
              fail: () => {
                  uni.hideLoading();
                  this.isDownloading = false;
                  uni.showToast({ title: '网络错误', icon: 'none' });
              }
          });
      }
    }
  }
</script>

<style>
  .container {
    background-color: #F5F7FA;
    height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .custom-navbar {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      background-color: #fff;
      border-bottom: 1px solid #eee;
  }
  
  .nav-icon {
      font-size: 24px;
      color: #333;
      padding: 10px;
  }
  
  .nav-title {
      font-size: 18px;
      font-weight: 600;
  }
  
  .preview-area {
      flex: 1;
      padding: 20px;
      display: flex;
      justify-content: center;
      overflow-y: auto;
  }
  
  .a4-container {
      width: 90%; /* Scale down a bit for better preview */
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-bottom: 20px;
  }

  .a4-paper-wrapper {
      width: 100%;
      margin-bottom: 10px; /* Space between pages */
  }

  .a4-paper {
      width: 100%;
      /* A4 Ratio: 210mm / 297mm ≈ 0.707 */
      aspect-ratio: 0.707;
      background-color: #fff;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
      padding: 30px; /* Adjusted margin */
      display: flex;
      flex-direction: column;
      box-sizing: border-box; /* Ensure padding doesn't affect width */
  }
  
  .page-footer {
      margin-top: auto;
      display: flex;
      justify-content: center;
      padding-top: 20px;
  }
  
  .page-num {
      font-size: 12px;
      color: #999;
  }
  
  .paper-header {
      margin-bottom: 20px;
  }
  
  .paper-title {
      font-size: 20px;
      font-weight: bold;
      margin-bottom: 10px;
      text-align: center;
  }
  
  .paper-meta {
      font-size: 12px;
      color: #666;
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
  }
  
  .paper-line {
      height: 1px;
      background-color: #333;
      width: 100%;
  }
  
  .paper-content {
      flex: 1;
  }
  
  .paper-text {
      font-size: 11px; /* Match WPS small text size in preview */
      line-height: 1.5; /* Match edit page */
      color: #333;
      white-space: pre-wrap;
      word-break: break-all;
  }
  
  .footer-action {
      background-color: #fff;
      padding: 20px;
      padding-bottom: 40px;
      border-top: 1px solid #eee;
      display: flex;
      flex-direction: column;
      align-items: center;
  }
  
  .info-text {
      display: flex;
      flex-direction: row;
      gap: 20px;
      margin-bottom: 15px;
      font-size: 14px;
      color: #666;
  }
  
  .download-btn {
      width: 80%;
      background-color: #007aff;
      color: #fff;
      border-radius: 25px;
      font-size: 16px;
      font-weight: 600;
  }
</style>
