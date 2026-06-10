import { API_BASE_URL } from './config.js';

export function getPosts(userId, currentUserId, page, success, fail) {
    let url = `${API_BASE_URL}/social/posts?page=${page}&per_page=10`;
    if (userId != null) {
        url += `&user_id=${userId}`;
    }
    if (currentUserId != null) {
        url += `&current_user_id=${currentUserId}`;
    }

    uni.request({
        url: url,
        method: 'GET',
        success: (res) => {
            if (res.statusCode == 200) {
                const data = res.data;
                if (success) success(data);
            } else {
                if (fail) fail('Failed to load posts');
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function createPost(userId, content, images, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/social/posts`,
        method: 'POST',
        data: {
            user_id: userId,
            content: content,
            images: images
        },
        success: (res) => {
            if (res.statusCode == 201) {
                const data = res.data;
                if (success) success(data);
            } else {
                if (fail) fail('Failed to create post');
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function toggleLike(postId, userId, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/social/posts/${postId}/like`,
        method: 'POST',
        data: {
            user_id: userId
        },
        success: (res) => {
            if (res.statusCode == 200) {
                if (success) success(res.data);
            } else {
                if (fail) fail('Action failed');
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function getComments(postId, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/social/posts/${postId}/comments`,
        method: 'GET',
        success: (res) => {
            if (res.statusCode == 200) {
                const data = res.data;
                if (success) success(data);
            } else {
                if (fail) fail('Failed to load comments');
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function addComment(postId, userId, content, parentId, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/social/posts/${postId}/comments`,
        method: 'POST',
        data: {
            user_id: userId,
            content: content,
            parent_id: parentId
        },
        success: (res) => {
            if (res.statusCode == 201) {
                const data = res.data;
                if (success) success(data);
            } else {
                if (fail) fail('Failed to add comment');
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function deletePost(postId, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/social/posts/${postId}`,
        method: 'DELETE',
        success: (res) => {
            if (res.statusCode == 200) {
                if (success) success();
            } else {
                if (fail) fail('Delete failed');
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export function deleteComment(commentId, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/social/comments/${commentId}`,
        method: 'DELETE',
        success: (res) => {
            if (res.statusCode == 200) {
                if (success) success();
            } else {
                if (fail) fail('Delete failed');
            }
        },
        fail: (err) => {
            if (fail) fail('Network error');
        }
    });
}

export const Post = null;
export const Comment = null;
