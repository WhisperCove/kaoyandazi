<template>
  <view class="container">
    <view class="search-bar">
      <input class="search-input" placeholder="搜索笔记..." confirm-type="search" v-model="keyword" @confirm="onSearch" @input="onSearch" />
    </view>
    
    <scroll-view class="note-list" scroll-y="true">
      <view class="note-card" v-for="(item, index) in filteredNotes" :key="item.id" @click="goToDetail(item.id)">
        <view class="note-header">
          <text class="note-title">{{ item.title }}</text>
          <text class="note-date">{{ item.date }}</text>
        </view>
        <text class="note-desc">{{ item.desc }}</text>
        <view class="note-tags">
          <text class="tag">{{ item.category }}</text>
        </view>
      </view>
    </scroll-view>
    
    <view class="fab" @click="addNote">
      <text class="fab-icon">+</text>
    </view>
  </view>
</template>

<script>
  import { noteState, loadNotes } from '@/services/noteService.js'

  export default {
    data() {
      return {
        noteState,
        keyword: ''
      }
    },
    computed: {
      filteredNotes() {
        let notes = []
        if (noteState.notes.length > 0) {
          notes = noteState.notes
        }
        if (this.keyword == '') {
          return notes
        }
        return notes.filter((note) => {
          return note.title.includes(this.keyword) || note.content.includes(this.keyword)
        })
      }
    },
    onShow() {
      console.log('Note Index onShow')
      loadNotes()
    },
    methods: {
      onSearch() {
        console.log('Search triggered: ' + this.keyword)
        // Triggered by input/confirm, computed property handles filtering
      },
      goToDetail(id) {
        uni.navigateTo({ url: `/pages_kaoyan/note/detail?id=${id}` })
      },
      addNote() {
        uni.navigateTo({ url: '/pages_kaoyan/note/edit' })
      }
    }
  }
</script>

<style>
  .container {
    padding: 15px;
    background-color: #f5f7fa;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  
  .search-bar {
    margin-bottom: 15px;
  }
  
  .search-input {
    background-color: #fff;
    height: 40px;
    border-radius: 20px;
    padding: 0 15px;
    font-size: 14px;
  }
  
  .note-list {
    flex: 1;
    padding-bottom: 70px;
  }
  
  .note-card {
    background-color: #fff;
    border-radius: 12px;
    padding: 15px;
    margin-bottom: 12px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }
  
  .note-header {
    flex-direction: row;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  
  .note-title {
    font-size: 16px;
    font-weight: bold;
    color: #333;
  }
  
  .note-date {
    font-size: 12px;
    color: #999;
  }
  
  .note-desc {
    font-size: 14px;
    color: #666;
    margin-bottom: 10px;
    lines: 2;
    text-overflow: ellipsis;
  }
  
  .tag {
    background-color: #e6f7ff;
    color: #1890ff;
    font-size: 12px;
    padding: 2px 8px;
    border-radius: 4px;
    align-self: flex-start;
  }
  
  .fab {
    position: fixed;
    bottom: 30px;
    right: 30px;
    width: 56px;
    height: 56px;
    border-radius: 28px;
    background-color: #007aff;
    justify-content: center;
    align-items: center;
    box-shadow: 0 4px 12px rgba(0,122,255,0.3);
  }
  
  .fab-icon {
	display: flex;  
    color: #fff;
    font-size: 32px;
	justify-content: center;
	margin-top: 5px;
	/* margin-left: 15px; */
  }
</style>
