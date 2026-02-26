<template>
	<view class="cart-container">
		<!-- 顶部导航 -->
		<view class="nav-header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">购物车</text>
			<view class="nav-actions">
				<text class="edit-btn" @click="toggleEditMode">{{ isEditMode ? '完成' : '编辑' }}</text>
			</view>
		</view>
		
		<!-- 加载状态 -->
		<view class="loading-container" v-if="loading">
			<view class="loading-spinner"></view>
			<text class="loading-text">加载中...</text>
		</view>
		
		<!-- 购物车内容 -->
		<view class="cart-content" v-else>
			<!-- 购物车商品列表 -->
			<view class="cart-list" v-if="cartItems.length > 0">
				<view class="cart-item" v-for="(item, index) in cartItems" :key="item.id || index">
					<view class="item-checkbox" @click="toggleItemSelect(index)">
						<view class="checkbox" :class="{ checked: item.selected }">
							<text class="check-icon" v-if="item.selected">✓</text>
						</view>
					</view>
					
					<view class="item-image" @click="viewMedicineDetail(item)">
						<image :src="getImgUrl(item.medicineImage, '/static/medicine-placeholder.png')" class="medicine-image" mode="aspectFill"></image>
					</view>
					
					<view class="item-info" @click="viewMedicineDetail(item)">
						<text class="medicine-name">{{ item.medicineName }}</text>
						<text class="medicine-spec">{{ item.medicineSpec }}</text>
						<view class="price-section">
							<text class="current-price">¥{{ item.medicinePrice }}</text>
							<text class="original-price" v-if="item.originalPrice && item.originalPrice > item.medicinePrice">¥{{ item.originalPrice }}</text>
						</view>
					</view>
					
					<view class="item-actions">
						<!-- 编辑模式下显示删除按钮 -->
						<view class="delete-btn" v-if="isEditMode" @click="removeItem(index)">
							<text class="delete-icon">🗑️</text>
						</view>
						
						<!-- 数量控制 -->
						<view class="quantity-control" v-if="!isEditMode">
							<button class="quantity-btn" :disabled="item.quantity <= 1" @click="decreaseQuantity(index)">
								<text class="btn-text">-</text>
							</button>
							<text class="quantity-text">{{ item.quantity }}</text>
							<button class="quantity-btn" :disabled="item.quantity >= (item.stock || 999)" @click="increaseQuantity(index)">
								<text class="btn-text">+</text>
							</button>
						</view>
					</view>
				</view>
			</view>
			
			<!-- 空购物车 -->
			<view class="empty-cart" v-else>
				<view class="empty-icon">
					<text class="icon-text">🛒</text>
				</view>
				<text class="empty-title">购物车空空如也</text>
				<text class="empty-desc">快去选购您需要的药品吧</text>
				<button class="go-shopping-btn" @click="goShopping">
					<text class="btn-text">去购物</text>
				</button>
			</view>
			
			<!-- 推荐商品 -->
			<view class="recommend-section" v-if="cartItems.length > 0 && recommendedMedicines.length > 0">
				<view class="section-title">
					<text class="title-text">为您推荐</text>
				</view>
				
				<scroll-view scroll-x="true" class="recommend-scroll">
					<view class="recommend-list">
						<view 
							class="recommend-item" 
							v-for="(item, index) in recommendedMedicines" 
							:key="item.id"
							@click="viewRecommendedMedicine(item)"
						>
							<image :src="getImgUrl(item.image, '/static/medicine-placeholder.png')" class="recommend-image" mode="aspectFill"></image>
							<text class="recommend-name">{{ item.name }}</text>
							<text class="recommend-price">¥{{ item.price }}</text>
							<button class="add-to-cart-btn" @click.stop="addRecommendedToCart(item)">
								<text class="add-text">+</text>
							</button>
						</view>
					</view>
				</scroll-view>
			</view>
		</view>
		
		<!-- 底部操作栏 -->
		<view class="bottom-actions" v-if="cartItems.length > 0 && !isEditMode">
			<view class="select-all" @click="toggleSelectAll">
				<view class="checkbox" :class="{ checked: isAllSelected }">
					<text class="check-icon" v-if="isAllSelected">✓</text>
				</view>
				<text class="select-text">全选</text>
			</view>
			
			<view class="total-section">
				<view class="total-info">
					<text class="total-label">合计</text>
					<text class="total-price">¥{{ getTotalPrice() }}</text>
				</view>
				<text class="total-desc">共{{ getSelectedCount() }}件商品</text>
			</view>
			
			<button class="checkout-btn" :disabled="getSelectedCount() === 0" @click="checkout">
				<text class="btn-text">结算({{ getSelectedCount() }})</text>
			</button>
		</view>
		
		<!-- 编辑模式底部操作栏 -->
		<view class="edit-bottom-actions" v-if="cartItems.length > 0 && isEditMode">
			<view class="select-all" @click="toggleSelectAll">
				<view class="checkbox" :class="{ checked: isAllSelected }">
					<text class="check-icon" v-if="isAllSelected">✓</text>
				</view>
				<text class="select-text">全选</text>
			</view>
			
			<view class="edit-actions">
				<button class="action-btn collect-btn" :disabled="getSelectedCount() === 0" @click="collectSelected">
					<text class="btn-text">收藏</text>
				</button>
				<button class="action-btn delete-btn" :disabled="getSelectedCount() === 0" @click="deleteSelected">
					<text class="btn-text">删除</text>
				</button>
			</view>
		</view>
	</view>
</template>

<script>
import { cartAPI, medicineAPI } from '@/utils/api.js'
import { showToast, showModal, navigateTo, getUserInfo, getImgUrl } from '@/utils/utils.js'

export default {
	data() {
		return {
			cartItems: [],
			recommendedMedicines: [],
			isEditMode: false,
			loading: false,
			userInfo: {}
		}
	},
	
	computed: {
		// 是否全选
		isAllSelected() {
			return this.cartItems.length > 0 && this.cartItems.every(item => item.selected)
		}
	},
	
	onLoad() {
		this.userInfo = getUserInfo()
		this.loadCartItems()
		this.loadRecommendedMedicines()
	},
	
	onShow() {
		// 页面显示时刷新购物车
		this.loadCartItems()
	},
	
	methods: {
		getImgUrl,
		
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},
		
		// 切换编辑模式
		toggleEditMode() {
			this.isEditMode = !this.isEditMode
			// 退出编辑模式时清除所有选中状态
			if (!this.isEditMode) {
				this.cartItems.forEach(item => {
					item.selected = false
				})
			}
		},
		
		// 加载购物车商品
		async loadCartItems() {
			this.loading = true
			
			try {
				const res = await cartAPI.getList(this.userInfo.id)
				
				if (res.code === 200) {
					this.cartItems = (res.data || []).map(item => ({
						...item,
						selected: false
					}))
				} else {
					// 从本地存储加载
					this.loadLocalCartItems()
				}
			} catch (error) {
				console.error('加载购物车失败:', error)
				// 从本地存储加载
				this.loadLocalCartItems()
			} finally {
				this.loading = false
			}
		},
		
		// 从本地存储加载购物车
		loadLocalCartItems() {
			const localItems = uni.getStorageSync('cartItems') || []
			this.cartItems = localItems.map((item, index) => ({
				id: item.id || `local_${index}`,
				medicineId: item.medicineId,
				medicineName: item.medicineName,
				medicineImage: item.medicineImage,
				medicinePrice: item.medicinePrice,
				medicineSpec: item.medicineSpec,
				quantity: item.quantity,
				originalPrice: item.originalPrice,
				stock: item.stock || 999,
				selected: false,
				addTime: item.addTime
			}))
		},
		
		// 加载推荐商品
		async loadRecommendedMedicines() {
			try {
				const res = await medicineAPI.getRecommended({ size: 6 })
				
				if (res.code === 200) {
					this.recommendedMedicines = res.data || []
				} else {
					this.generateMockRecommended()
				}
			} catch (error) {
				console.error('加载推荐商品失败:', error)
				this.generateMockRecommended()
			}
		},
		
		// 生成模拟推荐商品
		generateMockRecommended() {
			const medicines = [
				{ name: '维生素C片', price: 8.9 },
				{ name: '板蓝根颗粒', price: 18.5 },
				{ name: '布洛芬缓释胶囊', price: 22.0 },
				{ name: '阿莫西林胶囊', price: 12.5 },
				{ name: '复方甘草片', price: 6.8 },
				{ name: '蒙脱石散', price: 21.5 }
			]
			
			this.recommendedMedicines = medicines.map((medicine, index) => ({
				id: `recommend_${index + 1}`,
				name: medicine.name,
				price: medicine.price,
				image: '/static/medicine-placeholder.png'
			}))
		},
		
		// 切换商品选中状态
		toggleItemSelect(index) {
			this.cartItems[index].selected = !this.cartItems[index].selected
		},
		
		// 切换全选状态
		toggleSelectAll() {
			const shouldSelectAll = !this.isAllSelected
			this.cartItems.forEach(item => {
				item.selected = shouldSelectAll
			})
		},
		
		// 增加商品数量
		async increaseQuantity(index) {
			const item = this.cartItems[index]
			if (item.quantity >= (item.stock || 999)) {
				showToast('超出库存数量')
				return
			}
			
			item.quantity += 1
			await this.updateCartItem(index)
		},
		
		// 减少商品数量
		async decreaseQuantity(index) {
			const item = this.cartItems[index]
			if (item.quantity <= 1) {
				return
			}
			
			item.quantity -= 1
			await this.updateCartItem(index)
		},
		
		// 更新购物车商品
		async updateCartItem(index) {
			const item = this.cartItems[index]
			
			try {
				const res = await cartAPI.update(item.id, {
					quantity: item.quantity
				})
				
				if (res.code !== 200) {
					// 更新本地存储
					this.updateLocalCartItem(index)
				}
			} catch (error) {
				console.error('更新购物车商品失败:', error)
				// 更新本地存储
				this.updateLocalCartItem(index)
			}
		},
		
		// 更新本地购物车商品
		updateLocalCartItem(index) {
			const cartItems = uni.getStorageSync('cartItems') || []
			if (cartItems[index]) {
				cartItems[index].quantity = this.cartItems[index].quantity
				uni.setStorageSync('cartItems', cartItems)
			}
		},
		
		// 移除商品
		async removeItem(index) {
			const result = await showModal('确认删除', '确定要删除这个商品吗？')
			if (!result.confirm) return
			
			const item = this.cartItems[index]
			
			try {
				const res = await cartAPI.remove(item.id)
				
				if (res.code === 200) {
					this.cartItems.splice(index, 1)
					showToast('删除成功')
				} else {
					// 从本地存储删除
					this.removeLocalCartItem(index)
				}
			} catch (error) {
				console.error('删除购物车商品失败:', error)
				// 从本地存储删除
				this.removeLocalCartItem(index)
			}
		},
		
		// 从本地存储删除商品
		removeLocalCartItem(index) {
			const cartItems = uni.getStorageSync('cartItems') || []
			cartItems.splice(index, 1)
			uni.setStorageSync('cartItems', cartItems)
			this.cartItems.splice(index, 1)
			showToast('删除成功')
		},
		
		// 获取选中商品数量
		getSelectedCount() {
			return this.cartItems.filter(item => item.selected).length
		},
		
		// 获取总价
		getTotalPrice() {
			return this.cartItems
				.filter(item => item.selected)
				.reduce((total, item) => total + (item.medicinePrice * item.quantity), 0)
				.toFixed(2)
		},
		
		// 查看药品详情
		viewMedicineDetail(item) {
			navigateTo(`/pages/medicine-detail/medicine-detail?id=${item.medicineId}`)
		},
		
		// 查看推荐药品
		viewRecommendedMedicine(medicine) {
			navigateTo(`/pages/medicine-detail/medicine-detail?id=${medicine.id}`)
		},
		
		// 添加推荐商品到购物车
		async addRecommendedToCart(medicine) {
			try {
				const res = await cartAPI.add({
					patientId: this.userInfo.id,
					medicineId: medicine.id,
					quantity: 1
				})
				
				if (res.code === 200) {
					showToast('已添加到购物车')
					this.loadCartItems()
				} else {
					// 添加到本地存储
					this.addRecommendedToLocalCart(medicine)
				}
			} catch (error) {
				console.error('添加到购物车失败:', error)
				// 添加到本地存储
				this.addRecommendedToLocalCart(medicine)
			}
		},
		
		// 添加推荐商品到本地购物车
		addRecommendedToLocalCart(medicine) {
			const cartItems = uni.getStorageSync('cartItems') || []
			const existingItem = cartItems.find(item => item.medicineId === medicine.id)
			
			if (existingItem) {
				existingItem.quantity += 1
			} else {
				cartItems.push({
					medicineId: medicine.id,
					medicineName: medicine.name,
					medicineImage: medicine.image,
					medicinePrice: medicine.price,
					medicineSpec: '默认规格',
					quantity: 1,
					addTime: new Date().toISOString()
				})
			}
			
			uni.setStorageSync('cartItems', cartItems)
			this.loadCartItems()
			showToast('已添加到购物车')
		},
		
		// 收藏选中商品
		async collectSelected() {
			const selectedItems = this.cartItems.filter(item => item.selected)
			if (selectedItems.length === 0) return
			
			const result = await showModal('收藏商品', `确定要收藏${selectedItems.length}个商品吗？`)
			if (!result.confirm) return
			
			// 这里可以调用收藏API
			showToast('收藏成功')
			this.isEditMode = false
			this.cartItems.forEach(item => {
				item.selected = false
			})
		},
		
		// 删除选中商品
		async deleteSelected() {
			const selectedItems = this.cartItems.filter(item => item.selected)
			if (selectedItems.length === 0) return
			
			const result = await showModal('删除商品', `确定要删除${selectedItems.length}个商品吗？`)
			if (!result.confirm) return
			
			try {
				// 批量删除API调用
				const deletePromises = selectedItems.map(item => cartAPI.remove(item.id))
				await Promise.all(deletePromises)
				
				// 从列表中移除
				this.cartItems = this.cartItems.filter(item => !item.selected)
				showToast('删除成功')
				this.isEditMode = false
			} catch (error) {
				console.error('批量删除失败:', error)
				// 从本地存储删除
				this.deleteSelectedFromLocal()
			}
		},
		
		// 从本地存储删除选中商品
		deleteSelectedFromLocal() {
			const cartItems = uni.getStorageSync('cartItems') || []
			const selectedIds = this.cartItems.filter(item => item.selected).map(item => item.medicineId)
			const filteredItems = cartItems.filter(item => !selectedIds.includes(item.medicineId))
			
			uni.setStorageSync('cartItems', filteredItems)
			this.cartItems = this.cartItems.filter(item => !item.selected)
			showToast('删除成功')
			this.isEditMode = false
		},
		
		// 去购物
		goShopping() {
			navigateTo('/pages/pharmacy/pharmacy')
		},
		
		// 结算
		checkout() {
			const selectedItems = this.cartItems.filter(item => item.selected)
			if (selectedItems.length === 0) {
				showToast('请选择要结算的商品')
				return
			}
			
			// 构建订单数据
			const orderData = {
				items: selectedItems.map(item => ({
					medicineId: item.medicineId,
					medicineName: item.medicineName,
					medicineImage: item.medicineImage,
					medicinePrice: item.medicinePrice,
					medicineSpec: item.medicineSpec,
					quantity: item.quantity,
					cartItemId: item.id // 添加购物车商品ID
				})),
				totalAmount: this.getTotalPrice(),
				fromCart: true // 标识订单来源于购物车
			}
			
			// 跳转到订单确认页面
			navigateTo(`/pages/order-confirm/order-confirm?orderData=${encodeURIComponent(JSON.stringify(orderData))}`)
		}
	}
}
</script>

<style scoped>
.cart-container {
	min-height: 100vh;
	background: #f5f5f5;
	padding-bottom: 120rpx;
}

/* 顶部导航 */
.nav-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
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
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
}

.edit-btn {
	font-size: 28rpx;
	color: #667eea;
	cursor: pointer;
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

/* 购物车内容 */
.cart-content {
	padding: 20rpx;
}

/* 购物车商品列表 */
.cart-list {
	margin-bottom: 30rpx;
}

.cart-item {
	display: flex;
	align-items: center;
	padding: 30rpx;
	background: white;
	border-radius: 20rpx;
	margin-bottom: 20rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.item-checkbox {
	margin-right: 20rpx;
	cursor: pointer;
}

.checkbox {
	width: 40rpx;
	height: 40rpx;
	border: 3rpx solid #ddd;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s ease;
}

.checkbox.checked {
	border-color: #667eea;
	background: #667eea;
}

.check-icon {
	font-size: 24rpx;
	color: white;
	font-weight: bold;
}

.item-image {
	width: 120rpx;
	height: 120rpx;
	margin-right: 20rpx;
	cursor: pointer;
}

.medicine-image {
	width: 100%;
	height: 100%;
	border-radius: 12rpx;
}

.item-info {
	flex: 1;
	margin-right: 20rpx;
	cursor: pointer;
}

.medicine-name {
	font-size: 30rpx;
	font-weight: bold;
	color: #333;
	line-height: 1.4;
	display: block;
	margin-bottom: 8rpx;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.medicine-spec {
	font-size: 24rpx;
	color: #666;
	margin-bottom: 12rpx;
	display: block;
}

.price-section {
	display: flex;
	align-items: baseline;
	gap: 12rpx;
}

.current-price {
	font-size: 32rpx;
	font-weight: bold;
	color: #ff6b35;
}

.original-price {
	font-size: 24rpx;
	color: #999;
	text-decoration: line-through;
}

.item-actions {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 16rpx;
}

.delete-btn {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #ff4757;
	border-radius: 50%;
	cursor: pointer;
	transition: all 0.3s ease;
}

.delete-btn:active {
	transform: scale(0.95);
}

.delete-icon {
	font-size: 24rpx;
}

.quantity-control {
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.quantity-btn {
	width: 50rpx;
	height: 50rpx;
	border: 2rpx solid #e9ecef;
	background: #f8f9fa;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s ease;
}

.quantity-btn:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

.quantity-btn:not(:disabled):active {
	background: #e9ecef;
}

.btn-text {
	font-size: 28rpx;
	color: #333;
	font-weight: bold;
}

.quantity-text {
	font-size: 28rpx;
	color: #333;
	font-weight: bold;
	min-width: 40rpx;
	text-align: center;
}

/* 空购物车 */
.empty-cart {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 100rpx 0;
	background: white;
	border-radius: 20rpx;
	margin-bottom: 30rpx;
}

.empty-icon {
	width: 120rpx;
	height: 120rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #f8f9fa;
	border-radius: 50%;
	margin-bottom: 30rpx;
}

.icon-text {
	font-size: 60rpx;
}

.empty-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 12rpx;
}

.empty-desc {
	font-size: 26rpx;
	color: #666;
	margin-bottom: 40rpx;
}

.go-shopping-btn {
	width: 200rpx;
	height: 70rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	border: none;
	border-radius: 35rpx;
	font-size: 28rpx;
	font-weight: bold;
	transition: all 0.3s ease;
}

.go-shopping-btn:active {
	opacity: 0.8;
}

/* 推荐商品 */
.recommend-section {
	background: white;
	border-radius: 20rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.section-title {
	margin-bottom: 24rpx;
	padding-bottom: 16rpx;
	border-bottom: 2rpx solid #f0f0f0;
}

.title-text {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.recommend-scroll {
	white-space: nowrap;
}

.recommend-list {
	display: flex;
	gap: 20rpx;
}

.recommend-item {
	position: relative;
	width: 200rpx;
	flex-shrink: 0;
	background: #f8f9fa;
	border-radius: 16rpx;
	padding: 16rpx;
	text-align: center;
	transition: all 0.3s ease;
	cursor: pointer;
}

.recommend-item:active {
	transform: translateY(2rpx);
}

.recommend-image {
	width: 100%;
	height: 120rpx;
	border-radius: 12rpx;
	margin-bottom: 12rpx;
}

.recommend-name {
	font-size: 24rpx;
	color: #333;
	line-height: 1.3;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
	margin-bottom: 8rpx;
}

.recommend-price {
	font-size: 26rpx;
	font-weight: bold;
	color: #ff6b35;
	margin-bottom: 12rpx;
	display: block;
}

.add-to-cart-btn {
	position: absolute;
	bottom: 16rpx;
	right: 16rpx;
	width: 50rpx;
	height: 50rpx;
	background: #667eea;
	color: white;
	border: none;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s ease;
}

.add-to-cart-btn:active {
	transform: scale(0.95);
}

.add-text {
	font-size: 32rpx;
	font-weight: bold;
}

/* 底部操作栏 */
.bottom-actions,
.edit-bottom-actions {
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

.select-all {
	display: flex;
	align-items: center;
	gap: 12rpx;
	cursor: pointer;
}

.select-text {
	font-size: 28rpx;
	color: #333;
}

.total-section {
	flex: 1;
	margin-left: 40rpx;
	display: flex;
	flex-direction: column;
	gap: 4rpx;
}

.total-info {
	display: flex;
	align-items: baseline;
	gap: 8rpx;
}

.total-label {
	font-size: 24rpx;
	color: #666;
}

.total-price {
	font-size: 36rpx;
	font-weight: bold;
	color: #ff6b35;
}

.total-desc {
	font-size: 22rpx;
	color: #999;
}

.checkout-btn {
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

.checkout-btn:disabled {
	background: #ccc;
	cursor: not-allowed;
}

.checkout-btn:not(:disabled):active {
	opacity: 0.8;
}

/* 编辑模式底部操作栏 */
.edit-actions {
	display: flex;
	gap: 20rpx;
	margin-left: auto;
}

.action-btn {
	width: 120rpx;
	height: 70rpx;
	border: none;
	border-radius: 35rpx;
	font-size: 26rpx;
	font-weight: bold;
	transition: all 0.3s ease;
}

.collect-btn {
	background: #f8f9fa;
	color: #667eea;
	border: 2rpx solid #667eea;
}

.collect-btn:disabled {
	background: #f5f5f5;
	color: #ccc;
	border-color: #ccc;
}

.collect-btn:not(:disabled):active {
	background: #e9ecef;
}

.delete-btn {
	background: #ff4757;
	color: white;
}

.delete-btn:disabled {
	background: #ccc;
}

.delete-btn:not(:disabled):active {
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
	
	.cart-content {
		padding: 15rpx;
	}
	
	.cart-item {
		padding: 24rpx;
		margin-bottom: 15rpx;
	}
	
	.medicine-name {
		font-size: 28rpx;
	}
	
	.current-price {
		font-size: 30rpx;
	}
	
	.bottom-actions,
	.edit-bottom-actions {
		height: 100rpx;
		padding: 0 20rpx;
	}
	
	.checkout-btn {
		width: 180rpx;
		height: 70rpx;
		font-size: 26rpx;
	}
	
	.action-btn {
		width: 100rpx;
		height: 60rpx;
		font-size: 24rpx;
	}
}
</style>