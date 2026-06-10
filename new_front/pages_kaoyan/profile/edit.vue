<template>
  <view class="container">
    <view class="form-item">
      <text class="label">昵称</text>
      <input class="input" v-model="nickname" placeholder="请输入昵称" />
    </view>
    <view class="form-item">
      <text class="label">目标院校</text>
      <input class="input" v-model="targetSchool" placeholder="请输入目标院校" />
    </view>
    <view class="form-item">
      <text class="label">目标专业</text>
      <input class="input" v-model="targetMajor" placeholder="请输入目标专业" />
    </view>
    <view class="form-item">
      <text class="label">备考阶段</text>
      <picker mode="selector" :range="stages" @change="onStageChange">
        <view class="picker">
          {{ (stage != null && stage != '') ? stage : '请选择阶段' }}
        </view>
      </picker>
    </view>
    
    <view class="form-item">
      <text class="label">考研年份</text>
      <picker mode="selector" :range="examYears" @change="onExamYearChange">
        <view class="picker">
          {{ examYear ? examYear + '年' : '请选择考研年份' }}
        </view>
      </picker>
    </view>
    
    <view class="form-item">
      <text class="label">个性签名</text>
      <input class="input" v-model="signature" placeholder="请输入个性签名" />
    </view>
    
    <button class="save-btn" @click="save">保存</button>
  </view>
</template>

<script>
  import { currentUser, updateProfile } from '@/services/authService.js'
  import { SERVER_BASE_URL } from '@/services/config.js'

  export default {
    data() {
      return {
        nickname: '',
        targetSchool: '',
        targetMajor: '',
        stage: '',
        signature: '',
        examYear: null,
        stages: ['基础阶段', '强化阶段', '冲刺阶段'],
        examYears: [],
        serverBase: SERVER_BASE_URL
      }
    },
    onLoad() {
      // Generate Exam Years (Current to +10)
      const currentYear = new Date().getFullYear();
      for (let i = 0; i <= 10; i++) {
          this.examYears.push(currentYear + i);
      }

      const user = currentUser.value
      
      if (user != null) {
        if (user.nickname != null) {
          this.nickname = user.nickname
        }
        if (user.target_school != null) {
          this.targetSchool = user.target_school
        }
        if (user.target_major != null) {
          this.targetMajor = user.target_major
        }
        if (user.stage != null) {
          this.stage = user.stage
        }
        if (user.signature != null) {
          this.signature = user.signature
        }
        if (user.exam_year != null) {
          this.examYear = user.exam_year
        }
      }
      
      // Attempt to fix schema silently on load to ensure column exists
      this.fixSchema();
    },
    methods: {
      fixSchema() {
        uni.request({
            url: `${this.serverBase}/api/auth/debug/update-schema`,
            method: 'POST',
            success: (res) => {
                console.log('Schema check:', res.data);
            }
        });
      },
      onStageChange(e) {
        const index = parseInt(e.detail.value)
        this.stage = this.stages[index]
      },
      onExamYearChange(e) {
          const index = parseInt(e.detail.value);
          this.examYear = this.examYears[index];
      },
      save() {
        if (currentUser.value == null) return
        
        const user = currentUser.value

        const data = {
          nickname: this.nickname,
          target_school: this.targetSchool,
          target_major: this.targetMajor,
          stage: this.stage,
          signature: this.signature,
          exam_year: this.examYear
        }
        
        updateProfile(user.id, data, (updatedUser) => {
          uni.showToast({ title: '保存成功' })
          setTimeout(() => {
            uni.navigateBack()
          }, 1000)
        }, (msg) => {
          uni.showToast({ title: msg, icon: 'none' })
        })
      }
    }
  }
</script>

<style>
  .container {
    padding: 20px;
    background-color: #fff;
    height: 100%;
  }
  
  .form-item {
    margin-bottom: 20px;
    border-bottom: 1px solid #eee;
    padding-bottom: 10px;
  }
  
  .label {
    font-size: 14px;
    color: #666;
    margin-bottom: 8px;
  }
  
  .input {
    font-size: 16px;
    height: 40px;
  }
  
  .picker {
    font-size: 16px;
    height: 40px;
    line-height: 40px;
  }
  
  .save-btn {
    background-color: #007aff;
    color: #fff;
    margin-top: 30px;
    border-radius: 25px;
  }
</style>
