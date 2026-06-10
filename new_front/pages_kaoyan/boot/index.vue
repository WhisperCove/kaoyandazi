<template>
  <view class="boot-container">
    <!-- Fullscreen Background Image -->
    <image class="boot-bg" src="/static/UI/beginning.jpg" mode="aspectFill"></image>
    
    <!-- Overlay for better text visibility -->
    <view class="overlay"></view>
    
    <!-- Content Area -->
    <view class="content">
      <!-- Animated Quote -->
      <view class="quote-wrapper">
          <!-- <text class="quote-cn fade-in-up">你只是你自己</text> -->
          <text class="quote-en fade-in-up delay-1">Just Do Yourself!</text>
      </view>
    </view>
  </view>
</template>

<script>
  export default {
    onLoad() {
      // Transition to Splash (Phase 2) after 2.5 seconds
      setTimeout(() => {
        uni.redirectTo({
          url: '/pages_kaoyan/splash/index',
          animationType: 'fade-in',
          animationDuration: 800
        })
      }, 2500)
    }
  }
</script>

<style>
  .boot-container {
    width: 100vw;
    height: 100vh;
    position: relative;
    overflow: hidden;
  }
  
  .boot-bg {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1;
    /* animation: zoomEffect 10s infinite alternate; */
  }
  
  .overlay {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.3); /* Darken bg slightly */
    z-index: 2;
  }
  
  .content {
    position: relative;
    z-index: 3;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end; /* Align to bottom area */
    align-items: center;
    padding-bottom: 120px;
  }
  
  .quote-wrapper {
      display: flex;
      flex-direction: column;
      align-items: center;
	  margin-bottom: 50px;
  }
  
  .quote-cn {
      font-size: 32px;
      color: #fff;
      font-weight: 400;
      letter-spacing: 6px;
      margin-bottom: 12px;
      text-shadow: 0 4px 15px rgba(0,0,0,0.5);
      /* font-family: 'STKaiti', 'KaiTi', serif; /* Use KaiTi for elegant brush style if available */ 
      font-style: italic;
	  font-weight: bold;
  }
  
  .quote-en {
      font-size: 22px;
      color: rgba(255,255,255,0.8);
      font-family: 'Times New Roman', serif;
      font-style: italic;
      letter-spacing: 3px;
      /* text-transform: uppercase; */
      position: relative;
      font-weight: 300;
  }
  
  .quote-en::after {
      content: '';
      position: absolute;
      bottom: -8px;
      left: 50%;
      transform: translateX(-50%);
      width: 30px;
      height: 2px;
      background: #fff;
  }

  /* Animations */
  .fade-in-up {
      opacity: 0;
      transform: translateY(20px);
      animation: fadeInUp 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  }
  
  .delay-1 {
      animation-delay: 0.8s;
  }
  
  @keyframes fadeInUp {
      to { opacity: 1; transform: translateY(0); }
  }
  
  @keyframes zoomEffect {
      from { transform: scale(1); }
      to { transform: scale(1.1); }
  }
</style>