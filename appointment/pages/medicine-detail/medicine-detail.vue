<template>
	<view class="medicine-detail-container">
		<!-- 顶部导航 -->
		<!-- <view class="nav-header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">药品详情</text>
			<view class="nav-actions">
				<view class="share-btn" @click="shareMedicine">
					<text class="share-icon">📤</text>
				</view>
				<view class="cart-icon" @click="goToCart">
					<text class="cart-text">🛒</text>
					<view class="cart-badge" v-if="cartCount > 0">
						<text class="badge-text">{{ cartCount > 99 ? '99+' : cartCount }}</text>
					</view>
				</view>
			</view>
		</view> -->
		
		<!-- 加载状态 -->
		<view class="loading-container" v-if="loading">
			<view class="loading-spinner"></view>
			<text class="loading-text">加载中...</text>
		</view>
		
		<!-- 药品详情内容 -->
		<view class="detail-content" v-else-if="medicineDetail">
			<!-- 药品图片轮播 -->
			<view class="image-section">
				<swiper class="image-swiper" indicator-dots="true" indicator-color="rgba(255,255,255,0.5)" indicator-active-color="#667eea">
					<swiper-item v-for="(image, index) in medicineImages" :key="index">
						<image :src="getImgUrl(image)" class="medicine-image" mode="aspectFit" @click="previewImage(getImgUrl(image))"></image>
					</swiper-item>
				</swiper>
				
				<!-- 标签 -->
				<view class="medicine-tags">
					<view class="tag" v-if="medicineDetail.isHot">
						<text class="tag-text">热销</text>
					</view>

					<view class="tag prescription-tag" v-if="medicineDetail.needPrescription">
						<text class="tag-text">处方药</text>
					</view>
				</view>
			</view>
			
			<!-- 基本信息 -->
			<view class="basic-info-card">
				<view class="medicine-title">
					<text class="medicine-name">{{ medicineDetail.name }}</text>
					<text class="medicine-spec">{{ medicineDetail.specification }}</text>
				</view>
				
				<view class="price-info">
					<view class="price-section">
						<text class="current-price">¥{{ medicineDetail.price }}</text>
						<text class="original-price" v-if="medicineDetail.originalPrice && medicineDetail.originalPrice > medicineDetail.price">¥{{ medicineDetail.originalPrice }}</text>
						<view class="discount-tag" v-if="getDiscountPercent() > 0">
							<text class="discount-text">{{ getDiscountPercent() }}折</text>
						</view>
					</view>
					
					<view class="sales-info">
						<text class="sales-text">已售{{ medicineDetail.salesCount || 0 }}件</text>
						<text class="stock-text">库存{{ medicineDetail.stock || 0 }}件</text>
					</view>
				</view>
				
				<view class="manufacturer-info">
					<text class="manufacturer-label">生产厂家：</text>
					<text class="manufacturer-name">{{ medicineDetail.manufacturer }}</text>
				</view>
			</view>
			
			<!-- 规格选择 -->
			<view class="spec-card" v-if="medicineDetail.specifications && medicineDetail.specifications.length > 1">
				<view class="card-title">
					<text class="title-text">选择规格</text>
				</view>
				
				<view class="spec-list">
					<view 
						class="spec-item" 
						v-for="(spec, index) in medicineDetail.specifications" 
						:key="index"
						:class="{ active: selectedSpecIndex === index }"
						@click="selectSpec(index)"
					>
						<text class="spec-name">{{ spec.name }}</text>
						<text class="spec-price">¥{{ spec.price }}</text>
					</view>
				</view>
			</view>
			
			<!-- 数量选择 -->
			<view class="quantity-card">
				<view class="card-title">
					<text class="title-text">购买数量</text>
					<text class="stock-tip">库存{{ medicineDetail.stock || 0 }}件</text>
				</view>
				
				<view class="quantity-selector">
					<button class="quantity-btn" :disabled="quantity <= 1" @click="decreaseQuantity">
						<text class="btn-text">-</text>
					</button>
					<input class="quantity-input" v-model="quantity" type="number" @blur="validateQuantity" />
					<button class="quantity-btn" :disabled="quantity >= (medicineDetail.stock || 0)" @click="increaseQuantity">
						<text class="btn-text">+</text>
					</button>
				</view>
			</view>
			
			<!-- 药品详情 -->
			<view class="detail-card">
				<view class="card-title">
					<text class="title-text">药品详情</text>
				</view>
				
				<view class="detail-list">
					<view class="detail-item">
						<text class="detail-label">通用名称</text>
						<text class="detail-value">{{ medicineDetail.genericName || medicineDetail.name }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">适应症</text>
						<text class="detail-value">{{ medicineDetail.indications || '详见说明书' }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">用法用量</text>
						<text class="detail-value">{{ medicineDetail.usage || '详见说明书' }}</text>
					</view>
					<view class="detail-item">
					<text class="detail-label">不良反应</text>
					<text class="detail-value">{{ medicineDetail.sideEffects || '详见说明书' }}</text>
				</view>
				<view class="detail-item">
					<text class="detail-label">禁忌症</text>
					<text class="detail-value">{{ medicineDetail.contraindication || '详见说明书' }}</text>
				</view>
					
				</view>
			</view>
			

		</view>
		
		<!-- 底部操作栏 -->
		<view class="bottom-actions" v-if="medicineDetail">
			<view class="action-left">
				<view class="total-price">
					<text class="total-label">合计</text>
					<text class="total-value">¥{{ getTotalPrice() }}</text>
				</view>
			</view>
			
			<view class="action-buttons">
				<button class="action-btn add-cart-btn" @click="addToCart">
					<text class="btn-text">加入购物车</text>
				</button>
				<button class="action-btn buy-now-btn" @click="buyNow">
					<text class="btn-text">立即购买</text>
				</button>
			</view>
		</view>
	</view>
</template>

<script>
import { medicineAPI, cartAPI } from '@/utils/api.js'
import { showToast, navigateTo, formatDateTime, getUserInfo, getImgUrl, getMedicineImages } from '@/utils/utils.js'

export default {
	data() {
		return {
			medicineId: '',
			medicineDetail: null,
			medicineImages: [],
			selectedSpecIndex: 0,
			quantity: 1,
			cartCount: 0,
			loading: false,
			userInfo: {}
		}
	},
	
	onLoad(options) {
		this.medicineId = options.id
		this.userInfo = getUserInfo()
		this.loadMedicineDetail()
		// this.loadCartCount()
	},
	
	
	methods: {
		// 获取图片URL
		getImgUrl,
		
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},
		
		// 加载药品详情
		async loadMedicineDetail() {
			this.loading = true
			
			try {
				const res = await medicineAPI.getById(this.medicineId)
				
				if (res.code === 200) {
					this.medicineDetail = res.data
					this.setupMedicineImages()
				} else {
					showToast(res.message || '加载药品详情失败')
					// 生成模拟数据
					this.generateMockDetail()
				}
			} catch (error) {
				console.error('加载药品详情失败:', error)
				// 生成模拟数据
				this.generateMockDetail()
			} finally {
				this.loading = false
			}
		},
		
		// 生成模拟详情数据
		generateMockDetail() {
			this.medicineDetail = {
				id: this.medicineId,
				name: '999感冒灵颗粒',
				genericName: '三九感冒灵颗粒',
				specification: '10g*9袋',
				price: 15.8,
				originalPrice: 18.0,
				manufacturer: '华润三九医药股份有限公司',
				stock: 156,
				salesCount: 1256,
				isHot: true,
				needPrescription: false,
				image: '/static/medicine-placeholder.png',
				images: ['/static/medicine-placeholder.png', '/static/medicine-detail1.jpg', '/static/medicine-detail2.jpg'],
				ingredients: '三叉苦、金盏银盘、野菊花、岗梅、咖啡因、对乙酰氨基酚、马来酸氯苯那敏、薄荷脑',
				indications: '清热解毒，疏风解表。用于因风热感冒引起的头痛发热、咳嗽、口干、咽喉疼痛',
				dosage: '开水冲服，一次1袋，一日3次',
				sideEffects: '偶见皮疹、荨麻疹、药热及粒细胞减少。长期大量用药会导致肝肾功能异常',
				precautions: '1.忌烟、酒及辛辣、生冷、油腻食物。2.不宜在服药期间同时服用滋补性中药。3.风寒感冒者不适用',
				storage: '密封，置阴凉干燥处',
				shelfLife: '24个月',
				approvalNumber: '国药准字Z44023271',
				specifications: [
					{ name: '10g*9袋', price: 15.8 },
					{ name: '10g*12袋', price: 19.8 },
					{ name: '10g*15袋', price: 24.8 }
				]
			}
			
			this.setupMedicineImages()

		},
		
		// 设置药品图片
		setupMedicineImages() {
			// 使用getMedicineImages函数处理图片数据，支持JSON数组格式
			this.medicineImages = getMedicineImages(this.medicineDetail.images || this.medicineDetail.image)
		},
		

		

		
		// // 加载购物车数量
		// async loadCartCount() {
		// 	try {
		// 		const res = await cartAPI.getCount(this.userInfo.id)
				
		// 		if (res.code === 200) {
		// 			this.cartCount = res.data || 0
		// 		} else {
		// 			// 从本地存储获取
		// 			const cartItems = uni.getStorageSync('cartItems') || []
		// 			this.cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
		// 		}
		// 	} catch (error) {
		// 		console.error('加载购物车数量失败:', error)
		// 		// 从本地存储获取
		// 		const cartItems = uni.getStorageSync('cartItems') || []
		// 		this.cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
		// 	}
		// },
		
		// 选择规格
		selectSpec(index) {
			this.selectedSpecIndex = index
			if (this.medicineDetail.specifications && this.medicineDetail.specifications[index]) {
				this.medicineDetail.price = this.medicineDetail.specifications[index].price
			}
		},
		
		// 增加数量
		increaseQuantity() {
			if (this.quantity < (this.medicineDetail.stock || 0)) {
				this.quantity += 1
			}
		},
		
		// 减少数量
		decreaseQuantity() {
			if (this.quantity > 1) {
				this.quantity -= 1
			}
		},
		
		// 验证数量
		validateQuantity() {
			const num = parseInt(this.quantity)
			if (isNaN(num) || num < 1) {
				this.quantity = 1
			} else if (num > (this.medicineDetail.stock || 0)) {
				this.quantity = this.medicineDetail.stock || 1
				showToast('超出库存数量')
			} else {
				this.quantity = num
			}
		},
		
		// 获取折扣百分比
		getDiscountPercent() {
			if (!this.medicineDetail.originalPrice || this.medicineDetail.originalPrice <= this.medicineDetail.price) {
				return 0
			}
			return Math.round((this.medicineDetail.price / this.medicineDetail.originalPrice) * 10)
		},
		
		// 获取总价
		getTotalPrice() {
			return (this.medicineDetail.price * this.quantity).toFixed(2)
		},
		

		
		// 预览图片
		previewImage(imageUrl) {
			uni.previewImage({
				current: imageUrl,
				urls: this.medicineImages
			})
		},
		
		// 分享药品
		shareMedicine() {
			uni.share({
				provider: 'weixin',
				scene: 'WXSceneSession',
				type: 0,
				href: '',
				title: this.medicineDetail.name,
				summary: `${this.medicineDetail.name} - ¥${this.medicineDetail.price}`,
				imageUrl: this.medicineDetail.image,
				success: () => {
					showToast('分享成功')
				},
				fail: () => {
					showToast('分享失败')
				}
			})
		},
		
		// 跳转到购物车
		goToCart() {
			navigateTo('/pages/cart/cart')
		},
		

		
		// 添加到购物车
		async addToCart() {
			if (this.medicineDetail.stock <= 0) {
				showToast('商品已售罄')
				return
			}
			
			try {
				const cartData = {
					userId: this.userInfo.id,
					medicineId: this.medicineDetail.id,
					quantity: this.quantity,
					price: this.medicineDetail.price
				}
				
				const res = await cartAPI.create(cartData)
				
				if (res.code === 200) {
					showToast('已添加到购物车')
					// this.cartCount += this.quantity
				} else {
					showToast(res.message || '添加失败')
				}
			} catch (error) {
				console.error('添加到购物车失败:', error)
				showToast('添加失败')
			}
		},
		
		
		
		// 立即购买
		buyNow() {
			if (this.medicineDetail.stock <= 0) {
				showToast('商品已售罄')
				return
			}
			
			// 构建订单数据
			const orderData = {
				items: [{
					medicineId: this.medicineDetail.id,
					medicineName: this.medicineDetail.name,
					medicineImage: this.medicineImages,
					medicinePrice: this.medicineDetail.price,
					medicineSpec: this.medicineDetail.specifications ? this.medicineDetail.specifications[this.selectedSpecIndex].name : this.medicineDetail.specification,
					quantity: this.quantity
				}],
				totalAmount: this.getTotalPrice()
			}
			console.log('详情立即购买',orderData)
			
			// 跳转到订单确认页面
			navigateTo(`/pages/order-confirm/order-confirm?orderData=${encodeURIComponent(JSON.stringify(orderData))}`)
		}
	}
}
</script>

<style scoped>
.medicine-detail-container {
	min-height: 100vh;
	background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
	padding-bottom: 140rpx;
}

/* 顶部导航 */
.nav-header {
	position: sticky;
	top: 0;
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 100rpx;
	padding: 0 30rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	box-shadow: 0 4rpx 20rpx rgba(102, 126, 234, 0.3);
	z-index: 100;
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
	color: white;
	font-weight: bold;
}

.nav-title {
	font-size: 36rpx;
	font-weight: bold;
	color: white;
	letter-spacing: 1rpx;
}

.nav-actions {
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.share-btn,
.cart-icon {
	position: relative;
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
}

.share-icon,
.cart-text {
	font-size: 32rpx;
	color: white;
}

.cart-badge {
	position: absolute;
	top: -8rpx;
	right: -8rpx;
	min-width: 32rpx;
	height: 32rpx;
	background: #ff4757;
	border-radius: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0 8rpx;
}

.badge-text {
	font-size: 20rpx;
	color: white;
	line-height: 1;
}

/* 加载状态 */
.loading-container {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 100rpx 0;
}

.loading-spinner {
	width: 60rpx;
	height: 60rpx;
	border: 4rpx solid #f3f3f3;
	border-top: 4rpx solid #667eea;
	border-radius: 50%;
	animation: spin 1s linear infinite;
	margin-bottom: 30rpx;
}

@keyframes spin {
	0% { transform: rotate(0deg); }
	100% { transform: rotate(360deg); }
}

.loading-text {
	font-size: 28rpx;
	color: #999;
}

/* 详情内容 */
.detail-content {
	padding: 30rpx;
	background: transparent;
}

/* 图片区域 */
.image-section {
	position: relative;
	margin-bottom: 20rpx;
	background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
	border-radius: 20rpx;
	overflow: hidden;
	box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.15);
	border: 1rpx solid rgba(255, 255, 255, 0.8);
}

.image-swiper {
	height: 600rpx;
	border-radius: 20rpx;
	overflow: hidden;
	background: white;
}

.medicine-image {
	width: 100%;
	height: 100%;
}

.medicine-tags {
	position: absolute;
	top: 20rpx;
	left: 20rpx;
	display: flex;
	gap: 12rpx;
	z-index: 10;
}

.tag {
	padding: 10rpx 20rpx;
	background: linear-gradient(135deg, rgba(102, 126, 234, 0.95) 0%, rgba(118, 75, 162, 0.95) 100%);
	border-radius: 24rpx;
	backdrop-filter: blur(15rpx);
	box-shadow: 0 4rpx 16rpx rgba(102, 126, 234, 0.3);
	border: 1rpx solid rgba(255, 255, 255, 0.2);
	transition: all 0.3s ease;
}

.tag:hover {
	transform: translateY(-2rpx);
	box-shadow: 0 6rpx 20rpx rgba(102, 126, 234, 0.4);
}

.prescription-tag {
	background: linear-gradient(135deg, rgba(255, 107, 53, 0.95) 0%, rgba(247, 147, 30, 0.95) 100%);
	box-shadow: 0 4rpx 16rpx rgba(255, 107, 53, 0.3);
}

.prescription-tag:hover {
	box-shadow: 0 6rpx 20rpx rgba(255, 107, 53, 0.4);
}

.tag-text {
	font-size: 24rpx;
	color: white;
	font-weight: bold;
	letter-spacing: 0.5rpx;
	text-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.2);
}

/* 卡片通用样式 */
.basic-info-card,
.spec-card,
.quantity-card,
.detail-card {
	background: white;
	border-radius: 24rpx;
	padding: 32rpx;
	margin-bottom: 20rpx;
	box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.08);
	border: 1rpx solid rgba(255, 255, 255, 0.8);
	backdrop-filter: blur(10rpx);
	transition: all 0.3s ease;
}

.basic-info-card:hover,
.spec-card:hover,
.quantity-card:hover,
.detail-card:hover {
	transform: translateY(-4rpx);
	box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.12);
}


.card-title {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
	padding-bottom: 16rpx;
	border-bottom: 2rpx solid rgba(102, 126, 234, 0.1);
	position: relative;
}

.card-title::after {
	content: '';
	position: absolute;
	bottom: -2rpx;
	left: 0;
	width: 60rpx;
	height: 4rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 2rpx;
}

.title-text {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	letter-spacing: 1rpx;
}

/* 基本信息 */
.medicine-title {
	margin-bottom: 20rpx;
}

.medicine-name {
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
	line-height: 1.4;
	display: block;
	margin-bottom: 8rpx;
}

.medicine-spec {
	font-size: 26rpx;
	color: #666;
}

.price-info {
	margin-bottom: 20rpx;
}

.price-section {
	display: flex;
	align-items: baseline;
	gap: 12rpx;
	margin-bottom: 12rpx;
}

.current-price {
	font-size: 40rpx;
	font-weight: bold;
	color: #ff6b35;
	text-shadow: 0 2rpx 4rpx rgba(255, 107, 53, 0.2);
}

.original-price {
	font-size: 28rpx;
	color: #999;
	text-decoration: line-through;
}

.discount-tag {
	padding: 4rpx 12rpx;
	background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
	border-radius: 12rpx;
	box-shadow: 0 2rpx 8rpx rgba(255, 107, 53, 0.3);
}

.discount-text {
	font-size: 20rpx;
	color: white;
	font-weight: bold;
}

.sales-info {
	display: flex;
	gap: 30rpx;
}

.sales-text,
.stock-text {
	font-size: 24rpx;
	color: #666;
}

.manufacturer-info {
	display: flex;
	align-items: center;
	padding-top: 24rpx;
	border-top: 2rpx solid rgba(102, 126, 234, 0.1);
	margin-top: 20rpx;
	position: relative;
}

.manufacturer-info::before {
	content: '';
	position: absolute;
	top: -2rpx;
	left: 0;
	width: 80rpx;
	height: 4rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 2rpx;
}

.manufacturer-label {
	font-size: 26rpx;
	color: #666;
	flex-shrink: 0;
}

.manufacturer-name {
	font-size: 26rpx;
	color: #333;
	flex: 1;
}

/* 规格选择 */
.spec-list {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
}

.spec-item {
	padding: 16rpx 24rpx;
	border: 2rpx solid #e9ecef;
	border-radius: 16rpx;
	background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
	transition: all 0.3s ease;
	cursor: pointer;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4rpx;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.spec-item.active {
	border-color: #667eea;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	box-shadow: 0 6rpx 20rpx rgba(102, 126, 234, 0.3);
	transform: translateY(-2rpx);
}

.spec-item.active .spec-name,
.spec-item.active .spec-price {
	color: white;
}

.spec-name {
	font-size: 26rpx;
	color: #333;
}

.spec-price {
	font-size: 24rpx;
	color: #ff6b35;
	font-weight: bold;
}

/* 数量选择 */
.stock-tip {
	font-size: 24rpx;
	color: #999;
}

.quantity-selector {
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.quantity-btn {
	width: 60rpx;
	height: 60rpx;
	border: 2rpx solid #e9ecef;
	background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
	border-radius: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s ease;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.quantity-btn:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.quantity-btn:not(:disabled):active {
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-color: #667eea;
	transform: scale(0.95);
}

.quantity-btn:not(:disabled):active .btn-text {
	color: white;
}

.btn-text {
	font-size: 32rpx;
	color: #333;
	font-weight: bold;
}

.quantity-input {
	width: 120rpx;
	height: 60rpx;
	border: 2rpx solid #e9ecef;
	border-radius: 16rpx;
	text-align: center;
	font-size: 28rpx;
	color: #333;
	background: white;
	box-shadow: inset 0 2rpx 4rpx rgba(0, 0, 0, 0.05);
	transition: all 0.3s ease;
}

.quantity-input:focus {
	border-color: #667eea;
	box-shadow: 0 0 0 4rpx rgba(102, 126, 234, 0.1);
}

/* 药品详情 */
.detail-list {
	display: flex;
	flex-direction: column;
	gap: 24rpx;
}

.detail-item {
	display: flex;
	align-items: flex-start;
	gap: 20rpx;
	padding: 16rpx 0;
	border-bottom: 1rpx solid rgba(102, 126, 234, 0.05);
	transition: all 0.3s ease;
}

.detail-item:last-child {
	border-bottom: none;
}

.detail-item:hover {
	background: rgba(102, 126, 234, 0.02);
	border-radius: 12rpx;
	padding: 16rpx 12rpx;
	margin: 0 -12rpx;
}

.detail-label {
	font-size: 26rpx;
	color: #667eea;
	flex-shrink: 0;
	width: 120rpx;
	font-weight: 600;
	letter-spacing: 0.5rpx;
}

.detail-value {
	font-size: 26rpx;
	color: #333;
	line-height: 1.6;
	flex: 1;
	word-break: break-all;
}





/* 底部操作栏 */
.bottom-actions {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	height: 140rpx;
	background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 249, 250, 0.95) 100%);
	border-top: 1rpx solid rgba(102, 126, 234, 0.1);
	display: flex;
	align-items: center;
	padding: 0 30rpx;
	box-shadow: 0 -8rpx 32rpx rgba(0, 0, 0, 0.15);
	z-index: 100;
	backdrop-filter: blur(20rpx);
}

.action-left {
	flex: 1;
}

.total-price {
	display: flex;
	flex-direction: column;
	gap: 4rpx;
}

.total-label {
	font-size: 22rpx;
	color: #666;
}

.total-value {
	font-size: 32rpx;
	font-weight: bold;
	color: #ff6b35;
}

.action-buttons {
	display: flex;
	gap: 20rpx;
}

.action-btn {
	height: 80rpx;
	border-radius: 40rpx;
	border: none;
	font-size: 28rpx;
	font-weight: bold;
	transition: all 0.3s ease;
	cursor: pointer;
	box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.1);
	letter-spacing: 1rpx;
}

.add-cart-btn {
	width: 200rpx;
	background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
	color: #667eea;
	border: 2rpx solid #667eea;
	box-shadow: 0 6rpx 20rpx rgba(102, 126, 234, 0.2);
}

.add-cart-btn:active {
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	transform: translateY(2rpx);
	box-shadow: 0 4rpx 16rpx rgba(102, 126, 234, 0.3);
}

.buy-now-btn {
	width: 200rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.4);
}

.buy-now-btn:active {
	opacity: 0.9;
	transform: translateY(2rpx);
	box-shadow: 0 6rpx 20rpx rgba(102, 126, 234, 0.5);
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
	
	.detail-content {
		padding: 15rpx;
	}
	
	.basic-info-card,
	.spec-card,
	.quantity-card,
	.detail-card {
		padding: 24rpx;
		margin-bottom: 15rpx;
	}
	
	.medicine-name {
		font-size: 32rpx;
	}
	
	.current-price {
		font-size: 36rpx;
	}
	
	.action-buttons {
		gap: 15rpx;
	}
	
	.add-cart-btn,
	.buy-now-btn {
		width: 180rpx;
		height: 70rpx;
		font-size: 26rpx;
	}
}
</style>