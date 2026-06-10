<template>
  <view class="container">
    <!-- Dynamic Background Shapes -->
    <view class="bg-shape shape-1"></view>
    <view class="bg-shape shape-2"></view>
    <view class="bg-shape shape-3"></view>
    
    <view class="glass-card">
      <view class="logo-area">
        <!-- <text class="logo-emoji">🎓</text> -->
		<image src="/static/UI/smile.png" class="logo-emoji"></image>
        <view class="text-group">
            <text class="app-name">考研助手</text>
            <text class="slogan">一战成硕 · 未来可期</text>
        </view>
      </view>
      
      <!-- Custom Toggle Switch -->
      <view class="toggle-wrapper">
        <view class="toggle-bg"></view>
        <view class="toggle-slider" :class="{ 'slide-right': !isLogin }"></view>
        <view class="toggle-text" :class="{ active: isLogin }" @click="switchMode(true)">登录</view>
        <view class="toggle-text" :class="{ active: !isLogin }" @click="switchMode(false)">注册</view>
      </view>
      
      <view class="form-area">
        <!-- Username -->
        <view class="input-group" :class="{ 'valid-border': isLoginSuccess }">
		  <image src="/static/UI/icon/user.png" class="input-icon-left"></image>
          <input class="input-field" placeholder="用户名/账号" placeholder-class="placeholder-style" v-model="username" />
        </view>
        
        <!-- Password -->
        <view class="input-group" :class="{ 'valid-border': (isLoginSuccess) || (!isLogin && isPasswordValid) }">
		  <image src="/static/UI/icon/password.png" class="input-icon-left"></image>
          <input class="input-field" placeholder="请输入密码" :password="!showPassword" placeholder-class="placeholder-style" v-model="password" @focus="handlePasswordFocus" />
          <view class="eye-btn" @click="showPassword = !showPassword">
              <image :src="showPassword ? '/static/UI/icon/open_eyes.png' : '/static/UI/icon/close_eyes.png'" class="eye-icon"></image>
          </view>
        </view>
        
        <!-- Confirm Password (Register Only) -->
        <view class="input-group" v-if="!isLogin" :class="{ 'fade-in': !isLogin, 'valid-border': isConfirmValid }">
		  <image src="/static/UI/icon/password.png" class="input-icon-left"></image>
          <input class="input-field" placeholder="请再次确认密码" :password="!showConfirmPassword" placeholder-class="placeholder-style" v-model="confirmPassword" />
          <view class="eye-btn" @click="showConfirmPassword = !showConfirmPassword">
              <image :src="showConfirmPassword ? '/static/UI/icon/open_eyes.png' : '/static/UI/icon/close_eyes.png'" class="eye-icon"></image>
          </view>
        </view>
        
        <!-- Submit Button -->
        <button class="submit-btn" hover-class="btn-hover" @click="handleSubmit">
          <text class="btn-text">{{ isLogin ? '进入自习室' : '加入考研圈' }}</text>
          <view class="btn-glow"></view>
        </button>
      </view>
    </view>
    
    <view class="footer-decoration">
      <text class="footer-text shimmer-text">✨ 生而无畏，战至终章 ✨</text>
    </view>
  </view>
</template>

<script>
  import { login, register, currentUser } from '@/services/authService.js'

  export default {
    data() {
      return {
        isLogin: true,
        username: '',
        password: '',
        confirmPassword: '',
        showPassword: false,
        showConfirmPassword: false,
        hasShownPasswordTip: false,
        isLoginSuccess: false // Controls green border on login success
      }
    },
    computed: {
        // Real-time validation for registration
        isPasswordValid() {
            if (this.isLogin) return false; // Only valid logic for register here
            return this.password.length >= 8 && /^(?=.*[A-Za-z])(?=.*\d).+$/.test(this.password);
        },
        isConfirmValid() {
            if (this.isLogin) return false;
            return this.isPasswordValid && this.confirmPassword === this.password && this.confirmPassword !== '';
        }
    },
    methods: {
      switchMode(loginMode) {
          this.isLogin = loginMode;
          // Reset fields when switching
          this.password = '';
          this.confirmPassword = '';
          this.hasShownPasswordTip = false;
          this.isLoginSuccess = false;
      },
      handlePasswordFocus() {
          if (!this.isLogin && !this.hasShownPasswordTip) {
              uni.showToast({ title: '密码需8位以上且含数字和字母组合', icon: 'none', duration: 3000 });
              this.hasShownPasswordTip = true;
          }
      },
      handleSubmit() {
        if (this.username.trim() == '') {
          uni.showToast({ title: '请输入账号密码，拜托~', icon: 'none' })
          return
        }
        if (this.password == '') {
          uni.showToast({ title: '密码别忘了输！！！', icon: 'none' })
          return
        }
        
        if (!this.isLogin) {
            // Register Validation
            if (!this.isPasswordValid) {
                uni.showToast({ title: '密码格式不正确', icon: 'none' });
                return;
            }
            
            if (this.confirmPassword == '') {
                uni.showToast({ title: '请再次确认密码', icon: 'none' });
                return;
            }
            
            if (this.password !== this.confirmPassword) {
                uni.showToast({ title: 'der啊~两次密码输入不一致！！!', icon: 'none' });
                return;
            }
            
            this.doRegister();
        } else {
            // Login
            this.doLogin();
        }
      },
      doLogin() {
        uni.showLoading({ title: '正在开门...' })
        login(this.username, this.password, (user) => {
          uni.hideLoading()
          // Success visual feedback
          this.isLoginSuccess = true; // Triggers green border
          setTimeout(() => {
              uni.showToast({ title: '欢迎回来！' })
              this.redirectHome()
          }, 1000) // Delay 1s
        }, (msg) => {
          uni.hideLoading()
          uni.showToast({ title: '账号或密码错误', icon: 'none' })
        })
      },
      doRegister() {
        uni.showLoading({ title: '正在办理入学...' })
        register(this.username, this.password, (user) => {
          uni.hideLoading()
          // Success visual feedback (reuse login success flag for simplicity or add another)
          this.isLoginSuccess = true; 
          setTimeout(() => {
              uni.showToast({ title: '注册成功啦！' })
              this.redirectHome()
          }, 1000)
        }, (msg) => {
          uni.hideLoading()
          uni.showToast({ title: msg, icon: 'none' })
        })
      },
      redirectHome() {
        setTimeout(() => {
          const homeUrl = '/pages_kaoyan/home/index';
          uni.switchTab({
            url: homeUrl,
            fail: () => {
              uni.redirectTo({ url: homeUrl })
            }
          })
        }, 500)
      }
    }
  }
</script>

<style>
  /* Container & Background */
  .container {
    min-height: 100vh;
    background: linear-gradient(135deg, #fdfbf7 0%, #ebedee 100%);
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }
  
  .bg-shape {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      z-index: 0;
      opacity: 0.6;
  }
  
  .shape-1 {
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, #FFD166, transparent);
      top: -150px;
      left: -100px;
      animation: float 10s infinite ease-in-out;
  }
  
  .shape-2 {
      width: 350px;
      height: 350px;
      background: radial-gradient(circle, #06D6A0, transparent);
      bottom: -100px;
      right: -100px;
      animation: float 12s infinite ease-in-out reverse;
  }
  
  .shape-3 {
      width: 200px;
      height: 200px;
      background: radial-gradient(circle, #118AB2, transparent);
      top: 45%;
      left: 20%;
      animation: float 15s infinite ease-in-out 2s;
  }
  
  @keyframes float {
      0% { transform: translate(0, 0) rotate(0deg); }
      50% { transform: translate(30px, 30px) rotate(10deg); }
      100% { transform: translate(0, 0) rotate(0deg); }
  }

  /* Glass Card */
  .glass-card {
    width: 85%;
    /* Keep the glass effect but add background image */
    background: rgba(255, 255, 255, 0.85) url('/static/UI/login_background.png') no-repeat bottom right;
    background-position: right calc(100% - 40px); /* Move background up by 40px from bottom */
    background-size: 50%; 
    background-blend-mode: overlay; 
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-radius: 30px;
    padding: 45px 30px;
    box-shadow: 
        0 20px 50px rgba(0,0,0,0.1),
        inset 0 0 0 1px rgba(255,255,255,0.6);
    z-index: 10;
    display: flex;
    flex-direction: column;
    align-items: center;
    transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  }
  
  /* Header */
  .logo-area {
    display: flex;
    flex-direction: row;
    align-items: center;
    margin-bottom: 40px;
  }
  
  .logo-emoji {
	  width: 85px;
	  height: 99px;
      font-size: 52px;
      margin-right: 18px;
      filter: drop-shadow(0 4px 8px rgba(0,0,0,0.1));
  }
  
  .text-group {
      display: flex;
      flex-direction: column;
  }
  
  .app-name {
    font-size: 28px;
    font-weight: 900;
    color: #2D3436;
    letter-spacing: 1.5px;
    text-shadow: 0 2px 4px rgba(0,0,0,0.05);
  }
  
  .slogan {
    font-size: 13px;
    color: #636E72;
    letter-spacing: 3px;
    margin-top: 6px;
    text-transform: uppercase;
    font-weight: 500;
  }
  
  /* Toggle Switch */
  .toggle-wrapper {
      position: relative;
      width: 238px;
      height: 50px;
      background: #F1F2F6;
      border-radius: 30px;
      display: flex;
      flex-direction: row;
      margin-bottom: 35px;
      padding: 4px;
      box-shadow: inset 0 2px 6px rgba(0,0,0,0.06);
  }
  
  .toggle-slider {
      position: absolute;
      top: 5px;
      left: 5px;
      width: 120px;
      height: 48px;
      background: #FFFFFF;
      border-radius: 30px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      transition: all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
  }
  
  .toggle-slider.slide-right {
      left: 120px;
  }
  
  .toggle-text {
      flex: 1;
      z-index: 2;
      text-align: center;
      line-height: 50px;
      font-size: 15px;
      color: #A4B0BE;
      font-weight: 600;
      transition: color 0.3s;
  }
  
  .toggle-text.active {
      color: #2D3436;
  }
  
  /* Form */
  .form-area {
      width: 100%;
  }
  
  .input-group {
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: center;
    background-color: rgba(255, 255, 255, 0.8);
    border-radius: 18px;
    padding: 0 18px;
    margin-bottom: 22px;
    height: 60px;
    border: 2px solid transparent;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(0,0,0,0.03);
	opacity: 0.8;
  }
  
  .input-group:focus-within {
      border-color: #FFC300;
      background-color: #fff;
      box-shadow: 0 8px 25px rgba(255, 195, 0, 0.2);
      transform: translateY(-2px);
  }
  
  .input-group.valid-border {
      border-color: #06D6A0 !important;
      box-shadow: 0 8px 25px rgba(6, 214, 160, 0.2) !important;
  }
  
  .input-icon-left {
      width: 24px;
      height: 24px;
      margin-right: 15px;
      /* opacity: 0.8; */
  }
  
  .input-field {
    flex: 1;
    height: 100%;
    font-size: 16px;
    color: #2D3436;
    font-weight: 500;
  }
  
  .placeholder-style {
    color: #B2BEC3;
    font-size: 15px;
    font-weight: 400;
  }
  
  .eye-btn {
      padding: 10px;
      margin-right: -10px;
      display: flex;
      align-items: center;
      justify-content: center;
  }
  
  .eye-icon {
      width: 22px;
      height: 22px;
      opacity: 0.4;
      transition: opacity 0.2s;
  }
  
  .eye-btn:active .eye-icon {
      opacity: 0.8;
  }
  
  .fade-in {
      animation: fadeIn 0.5s cubic-bezier(0.25, 0.8, 0.25, 1);
  }
  
  @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-15px); }
      to { opacity: 1; transform: translateY(0); }
  }
  
  /* Button */
  .submit-btn {
    position: relative;
    /* Clean, modern solid gradient - Soft Pastel Tone */
    background: linear-gradient(120deg, #89f7fe 0%, #66a6ff 100%);
    /* Alternative elegant option: background: linear-gradient(135deg, #FF9A9E 0%, #FECFEF 100%); */
    /* Let's go with a fresh, airy blue that feels intellectual and calm */
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    border-radius: 30px; /* Rounded for softer feel */
    height: 54px;
    line-height: 54px;
    margin-top: 35px;
    box-shadow: 0 10px 25px rgba(102, 166, 255, 0.3);
    border: none;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    overflow: hidden;
    letter-spacing: 1.5px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .submit-btn::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(to bottom, rgba(255,255,255,0.15), transparent);
      opacity: 0;
      transition: opacity 0.3s;
  }
  
  .submit-btn:active {
      transform: scale(0.98);
      box-shadow: 0 5px 15px rgba(102, 166, 255, 0.2);
  }

  .submit-btn:active::before {
      opacity: 1;
  }
  
  .btn-hover {
      /* Handled by active state mainly on touch, but can add hover for desktop/web */
      transform: translateY(-2px);
      box-shadow: 0 15px 30px rgba(102, 166, 255, 0.4);
  }
  
  .btn-text {
      position: relative;
      z-index: 1;
  }
  
  /* Subtle arrow decoration */
  .submit-btn::after {
      /* content: '→'; */
      position: absolute;
      right: 20px;
      opacity: 0;
      transform: translateX(-10px);
      transition: all 0.3s;
      font-weight: bold;
      font-size: 18px;
  }
  
  .submit-btn:active::after {
      opacity: 1;
      transform: translateX(0);
  }

  /* Footer */
  .footer-decoration {
    position: absolute;
    bottom: 50px;
    width: 100%;
    text-align: center;
  }
  
  .footer-text {
    font-size: 14px;
    font-weight: 600;
    font-style: italic;
    /* font-family: 'Times New Roman', serif; */
    background: linear-gradient(90deg, #2D3436, #636E72, #2D3436);
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    opacity: 0.8;
    letter-spacing: 1px;
  }
  
  .shimmer-text {
      animation: shimmer 3s linear infinite;
  }
  
  @keyframes shimmer {
      to { background-position: 200% center; }
  }
</style>