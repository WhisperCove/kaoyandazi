<template>
  <view class="container">
    <view class="crop-area">
      <!-- Image Layer (Static Background) -->
      <view class="image-wrapper">
         <image class="target-image" :src="tempFilePath" mode="widthFix" v-if="tempFilePath" />
      </view>

      <!-- Interaction Layer (Movable Crop Circle) -->
      <movable-area class="movable-area">
        <movable-view class="crop-movable-view" direction="all" scale="true" scale-min="0.5" scale-max="2.0" :x="x" :y="y" @change="onChange" @scale="onScale">
          <view class="crop-circle"></view>
        </movable-view>
      </movable-area>
    </view>
    
    <view class="footer">
      <button class="btn cancel" @click="cancel">取消</button>
      <button class="btn save" @click="save">保存</button>
    </view>
    
    <!-- Hidden Canvas for Cropping (2x size for better quality) -->
    <canvas canvas-id="cropCanvas" style="position: absolute; width: 500px; height: 500px; left: -9999px; pointer-events: none;"></canvas>
  </view>
</template>

<script>
  import { uploadAvatar } from '@/services/authService.js'

  export default {
    data() {
      return {
        tempFilePath: '',
        x: 0,
        y: 0,
        scale: 1,
        // Track latest values
        currentX: 0,
        currentY: 0,
        currentScale: 1
      }
    },
    onLoad(options) {
      if (options.path != null) {
        this.tempFilePath = options.path
        // Center the crop box initially
        const sysInfo = uni.getSystemInfoSync()
        // Center of screen roughly. But movable-view coordinates are relative to area top-left (0,0).
        // If we want it centered, we calculate:
        const areaW = sysInfo.windowWidth
        const areaH = sysInfo.windowHeight - 100 // Approximation
        const boxSize = 250
        
        this.x = (areaW - boxSize) / 2
        this.y = (areaH - boxSize) / 2
        this.scale = 1
      }
    },
    methods: {
      onChange(e) {
        this.currentX = e.detail.x
        this.currentY = e.detail.y
      },
      onScale(e) {
        this.currentScale = e.detail.scale
        this.currentX = e.detail.x
        this.currentY = e.detail.y
      },
      cancel() {
        uni.navigateBack()
      },
      save() {
        uni.showLoading({ title: '处理中...' })
        
        const query = uni.createSelectorQuery().in(this)
        
        // Get crop circle position
        query.select('.crop-circle').boundingClientRect(cropRect => {
             if (!cropRect) {
                 uni.hideLoading()
                 return
             }
             
             // Get image position
             uni.createSelectorQuery().in(this).select('.target-image').boundingClientRect(imgRect => {
                 if (!imgRect) {
                     uni.hideLoading()
                     return
                 }
                 
                 // Calculate drawing params
                 // Canvas is 500x500 (2x cropRect)
                 const canvasSize = 500
                 const scaleFactor = canvasSize / cropRect.width // Should be 2
                 
                 const drawX = (imgRect.left - cropRect.left) * scaleFactor
                 const drawY = (imgRect.top - cropRect.top) * scaleFactor
                 const drawW = imgRect.width * scaleFactor
                 const drawH = imgRect.height * scaleFactor
                 
                 const ctx = uni.createCanvasContext('cropCanvas', this)
                 
                 // Fill white background first (optional)
                 ctx.setFillStyle('#FFFFFF')
                 ctx.fillRect(0, 0, canvasSize, canvasSize)
                 
                 // Draw image
                 ctx.drawImage(this.tempFilePath, drawX, drawY, drawW, drawH)
                 
                 ctx.draw(false, () => {
                     // Export to file
                     uni.canvasToTempFilePath({
                         canvasId: 'cropCanvas',
                         width: canvasSize,
                         height: canvasSize,
                         destWidth: canvasSize,
                         destHeight: canvasSize,
                         success: (res) => {
                             this.upload(res.tempFilePath)
                         },
                         fail: (err) => {
                             console.error(err)
                             uni.hideLoading()
                             uni.showToast({ title: '裁剪失败', icon: 'none' })
                         }
                     }, this)
                 })
                 
             }).exec()
        }).exec()
      },
      upload(filePath) {
        uni.showLoading({ title: '上传中...' })
        uploadAvatar(filePath, (user) => {
          uni.hideLoading()
          uni.showToast({ title: '头像更新成功' })
          
          setTimeout(() => {
            uni.navigateBack()
          }, 1000)
        }, (msg) => {
          uni.hideLoading()
          uni.showToast({ title: msg, icon: 'none' })
        })
      }
    }
  }
</script>

<style>
  .container {
    width: 100%;
    height: 100vh;
    background-color: #000;
    display: flex;
    flex-direction: column;
  }
  
  .crop-area {
    flex: 1;
    position: relative;
    width: 100%;
    overflow: hidden;
    /* Center the background image */
    display: flex;
    align-items: center; 
    justify-content: center;
  }
  
  .image-wrapper {
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
  }

  .target-image {
    width: 100%;
    /* Let height adjust automatically */
  }
  
  .movable-area {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    /* Transparent background to let image show through */
    background-color: transparent; 
  }
  
  .crop-movable-view {
    width: 250px;
    height: 250px;
    /* No flex centering here, we want the circle to fill the view */
  }
  
  .crop-circle {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 2px solid #fff;
    /* Huge shadow to create mask effect */
    box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.6);
  }
  
  .footer {
    height: 80px;
    display: flex;
    flex-direction: row;
    justify-content: space-around;
    align-items: center;
    background-color: #1a1a1a;
    padding-bottom: 20px; /* Safe area padding */
    z-index: 100; /* Ensure footer is above the shadow */
  }
  
  .btn {
    width: 100px;
    height: 40px;
    font-size: 16px;
    line-height: 40px;
    border-radius: 20px;
  }
  
  .cancel {
    background-color: #333;
    color: #fff;
  }
  
  .save {
    background-color: #007aff;
    color: #fff;
  }
</style>
