<template>
  <view class="order-container">
    <navbar title="我的订单" :show-back="true" @back="goBack"></navbar>
    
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
      
      <!-- 订单列表 -->
      <view class="order-list" v-if="orderList.length > 0">
        <view 
          v-for="order in orderList" 
          :key="order.id"
          class="order-item"
          @click="viewOrderDetail(order)"
        >
          <!-- 订单头部 -->
          <view class="order-header">
            <view class="order-info">
              <text class="order-number">订单号：{{ order.orderNumber }}</text>
              <text class="order-time">{{ formatDateTime(order.createTime) }}</text>
            </view>
            <view class="order-status" :class="getStatusClass(order.status)">
              {{ getStatusText(order.status, 'order') }}
            </view>
          </view>
          
          <!-- 订单类型标识 -->
          <view class="order-type">
            <text class="type-badge" :class="getTypeClass(order.type)">
              {{ getTypeText(order.type) }}
            </text>
          </view>
          
          <!-- 订单内容 -->
          <view class="order-content">
            <!-- 预约订单 -->
            <view v-if="order.type === 'appointment'" class="appointment-order">
              <view class="doctor-section">
                <image class="doctor-avatar" :src="order.doctorAvatar || '/static/default-avatar.png'" mode="aspectFill"></image>
                <view class="doctor-info">
                  <text class="doctor-name">{{ order.doctorName }}</text>
                  <text class="doctor-title">{{ order.doctorTitle }}</text>
                  <text class="department">{{ order.departmentName }}</text>
                </view>
              </view>
              <view class="appointment-info">
                <text class="info-item">预约时间：{{ order.appointmentDate }} {{ order.appointmentTime }}</text>
                <text class="info-item">患者姓名：{{ order.patientName }}</text>
              </view>
            </view>
            
            <!-- 问诊订单 -->
            <view v-else-if="order.type === 'consultation'" class="consultation-order">
              <view class="doctor-section">
                <image class="doctor-avatar" :src="order.doctorAvatar || '/static/default-avatar.png'" mode="aspectFill"></image>
                <view class="doctor-info">
                  <text class="doctor-name">{{ order.doctorName }}</text>
                  <text class="doctor-title">{{ order.doctorTitle }}</text>
                  <text class="department">{{ order.departmentName }}</text>
                </view>
              </view>
              <view class="consultation-info">
                <text class="info-item">问诊类型：{{ order.consultationType }}</text>
                <text class="info-item">患者姓名：{{ order.patientName }}</text>
              </view>
            </view>
            
            <!-- 药品订单 -->
            <view v-else-if="order.type === 'medicine'" class="medicine-order">
              <view class="medicine-list">
                <view 
                  v-for="(medicine, index) in order.medicines" 
                  :key="index"
                  class="medicine-item"
                >
                  <image class="medicine-image" :src="getImgUrl(medicine.image, '/static/default-medicine.png')" mode="aspectFill"></image>
                  <view class="medicine-info">
                    <text class="medicine-name">{{ medicine.name }}</text>
                    <text class="medicine-spec">{{ medicine.specification }}</text>
                    <text class="medicine-quantity">数量：{{ medicine.quantity }}</text>
                  </view>
                  <text class="medicine-price">¥{{ medicine.price }}</text>
                </view>
              </view>
            </view>
          </view>
          
          <!-- 订单金额 -->
          <view class="order-amount">
            <text class="amount-label">订单金额：</text>
            <text class="amount-value">¥{{ order.totalAmount }}</text>
          </view>
          
          <!-- 操作按钮 -->
          <view class="order-actions">
            <button class="btn btn-detail" @click.stop="viewOrderDetail(order)">查看详情</button>
            
            <!-- 待支付状态 -->
            <template v-if="order.status === 1">
              <button class="btn btn-cancel" @click.stop="cancelOrder(order)">取消订单</button>
              <button class="btn btn-pay" @click.stop="payOrder(order)">立即支付</button>
            </template>
            
            <!-- 已支付状态 -->
            <template v-else-if="order.status === 2">
              <button class="btn btn-contact" @click.stop="contactService(order)">联系客服</button>
            </template>
            
            <!-- 已完成状态 -->
            <template v-else-if="order.status === 3 && !order.isEvaluated">
              <button class="btn btn-evaluate" @click.stop="evaluateOrder(order)">评价</button>
            </template>
            
            <!-- 已取消/已退款状态 -->
            <template v-else-if="order.status === 4 || order.status === 5">
              <button class="btn btn-delete" @click.stop="deleteOrder(order)">删除订单</button>
            </template>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-state" v-else>
        <image class="empty-icon" src="/static/empty-order.png" mode="aspectFit"></image>
        <text class="empty-text">暂无订单记录</text>
        <button class="btn btn-primary" @click="goToHome">去下单</button>
      </view>
    </view>
    
    <!-- 加载更多 -->
    <view class="load-more" v-if="hasMore && orderList.length > 0">
      <text class="load-text" v-if="!loading">上拉加载更多</text>
      <text class="load-text" v-else>加载中...</text>
    </view>
  </view>
</template>

<script>
import { orderAPI, paymentAPI } from '@/utils/api.js'
import { showToast, showModal, getStatusText, formatDateTime, getImgUrl } from '@/utils/utils.js'
import navbar from '@/components/common/navbar.vue'

export default {
  components: {
    navbar
  },
  
  data() {
    return {
      currentStatus: 0, // 0-全部, 1-待支付, 2-已支付, 3-已完成, 4-已取消, 5-已退款
      statusTabs: [
        { label: '全部', value: 0 },
        { label: '待支付', value: 1 },
        { label: '已支付', value: 2 },
        { label: '已完成', value: 3 },
        { label: '已取消', value: 4 }
      ],
      orderList: [],
      loading: false,
      hasMore: true,
      page: 1,
      pageSize: 10
    }
  },
  
  onLoad(options) {
    if (options.status) {
      this.currentStatus = parseInt(options.status)
    }
    this.loadOrderList()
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
    // 从支付页面返回时刷新列表
    this.refreshList()
  },
  
  methods: {
    getImgUrl,
    
    goBack() {
      uni.navigateBack()
    },
    
    switchStatus(status) {
      this.currentStatus = status
      this.refreshList()
    },
    
    async loadOrderList(isLoadMore = false) {
      if (this.loading) return
      
      this.loading = true
      
      try {
        const params = {
          page: isLoadMore ? this.page : 1,
          pageSize: this.pageSize,
          status: this.currentStatus === 0 ? undefined : this.currentStatus
        }
        
        const result = await orderAPI.getList(params)
        
        if (result.code === 200) {
          const newList = result.data.list || []
          
          if (isLoadMore) {
            this.orderList = [...this.orderList, ...newList]
          } else {
            this.orderList = newList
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
        console.error('加载订单列表失败:', error)
        showToast('加载失败，请重试')
      } finally {
        this.loading = false
        uni.stopPullDownRefresh()
      }
    },
    
    loadMore() {
      this.loadOrderList(true)
    },
    
    refreshList() {
      this.page = 1
      this.hasMore = true
      this.loadOrderList()
    },
    
    viewOrderDetail(order) {
      uni.navigateTo({
        url: `/pages/order-detail/order-detail?id=${order.id}`
      })
    },
    
    async cancelOrder(order) {
      const result = await showModal('确认取消', '确定要取消这个订单吗？')
      if (!result.confirm) return
      
      try {
        const cancelResult = await orderAPI.cancel(order.id)
        
        if (cancelResult.code === 200) {
          showToast('取消成功')
          this.refreshList()
        } else {
          showToast(cancelResult.message || '取消失败')
        }
      } catch (error) {
        console.error('取消订单失败:', error)
        showToast('取消失败，请重试')
      }
    },
    
    async payOrder(order) {
      try {
        const result = await paymentAPI.createPayment({
          orderId: order.id,
          amount: order.totalAmount
        })
        
        if (result.code === 200) {
          // 跳转到支付页面
          uni.navigateTo({
            url: `/pages/payment/payment?orderId=${order.id}&paymentId=${result.data.paymentId}`
          })
        } else {
          showToast(result.message || '支付失败')
        }
      } catch (error) {
        console.error('创建支付失败:', error)
        showToast('支付失败，请重试')
      }
    },
    
    contactService(order) {
      uni.navigateTo({
        url: `/pages/customer-service/customer-service?orderId=${order.id}`
      })
    },
    
    evaluateOrder(order) {
      let url = ''
      if (order.type === 'appointment') {
        url = `/pages/evaluation/evaluation?appointmentId=${order.relatedId}&doctorId=${order.doctorId}`
      } else if (order.type === 'consultation') {
        url = `/pages/evaluation/evaluation?consultationId=${order.relatedId}&doctorId=${order.doctorId}`
      }
      
      if (url) {
        uni.navigateTo({ url })
      }
    },
    
    async deleteOrder(order) {
      const result = await showModal('确认删除', '确定要删除这个订单吗？')
      if (!result.confirm) return
      
      try {
        const deleteResult = await orderAPI.delete(order.id)
        
        if (deleteResult.code === 200) {
          showToast('删除成功')
          this.refreshList()
        } else {
          showToast(deleteResult.message || '删除失败')
        }
      } catch (error) {
        console.error('删除订单失败:', error)
        showToast('删除失败，请重试')
      }
    },
    
    goToHome() {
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
        2: 'status-paid',
        3: 'status-completed',
        4: 'status-cancelled',
        5: 'status-refunded'
      }
      return classMap[status] || 'status-unknown'
    },
    
    getTypeText(type) {
      const typeMap = {
        'appointment': '预约挂号',
        'consultation': '在线问诊',
        'medicine': '药品订单'
      }
      return typeMap[type] || '未知类型'
    },
    
    getTypeClass(type) {
      const classMap = {
        'appointment': 'type-appointment',
        'consultation': 'type-consultation',
        'medicine': 'type-medicine'
      }
      return classMap[type] || 'type-unknown'
    },
    
    formatDateTime(dateTime) {
      return formatDateTime(dateTime)
    }
  }
}
</script>

<style scoped>
.order-container {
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

.order-list {
  space-y: 20rpx;
}

.order-item {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.1);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.order-info {
  flex: 1;
}

.order-number {
  font-size: 26rpx;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.order-time {
  font-size: 24rpx;
  color: #999;
  display: block;
}

.order-status {
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: bold;
}

.status-pending {
  background: #fff3cd;
  color: #856404;
}

.status-paid {
  background: #cce5ff;
  color: #0066cc;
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

.order-type {
  margin-bottom: 20rpx;
}

.type-badge {
  padding: 6rpx 16rpx;
  border-radius: 16rpx;
  font-size: 22rpx;
  font-weight: bold;
}

.type-appointment {
  background: #e3f2fd;
  color: #1976d2;
}

.type-consultation {
  background: #f3e5f5;
  color: #7b1fa2;
}

.type-medicine {
  background: #e8f5e8;
  color: #388e3c;
}

.order-content {
  margin-bottom: 25rpx;
}

.doctor-section {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.doctor-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  margin-right: 20rpx;
}

.doctor-info {
  flex: 1;
}

.doctor-name {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 5rpx;
}

.doctor-title {
  font-size: 24rpx;
  color: #666;
  display: block;
  margin-bottom: 3rpx;
}

.department {
  font-size: 22rpx;
  color: #999;
  display: block;
}

.appointment-info,
.consultation-info {
  padding-left: 100rpx;
}

.info-item {
  font-size: 24rpx;
  color: #666;
  display: block;
  margin-bottom: 8rpx;
}

.medicine-list {
  space-y: 15rpx;
}

.medicine-item {
  display: flex;
  align-items: center;
  padding: 15rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.medicine-item:last-child {
  border-bottom: none;
}

.medicine-image {
  width: 60rpx;
  height: 60rpx;
  border-radius: 8rpx;
  margin-right: 15rpx;
}

.medicine-info {
  flex: 1;
}

.medicine-name {
  font-size: 26rpx;
  color: #333;
  display: block;
  margin-bottom: 5rpx;
}

.medicine-spec {
  font-size: 22rpx;
  color: #666;
  display: block;
  margin-bottom: 3rpx;
}

.medicine-quantity {
  font-size: 22rpx;
  color: #999;
  display: block;
}

.medicine-price {
  font-size: 24rpx;
  color: #ff6b35;
  font-weight: bold;
}

.order-amount {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin-bottom: 25rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #f0f0f0;
}

.amount-label {
  font-size: 26rpx;
  color: #666;
}

.amount-value {
  font-size: 30rpx;
  font-weight: bold;
  color: #ff6b35;
  margin-left: 10rpx;
}

.order-actions {
  display: flex;
  gap: 15rpx;
  justify-content: flex-end;
}

.btn {
  padding: 15rpx 25rpx;
  border-radius: 25rpx;
  font-size: 26rpx;
  border: none;
}

.btn-detail {
  background: #f8f9fa;
  color: #666;
  border: 1rpx solid #e0e0e0;
}

.btn-cancel {
  background: #f8f9fa;
  color: #666;
  border: 1rpx solid #e0e0e0;
}

.btn-pay {
  background: #ff6b35;
  color: white;
}

.btn-contact {
  background: #007aff;
  color: white;
}

.btn-evaluate {
  background: #28a745;
  color: white;
}

.btn-delete {
  background: #dc3545;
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