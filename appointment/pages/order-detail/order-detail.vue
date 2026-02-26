<template>
  <view class="order-detail-container">
 

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 订单详情内容 -->
    <view v-else class="order-detail-content">
      <!-- 订单状态 -->
      <view class="status-card">
        <view class="status-icon" :class="getStatusClass(orderInfo.status)">
          <text class="iconfont" :class="getStatusIcon(orderInfo.status)"></text>
        </view>
        <view class="status-info">
          <text class="status-title">{{ getStatusTitle(orderInfo.status) }}</text>
          <text class="status-desc">{{ getStatusDesc(orderInfo.status) }}</text>
        </view>
      </view>



      <!-- 收货地址 -->
      <view class="address-card">
        <view class="card-header">
          <text class="card-title">收货地址</text>
        </view>
        <view class="address-info">
          <view class="address-contact">
            <text class="contact-name">{{ orderInfo.receiverName || '' }}</text>
            <text class="contact-phone">{{ orderInfo.receiverPhone || '' }}</text>
          </view>
          <text class="address-detail">{{ orderInfo.receiverAddress || '' }}</text>
        </view>
      </view>

      <!-- 商品信息 -->
      <view class="goods-card">
        <view class="card-header">
          <text class="card-title">商品信息</text>
        </view>
        <view class="goods-list">
          <view v-for="item in orderInfo.items" :key="item?.id" class="goods-item">
            <image :src="getImgUrl(item?.image)" class="goods-image"></image>
            <view class="goods-info">
              <text class="goods-name">{{ item?.name || '' }}</text>
              <text class="goods-spec">{{ item?.specification || '' }}</text>
              <view class="goods-bottom">
                <text class="goods-price">¥{{ item?.price || '0.00' }}</text>
                <text class="goods-quantity">x{{ item?.quantity || 0 }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 费用明细 -->
      <view class="cost-card">
        <view class="card-header">
          <text class="card-title">费用明细</text>
        </view>
        <view class="cost-list">
          <view class="cost-item">
            <text class="cost-label">商品总价</text>
            <text class="cost-value">¥{{ orderInfo.totalAmount || '0.00' }}</text>
          </view>
          <view class="cost-item total">
            <text class="cost-label">实付金额</text>
            <text class="cost-value">¥{{ orderInfo.actualAmount || '0.00' }}</text>
          </view>
        </view>
      </view>

      <!-- 订单信息 -->
      <view class="order-info-card">
        <view class="card-header">
          <text class="card-title">订单信息</text>
        </view>
        <view class="info-list">
          <view class="info-item">
            <text class="info-label">订单号</text>
            <view class="info-value-row">
              <text class="info-value">{{ orderInfo.orderNo || '' }}</text>
              <text class="copy-btn" @click="copyOrderNo">复制</text>
            </view>
          </view>
          <view class="info-item">
            <text class="info-label">下单时间</text>
            <text class="info-value">{{ formatTime(orderInfo.createTime) }}</text>
          </view>
          <view v-if="orderInfo.paymentTime" class="info-item">
            <text class="info-label">支付时间</text>
            <text class="info-value">{{ formatTime(orderInfo.paymentTime) }}</text>
          </view>
          <view v-if="orderInfo.shippingTime" class="info-item">
            <text class="info-label">发货时间</text>
            <text class="info-value">{{ formatTime(orderInfo.shippingTime) }}</text>
          </view>
          <view v-if="orderInfo.deliveryTime" class="info-item">
            <text class="info-label">收货时间</text>
            <text class="info-value">{{ formatTime(orderInfo.deliveryTime) }}</text>
          </view>
        </view>
      </view>

      
    </view>

    <!-- 底部操作 -->
    <view v-if="!loading" class="action-footer">
      <view class="action-buttons">
       
        <view v-if="orderInfo.status === 3" class="action-btn confirm" @click="confirmReceive">
          <text class="btn-text">确认收货</text>
        </view>
       
       
      </view>
    </view>
  </view>
</template>

<script>
import { getImgUrl } from '@/utils/utils.js'
import { orderAPI } from '@/utils/api.js'

export default {
  data() {
    return {
      loading: true,
      orderId: '',
      orderInfo: {
        orderNo: '',
        status: '',
        totalAmount: '0.00',
        actualAmount: '0.00',
        receiverName: '',
        receiverPhone: '',
        receiverAddress: '',
        createTime: '',
        paymentTime: '',
        shippingTime: '',
        deliveryTime: '',
        items: []
      }
    }
  },
  
  onLoad(options) {
    this.orderId = options.orderId
    this.loadOrderDetail()
  },
  
  methods: {
    // 获取图片URL
    getImgUrl,
    
    async loadOrderDetail() {
      try {
        this.loading = true
        const response = await orderAPI.getById(this.orderId)
        this.orderInfo = response.data
        console.log('订单详情信息',response)
      } catch (error) {
        console.error('加载订单详情失败:', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    
    getStatusClass(status) {
      // 后端状态：1-待付款，2-待发货，3-待收货，4-已完成，5-已评价
      return {
        'pending': status === 1,
        'paid': status === 2,
        'shipped': status === 3,
        'delivered': status === 3,
        'completed': status === 4 || status === 5,
        'cancelled': status === 6
      }
    },
    
    getStatusIcon(status) {
      const iconMap = {
        1: 'icon-clock',      // 待付款
        2: 'icon-check',      // 待发货
        3: 'icon-truck',      // 待收货
        4: 'icon-check-circle', // 已完成
        5: 'icon-check-circle', // 已评价
        6: 'icon-close-circle'  // 已取消
      }
      return iconMap[status] || 'icon-info'
    },
    
    getStatusTitle(status) {
      const titleMap = {
        1: '等待付款',
        2: '等待发货',
        3: '等待收货',
        4: '交易完成',
        5: '已评价',
        6: '订单已取消'
      }
      return titleMap[status] || '未知状态'
    },
    
    getStatusDesc(status) {
      const descMap = {
        1: '请尽快完成支付，超时订单将自动取消',
        2: '商家正在准备您的商品，请耐心等待',
        3: '商品正在配送中，请注意查收',
        4: '感谢您的购买，欢迎再次光临',
        5: '感谢您的评价，欢迎再次光临',
        6: '订单已取消，如有疑问请联系客服'
      }
      return descMap[status] || ''
    },
    
    formatTime(timestamp) {
      if (!timestamp) return ''
      const date = new Date(timestamp)
      return date.toLocaleString()
    },
    
    copyOrderNo() {
      uni.setClipboardData({
        data: this.orderInfo.orderNo,
        success: () => {
          uni.showToast({
            title: '订单号已复制',
            icon: 'success'
          })
        }
      })
    },
    
    contactService() {
      uni.navigateTo({
        url: '/pages/customer-service/customer-service'
      })
    },
    
    async cancelOrder() {
      const result = await uni.showModal({
        title: '确认取消',
        content: '确定要取消这个订单吗？',
        confirmText: '确认取消',
        cancelText: '再想想'
      })
      
      if (!result.confirm) return
      
      try {
        await this.$api.cancelOrder(this.orderId)
        uni.showToast({
          title: '订单已取消',
          icon: 'success'
        })
        this.loadOrderDetail()
      } catch (error) {
        console.error('取消订单失败:', error)
        uni.showToast({
          title: error.message || '取消失败',
          icon: 'none'
        })
      }
    },
    
    payOrder() {
      uni.navigateTo({
        url: '/pages/payment/payment?orderId=' + this.orderId
      })
    },
    
    async remindDelivery() {
      try {
        await this.$api.remindDelivery(this.orderId)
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
        await orderAPI.update({ id: this.orderId, status: 4 }) // 4表示已完成
        uni.showToast({
          title: '确认收货成功',
          icon: 'success'
        })
        this.loadOrderDetail()
      } catch (error) {
        console.error('确认收货失败:', error)
        uni.showToast({
          title: error.message || '操作失败',
          icon: 'none'
        })
      }
    },

    
    
    reviewOrder() {
      uni.navigateTo({
        url: '/pages/order-review/order-review?orderId=' + this.orderId
      })
    },
    
    rebuyOrder() {
      // 将商品添加到购物车
      const items = this.orderInfo.items.map(item => ({
        id: item.medicineId,
        quantity: item.quantity
      }))
      
      uni.navigateTo({
        url: '/pages/cart/cart?rebuy=' + JSON.stringify(items)
      })
    },
    
    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style scoped>
.order-detail-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 120rpx;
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

.order-detail-content {
  padding: 20rpx;
}

.status-card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 40rpx 30rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.1);
}

.status-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 30rpx;
}

.status-icon.pending {
  background: #fff3e0;
}

.status-icon.pending .iconfont {
  font-size: 40rpx;
  color: #f57c00;
}

.status-icon.paid {
  background: #e3f2fd;
}

.status-icon.paid .iconfont {
  font-size: 40rpx;
  color: #1976d2;
}

.status-icon.shipped {
  background: #e8f5e8;
}

.status-icon.shipped .iconfont {
  font-size: 40rpx;
  color: #388e3c;
}

.status-icon.delivered {
  background: #e8f5e8;
}

.status-icon.delivered .iconfont {
  font-size: 40rpx;
  color: #388e3c;
}

.status-icon.completed {
  background: #f3e5f5;
}

.status-icon.completed .iconfont {
  font-size: 40rpx;
  color: #7b1fa2;
}

.status-icon.cancelled {
  background: #ffebee;
}

.status-icon.cancelled .iconfont {
  font-size: 40rpx;
  color: #d32f2f;
}

.status-info {
  flex: 1;
}

.status-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  display: block;
  margin-bottom: 10rpx;
}

.status-desc {
  font-size: 26rpx;
  color: #666666;
  line-height: 1.5;
}

.address-card, .goods-card, .cost-card, .order-info-card, .service-card {
  background: #ffffff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.1);
}

.card-header {
  padding: 30rpx 30rpx 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
}





.address-info {
  padding: 30rpx;
}

.address-contact {
  display: flex;
  align-items: center;
  margin-bottom: 15rpx;
}

.contact-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  margin-right: 30rpx;
}

.contact-phone {
  font-size: 28rpx;
  color: #666666;
}

.address-detail {
  font-size: 28rpx;
  color: #666666;
  line-height: 1.5;
}

.goods-list {
  padding: 30rpx;
}

.goods-item {
  display: flex;
  align-items: center;
  margin-bottom: 30rpx;
}

.goods-item:last-child {
  margin-bottom: 0;
}

.goods-image {
  width: 100rpx;
  height: 100rpx;
  border-radius: 8rpx;
  margin-right: 20rpx;
}

.goods-info {
  flex: 1;
}

.goods-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  display: block;
  margin-bottom: 8rpx;
}

.goods-spec {
  font-size: 24rpx;
  color: #999999;
  display: block;
  margin-bottom: 12rpx;
}

.goods-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.goods-price {
  font-size: 30rpx;
  font-weight: 600;
  color: #ff6b6b;
}

.goods-quantity {
  font-size: 26rpx;
  color: #666666;
}

.cost-list {
  padding: 30rpx;
}

.cost-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.cost-item:last-child {
  margin-bottom: 0;
}

.cost-item.total {
  padding-top: 20rpx;
  border-top: 1rpx solid #f0f0f0;
  margin-top: 10rpx;
}

.cost-label {
  font-size: 28rpx;
  color: #666666;
}

.cost-value {
  font-size: 28rpx;
  color: #333333;
}

.cost-item.discount .cost-value {
  color: #ff6b6b;
}

.cost-item.total .cost-label,
.cost-item.total .cost-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.info-list {
  padding: 30rpx;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-label {
  font-size: 28rpx;
  color: #666666;
  width: 160rpx;
}

.info-value {
  font-size: 28rpx;
  color: #333333;
  flex: 1;
  text-align: right;
}

.info-value-row {
  display: flex;
  align-items: center;
  flex: 1;
  justify-content: flex-end;
}

.copy-btn {
  font-size: 24rpx;
  color: #667eea;
  margin-left: 20rpx;
  padding: 8rpx 16rpx;
  background: #f8f9ff;
  border-radius: 20rpx;
}

.service-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
}

.service-left {
  display: flex;
  align-items: center;
}

.service-left .iconfont {
  font-size: 36rpx;
  color: #667eea;
  margin-right: 20rpx;
}

.service-text {
  font-size: 30rpx;
  color: #333333;
}

.service-item .icon-arrow-right {
  font-size: 24rpx;
  color: #999999;
}

.action-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.action-btn.cancel {
  background: #ffffff;
  border: 2rpx solid #ddd;
  color: #666666;
}

.action-btn.pay {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%);
  color: #ffffff;
}

.action-btn.remind {
  background: #ffffff;
  border: 2rpx solid #667eea;
  color: #667eea;
}

.action-btn.confirm {
  background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%);
  color: #ffffff;
}

.action-btn.review {
  background: #ffffff;
  border: 2rpx solid #ff9800;
  color: #ff9800;
}

.action-btn.rebuy {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.btn-text {
  font-size: 28rpx;
  font-weight: 600;
}

.action-btn:active {
  transform: scale(0.98);
}

/* 响应式适配 */
@media screen and (max-width: 375px) {
  .nav-title {
    font-size: 32rpx;
  }
  
  .status-title {
    font-size: 30rpx;
  }
  
  .card-title {
    font-size: 28rpx;
  }
  
  .goods-name {
    font-size: 26rpx;
  }
}
</style>