<template>
  <view class="payment-result-container">
    

    <!-- 支付结果 -->
    <view class="result-content">
      <!-- 成功状态 -->
      <view v-if="status === 'success'" class="result-success">
        <view class="success-icon">
          <text class="iconfont icon-check-circle"></text>
        </view>
        <text class="result-title">支付成功</text>
        <text class="result-desc">您的订单已支付成功，请耐心等待</text>
        <view class="amount-info">
          <text class="amount-label">支付金额</text>
          <text class="amount-value">¥{{ orderInfo.totalAmount }}</text>
        </view>
      </view>

      <!-- 失败状态 -->
      <view v-else class="result-fail">
        <view class="fail-icon">
          <text class="iconfont icon-close-circle"></text>
        </view>
        <text class="result-title">支付失败</text>
        <text class="result-desc">{{ failReason || '支付过程中出现问题，请重试' }}</text>
        <view class="amount-info">
          <text class="amount-label">订单金额</text>
          <text class="amount-value">¥ {{ orderInfo.totalAmount }}</text>
        </view>
      </view>

      <!-- 订单信息 -->
      <view class="order-info">
        <view class="info-item">
          <text class="info-label">订单号</text>
          <text class="info-value">{{ orderInfo.orderNo }}</text>
        </view>
        
        <view class="info-item">
          <text class="info-label">支付时间</text>
          <text class="info-value">{{ formatTime(orderInfo.createTime) }}</text>
        </view>
        
      </view>

      <!-- 温馨提示 -->
      <view class="tips-section">
        <view class="tips-title">
          <text class="iconfont icon-info"></text>
          <text class="title-text">温馨提示</text>
        </view>
        <view class="tips-content">
          <view v-if="status === 'success'" class="tip-list">
            <text v-if="orderInfo.type === 'appointment'" class="tip-item">• 请按预约时间提前30分钟到院就诊</text>
            <text v-if="orderInfo.type === 'appointment'" class="tip-item">• 就诊时请携带身份证和就诊卡</text>
            <text v-if="orderInfo.type === 'medicine'" class="tip-item">• 药品将在1-2个工作日内配送</text>
            <text v-if="orderInfo.type === 'medicine'" class="tip-item">• 请保持手机畅通，配送员会提前联系</text>
            <text v-if="orderInfo.type === 'consultation'" class="tip-item">• 医生将在24小时内回复您的问诊</text>
            <text v-if="orderInfo.type === 'consultation'" class="tip-item">• 可在问诊记录中查看医生回复</text>
            <text class="tip-item">• 如有疑问，请联系客服：400-123-4567</text>
          </view>
          <view v-else class="tip-list">
            <text class="tip-item">• 支付失败不会扣除您的费用</text>
            <text class="tip-item">• 可重新选择支付方式进行支付</text>
            <text class="tip-item">• 如有疑问，请联系客服：400-123-4567</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部操作 -->
    <view class="action-footer">
      <view v-if="status === 'success'" class="success-actions">
        <view class="action-btn secondary" @click="viewOrder">
          <text class="btn-text">查看订单</text>
        </view>
        <view class="action-btn primary" @click="goHome">
          <text class="btn-text">返回首页</text>
        </view>
      </view>
      <view v-else class="fail-actions">
        <view class="action-btn secondary" @click="retryPayment">
          <text class="btn-text">重新支付</text>
        </view>
        <view class="action-btn primary" @click="goHome">
          <text class="btn-text">返回首页</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { orderAPI } from '@/utils/api.js'

export default {
  data() {
    return {
      status: 'success', // success | fail
      orderId: '',
      failReason: '',
      orderInfo: {
        orderNo: '',
        type: '',
        payAmount: '0.00',
        payTime: '',
        paymentMethod: ''
      }
    }
  },
  
  onLoad(options) {
    this.status = options.status || 'success'
    this.orderId = options.orderId
    this.failReason = options.reason || ''
    this.loadOrderInfo()
  },
  
  methods: {
    async loadOrderInfo() {
      try {
        const response = await orderAPI.getById(this.orderId)
        console.log('订单信息',response)
        this.orderInfo = response.data
      } catch (error) {
        console.error('加载订单信息失败:', error)
      }
    },
    
    getOrderTypeText(type) {
      const typeMap = {
        'appointment': '预约挂号',
        'medicine': '在线购药',
        'consultation': '在线问诊'
      }
      return typeMap[type] || '未知类型'
    },
    
    getPaymentMethodText(method) {
      const methodMap = {
        'wechat': '微信支付',
        'alipay': '支付宝',
        'balance': '余额支付'
      }
      return methodMap[method] || '未知方式'
    },
    
    formatTime(timestamp) {
      if (!timestamp) return ''
      const date = new Date(timestamp)
      return date.toLocaleString()
    },
    
    viewOrder() {
      let url = ''
      let isTabBar = false
      
      switch (this.orderInfo.type) {
        case 'appointment':
          url = '/pages/appointment-list/appointment-list'
          break
        case 'medicine':
          url = '/pages/order-list/order-list'
          break
        case 'consultation':
          url = '/pages/consultation-history/consultation-history'
          break
        default:
          url = '/pages/index/index'
          isTabBar = true
      }
      
      if (isTabBar) {
        // 清除页面堆栈并跳转到tabBar页面
        uni.reLaunch({
          url: url
        })
      } else {
        // 清除页面堆栈并跳转到普通页面
        uni.reLaunch({
          url: url
        })
      }
    },
    
    retryPayment() {
      // 重新支付不清除堆栈，保持当前页面在堆栈中
      uni.navigateTo({
        url: '/pages/payment/payment?orderId=' + this.orderId
      })
    },
    
    goHome() {
      // 清除页面堆栈并跳转到首页
      uni.reLaunch({
        url: '/pages/index/index'
      })
    }
  }
}
</script>

<style scoped>
.payment-result-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding-bottom: 120rpx;
}

.header {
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

.result-content {
  padding: 60rpx 30rpx 30rpx;
}

.result-success, .result-fail {
  text-align: center;
  margin-bottom: 60rpx;
}

.success-icon, .fail-icon {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 30rpx;
}

.success-icon {
  background: rgba(76, 175, 80, 0.2);
}

.success-icon .iconfont {
  font-size: 80rpx;
  color: #4caf50;
}

.fail-icon {
  background: rgba(244, 67, 54, 0.2);
}

.fail-icon .iconfont {
  font-size: 80rpx;
  color: #f44336;
}

.result-title {
  font-size: 40rpx;
  font-weight: 600;
  color: #ffffff;
  display: block;
  margin-bottom: 20rpx;
}

.result-desc {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
  display: block;
  margin-bottom: 40rpx;
  line-height: 1.5;
}

.amount-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.amount-label {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 10rpx;
}

.amount-value {
  font-size: 48rpx;
  font-weight: 600;
  color: #ffffff;
}

.order-info {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  backdrop-filter: blur(10rpx);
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
}

.info-value {
  font-size: 28rpx;
  color: #333333;
  font-weight: 500;
  max-width: 400rpx;
  text-align: right;
}

.tips-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16rpx;
  padding: 30rpx;
  backdrop-filter: blur(10rpx);
}

.tips-title {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.tips-title .iconfont {
  font-size: 32rpx;
  color: #667eea;
  margin-right: 10rpx;
}

.title-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
}

.tip-list {
  display: flex;
  flex-direction: column;
}

.tip-item {
  font-size: 26rpx;
  color: #666666;
  line-height: 1.6;
  margin-bottom: 12rpx;
}

.tip-item:last-child {
  margin-bottom: 0;
}

.action-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(255, 255, 255, 0.95);
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  backdrop-filter: blur(10rpx);
  border-top: 1rpx solid rgba(255, 255, 255, 0.3);
}

.success-actions, .fail-actions {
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

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.8);
  border: 2rpx solid #667eea;
}

.action-btn.secondary .btn-text {
  color: #667eea;
}

.action-btn.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.action-btn.primary .btn-text {
  color: #ffffff;
}

.btn-text {
  font-size: 30rpx;
  font-weight: 600;
}

.action-btn:active {
  transform: scale(0.98);
}

/* 响应式适配 */
@media screen and (max-width: 375px) {
  .result-title {
    font-size: 36rpx;
  }
  
  .amount-value {
    font-size: 42rpx;
  }
  
  .info-label, .info-value {
    font-size: 26rpx;
  }
  
  .tip-item {
    font-size: 24rpx;
  }
}
</style>