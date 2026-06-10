import { ref } from 'vue';
import { API_BASE_URL } from './config.js';

export const currentUser = ref(null);

export function checkLogin() {
    const userInfo = uni.getStorageSync('user_info');
    if (userInfo) {
        try {
            currentUser.value = JSON.parse(userInfo);
        } catch (e) {
            console.error(e);
        }
    }
}

export function login(username, password, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/auth/login`,
        method: 'POST',
        data: {
            username: username,
            password: password
        },
        success: (res) => {
            if (res.statusCode == 200) {
                const data = res.data;
                const user = data.user;
                currentUser.value = user;
                uni.setStorageSync('user_id', user.id);
                uni.setStorageSync('user_info', JSON.stringify(user));
                if (success) success(user);
            } else {
                if (fail) fail('Login failed');
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function register(username, password, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/auth/register`,
        method: 'POST',
        data: {
            username: username,
            password: password
        },
        success: (res) => {
            if (res.statusCode == 201) {
                const data = res.data;
                const user = data.user;
                currentUser.value = user;
                uni.setStorageSync('user_id', user.id);
                uni.setStorageSync('user_info', JSON.stringify(user));
                if (success) success(user);
            } else {
                const data = res.data;
                const errMsg = data.error || 'Register failed';
                if (fail) fail(errMsg);
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function updateProfile(userId, data, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/auth/profile/${userId}`,
        method: 'PUT',
        data: data,
        success: (res) => {
            if (res.statusCode == 200) {
                const resData = res.data;
                const user = resData.user;
                currentUser.value = user;
                uni.setStorageSync('user_info', JSON.stringify(user));
                if (success) success(user);
            } else {
                const errorMsg = res.data.error || 'Update failed';
                if (fail) fail(errorMsg);
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function uploadAvatar(filePath, success, fail) {
    if (!currentUser.value) return;

    uni.uploadFile({
        url: `${API_BASE_URL}/auth/avatar/${currentUser.value.id}`,
        filePath: filePath,
        name: 'file',
        success: (res) => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                try {
                    const resData = JSON.parse(res.data);
                    const user = resData.user;
                    currentUser.value = user;
                    uni.setStorageSync('user_info', JSON.stringify(user));
                    if (success) success(user);
                } catch (e) {
                    console.error('JSON Parse error', e);
                    if (fail) fail('Invalid server response');
                }
            } else if (res.statusCode === 304) {
                 // Handle 304 Not Modified if it happens (though unexpected for POST)
                 // We assume success but can't update user info from response
                 console.log('Upload returned 304 Not Modified');
                 if (success) success(currentUser.value);
            } else {
                console.log('Upload failed details:', res);
                if (fail) fail(`Upload failed: ${res.statusCode}`);
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function logout() {
    currentUser.value = null;
    uni.removeStorageSync('user_id');
    uni.removeStorageSync('user_info');
    uni.reLaunch({
        url: '/pages_kaoyan/launch/index'
    });
}

export const UserInfo = null; // Type placeholder compatibility
