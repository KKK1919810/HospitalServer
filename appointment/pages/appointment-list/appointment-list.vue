<template>
  <view class="appointment-list-container">
    <!-- <navbar title="我的预约" :show-back="true" @back="goBack"></navbar> -->
    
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
      
      <!-- 预约列表 -->
      <view class="appointment-list" v-if="appointmentList.length > 0">
        <view 
          v-for="appointment in appointmentList" 
          :key="appointment.id"
          class="appointment-item"
        >
          <!-- 医生信息 -->
          <view class="doctor-section">
            <image class="doctor-avatar" :src="getDoctorAvatar(appointment.doctorAvatar)" mode="aspectFill"></image>
            <view class="doctor-info">
              <text class="doctor-name">{{ appointment.doctorName }}</text>
              <text class="doctor-title">{{ appointment.doctorTitle }}</text>
              <text class="department">{{ appointment.departmentName }}</text>
            </view>
            <view class="status-badge" :class="getStatusClass(appointment.status)">
              {{ getStatusText(appointment.status, 'appointment') }}
            </view>
          </view>
          
          <!-- 预约信息 -->
          <view class="appointment-info">
            <view class="info-row">
              <text class="label">预约时间：</text>
              <text class="value">{{ appointment.appointmentDate }} {{ appointment.appointmentTime }}</text>
            </view>
            <view class="info-row">
              <text class="label">患者姓名：</text>
              <text class="value">{{ appointment.patientName }}</text>
            </view>
            <view class="info-row">
              <text class="label">挂号费：</text>
              <text class="value price">¥{{ appointment.registrationFee }}</text>
            </view>
            <view class="info-row" v-if="appointment.symptoms">
              <text class="label">症状：</text>
              <text class="value">{{ appointment.symptoms }}</text>
            </view>
          </view>
          
          <!-- 操作按钮 -->
          <view class="action-buttons">
            <button class="btn btn-detail" @click="viewDetail(appointment)">查看详情</button>
            <button class="btn btn-cancel" v-if="appointment.status === 1" @click="cancelAppointment(appointment)">取消预约</button>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-state" v-else>
        <image class="empty-icon" src="/static/empty-appointment.png" mode="aspectFit"></image>
        <text class="empty-text">暂无预约记录</text>
      </view>
    </view>
    
    <!-- 加载更多 -->
    <view class="load-more" v-if="hasMore && appointmentList.length > 0">
      <text class="load-text" v-if="!loading">上拉加载更多</text>
      <text class="load-text" v-else>加载中...</text>
    </view>
  </view>
</template>

<script>
import { appointmentAPI } from '@/utils/api.js'
import { showToast, showModal, getStatusText, formatDateTime, getDoctorAvatar, userManager } from '@/utils/utils.js'
import navbar from '@/components/common/navbar.vue'

export default {
  components: {
    navbar
  },
  
  data() {
    return {
      currentStatus: 0, // 0-全部, 1-待就诊, 2-已就诊, 
      statusTabs: [
        { label: '全部', value: 0 },
        { label: '待就诊', value: 1 },
        { label: '已就诊', value: 2 }
      ],
      appointmentList: [],
      loading: false,
      hasMore: true,
      page: 1,
      pageSize: 10
    }
  },
  
  onLoad() {
    this.loadAppointmentList()
  },
  
  onReachBottom() {
    if (this.hasMore && !this.loading) {
      this.loadMore()
    }
  },
  
  onPullDownRefresh() {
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
    
    async loadAppointmentList(isLoadMore = false) {
      if (this.loading) return
      
      this.loading = true
      
      try {
        // 获取当前登录用户信息
        const userInfo = userManager.getUserInfo()
        if (!userInfo || !userInfo.id) {
          showToast('请先登录')
          uni.navigateTo({ url: '/pages/login/login' })
          return
        }
        
        const params = {
          page: isLoadMore ? this.page : 1,
          pageSize: this.pageSize,
          userId: userInfo.id // 添加用户ID过滤
        }
        
        // 只有当状态不为0（全部）时才添加status参数
        if (this.currentStatus !== 0) {
          params.status = this.currentStatus
        }
        
        const result = await appointmentAPI.getPageVO(params)
        console.log('获取预约列表结果:', result)
        if (result.code === 200) {
          const newList = result.data.list || []
          
          if (isLoadMore) {
            this.appointmentList = [...this.appointmentList, ...newList]
          } else {
            this.appointmentList = newList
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
        console.error('加载预约列表失败:', error)
        showToast('加载失败，请重试')
      } finally {
        this.loading = false
        uni.stopPullDownRefresh()
      }
    },
    
    loadMore() {
      this.loadAppointmentList(true)
    },
    
    refreshList() {
      this.page = 1
      this.hasMore = true
      this.loadAppointmentList()
    },
    
    viewDetail(appointment) {
      uni.navigateTo({
        url: `/pages/appointment-detail/appointment-detail?appointmentId=${appointment.id}`
      })
    },
    
    async cancelAppointment(appointment) {
      console.log('开始取消预约')
      // 直接使用原生uni.showModal
      const res = await new Promise((resolve) => {
        uni.showModal({
          title: '确认取消',
          content: '确定要取消这个预约吗？',
          success: (result) => {
            console.log('uni.showModal success:', result)
            resolve(result)
          },
          fail: (error) => {
            console.log('uni.showModal fail:', error)
            resolve({ confirm: false })
          }
        })
      })
      
      console.log('最终结果:', res)
      if (!res.confirm) {
        console.log('用户取消了操作')
        return
      }
      
      try {
        const cancelResult = await appointmentAPI.cancel(appointment.id)
        
        if (cancelResult.code === 200) {
          showToast('取消成功')
          this.refreshList()
        } else {
          showToast(cancelResult.message || '取消失败')
        }
      } catch (error) {
        console.error('取消预约失败:', error)
        showToast('取消失败，请重试')
      }
    },
    
    rescheduleAppointment(appointment) {
      uni.navigateTo({
        url: `/pages/appointment/appointment?doctorId=${appointment.doctorId}&reschedule=true&appointmentId=${appointment.id}`
      })
    },
    
    goToAppointment() {
      uni.switchTab({
        url: '/pages/index/index'
      })
    },
    
    getStatusText(status, type) {
      return getStatusText(status, type)
    },
    
    getStatusClass(status) {
      const classMap = {
        1: 'status-pending',
        2: 'status-completed', 
        3: 'status-cancelled',
        4: 'status-refunded'
      }
      return classMap[status] || 'status-unknown'
    },
    
    getDoctorAvatar(avatarPath) {
      return getDoctorAvatar(avatarPath)
    }
  }
}
</script>

<style scoped>
.appointment-list-container {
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

.appointment-list {
  space-y: 20rpx;
}

.appointment-item {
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
  border-radius: 50rpx;
  margin-right: 25rpx;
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

.status-pending {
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

.status-refunded {
  background: #e2e3e5;
  color: #383d41;
}

.appointment-info {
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

.btn-cancel {
  background: #f8f9fa;
  color: #666;
  border: 1rpx solid #e0e0e0;
}

.btn-reschedule {
  background: #007aff;
  color: white;
}

.btn-detail {
  background: #007aff;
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