import { reactive } from 'vue';
import { API_BASE_URL } from './config.js';

export const reminderState = reactive({
    reminders: []
});

export function loadReminders() {
    uni.request({
        url: `${API_BASE_URL}/reminders/`,
        method: 'GET',
        success: (res) => {
            if (res.statusCode == 200) {
                reminderState.reminders = res.data;
            } else {
                console.error('Failed to load reminders', res);
            }
        },
        fail: (err) => {
            console.error('Network error loading reminders', err);
        }
    });
}

export function addReminder(item, successCallback) {
    uni.request({
        url: `${API_BASE_URL}/reminders/`,
        method: 'POST',
        data: item,
        success: (res) => {
            if (res.statusCode == 201) {
                const newReminder = res.data;
                reminderState.reminders.unshift(newReminder);
                if (successCallback) successCallback();
            } else {
                console.error('Failed to add reminder', res);
            }
        },
        fail: (err) => {
            console.error('Network error adding reminder', err);
        }
    });
}

export function updateReminder(item, successCallback) {
    uni.request({
        url: `${API_BASE_URL}/reminders/${item.id}`,
        method: 'PUT',
        data: item,
        success: (res) => {
            if (res.statusCode == 200) {
                const updatedReminder = res.data;
                const index = reminderState.reminders.findIndex(r => r.id == item.id);
                if (index > -1) {
                    reminderState.reminders[index] = updatedReminder;
                }
                if (successCallback) successCallback();
            } else {
                console.error('Failed to update reminder', res);
            }
        },
        fail: (err) => {
            console.error('Network error updating reminder', err);
        }
    });
}

export function toggleReminder(id) {
    uni.request({
        url: `${API_BASE_URL}/reminders/${id}/toggle`,
        method: 'PATCH',
        success: (res) => {
            if (res.statusCode == 200) {
                const updatedReminder = res.data;
                const index = reminderState.reminders.findIndex(r => r.id == id);
                if (index > -1) {
                    reminderState.reminders[index] = updatedReminder;
                }
            } else {
                console.error('Failed to toggle reminder', res);
            }
        },
        fail: (err) => {
            console.error('Network error toggling reminder', err);
        }
    });
}

export function deleteReminder(id) {
    uni.request({
        url: `${API_BASE_URL}/reminders/${id}`,
        method: 'DELETE',
        success: (res) => {
            if (res.statusCode == 204) {
                const index = reminderState.reminders.findIndex(r => r.id == id);
                if (index > -1) {
                    reminderState.reminders.splice(index, 1);
                }
            } else {
                console.error('Failed to delete reminder', res);
            }
        },
        fail: (err) => {
            console.error('Network error deleting reminder', err);
        }
    });
}

// Global Polling Service
let pollingTimer = null;
let lastTriggeredTime = '';

export function startReminderService() {
    if (pollingTimer) return;
    
    // Initial load
    loadReminders();
    
    console.log('Starting global reminder service...');
    pollingTimer = setInterval(() => {
        checkRemindersGlobal();
    }, 10000); // Check every 10 seconds
}

function checkRemindersGlobal() {
    if (!reminderState.reminders || reminderState.reminders.length === 0) return;

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    
    if (lastTriggeredTime === timeStr) return;

    const reminder = reminderState.reminders.find(r => {
        if (!r.active) return false;
        let rTime = r.time;
        if (rTime.includes(' ')) rTime = rTime.split(' ')[1];
        return rTime === timeStr;
    });

    if (reminder) {
        console.log('Global reminder triggered:', reminder.title);
        lastTriggeredTime = timeStr;
        triggerGlobalNotification(reminder);
    }
}

function triggerGlobalNotification(reminder) {
    // Vibrate
    uni.vibrateLong();
    
    // Generate Text
    const style = reminder.style || 'gentle';
    let content = `该 ${reminder.title} 啦～备考再忙也要照顾好自己！`;
    if (style === 'strict') content = `警告：${reminder.title} 时间已到！立即执行！`;
    if (style === 'humorous') content = `嘿！${reminder.title} 啦！再不行动，你的梦想就要离家出走了～`;
    
    uni.showModal({
        title: '温馨提示',
        content: content,
        confirmText: '我知道了',
        cancelText: '稍后提醒',
        success: (res) => {
            if (res.confirm) {
                // Done - if repeat rule is once, toggle off
                if (reminder.repeat_rule === 'once') {
                    toggleReminder(reminder.id);
                }
            } else if (res.cancel) {
                // Snooze - just toast for now, real snooze logic implies modifying time or temp list
                uni.showToast({ title: '已推迟提醒', icon: 'none' });
            }
        }
    });
}

export const Reminder = null;
