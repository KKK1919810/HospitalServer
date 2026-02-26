<template>
  <view class="order-list-container">
 

    <!-- 订单状态筛选 -->
    <view class="filter-tabs">
      <view 
        v-for="tab in statusTabs" 
        :key="tab.value"
        class="tab-item"
        :class="{ active: currentStatus === tab.value }"
        @click="switchStatus(tab.value)"
      >
        <text class="tab-text">{{ tab.label }}</text>
        <view v-if="tab.count > 0" class="tab-badge">
          <text class="badge-text">{{ tab.count }}</text>
        </view>
      </view>
    </view>

    <!-- 订单列表 -->
    <view class="order-content">
      <!-- 加载状态 -->
      <view v-if="loading" class="loading-container">
        <view class="loading-spinner"></view>
        <text class="loading-text">加载中...</text>
      </view>

      <!-- 订单列表 -->
      <view v-else-if="orderList.length > 0" class="order-list">
        <view v-for="order in orderList" :key="order.id" class="order-item" @click="viewOrderDetail(order)">
          <!-- 订单头部 -->
          <view class="order-header">
            <view class="order-info">
              <text class="order-no">订单号：{{ order.orderNo }}</text>
              <text class="order-time">{{ formatTime(order.createTime) }}</text>
            </view>
            <view class="order-status" :class="getStatusClass(order.status)">
              <text class="status-text">{{ getStatusText(order.status) }}</text>
            </view>
          </view>

          <!-- 订单内容 -->
          <view class="order-body">
            <!-- 药品订单 -->
            <view v-if="order.type === 'medicine'" class="medicine-order">
              <view v-for="item in order.items.slice(0, 3)" :key="item.id" class="medicine-item">
                <image :src="getImgUrl(item.image)" class="item-image"></image>
                <view class="item-info">
                  <text class="item-name">{{ item.name }}</text>
                  <text class="item-spec">{{ item.specification }}</text>
                  <view class="item-bottom">
                    <text class="item-quantity">x{{ item.quantity }}</text>
                    <text class="item-price">¥{{ item.price }}</text>
                  </view>
                </view>
              </view>
              <view v-if="order.items.length > 3" class="more-items">
                <text class="more-text">等{{ order.items.length }}件商品</text>
              </view>
            </view>

            <!-- 挂号订单 -->
            <view v-else-if="order.type === 'appointment'" class="appointment-order">
              <view class="appointment-info">
                <view class="doctor-info">
                  <image :src="getImgUrl(order.doctorAvatar, 'doctor')" class="doctor-avatar"></image>
                  <view class="doctor-details">
                    <text class="doctor-name">{{ order.doctorName }}</text>
                    <text class="doctor-title">{{ order.doctorTitle }}</text>
                    <text class="department-name">{{ order.departmentName }}</text>
                  </view>
                </view>
                <view class="appointment-time">
                  <text class="time-label">就诊时间</text>
                  <text class="time-value">{{ order.appointmentDate }}</text>
                  <text class="time-value">{{ order.appointmentTime }}</text>
                </view>
              </view>
            </view>

            <!-- 问诊订单 -->
            <view v-else-if="order.type === 'consultation'" class="consultation-order">
              <view class="consultation-info">
                <view class="doctor-info">
                  <image :src="getImgUrl(order.doctorAvatar, 'doctor')" class="doctor-avatar"></image>
                  <view class="doctor-details">
                    <text class="doctor-name">{{ order.doctorName }}</text>
                    <text class="doctor-title">{{ order.doctorTitle }}</text>
                    <text class="department-name">{{ order.departmentName }}</text>
                  </view>
                </view>
                <view class="consultation-type">
                  <text class="type-text">图文问诊</text>
                </view>
              </view>
            </view>
          </view>

          <!-- 订单底部 -->
          <view class="order-footer">
            <view class="order-amount">
              <text class="amount-label">实付金额：</text>
              <text class="amount-value">¥{{ order.actualAmount || order.payAmount }}</text>
            </view>
            <view class="order-actions">

              <view v-if="order.status === 'delivered' || order.status === 3" class="action-btn confirm" @click.stop="confirmReceive(order)">
                <text class="btn-text">确认收货</text>
              </view>
             
              <view class="action-btn detail" @click.stop="viewOrderDetail(order)">
                <text class="btn-text">查看详情</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-else class="empty-container">
        <image src="/static/images/empty-order.png" class="empty-image"></image>
        <text class="empty-text">暂无相关订单</text>
        <view class="empty-btn" @click="goShopping">
          <text class="btn-text">去购物</text>
        </view>
      </view>
    </view>

    <!-- 底部提示 -->
    <view v-if="orderList.length > 0" class="bottom-tip">
      <text class="tip-text">已显示全部订单</text>
    </view>
  </view>
</template>

<script>
import { orderAPI } from '@/utils/api.js'
import { getImgUrl } from '@/utils/utils.js'
import utils from '@/utils/utils.js'

export default {
  data() {
    return {
      loading: true,
      currentStatus: 'all',
      orderList: [],
      statusTabs: [
        { label: '全部', value: 'all', count: 0 },
  
        { label: '待发货', value: 2, count: 0 },
        { label: '待收货', value: 3, count: 0 },
        { label: '已完成', value: 4, count: 0 }
      ]
    }
  },
  
  onLoad(options) {
    this.currentStatus = options.status || 'all'
    this.loadOrderList()
  },
  
  onShow() {
    // 页面显示时刷新订单列表
    this.loadOrderList()
  },
  
  onPullDownRefresh() {
    this.loadOrderList().then(() => {
      uni.stopPullDownRefresh()
    })
  },
  
  methods: {
    // 获取图片URL
    getImgUrl,
    
    async loadOrderList() {
      try {
        this.loading = true
        const params = {
          page: 1,
          size: 20
        }
        
        // 添加当前用户ID
        const userInfo = utils.userManager.getUserInfo()
        if (userInfo && userInfo.id) {
          params.userId = userInfo.id
        }
        
        // 只有当status不是'all'时才添加status参数
        if (this.currentStatus !== 'all') {
          params.status = this.currentStatus
        }
        
        const response = await orderAPI.getPage(params)
        this.orderList = response.data.list || []
        
        // 更新状态标签计数
        this.updateStatusCounts(response.data.statusCounts || {})
      } catch (error) {
        console.error('加载订单列表失败:', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    
    updateStatusCounts(counts) {
      this.statusTabs.forEach(tab => {
        tab.count = counts[tab.value] || 0
      })
    },
    
    switchStatus(status) {
      if (this.currentStatus === status) return
      this.currentStatus = status
      this.loadOrderList()
    },
    
    getStatusText(status) {
      const statusMap = {
        1: '待支付',
        2: '待发货',
        3: '待收货',
        4: '已完成',
        5: '已评价',
        'pending': '待支付',
        'paid': '待发货',
        'shipped': '已发货',
        'delivered': '待收货',
        'completed': '已完成',
        'cancelled': '已取消',
        'refunded': '已退款'
      }
      return statusMap[status] || '未知状态'
    },
    
    getStatusClass(status) {
      return {
        'pending': status === 'pending' || status === 1,
        'paid': status === 'paid' || status === 2,
        'shipped': status === 'shipped',
        'delivered': status === 'delivered' || status === 3,
        'completed': status === 'completed' || status === 4 || status === 5,
        'cancelled': status === 'cancelled',
        'refunded': status === 'refunded'
      }
    },
    
    formatTime(timestamp) {
      const date = new Date(timestamp)
      return date.toLocaleString()
    },
    
    viewOrderDetail(order) {
      let url = ''
      switch (order.type) {
        case 'medicine':
          url = '/pages/order-detail/order-detail?orderId=' + order.id
          break
        case 'appointment':
          url = '/pages/appointment-detail/appointment-detail?appointmentId=' + order.id
          break
        case 'consultation':
          url = '/pages/consultation-detail/consultation-detail?consultationId=' + order.id
          break
        default:
          return
      }
      
      uni.navigateTo({ url })
    },
    
    async cancelOrder(order) {
      const result = await uni.showModal({
        title: '确认取消',
        content: '确定要取消这个订单吗？',
        confirmText: '确认取消',
        cancelText: '再想想'
      })
      
      if (!result.confirm) return
      
      try {
        await orderAPI.update({ id: order.id, status: 6 }) // 6表示已取消
        uni.showToast({
          title: '订单已取消',
          icon: 'success'
        })
        this.loadOrderList()
      } catch (error) {
        console.error('取消订单失败:', error)
        uni.showToast({
          title: error.message || '取消失败',
          icon: 'none'
        })
      }
    },
    
    payOrder(order) {
      uni.navigateTo({
        url: '/pages/payment/payment?orderId=' + order.id
      })
    },
    
    async remindDelivery(order) {
      try {
        await orderAPI.update({ id: order.id, status: 2 }) // 保持待发货状态
        uni.showToast({
          title: '催发货成功',
          icon: 'success'
        })
      } catch (error) {
        console.error('催发货失败:', error)
        uni.showToast({
          title: error.message || '操作失败',
          icon: 'none'
        })
      }
    },
    
    async confirmReceive(order) {
      const result = await uni.showModal({
        title: '确认收货',
        content: '确认已收到商品吗？',
        confirmText: '确认收货'
      })
      
      if (!result.confirm) return
      
      try {
        await orderAPI.update({ id: order.id, status: 4 }) // 4表示已完成
        uni.showToast({
          title: '确认收货成功',
          icon: 'success'
        })
        this.loadOrderList()
      } catch (error) {
        console.error('确认收货失败:', error)
        uni.showToast({
          title: error.message || '操作失败',
          icon: 'none'
        })
      }
    },
    
    reviewOrder(order) {
      uni.navigateTo({
        url: '/pages/order-review/order-review?orderId=' + order.id
      })
    },
    
    goShopping() {
      uni.switchTab({
        url: '/pages/pharmacy/pharmacy'
      })
    },
    
    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style scoped>
.order-list-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding-top: var(--status-bar-height);
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 32rpx;
}

.nav-left, .nav-right {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-left .iconfont {
  font-size: 36rpx;
  color: #ffffff;
}

.nav-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #ffffff;
}

.filter-tabs {
  display: flex;
  background: #ffffff;
  border-bottom: 1rpx solid #f0f0f0;
}

.tab-item {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: all 0.3s;
}

.tab-item.active {
  color: #667eea;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 60rpx;
  height: 4rpx;
  background: #667eea;
  border-radius: 2rpx;
}

.tab-text {
  font-size: 28rpx;
  color: #333333;
}

.tab-item.active .tab-text {
  color: #667eea;
  font-weight: 600;
}

.tab-badge {
  position: absolute;
  top: 10rpx;
  right: 20rpx;
  min-width: 32rpx;
  height: 32rpx;
  background: #ff6b6b;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 8rpx;
}

.badge-text {
  font-size: 20rpx;
  color: #ffffff;
  line-height: 1;
}

.order-content {
  padding: 20rpx;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400rpx;
}

.loading-spinner {
  width: 60rpx;
  height: 60rpx;
  border: 4rpx solid #e0e0e0;
  border-top: 4rpx solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.loading-text {
  margin-top: 20rpx;
  font-size: 28rpx;
  color: #999999;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.order-item {
  background: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.1);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.order-info {
  flex: 1;
}

.order-no {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  display: block;
  margin-bottom: 8rpx;
}

.order-time {
  font-size: 24rpx;
  color: #999999;
}

.order-status {
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
}

.order-status.pending {
  background: #fff3e0;
  color: #f57c00;
}

.order-status.paid {
  background: #e3f2fd;
  color: #1976d2;
}

.order-status.shipped {
  background: #e8f5e8;
  color: #388e3c;
}

.order-status.delivered {
  background: #e8f5e8;
  color: #388e3c;
}

.order-status.completed {
  background: #f3e5f5;
  color: #7b1fa2;
}

.order-status.cancelled {
  background: #ffebee;
  color: #d32f2f;
}

.order-status.refunded {
  background: #ffebee;
  color: #d32f2f;
}

.order-body {
  padding: 30rpx;
}

.medicine-item {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.medicine-item:last-child {
  margin-bottom: 0;
}

.item-image {
  width: 80rpx;
  height: 80rpx;
  border-radius: 8rpx;
  margin-right: 20rpx;
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  display: block;
  margin-bottom: 8rpx;
}

.item-spec {
  font-size: 24rpx;
  color: #999999;
  display: block;
  margin-bottom: 8rpx;
}

.item-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-quantity {
  font-size: 24rpx;
  color: #666666;
}

.item-price {
  font-size: 28rpx;
  font-weight: 600;
  color: #ff6b6b;
}

.more-items {
  text-align: center;
  padding: 20rpx 0;
}

.more-text {
  font-size: 24rpx;
  color: #999999;
}

.appointment-order, .consultation-order {
  display: flex;
  flex-direction: column;
}

.appointment-info, .consultation-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.doctor-info {
  display: flex;
  align-items: center;
  flex: 1;
}

.doctor-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  margin-right: 20rpx;
}

.doctor-details {
  flex: 1;
}

.doctor-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  display: block;
  margin-bottom: 8rpx;
}

.doctor-title {
  font-size: 24rpx;
  color: #667eea;
  display: block;
  margin-bottom: 4rpx;
}

.department-name {
  font-size: 24rpx;
  color: #999999;
}

.appointment-time {
  text-align: right;
}

.time-label {
  font-size: 24rpx;
  color: #666666;
  display: block;
  margin-bottom: 8rpx;
}

.time-value {
  font-size: 26rpx;
  color: #333333;
  display: block;
  margin-bottom: 4rpx;
}

.consultation-type {
  text-align: right;
}

.type-text {
  font-size: 26rpx;
  color: #667eea;
  padding: 8rpx 16rpx;
  background: #f8f9ff;
  border-radius: 20rpx;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-top: 1rpx solid #f0f0f0;
}

.order-amount {
  flex: 1;
}

.amount-label {
  font-size: 26rpx;
  color: #666666;
}

.amount-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #ff6b6b;
}

.order-actions {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  padding: 12rpx 24rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  transition: all 0.3s;
}

.action-btn.cancel {
  background: #ffffff;
  border: 1rpx solid #ddd;
  color: #666666;
}

.action-btn.pay {
  background: #ff6b6b;
  color: #ffffff;
}

.action-btn.remind {
  background: #ffffff;
  border: 1rpx solid #667eea;
  color: #667eea;
}

.action-btn.confirm {
  background: #4caf50;
  color: #ffffff;
}

.action-btn.review {
  background: #ffffff;
  border: 1rpx solid #ff9800;
  color: #ff9800;
}

.action-btn.detail {
  background: #ffffff;
  border: 1rpx solid #667eea;
  color: #667eea;
}

.btn-text {
  font-size: 24rpx;
}

.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 500rpx;
}

.empty-image {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
  margin-bottom: 40rpx;
}

.empty-btn {
  width: 200rpx;
  height: 60rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-btn .btn-text {
  font-size: 28rpx;
  color: #ffffff;
}

.bottom-tip {
  text-align: center;
  padding: 40rpx 0;
}

.tip-text {
  font-size: 24rpx;
  color: #999999;
}

/* 响应式适配 */
@media screen and (max-width: 375px) {
  .nav-title {
    font-size: 32rpx;
  }
  
  .tab-text {
    font-size: 26rpx;
  }
  
  .order-no {
    font-size: 26rpx;
  }
  
  .item-name, .doctor-name {
    font-size: 26rpx;
  }
}
</style>