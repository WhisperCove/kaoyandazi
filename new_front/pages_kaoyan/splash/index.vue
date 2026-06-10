<template>
  <view class="container">
    <!-- Advanced Particle Background (Simulated via CSS) -->
    <view class="particle p1"></view>
    <view class="particle p2"></view>
    <view class="particle p3"></view>
    
    <view class="content-wrapper">
        <view class="logo-container">
            <!-- <text class="logo-emoji">✨</text> -->
			<image src="/static/UI/angry.png" class="logo-emoji"></image>
            <text class="logo-text">你的搭子来咯</text>
        </view>
        
        <text class="loading-status">正在连接考研宇宙...</text>
        
        <!-- High-End Progress Bar -->
        <view class="progress-container">
            <view class="progress-track">
                <view class="progress-fill" :style="{ width: progress + '%' }">
                    <view class="progress-glow"></view>
                </view> 
            </view>
            <text class="progress-num">{{ progress }}%</text>
        </view>
    </view>
  </view>
</template>

<script>
  import { checkLogin, currentUser } from '@/services/authService.js'

  export default {
    data() {
      return {
        progress: 0,
        timer: null
      }
    },
    onLoad() {
      // Start fake loading progress
      this.startLoading();
      
      // Perform actual logic in background
      checkLogin();
    },
    methods: {
        startLoading() {
            let p = 0;
            // Smooth progress simulation
            this.timer = setInterval(() => {
                // Non-linear increment
                let increment = Math.random() * 5 + 1;
                if (p > 80) increment = 0.5; // Slow down at end
                
                p += increment;
                if (p >= 100) {
                    p = 100;
                    clearInterval(this.timer);
                    this.finishLoading();
                }
                this.progress = Math.floor(p);
            }, 50); // Updates every 50ms ~ 2 seconds total roughly
        },
        finishLoading() {
            setTimeout(() => {
                if (currentUser.value != null) {
                  uni.switchTab({
                    url: '/pages_kaoyan/home/index',
                    fail: () => uni.redirectTo({ url: '/pages_kaoyan/home/index' })
                  })
                } else {
                  uni.redirectTo({ url: '/pages_kaoyan/launch/index' })
                }
            }, 500); // Small pause at 100%
        }
    }
  }
</script>

<style>
  .container {
    width: 100vw;
    height: 100vh;
    /* Soft Elegant Gradient: Cream to Pale Gold */
    background: linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
  }
  
  /* Subtle Texture */
  .container::before {
      content: "";
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
      opacity: 0.5;
      pointer-events: none;
  }
  
  /* Soft Floating Bubbles */
  .particle {
      position: absolute;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.2));
      box-shadow: 0 10px 30px rgba(0,0,0,0.05);
      animation: floatBubble 15s infinite ease-in-out;
      border: 1px solid rgba(255,255,255,0.5);
  }
  .p1 { width: 150px; height: 150px; top: 10%; left: 10%; animation-duration: 18s; background: rgba(255, 230, 230, 0.4); }
  .p2 { width: 200px; height: 200px; bottom: 15%; right: 5%; animation-duration: 22s; animation-direction: reverse; background: rgba(230, 240, 255, 0.4); }
  .p3 { width: 80px; height: 80px; top: 60%; left: 20%; animation-duration: 15s; background: rgba(255, 250, 230, 0.4); }
  
  @keyframes floatBubble {
      0% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-30px) rotate(10deg); }
      100% { transform: translateY(0) rotate(0deg); }
  }
  
  .content-wrapper {
      z-index: 10;
      width: 80%;
      display: flex;
      flex-direction: column;
      align-items: center;
  }
  
  .logo-container {
      margin-bottom: 60px;
      text-align: center;
      animation: pulseLogo 3s infinite ease-in-out;
  }
  
  .logo-emoji {
	  display: flex;
	  justify-self: center;	 
	  height: 88px;
	  width: 88px;
      /* font-size: 64px; */
      display: block;
      margin-bottom: 10px;
      filter: drop-shadow(0 0 20px rgba(255,215,0,0.5));
  }
  
  .logo-text {
      font-size: 28px;
      color: #764ba2;
      font-weight: 400;
      letter-spacing: 10px;
      opacity: 0.9;
      text-shadow: 0 2px 10px rgba(118, 75, 162, 0.2);
      /* font-family: 'STKaiti', serif; */
	  font-weight: bold;
  }
  
  @keyframes pulseLogo {
      0%, 100% { transform: scale(1); opacity: 0.8; }
      50% { transform: scale(1.05); opacity: 1; }
  }
  
  .loading-status {
      font-size: 14px;
      color: #999;
      margin-bottom: 15px;
      letter-spacing: 2px;
      align-self: center;
      font-weight: 300;
  }
  
  /* Progress Bar */
  .progress-container {
      width: 100%;
      position: relative;
  }
  
  .progress-track {
      width: 100%;
      height: 6px;
      background: #eee;
      border-radius: 3px;
      overflow: hidden;
      position: relative;
  }
  
  .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%);
      border-radius: 3px;
      position: relative;
      transition: width 0.1s linear;
      box-shadow: 0 2px 10px rgba(255, 154, 158, 0.4);
  }
  
  .progress-glow {
      position: absolute;
      top: 0; right: 0; bottom: 0;
      width: 30px;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.8));
      filter: blur(4px);
  }
  
  .progress-num {
      position: absolute;
      right: 0;
      top: -28px;
      font-size: 12px;
      color: #ff9a9e;
      font-family: 'Helvetica Neue', Helvetica, sans-serif;
      font-weight: 500;
      letter-spacing: 1px;
  }
</style>
