<template>
  <view class="container">
    <!-- Header -->
    <view class="header" :style="{ paddingTop: (statusBarHeight + 20) + 'px' }">
      <view class="header-left" @click="goBack">
        <text class="back-icon"><</text>
      </view>
      <text class="title">{{ isEdit ? '编辑提醒' : '添加提醒' }}</text>
      <view class="header-right" @click="save">
        <text class="save-btn">保存</text>
      </view>
    </view>

    <scroll-view scroll-y="true" class="form-content">
      <!-- Title Input -->
      <view class="form-group">
        <text class="label">提醒事项</text>
        <input class="input" v-model="form.title" placeholder="例如：喝杯水、休息一下..." placeholder-class="placeholder" />
      </view>

      <!-- Time Picker -->
      <view class="form-group">
        <text class="label">提醒时间</text>
        <picker mode="time" :value="form.time" @change="onTimeChange">
          <view class="picker-box">
            <text class="picker-text" :class="{ 'placeholder': !form.time }">{{ form.time || '请选择时间' }}</text>
            <text class="picker-arrow">></text>
          </view>
        </picker>
      </view>

      <!-- Repeat Rule -->
      <view class="form-group">
        <text class="label">重复规则</text>
        <picker mode="selector" :range="repeatOptions" range-key="label" @change="onRepeatChange">
          <view class="picker-box">
            <text class="picker-text">{{ getRepeatLabel(form.repeat_rule) }}</text>
            <text class="picker-arrow">></text>
          </view>
        </picker>
        
        <!-- Custom Days Selection (Visible only when 'custom' is selected) -->
        <view class="custom-days-box" v-if="form.repeat_rule === 'custom'">
            <view class="day-item" 
                  v-for="(day, index) in weekDays" 
                  :key="index"
                  :class="{ active: form.custom_days && form.custom_days.includes(index) }"
                  @click="toggleCustomDay(index)">
                {{ day }}
            </view>
        </view>
      </view>

      <!-- Style -->
      <view class="form-group">
        <text class="label">提醒风格</text>
        <view class="style-container">
          <view 
            class="style-item" 
            v-for="style in styleOptions" 
            :key="style.value"
            :class="{ active: form.style === style.value }"
            @click="form.style = style.value"
          >
            <text class="style-name">{{ style.label }}</text>
            <text class="style-desc">{{ style.desc }}</text>
          </view>
        </view>
      </view>

      <!-- Delete Button (Edit Mode Only) -->
      <view class="delete-box" v-if="isEdit" @click="handleDelete">
        <text class="delete-text">删除此提醒</text>
      </view>

      <view style="height: 40px;"></view>
    </scroll-view>
  </view>
</template>

<script>
import { reminderState, addReminder, updateReminder, deleteReminder } from '@/services/reminderService.js'

export default {
  data() {
    return {
      statusBarHeight: 20,
      isEdit: false,
      isSubmitting: false,
      reminderId: null,
      form: {
        title: '',
        time: '',
        repeat_rule: 'once',
        custom_days: [], // Array of 0-6 (Sun-Sat) or 1-7 (Mon-Sun), let's use 0=Sun, 1=Mon...
        tags: [],
        style: 'gentle',
        priority: 'medium', // default
        active: true
      },
      repeatOptions: [
        { label: '仅一次', value: 'once' },
        { label: '每天', value: 'daily' },
        { label: '周一至周五', value: 'workdays' },
        { label: '自定义', value: 'custom' }
      ],
      weekDays: ['日', '一', '二', '三', '四', '五', '六'],
      // tagOptions removed
      styleOptions: [
        { label: '温柔陪伴', value: 'gentle', desc: '暖心鼓励，如沐春风' },
        { label: '严格督促', value: 'strict', desc: '直截了当，拒绝拖延' },
        { label: '幽默风趣', value: 'humorous', desc: '轻松一笑，缓解压力' }
      ]
    }
  },
  onLoad(options) {
    if (options.id) {
      this.isEdit = true;
      this.reminderId = parseInt(options.id);
      this.loadReminderData();
    } else {
      // Default time to now or next hour? Let's leave empty for user to pick
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      this.form.time = `${hours}:${minutes}`;
    }
  },
  methods: {
    loadReminderData() {
      const reminder = reminderState.reminders.find(r => r.id === this.reminderId);
      if (reminder) {
        let customDays = [];
        // If saved as 'custom:1,3,5'
        if (reminder.repeat_rule && reminder.repeat_rule.startsWith('custom:')) {
            const daysStr = reminder.repeat_rule.split(':')[1];
            customDays = daysStr.split(',').map(Number);
        }
        
        this.form = {
          ...reminder,
          repeat_rule: reminder.repeat_rule.split(':')[0], // Handle 'custom:...'
          custom_days: customDays,
          tags: reminder.tags ? reminder.tags.split(',') : []
        };
      }
    },
    goBack() {
      uni.navigateBack();
    },
    onTimeChange(e) {
      this.form.time = e.detail.value;
    },
    onRepeatChange(e) {
      this.form.repeat_rule = this.repeatOptions[e.detail.value].value;
      if (this.form.repeat_rule === 'custom' && this.form.custom_days.length === 0) {
          // Default select current day
          const today = new Date().getDay();
          this.form.custom_days.push(today);
      }
    },
    getRepeatLabel(value) {
      // Value might be 'custom' or 'custom:1,2'
      const baseValue = value.split(':')[0];
      const option = this.repeatOptions.find(o => o.value === baseValue);
      return option ? option.label : '仅一次';
    },
    toggleCustomDay(index) {
        const i = this.form.custom_days.indexOf(index);
        if (i > -1) {
            this.form.custom_days.splice(i, 1);
        } else {
            this.form.custom_days.push(index);
            this.form.custom_days.sort((a,b) => a - b);
        }
    },
    save() {
      if (this.isSubmitting) return;
      
      if (!this.form.title.trim()) {
        uni.showToast({ title: '请输入提醒事项', icon: 'none' });
        return;
      }
      if (!this.form.time) {
        uni.showToast({ title: '请选择时间', icon: 'none' });
        return;
      }
      if (this.form.repeat_rule === 'custom' && this.form.custom_days.length === 0) {
          uni.showToast({ title: '请选择重复日期', icon: 'none' });
          return;
      }

      this.isSubmitting = true;
      uni.showLoading({ title: '保存中...' });

      // Construct payload
      let finalRule = this.form.repeat_rule;
      if (finalRule === 'custom') {
          finalRule = `custom:${this.form.custom_days.join(',')}`;
      }

      const payload = {
        ...this.form,
        repeat_rule: finalRule,
        tags: this.form.tags.join(',')
      };

      if (this.isEdit) {
        updateReminder(payload, () => {
          uni.showToast({ title: '更新成功', icon: 'success' });
          setTimeout(() => uni.navigateBack(), 1000);
        });
      } else {
        addReminder(payload, () => {
          uni.showToast({ title: '添加成功', icon: 'success' });
          setTimeout(() => uni.navigateBack(), 1000);
        });
      }
    },
    handleDelete() {
      uni.showModal({
        title: '确认删除',
        content: '确定要删除这个提醒吗？',
        success: (res) => {
          if (res.confirm) {
            deleteReminder(this.reminderId);
            uni.showToast({ title: '已删除', icon: 'none' });
            setTimeout(() => uni.navigateBack(), 1000);
          }
        }
      });
    }
  }
}
</script>

<style>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
  background-color: #F9F9F9;
}

.header {
  padding: 20px 20px 20px; 
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #FFFFFF;
}

.header-left {
  padding: 10px;
  margin-left: -10px;
}

.back-icon {
  font-size: 24px;
  color: #333;
}

.title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.header-right {
  padding: 10px;
  margin-right: -10px;
}

.save-btn {
  font-size: 16px;
  color: #FFB6C1; /* Pink theme */
  font-weight: 600;
}

.form-content {
  flex: 1;
  padding: 5px;
}

.form-group {
  margin-bottom: 25px;
}

.label {
  display: block;
  font-size: 14px;
  color: #888;
  margin-bottom: 10px;
}

.input {
  background-color: #FFFFFF;
  padding: 15px;
  border-radius: 16px; /* Match picker box */
  font-size: 16px;
  color: #333;
  border: 1px solid #EEEEEE; /* Match picker box */
}

.placeholder {
  color: #CCC;
}

.picker-box {
  background-color: #FFFFFF;
  padding: 15px;
  border-radius: 16px; /* Increased border radius for rounder look */
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid #EEEEEE; /* Added subtle border */
}

.picker-text {
  font-size: 16px;
  color: #333;
}

.picker-arrow {
  color: #CCC;
}

/* Tags */
.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tag-item {
  padding: 8px 16px;
  background-color: #FFF;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
  border: 1px solid #EEE;
  transition: all 0.2s;
}

.tag-item.active {
  background-color: #FFF0F5; /* Light pink bg */
  color: #FFB6C1;
  border-color: #FFB6C1;
}

/* Custom Days */
.custom-days-box {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    margin-top: 15px;
    padding: 0 5px;
}

.day-item {
    width: 36px;
    height: 36px;
    border-radius: 18px;
    background-color: #F0F0F0;
    color: #666;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 14px;
    transition: all 0.2s;
}

.day-item.active {
    background-color: #FFB6C1;
    color: #fff;
    box-shadow: 0 2px 6px rgba(255, 182, 193, 0.4);
}

/* Style Selection */
.style-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 97%;
}

.style-item {
  background-color: #FFF;
  padding: 15px;
  border-radius: 12px;
  border: 1px solid #EEE;
  display: flex;
  flex-direction: column;
  transition: all 0.2s;
}

.style-item.active {
  border-color: #FFB6C1;
  background-color: #FFF0F5;
}

.style-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.style-item.active .style-name {
  color: #FFB6C1;
}

.style-desc {
  font-size: 12px;
  color: #999;
}

/* Delete */
.delete-box {
  margin-top: 30px;
  background-color: #FFF;
  padding: 15px;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.delete-text {
  color: #FF6B6B;
  font-size: 16px;
}
</style>
