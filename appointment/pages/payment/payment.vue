<template>
  <view class="payment-container">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="nav-bar">
        <view class="nav-left" @click="goBack">
          <text class="iconfont icon-arrow-left"></text>
        </view>
        <view class="nav-title">支付订单</view>
        <view class="nav-right"></view>
      </view>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <view class="loading-spinner"></view>
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 支付内容 -->
    <view v-else class="payment-content">
      <!-- 订单信息 -->
      <view class="order-info">
        <view class="section-title">
          <text class="title-text">订单信息</text>
        </view>
        <view class="order-card">
          <view class="order-header">
            <text class="order-no">订单号：{{ orderInfo.orderNo }}</text>
            <text class="order-time">{{ formatTime(orderInfo.createTime) }}</text>
          </view>
          <view class="order-type">
            <text class="type-label">订单类型：</text>
            <text class="type-value">{{ getOrderTypeText(orderInfo.type) }}</text>
          </view>
          <view v-if="orderInfo.type === 'appointment'" class="appointment-info">
            <view class="info-row">
              <text class="label">科室：</text>
              <text class="value">{{ orderInfo.departmentName }}</text>
            </view>
            <view class="info-row">
              <text class="label">医生：</text>
              <text class="value">{{ orderInfo.doctorName }}</text>
            </view>
            <view class="info-row">
              <text class="label">时间：</text>
              <text class="value">{{ orderInfo.appointmentDate }} {{ orderInfo.appointmentTime }}</text>
            </view>
          </view>
          <view v-else-if="orderInfo.type === 'medicine'" class="medicine-info">
            <view v-for="item in orderInfo.items" :key="item.id" class="medicine-item">
              <image :src="getImgUrl(item.image, '/static/medicine-placeholder.png')" class="medicine-image"></image>
              <view class="medicine-details">
                <text class="medicine-name">{{ item.name }}</text>
                <text class="medicine-spec">{{ item.specification }}</text>
                <view class="quantity-price">
                  <text class="quantity">x{{ item.quantity }}</text>
                  <text class="price">¥{{ item.price }}</text>
                </view>
              </view>
            </view>
          </view>
          <view v-else-if="orderInfo.type === 'consultation'" class="consultation-info">
            <view class="info-row">
              <text class="label">医生：</text>
              <text class="value">{{ orderInfo.doctorName }}</text>
            </view>
            <view class="info-row">
              <text class="label">科室：</text>
              <text class="value">{{ orderInfo.departmentName }}</text>
            </view>
            <view class="info-row">
              <text class="label">问诊类型：</text>
              <text class="value">图文问诊</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 支付方式 -->
      <view class="payment-methods">
        <view class="section-title">
          <text class="title-text">支付方式</text>
        </view>
        <view class="method-list">
          <view 
            v-for="method in paymentMethods" 
            :key="method.id"
            class="method-item"
            :class="{ active: selectedMethod === method.id }"
            @click="selectPaymentMethod(method.id)"
          >
            <view class="method-left">
              <image :src="method.icon" class="method-icon"></image>
              <view class="method-info">
                <text class="method-name">{{ method.name }}</text>
                <text class="method-desc">{{ method.description }}</text>
              </view>
            </view>
            <view class="method-right">
              <view class="radio" :class="{ checked: selectedMethod === method.id }">
                <text v-if="selectedMethod === method.id" class="iconfont icon-check"></text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 优惠券 -->
      <view class="coupon-section">
        <view class="coupon-item" @click="selectCoupon">
          <view class="coupon-left">
            <text class="iconfont icon-coupon"></text>
            <text class="coupon-text">优惠券</text>
          </view>
          <view class="coupon-right">
            <text v-if="selectedCoupon" class="coupon-value">-¥{{ selectedCoupon.amount }}</text>
            <text v-else class="coupon-placeholder">选择优惠券</text>
            <text class="iconfont icon-arrow-right"></text>
          </view>
        </view>
      </view>

      <!-- 费用明细 -->
      <view class="cost-detail">
        <view class="section-title">
          <text class="title-text">费用明细</text>
        </view>
        <view class="cost-list">
          <view class="cost-item">
            <text class="cost-label">商品金额</text>
            <text class="cost-value">¥{{ orderInfo.originalAmount }}</text>
          </view>
          <view v-if="orderInfo.deliveryFee > 0" class="cost-item">
            <text class="cost-label">配送费</text>
            <text class="cost-value">¥{{ orderInfo.deliveryFee }}</text>
          </view>
          <view v-if="selectedCoupon" class="cost-item discount">
            <text class="cost-label">优惠券</text>
            <text class="cost-value">-¥{{ selectedCoupon.amount }}</text>
          </view>
          <view class="cost-item total">
            <text class="cost-label">实付金额</text>
            <text class="cost-value">¥{{ finalAmount }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部支付栏 -->
    <view class="payment-footer">
      <view class="payment-info">
        <text class="payment-label">实付金额</text>
        <text class="payment-amount">¥{{ finalAmount }}</text>
      </view>
      <view class="payment-btn" :class="{ disabled: !selectedMethod || paying }" @click="submitPayment">
        <text class="btn-text">{{ paying ? '支付中...' : '立即支付' }}</text>
      </view>
    </view>

    <!-- 支付密码弹窗 -->
    <view v-if="showPasswordModal" class="password-modal" @click="closePasswordModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">输入支付密码</text>
          <text class="iconfont icon-close" @click="closePasswordModal"></text>
        </view>
        <view class="modal-body">
          <text class="amount-text">支付金额：¥{{ finalAmount }}</text>
          <view class="password-input">
            <view 
              v-for="(item, index) in 6" 
              :key="index" 
              class="password-dot"
              :class="{ filled: password.length > index }"
            >
              <text v-if="password.length > index" class="dot">•</text>
            </view>
          </view>
          <text v-if="passwordError" class="error-text">{{ passwordError }}</text>
        </view>
        <view class="number-keyboard">
          <view class="keyboard-row" v-for="(row, rowIndex) in keyboard" :key="rowIndex">
            <view 
              v-for="key in row" 
              :key="key.value" 
              class="keyboard-key"
              :class="key.type"
              @click="handleKeyboard(key)"
            >
              <text v-if="key.type === 'delete'" class="iconfont icon-delete"></text>
              <text v-else class="key-text">{{ key.label }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getImgUrl } from '@/utils/utils.js'
import { orderAPI, paymentAPI } from '@/utils/api.js'

export default {
  data() {
    return {
      loading: true,
      paying: false,
      showPasswordModal: false,
      password: '',
      passwordError: '',
      orderId: '',
      orderInfo: {},
      selectedMethod: '',
      selectedCoupon: null,
      paymentMethods: [
        {
          id: 'wechat',
          name: '微信支付',
          description: '推荐使用微信支付',
          icon: '/static/images/wechat-pay.png'
        },
        {
          id: 'alipay',
          name: '支付宝',
          description: '支持花呗分期付款',
          icon: '/static/images/alipay.png'
        },
        {
          id: 'balance',
          name: '余额支付',
          description: '当前余额：¥128.50',
          icon: '/static/images/balance.png'
        }
      ],
      keyboard: [
        [{ value: '1', label: '1' }, { value: '2', label: '2' }, { value: '3', label: '3' }],
        [{ value: '4', label: '4' }, { value: '5', label: '5' }, { value: '6', label: '6' }],
        [{ value: '7', label: '7' }, { value: '8', label: '8' }, { value: '9', label: '9' }],
        [{ value: '', label: '' }, { value: '0', label: '0' }, { value: 'delete', label: '删除', type: 'delete' }]
      ]
    }
  },
  
  computed: {
    finalAmount() {
      let amount = parseFloat(this.orderInfo.originalAmount || 0)
      if (this.orderInfo.deliveryFee) {
        amount += parseFloat(this.orderInfo.deliveryFee)
      }
      if (this.selectedCoupon) {
        amount -= parseFloat(this.selectedCoupon.amount)
      }
      return amount.toFixed(2)
    }
  },
  
  onLoad(options) {
    this.orderId = options.orderId
    this.loadOrderInfo()
  },
  
  methods: {
    getImgUrl,
    
    async loadOrderInfo() {
      try {
        this.loading = true
        const response = await orderAPI.getById(this.orderId)
        this.orderInfo = response.data
        
        // 默认选择微信支付
        this.selectedMethod = 'wechat'
      } catch (error) {
        console.error('加载订单信息失败:', error)
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    },
    
    selectPaymentMethod(methodId) {
      this.selectedMethod = methodId
    },
    
    selectCoupon() {
      uni.navigateTo({
        url: '/pages/coupon-list/coupon-list?orderId=' + this.orderId
      })
    },
    
    getOrderTypeText(type) {
      const typeMap = {
        'appointment': '预约挂号',
        'medicine': '在线购药',
        'consultation': '在线问诊'
      }
      return typeMap[type] || '未知类型'
    },
    
    formatTime(timestamp) {
      const date = new Date(timestamp)
      return date.toLocaleString()
    },
    
    submitPayment() {
      if (!this.selectedMethod || this.paying) return
      
      if (this.selectedMethod === 'balance') {
        this.showPasswordModal = true
      } else {
        this.processPayment()
      }
    },
    
    async processPayment() {
      try {
        this.paying = true
        
        const paymentData = {
          orderId: this.orderId,
          paymentMethod: this.selectedMethod,
          amount: this.finalAmount,
          couponId: this.selectedCoupon?.id
        }
        
        if (this.selectedMethod === 'balance') {
          paymentData.password = this.password
        }
        
        const response = await paymentAPI.create(paymentData)
        
        if (this.selectedMethod === 'wechat') {
          // 调用微信支付
          await this.wechatPay(response.data)
        } else if (this.selectedMethod === 'alipay') {
          // 调用支付宝支付
          await this.alipay(response.data)
        } else {
          // 余额支付直接成功
          this.paymentSuccess()
        }
      } catch (error) {
        console.error('支付失败:', error)
        if (error.message.includes('密码')) {
          this.passwordError = '支付密码错误'
        } else {
          uni.showToast({
            title: error.message || '支付失败',
            icon: 'none'
          })
        }
      } finally {
        this.paying = false
      }
    },
    
    async wechatPay(paymentInfo) {
      return new Promise((resolve, reject) => {
        uni.requestPayment({
          provider: 'wxpay',
          timeStamp: paymentInfo.timeStamp,
          nonceStr: paymentInfo.nonceStr,
          package: paymentInfo.package,
          signType: paymentInfo.signType,
          paySign: paymentInfo.paySign,
          success: () => {
            this.paymentSuccess()
            resolve()
          },
          fail: (error) => {
            reject(new Error('微信支付失败'))
          }
        })
      })
    },
    
    async alipay(paymentInfo) {
      return new Promise((resolve, reject) => {
        uni.requestPayment({
          provider: 'alipay',
          orderInfo: paymentInfo.orderInfo,
          success: () => {
            this.paymentSuccess()
            resolve()
          },
          fail: (error) => {
            reject(new Error('支付宝支付失败'))
          }
        })
      })
    },
    
    paymentSuccess() {
      this.showPasswordModal = false
      uni.showToast({
        title: '支付成功',
        icon: 'success'
      })
      
      setTimeout(() => {
        uni.redirectTo({
          url: '/pages/payment-result/payment-result?orderId=' + this.orderId + '&status=success'
        })
      }, 1500)
    },
    
    handleKeyboard(key) {
      if (key.value === 'delete') {
        this.password = this.password.slice(0, -1)
        this.passwordError = ''
      } else if (key.value && this.password.length < 6) {
        this.password += key.value
        this.passwordError = ''
        
        if (this.password.length === 6) {
          setTimeout(() => {
            this.processPayment()
          }, 300)
        }
      }
    },
    
    closePasswordModal() {
      this.showPasswordModal = false
      this.password = ''
      this.passwordError = ''
    },
    
    goBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style scoped>
.payment-container {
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

.payment-content {
  padding: 20rpx;
}

.section-title {
  margin: 30rpx 0 20rpx;
}

.title-text {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.order-info {
  margin-bottom: 20rpx;
}

.order-card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.1);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.order-no {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
}

.order-time {
  font-size: 24rpx;
  color: #999999;
}

.order-type {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.type-label {
  font-size: 28rpx;
  color: #666666;
}

.type-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #667eea;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
}

.label {
  width: 120rpx;
  font-size: 28rpx;
  color: #666666;
}

.value {
  flex: 1;
  font-size: 28rpx;
  color: #333333;
}

.medicine-item {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.medicine-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.medicine-image {
  width: 80rpx;
  height: 80rpx;
  border-radius: 8rpx;
  margin-right: 20rpx;
}

.medicine-details {
  flex: 1;
}

.medicine-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  display: block;
  margin-bottom: 8rpx;
}

.medicine-spec {
  font-size: 24rpx;
  color: #999999;
  display: block;
  margin-bottom: 8rpx;
}

.quantity-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.quantity {
  font-size: 24rpx;
  color: #666666;
}

.price {
  font-size: 28rpx;
  font-weight: 600;
  color: #ff6b6b;
}

.payment-methods {
  margin-bottom: 20rpx;
}

.method-list {
  background: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.1);
}

.method-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
  transition: background-color 0.3s;
}

.method-item:last-child {
  border-bottom: none;
}

.method-item.active {
  background-color: #f8f9ff;
}

.method-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.method-icon {
  width: 60rpx;
  height: 60rpx;
  margin-right: 20rpx;
}

.method-info {
  flex: 1;
}

.method-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  display: block;
  margin-bottom: 8rpx;
}

.method-desc {
  font-size: 24rpx;
  color: #999999;
}

.method-right {
  margin-left: 20rpx;
}

.radio {
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.radio.checked {
  border-color: #667eea;
  background-color: #667eea;
}

.radio .iconfont {
  font-size: 24rpx;
  color: #ffffff;
}

.coupon-section {
  margin-bottom: 20rpx;
}

.coupon-item {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.1);
}

.coupon-left {
  display: flex;
  align-items: center;
}

.coupon-left .iconfont {
  font-size: 36rpx;
  color: #ff6b6b;
  margin-right: 20rpx;
}

.coupon-text {
  font-size: 30rpx;
  color: #333333;
}

.coupon-right {
  display: flex;
  align-items: center;
}

.coupon-value {
  font-size: 28rpx;
  font-weight: 600;
  color: #ff6b6b;
  margin-right: 10rpx;
}

.coupon-placeholder {
  font-size: 28rpx;
  color: #999999;
  margin-right: 10rpx;
}

.coupon-right .iconfont {
  font-size: 24rpx;
  color: #999999;
}

.cost-detail {
  margin-bottom: 20rpx;
}

.cost-list {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.1);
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

.payment-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  padding: 20rpx 30rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.payment-info {
  flex: 1;
}

.payment-label {
  font-size: 24rpx;
  color: #666666;
  display: block;
  margin-bottom: 8rpx;
}

.payment-amount {
  font-size: 36rpx;
  font-weight: 600;
  color: #ff6b6b;
}

.payment-btn {
  width: 240rpx;
  height: 80rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 30rpx;
  transition: opacity 0.3s;
}

.payment-btn.disabled {
  opacity: 0.5;
}

.btn-text {
  font-size: 30rpx;
  font-weight: 600;
  color: #ffffff;
}

.password-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.modal-content {
  width: 100%;
  background: #ffffff;
  border-radius: 24rpx 24rpx 0 0;
  padding-bottom: env(safe-area-inset-bottom);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.modal-header .iconfont {
  font-size: 36rpx;
  color: #999999;
}

.modal-body {
  padding: 40rpx 30rpx;
  text-align: center;
}

.amount-text {
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 40rpx;
}

.password-input {
  display: flex;
  justify-content: center;
  margin-bottom: 20rpx;
}

.password-dot {
  width: 60rpx;
  height: 60rpx;
  border: 2rpx solid #ddd;
  border-radius: 8rpx;
  margin: 0 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.3s;
}

.password-dot.filled {
  border-color: #667eea;
}

.dot {
  font-size: 40rpx;
  color: #333333;
}

.error-text {
  font-size: 24rpx;
  color: #ff6b6b;
  margin-top: 20rpx;
}

.number-keyboard {
  padding: 20rpx;
}

.keyboard-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.keyboard-row:last-child {
  margin-bottom: 0;
}

.keyboard-key {
  width: 200rpx;
  height: 100rpx;
  background: #f8f9fa;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.keyboard-key:active {
  background-color: #e9ecef;
}

.keyboard-key.delete {
  background: #ffffff;
  border: 1rpx solid #ddd;
}

.key-text {
  font-size: 36rpx;
  font-weight: 600;
  color: #333333;
}

.keyboard-key .iconfont {
  font-size: 32rpx;
  color: #666666;
}

/* 响应式适配 */
@media screen and (max-width: 375px) {
  .nav-title {
    font-size: 32rpx;
  }
  
  .title-text {
    font-size: 30rpx;
  }
  
  .method-name {
    font-size: 28rpx;
  }
  
  .payment-amount {
    font-size: 32rpx;
  }
}
</style>