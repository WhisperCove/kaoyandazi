import { reactive } from 'vue';
import { API_BASE_URL } from './config.js';
import { currentUser } from './authService.js';

export const noteState = reactive({
    notes: []
});

export function loadNotes() {
    const user = currentUser.value;
    if (!user) {
        // If not logged in, clear notes or do nothing?
        // Let's clear to be safe/correct context
        noteState.notes = [];
        return;
    }

    console.log('Loading notes for user:', user.id);
    uni.request({
        url: `${API_BASE_URL}/notes/?user_id=${user.id}`,
        method: 'GET',
        success: (res) => {
            console.log('Load notes success', res);
            if (res.statusCode == 200) {
                noteState.notes = res.data;
                console.log('Updated noteState.notes', noteState.notes.length);
            } else {
                console.error('Failed to load notes', res);
            }
        },
        fail: (err) => {
            console.error('Network error loading notes', err);
        }
    });
}

export function addNote(note, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/notes/`,
        method: 'POST',
        data: note,
        success: (res) => {
            if (res.statusCode == 201) {
                const newNote = res.data;
                noteState.notes.unshift(newNote);
                if (success) success();
            } else {
                console.error('Failed to add note', res);
                if (fail) fail(`保存失败: ${res.statusCode}`);
            }
        },
        fail: (err) => {
            console.error('Network error adding note', err);
            if (fail) fail('网络错误');
        }
    });
}

export function updateNote(note, success, fail) {
    uni.request({
        url: `${API_BASE_URL}/notes/${note.id}`,
        method: 'PUT',
        data: note,
        success: (res) => {
            if (res.statusCode == 200) {
                const index = noteState.notes.findIndex(n => n.id == note.id);
                if (index > -1) {
                    noteState.notes[index] = res.data;
                }
                if (success) success();
            } else {
                console.error('Failed to update note', res);
                if (fail) fail(`更新失败: ${res.statusCode}`);
            }
        },
        fail: (err) => {
            console.error('Network error updating note', err);
            if (fail) fail('网络错误');
        }
    });
}

export function getNote(id) {
    const note = noteState.notes.find(n => n.id == id);
    return note || null;
}

export function deleteNote(id) {
    uni.request({
        url: `${API_BASE_URL}/notes/${id}`,
        method: 'DELETE',
        success: (res) => {
            if (res.statusCode == 204) {
                const index = noteState.notes.findIndex(n => n.id == id);
                if (index > -1) {
                    noteState.notes.splice(index, 1);
                }
            } else {
                console.error('Failed to delete note', res);
            }
        },
        fail: (err) => {
            console.error('Network error deleting note', err);
        }
    });
}

export const Note = null;
