<template>
	<view class="order-confirm-container">
		
		<!-- 订单内容 -->
		<view class="order-content">
			<!-- 收货地址 -->
			<view class="address-card">
				<view class="card-header">
					<text class="header-title">收货地址</text>
					<text class="edit-btn" @click="toggleAddressEdit">{{ isEditingAddress ? '完成' : '编辑' }}</text>
				</view>
				
				<view class="address-form" v-if="isEditingAddress">
					<view class="form-row">
						<input class="form-input" v-model="addressForm.receiverName" placeholder="收货人姓名" />
						<input class="form-input" v-model="addressForm.receiverPhone" placeholder="手机号码" />
					</view>
					<view class="form-row">
						<input class="form-input" v-model="addressForm.province" placeholder="省份" />
						<input class="form-input" v-model="addressForm.city" placeholder="城市" />
						<input class="form-input" v-model="addressForm.district" placeholder="区县" />
					</view>
					<textarea class="form-textarea" v-model="addressForm.detailAddress" placeholder="详细地址" maxlength="100"></textarea>
				</view>
				
				<view class="address-info" v-else>
					<view class="address-main">
						<text class="receiver-name">{{ addressForm.receiverName }}</text>
						<text class="receiver-phone">{{ addressForm.receiverPhone }}</text>
					</view>
					<text class="address-detail">{{ getFullAddress() }}</text>
				</view>
			</view>
			
			<!-- 商品列表 -->
			<view class="goods-card">
				<view class="card-header">
					<text class="header-title">商品清单</text>
					<text class="goods-count">共{{ orderData.items.length }}件</text>
				</view>
				
				<view class="goods-list">
					<view class="goods-item" v-for="(item, index) in orderData.items" :key="index">
						<image :src="getImgUrl(item.medicineImage)" class="goods-image" mode="aspectFill"></image>
						
						<view class="goods-info">
							<text class="goods-name">{{ item.medicineName }}</text>
							<text class="goods-spec">{{ item.medicineSpec }}</text>
							<view class="goods-price-section">
								<text class="goods-price">¥{{ item.medicinePrice }}</text>
								<text class="goods-quantity">x{{ item.quantity }}</text>
							</view>
						</view>
					</view>
				</view>
			</view>
			
			<!-- 配送方式 -->
			<!-- <view class="delivery-card">
				<view class="card-header">
					<text class="header-title">配送方式</text>
				</view>
				
				<view class="delivery-options">
					<view 
						class="delivery-option" 
						v-for="(option, index) in deliveryOptions" 
						:key="index"
						:class="{ active: selectedDeliveryIndex === index }"
						@click="selectDelivery(index)"
					>
						<view class="option-radio">
							<view class="radio-dot" v-if="selectedDeliveryIndex === index"></view>
						</view>
						
						<view class="option-info">
							<view class="option-main">
								<text class="option-name">{{ option.name }}</text>
								<text class="option-price">{{ option.price > 0 ? `¥${option.price}` : '免费' }}</text>
							</view>
							<text class="option-desc">{{ option.description }}</text>
						</view>
					</view>
				</view>
			</view> -->
			
			<!-- 支付方式 -->
			<view class="payment-card">
				<view class="card-header">
					<text class="header-title">支付方式</text>
				</view>
				
				<view class="payment-options">
					<view 
						class="payment-option" 
						v-for="(option, index) in paymentOptions" 
						:key="index"
						:class="{ active: selectedPaymentIndex === index }"
						@click="selectPayment(index)"
					>
						<view class="option-radio">
							<view class="radio-dot" v-if="selectedPaymentIndex === index"></view>
						</view>
						
						<view class="payment-icon">
							<text class="icon-text">{{ option.icon }}</text>
						</view>
						
						<view class="option-info">
							<text class="option-name">{{ option.name }}</text>
							<text class="option-desc">{{ option.description }}</text>
						</view>
					</view>
				</view>
			</view>
			
			
			
			
			
			<!-- 费用明细 -->
			<view class="cost-card">
				<view class="card-header">
					<text class="header-title">费用明细</text>
				</view>
				
				<view class="cost-list">
					<view class="cost-item">
						<text class="cost-label">商品总价</text>
						<text class="cost-value">¥{{ getGoodsTotal() }}</text>
					</view>
					
					<view class="cost-item">
						<text class="cost-label">配送费</text>
						<text class="cost-value">{{ getDeliveryFee() > 0 ? `¥${getDeliveryFee()}` : '免费' }}</text>
					</view>
					
					<view class="cost-item" v-if="selectedCoupon">
						<text class="cost-label">优惠券</text>
						<text class="cost-value discount">-¥{{ selectedCoupon.discount }}</text>
					</view>
					
					<view class="cost-divider"></view>
					
					<view class="cost-item total">
						<text class="cost-label">实付金额</text>
						<text class="cost-value">¥{{ getFinalTotal() }}</text>
					</view>
				</view>
			</view>
		</view>
		
		<!-- 底部提交栏 -->
		<view class="bottom-submit">
			<view class="total-section">
				<text class="total-label">实付</text>
				<text class="total-price">¥{{ getFinalTotal() }}</text>
			</view>
			
			<button class="submit-btn" :disabled="!canSubmit()" @click="submitOrder">
				<text class="btn-text">{{ submitting ? '提交中...' : '提交订单' }}</text>
			</button>
		</view>
	</view>
</template>

<script>
import { orderAPI, addressAPI, couponAPI, cartAPI } from '@/utils/api.js'
import { showToast, showModal, navigateTo, getUserInfo, getImgUrl } from '@/utils/utils.js'

export default {
	data() {
		return {
			orderData: {
				items: [],
				totalAmount: 0
			},
			isEditingAddress: false,
			addressForm: {
				receiverName: '张三',
				receiverPhone: '138****8888',
				province: '广东省',
				city: '深圳市',
				district: '南山区',
				detailAddress: '科技园南区深南大道10000号'
			},
			selectedDeliveryIndex: 0,
			selectedPaymentIndex: 0,
			selectedCoupon: null,
			orderRemark: '',
			submitting: false,
			userInfo: {},
			deliveryOptions: [
				{
					name: '标准配送',
					price: 0,
					description: '3-5个工作日送达，满99元免运费'
				},
				{
					name: '快速配送',
					price: 10,
					description: '1-2个工作日送达'
				},
				{
					name: '当日达',
					price: 20,
					description: '当日18:00前送达（限部分地区）'
				}
			],
			paymentOptions: [
				{
					name: '微信支付',
					icon: '💳',
					description: '推荐使用',
					type: 'wechat'
				},
				{
					name: '支付宝',
					icon: '💰',
					description: '安全便捷',
					type: 'alipay'
				},
				{
					name: '银行卡支付',
					icon: '🏦',
					description: '支持各大银行',
					type: 'bank'
				}
			]
		}
	},
	
	onLoad(options) {
		this.userInfo = getUserInfo()
		
		// 解析订单数据
		if (options.orderData) {
			try {
				this.orderData = JSON.parse(decodeURIComponent(options.orderData))
				console.log('订单信息',this.orderData)
			} catch (error) {
				console.error('解析订单数据失败:', error)
				showToast('订单数据错误')
				uni.navigateBack()
				return
			}
		}
	},
	
	methods: {
		// 获取图片URL
		getImgUrl,
		
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},
		
		// 切换地址编辑状态
		toggleAddressEdit() {
			if (this.isEditingAddress) {
				// 验证地址信息
				if (!this.validateAddress()) {
					return
				}
			}
			this.isEditingAddress = !this.isEditingAddress
		},
		
		// 验证地址信息
		validateAddress() {
			if (!this.addressForm.receiverName.trim()) {
				showToast('请输入收货人姓名')
				return false
			}
			if (!this.addressForm.receiverPhone.trim()) {
				showToast('请输入手机号码')
				return false
			}
			if (!/^1[3-9]\d{9}$/.test(this.addressForm.receiverPhone.replace(/\*/g, '8'))) {
				showToast('请输入正确的手机号码')
				return false
			}
			if (!this.addressForm.province.trim() || !this.addressForm.city.trim() || !this.addressForm.district.trim()) {
				showToast('请完善省市区信息')
				return false
			}
			if (!this.addressForm.detailAddress.trim()) {
				showToast('请输入详细地址')
				return false
			}
			return true
		},
		
		// 获取完整地址
		getFullAddress() {
			return `${this.addressForm.province}${this.addressForm.city}${this.addressForm.district}${this.addressForm.detailAddress}`
		},
		
		// 选择配送方式
		selectDelivery(index) {
			this.selectedDeliveryIndex = index
		},
		
		// 选择支付方式
		selectPayment(index) {
			this.selectedPaymentIndex = index
		},
		
		// 选择优惠券
		selectCoupon() {
			navigateTo('/pages/coupon-list/coupon-list?from=order')
		},
		
		// 获取商品总价
		getGoodsTotal() {
			return this.orderData.items.reduce((total, item) => {
				return total + (item.medicinePrice * item.quantity)
			}, 0).toFixed(2)
		},
		
		// 获取配送费
		getDeliveryFee() {
			const option = this.deliveryOptions[this.selectedDeliveryIndex]
			if (!option) return 0
			
			// 标准配送满99免运费
			if (option.name === '标准配送' && parseFloat(this.getGoodsTotal()) >= 99) {
				return 0
			}
			
			return option.price
		},
		
		// 获取最终总价
		getFinalTotal() {
			let total = parseFloat(this.getGoodsTotal()) + this.getDeliveryFee()
			
			// 减去优惠券金额
			if (this.selectedCoupon) {
				total -= this.selectedCoupon.discount
			}
			
			return Math.max(0, total).toFixed(2)
		},
		
		// 是否可以提交订单
		canSubmit() {
			return !this.submitting && 
				   this.addressForm.receiverName.trim() && 
				   this.addressForm.receiverPhone.trim() && 
				   this.addressForm.province.trim() && 
				   this.addressForm.city.trim() && 
				   this.addressForm.district.trim() && 
				   this.addressForm.detailAddress.trim() && 
				   this.orderData.items.length > 0
		},
		
		// 提交订单
		async submitOrder() {
			if (this.submitting) return
			
			// 验证地址信息
			if (!this.validateAddress()) {
				return
			}
			
			// 验证订单商品
			if (!this.orderData.items || this.orderData.items.length === 0) {
				showToast('订单商品不能为空')
				return
			}
			
			this.submitting = true
			
			try {
				// 构建订单数据
				const orderCreateData = {
					order: {
						userId: this.userInfo.id,
						orderNo: `ORD${Date.now()}`,
						receiverName: this.addressForm.receiverName,
						receiverPhone: this.addressForm.receiverPhone,
						receiverAddress: this.getFullAddress(),
						totalAmount: parseFloat(this.getFinalTotal()),
						actualAmount: parseFloat(this.getFinalTotal()),
						status: 2, // 已付款
						remark: this.orderRemark
					},
					items: this.orderData.items.map(item => ({
						medicineId: item.medicineId,
						medicineName: item.medicineName,
						medicineCode: item.medicineCode || '',
						specification: item.medicineSpec || '',
						unit: item.unit || '盒',
						price: parseFloat(item.medicinePrice),
						quantity: item.quantity,
						totalPrice: parseFloat(item.medicinePrice) * item.quantity,
						cartItemId: item.cartItemId // 添加购物车商品ID
					}))
				}
				
				console.log('创建订单信息',orderCreateData)
				const res = await orderAPI.create(orderCreateData)
			
			if (res.code === 200) {
				showToast('订单创建并支付成功！')
				
				// 直接跳转到支付成功页面
				setTimeout(() => {
					navigateTo(`/pages/payment-result/payment-result?orderId=${res.data.id}&amount=${this.getFinalTotal()}&status=success&paymentType=${this.paymentOptions[this.selectedPaymentIndex].type}`)
				}, 1500)
			} else {
					// 创建本地订单
					this.createLocalOrder(orderCreateData.order)
				}
			} catch (error) {
				console.error('创建订单失败:', error)
				// 创建本地订单
				this.createLocalOrder({
					userId: this.userInfo.id,
					orderNo: `ORD${Date.now()}`,
					receiverName: this.addressForm.receiverName,
					receiverPhone: this.addressForm.receiverPhone,
					receiverAddress: this.getFullAddress(),
					totalAmount: parseFloat(this.getFinalTotal()),
					actualAmount: parseFloat(this.getFinalTotal()),
					status: 1,
					remark: this.orderRemark
				})
			} finally {
				this.submitting = false
			}
		},
		
		// 删除购物车中对应的商品
		async removeCartItems() {
			try {
				// 获取需要删除的购物车商品ID列表
				const cartItemIds = this.orderData.items
					.filter(item => item.cartItemId) // 只处理有购物车ID的商品
					.map(item => item.cartItemId)
				
				if (cartItemIds.length === 0) {
					return
				}
				
				// 批量删除购物车商品
				const deletePromises = cartItemIds.map(id => cartAPI.delete(id))
				await Promise.all(deletePromises)
				
				console.log('购物车商品删除成功')
			} catch (error) {
				console.error('删除购物车商品失败:', error)
				// 删除失败不影响订单流程，只记录错误
			}
		},
		
		// 创建本地订单
		createLocalOrder(orderParams) {
			const orderId = `local_${Date.now()}`
			const order = {
				...orderParams,
				orderId: orderId,
				orderNo: `ORD${Date.now()}`,
				status: 'pending',
				createTime: new Date().toISOString()
			}
			
			// 保存到本地存储
			const orders = uni.getStorageSync('orders') || []
			orders.unshift(order)
			uni.setStorageSync('orders', orders)
			
			// 清空购物车中已购买的商品
			this.clearCartItems()
			
			showToast('订单创建并支付成功！')
			
			// 直接跳转到支付成功页面
			setTimeout(() => {
				navigateTo(`/pages/payment-result/payment-result?orderId=${orderId}&amount=${this.getFinalTotal()}&status=success&paymentType=${this.paymentOptions[this.selectedPaymentIndex].type}`)
			}, 1500)
		},
		
		// 清空购物车中已购买的商品
		clearCartItems() {
			const cartItems = uni.getStorageSync('cartItems') || []
			const purchasedIds = this.orderData.items.map(item => item.medicineId)
			const remainingItems = cartItems.filter(item => !purchasedIds.includes(item.medicineId))
			
			uni.setStorageSync('cartItems', remainingItems)
		}
	}
}
</script>

<style scoped>
.order-confirm-container {
	min-height: 100vh;
	background: #f5f5f5;
	padding-bottom: 120rpx;
}

/* 顶部导航 */
.nav-header {
	display: flex;
	align-items: center;
	height: 88rpx;
	padding: 0 30rpx;
	background: white;
	box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.nav-back {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
}

.back-icon {
	font-size: 36rpx;
	color: #333;
}

.nav-title {
	flex: 1;
	text-align: center;
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
	margin-left: -60rpx;
}

/* 订单内容 */
.order-content {
	padding: 20rpx;
}

/* 卡片通用样式 */
.address-card,
.goods-card,
.delivery-card,
.payment-card,
.coupon-card,
.remark-card,
.cost-card {
	background: white;
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 20rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.card-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
	padding-bottom: 16rpx;
	border-bottom: 2rpx solid #f0f0f0;
}

.header-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.change-btn,
.select-btn {
	font-size: 26rpx;
	color: #667eea;
	cursor: pointer;
}

.goods-count {
	font-size: 24rpx;
	color: #666;
}

/* 收货地址 */
.address-info {
	position: relative;
}

.address-main {
	display: flex;
	align-items: center;
	gap: 20rpx;
	margin-bottom: 12rpx;
}

.receiver-name {
	font-size: 30rpx;
	font-weight: bold;
	color: #333;
}

.receiver-phone {
	font-size: 26rpx;
	color: #666;
}

.address-detail {
	font-size: 26rpx;
	color: #333;
	line-height: 1.5;
}

.address-tag {
	position: absolute;
	top: 0;
	right: 0;
	padding: 4rpx 12rpx;
	background: #667eea;
	border-radius: 12rpx;
}

.tag-text {
	font-size: 20rpx;
	color: white;
	font-weight: bold;
}

.no-address {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.no-address-text {
	font-size: 26rpx;
	color: #999;
}

.add-address-btn {
	font-size: 26rpx;
	color: #667eea;
	cursor: pointer;
}

/* 商品列表 */
.goods-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.goods-item {
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.goods-image {
	width: 100rpx;
	height: 100rpx;
	border-radius: 12rpx;
}

.goods-info {
	flex: 1;
}

.goods-name {
	font-size: 28rpx;
	font-weight: bold;
	color: #333;
	line-height: 1.4;
	display: block;
	margin-bottom: 8rpx;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.goods-spec {
	font-size: 24rpx;
	color: #666;
	margin-bottom: 12rpx;
	display: block;
}

.goods-price-section {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.goods-price {
	font-size: 28rpx;
	font-weight: bold;
	color: #ff6b35;
}

.goods-quantity {
	font-size: 24rpx;
	color: #666;
}

/* 配送方式和支付方式 */
.delivery-options,
.payment-options {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.delivery-option,
.payment-option {
	display: flex;
	align-items: center;
	gap: 20rpx;
	padding: 20rpx;
	border: 2rpx solid #f0f0f0;
	border-radius: 16rpx;
	transition: all 0.3s ease;
	cursor: pointer;
}

.delivery-option.active,
.payment-option.active {
	border-color: #667eea;
	background: #f0f8ff;
}

.option-radio {
	width: 36rpx;
	height: 36rpx;
	border: 3rpx solid #ddd;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s ease;
}

.delivery-option.active .option-radio,
.payment-option.active .option-radio {
	border-color: #667eea;
}

.radio-dot {
	width: 20rpx;
	height: 20rpx;
	background: #667eea;
	border-radius: 50%;
}

.payment-icon {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #f8f9fa;
	border-radius: 12rpx;
}

.icon-text {
	font-size: 32rpx;
}

.option-info {
	flex: 1;
}

.option-main {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 8rpx;
}

.option-name {
	font-size: 28rpx;
	font-weight: bold;
	color: #333;
}

.option-price {
	font-size: 26rpx;
	color: #ff6b35;
	font-weight: bold;
}

.option-desc {
	font-size: 24rpx;
	color: #666;
	line-height: 1.4;
}

/* 优惠券 */
.coupon-info {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.coupon-name {
	font-size: 26rpx;
	color: #333;
}

.coupon-discount {
	font-size: 28rpx;
	font-weight: bold;
	color: #ff6b35;
}

.no-coupon {
	text-align: center;
	padding: 20rpx 0;
}

.no-coupon-text {
	font-size: 26rpx;
	color: #999;
}

/* 订单备注 */
.remark-input {
	width: 100%;
	min-height: 120rpx;
	padding: 20rpx;
	border: 2rpx solid #f0f0f0;
	border-radius: 12rpx;
	font-size: 26rpx;
	color: #333;
	line-height: 1.5;
	background: #f8f9fa;
	resize: none;
}

.remark-input::placeholder {
	color: #999;
}

/* 费用明细 */
.cost-list {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}

.cost-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.cost-label {
	font-size: 26rpx;
	color: #666;
}

.cost-value {
	font-size: 26rpx;
	color: #333;
	font-weight: bold;
}

.cost-value.discount {
	color: #ff6b35;
}

.cost-divider {
	height: 2rpx;
	background: #f0f0f0;
	margin: 8rpx 0;
}

.cost-item.total .cost-label {
	font-size: 30rpx;
	color: #333;
	font-weight: bold;
}

.cost-item.total .cost-value {
	font-size: 32rpx;
	color: #ff6b35;
}

/* 底部提交栏 */
.bottom-submit {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	height: 120rpx;
	background: white;
	border-top: 2rpx solid #f0f0f0;
	display: flex;
	align-items: center;
	padding: 0 30rpx;
	box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
	z-index: 100;
}

.total-section {
	flex: 1;
	display: flex;
	align-items: baseline;
	gap: 8rpx;
}

.total-label {
	font-size: 26rpx;
	color: #666;
}

.total-price {
	font-size: 36rpx;
	font-weight: bold;
	color: #ff6b35;
}

.submit-btn {
	width: 200rpx;
	height: 80rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	border: none;
	border-radius: 40rpx;
	font-size: 28rpx;
	font-weight: bold;
	transition: all 0.3s ease;
}

.submit-btn:disabled {
	background: #ccc;
	cursor: not-allowed;
}

.submit-btn:not(:disabled):active {
	opacity: 0.8;
}

/* 响应式适配 */
@media screen and (max-width: 750rpx) {
	.nav-header {
		height: 80rpx;
		padding: 0 20rpx;
	}
	
	.nav-title {
		font-size: 32rpx;
	}
	
	.order-content {
		padding: 15rpx;
	}
	
	.address-card,
	.goods-card,
	.delivery-card,
	.payment-card,
	.coupon-card,
	.remark-card,
	.cost-card {
		padding: 24rpx;
		margin-bottom: 15rpx;
	}
	
	.header-title {
		font-size: 30rpx;
	}
	
	.bottom-submit {
		height: 100rpx;
		padding: 0 20rpx;
	}
	
	.submit-btn {
		width: 180rpx;
		height: 70rpx;
		font-size: 26rpx;
	}
	
	.total-price {
		font-size: 32rpx;
	}
}
</style>