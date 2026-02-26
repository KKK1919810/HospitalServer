<template>
  <view class="consultation-list-container">

    
    <view class="content">
      <!-- 状态筛选 -->
      <view class="filter-tabs">
        <view 
          v-for="(tab, index) in statusTabs" 
          :key="index"
          class="tab-item"
          :class="{ active: currentStatus === tab.value }"
          @click="switchStatus(tab.value)"
        >
          {{ tab.label }}
        </view>
      </view>
      
      <!-- 问诊列表 -->
      <view class="consultation-list" v-if="consultationList.length > 0">
        <view 
          v-for="consultation in consultationList" 
          :key="consultation.id"
          class="consultation-item"
          @click="viewDetail(consultation)"
        >
          <!-- 医生信息 -->
          <view class="doctor-section">
            <image class="doctor-avatar" :src="getImgUrl(consultation.doctorAvatar, '/static/default-avatar.png')" mode="aspectFill" @error="onImageError" @load="onImageLoad" :show-menu-by-longpress="false" :lazy-load="false"></image>
            <view class="doctor-info">
              <text class="doctor-name">{{ consultation.doctorName }}</text>
              <text class="doctor-title">{{ consultation.doctorTitle }}</text>
              <text class="department">{{ consultation.departmentName }}</text>
            </view>
            <view class="status-badge" :class="getStatusClass(consultation.status)">
              {{ getStatusText(consultation.status, 'consultation') }}
            </view>
          </view>
          
          <!-- 问诊信息 -->
          <view class="consultation-info">
            <view class="info-row" v-if="consultation.title">
              <text class="label">问诊标题：</text>
              <text class="value consultation-title">{{ consultation.title }}</text>
            </view>
            <view class="info-row">
              <text class="label">问诊时间：</text>
              <text class="value">{{ formatDateTime(consultation.createTime) }}</text>
            </view>
            <view class="info-row" v-if="consultation.consultationTime">
              <text class="label">回复时间：</text>
              <text class="value">{{ formatDateTime(consultation.consultationTime) }}</text>
            </view>
            <view class="info-row">
              <text class="label">患者姓名：</text>
              <text class="value">{{ consultation.patientName }}</text>
            </view>
            <view class="info-row">
              <text class="label">问诊费用：</text>
              <text class="value price">¥{{ consultation.consultationFee }}</text>
            </view>
            <view class="info-row" v-if="consultation.symptoms">
              <text class="label">主要症状：</text>
              <text class="value symptoms">{{ consultation.symptoms }}</text>
            </view>
          </view>
          
          <!-- 最新消息预览 -->
          <view class="message-preview" v-if="consultation.lastMessage">
            <view class="message-header">
              <text class="message-sender">{{ consultation.lastMessage.senderType === 'doctor' ? '医生' : '患者' }}</text>
              <text class="message-time">{{ formatDateTime(consultation.lastMessage.createTime) }}</text>
            </view>
            <text class="message-content">{{ consultation.lastMessage.content }}</text>
          </view>
          
          <!-- 操作按钮 -->
          <view class="action-buttons">
            <button class="btn btn-detail" @click.stop="viewDetail(consultation)">查看详情</button>
            
            
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-state" v-else>
        <image class="empty-icon" src="/static/empty-consultation.png" mode="aspectFit"></image>
        <text class="empty-text">暂无问诊记录</text>
        <button class="btn btn-primary" @click="goToConsultation">立即问诊</button>
      </view>
    </view>
    
    <!-- 加载更多 -->
    <view class="load-more" v-if="hasMore && consultationList.length > 0">
      <text class="load-text" v-if="!loading">上拉加载更多</text>
      <text class="load-text" v-else>加载中...</text>
    </view>
  </view>
</template>

<script>
import { consultationAPI } from '@/utils/api.js'
import { showToast, showModal, getStatusText, formatDateTime, getImgUrl } from '@/utils/utils.js'
import navbar from '@/components/common/navbar.vue'

export default {
  components: {
    navbar
  },
  
  data() {
    return {
      currentStatus: 0, // 0-全部, 1-待回复, 2-已回复, 3-已关闭
      statusTabs: [
        { label: '全部', value: 0 },
        { label: '待回复', value: 1 },
        { label: '已回复', value: 2 }

      ],
      consultationList: [],
      loading: false,
      hasMore: true,
      page: 1,
      pageSize: 10
    }
  },
  
  onLoad() {
    this.loadConsultationList()
  },
  
  onReachBottom() {
    if (this.hasMore && !this.loading) {
      this.loadMore()
    }
  },
  
  onPullDownRefresh() {
    this.refreshList()
  },
  
  onShow() {
    // 从问诊详情页返回时刷新列表
    this.refreshList()
  },
  
  methods: {
    goBack() {
      uni.navigateBack()
    },
    
    switchStatus(status) {
      this.currentStatus = status
      this.refreshList()
    },
    
    async loadConsultationList(isLoadMore = false) {
      if (this.loading) return
      
      this.loading = true
      
      try {
        const params = {
          page: isLoadMore ? this.page : 1,
          pageSize: this.pageSize
        }
        
        // 只有当currentStatus不为0时才添加status参数
        if (this.currentStatus !== 0) {
          params.status = this.currentStatus
        }
        
        const result = await consultationAPI.getByPatient(params)
        console.log('问诊记录',result)
        if (result.code === 200) {
          const newList = result.data.list || []
          
          if (isLoadMore) {
            this.consultationList = [...this.consultationList, ...newList]
          } else {
            this.consultationList = newList
            this.page = 1
          }
          
          this.hasMore = newList.length === this.pageSize
          
          if (isLoadMore) {
            this.page++
          }
        } else {
          showToast(result.message || '加载失败')
        }
      } catch (error) {
        console.error('加载问诊列表失败:', error)
        showToast('加载失败，请重试')
      } finally {
        this.loading = false
        uni.stopPullDownRefresh()
      }
    },
    
    loadMore() {
      this.loadConsultationList(true)
    },
    
    refreshList() {
      this.page = 1
      this.hasMore = true
      this.loadConsultationList()
    },
    
    viewDetail(consultation) {
      uni.navigateTo({
        url: `/pages/consultation/consultation?id=${consultation.id}`
      })
    },
    
    continueConsultation(consultation) {
      uni.navigateTo({
        url: `/pages/consultation/consultation?id=${consultation.id}`
      })
    },
    
    evaluateConsultation(consultation) {
      uni.navigateTo({
        url: `/pages/evaluation/evaluation?consultationId=${consultation.id}&doctorId=${consultation.doctorId}`
      })
    },
    
    goToConsultation() {
      uni.switchTab({
        url: '/pages/index/index'
      })
    },
    
    getStatusText(status, type) {
      return getStatusText(status, type)
    },
    
    getStatusClass(status) {
      const classMap = {
        1: 'status-ongoing',
        2: 'status-completed', 
        3: 'status-cancelled'
      }
      return classMap[status] || 'status-unknown'
    },
    
    formatDateTime(dateTime) {
      return formatDateTime(dateTime)
    },
    
    getImgUrl(imagePath, defaultImage) {
      const result = getImgUrl(imagePath, defaultImage)
      console.log('图片路径处理:', imagePath, '->', result)
      return result
    },
    
    onImageLoad(e) {
      console.log('图片加载成功:', e)
    },
    
    onImageError(e) {
      console.error('图片加载失败:', e)
      console.error('图片src:', e.target.src)
    }
  }
}
</script>

<style scoped>
.consultation-list-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.content {
  padding: 20rpx;
}

.filter-tabs {
  display: flex;
  background: white;
  border-radius: 16rpx;
  padding: 10rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.1);
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 20rpx 10rpx;
  font-size: 28rpx;
  color: #666;
  border-radius: 12rpx;
  transition: all 0.3s;
}

.tab-item.active {
  background: #007aff;
  color: white;
  font-weight: bold;
}

.consultation-list {
  space-y: 20rpx;
}

.consultation-item {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.1);
}

.doctor-section {
  display: flex;
  align-items: center;
  margin-bottom: 25rpx;
  padding-bottom: 25rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.doctor-avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  margin-right: 25rpx;
  overflow: hidden;
  border: 2rpx solid #f0f0f0;
}

.doctor-info {
  flex: 1;
}

.doctor-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.doctor-title {
  font-size: 26rpx;
  color: #666;
  display: block;
  margin-bottom: 5rpx;
}

.department {
  font-size: 24rpx;
  color: #999;
  display: block;
}

.status-badge {
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: bold;
}

.status-ongoing {
  background: #fff3cd;
  color: #856404;
}

.status-completed {
  background: #d4edda;
  color: #155724;
}

.status-cancelled {
  background: #f8d7da;
  color: #721c24;
}

.consultation-info {
  margin-bottom: 25rpx;
}

.info-row {
  display: flex;
  margin-bottom: 15rpx;
  align-items: flex-start;
}

.info-row:last-child {
  margin-bottom: 0;
}

.label {
  font-size: 26rpx;
  color: #666;
  min-width: 140rpx;
}

.value {
  font-size: 26rpx;
  color: #333;
  flex: 1;
}

.value.price {
  color: #ff6b35;
  font-weight: bold;
}

.value.consultation-title {
  color: #007aff;
  font-weight: bold;
  font-size: 28rpx;
}

.value.symptoms {
  color: #333;
  line-height: 1.4;
}

.message-preview {
  background: #f8f9fa;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 25rpx;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10rpx;
}

.message-sender {
  font-size: 24rpx;
  color: #007aff;
  font-weight: bold;
}

.message-time {
  font-size: 22rpx;
  color: #999;
}

.message-content {
  font-size: 26rpx;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
  justify-content: flex-end;
}

.btn {
  padding: 15rpx 30rpx;
  border-radius: 25rpx;
  font-size: 26rpx;
  border: none;
}

.btn-detail {
  background: #f8f9fa;
  color: #666;
  border: 1rpx solid #e0e0e0;
}

.btn-continue {
  background: #007aff;
  color: white;
}

.btn-evaluate {
  background: #ff6b35;
  color: white;
}

.btn-primary {
  background: linear-gradient(135deg, #007aff, #0056cc);
  color: white;
  padding: 25rpx 50rpx;
  font-size: 28rpx;
}

.empty-state {
  text-align: center;
  padding: 100rpx 50rpx;
}

.empty-icon {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
  display: block;
  margin-bottom: 50rpx;
}

.load-more {
  text-align: center;
  padding: 30rpx;
}

.load-text {
  font-size: 26rpx;
  color: #999;
}
</style>