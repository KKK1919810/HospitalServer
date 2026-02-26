<template>
	<view class="pharmacy-container">
		<!-- 顶部搜索栏 -->
		<view class="search-header">
			<view class="search-box">
				<text class="search-icon">🔍</text>
				<input 
					class="search-input" 
					v-model="searchKeyword"
					placeholder="搜索药品名称"
					@input="onSearchInput"
					@confirm="searchMedicines"
				/>
				<view class="search-btn" @click="searchMedicines" v-if="searchKeyword">
					<text class="search-text">搜索</text>
				</view>
			</view>
			
			
		</view>
		
		<!-- 主要内容区域 -->
		<view class="main-content" v-if="!searchKeyword">
			<!-- 左侧分类导航 -->
			<view class="category-sidebar">
				<scroll-view scroll-y="true" class="category-scroll">
					<view 
						class="category-item"
						:class="{ 'active': selectedCategoryId === category.id }"
						v-for="category in categories" 
						:key="category.id"
						@click="selectCategory(category)"
					>
						<text class="category-name">{{ category.name }}</text>
					</view>
				</scroll-view>
			</view>
			
			<!-- 右侧药品列表 -->
			<view class="medicine-content">
				<scroll-view scroll-y="true" class="medicine-scroll" @scrolltolower="loadMoreMedicines">
					<!-- 分类标题 -->
					<view class="category-title" v-if="selectedCategory">
						<text class="title-text">{{ selectedCategory.name }}</text>
					</view>
					
					<!-- 药品列表 -->
					<view class="medicine-list">
						<view 
							class="medicine-item" 
							v-for="medicine in currentMedicines" 
							:key="medicine.id"
							@click="viewMedicineDetail(medicine)"
						>
							<!-- 左侧图片 -->
							<image :src="getImgUrl(medicine.images)" class="medicine-image" mode="aspectFill"></image>
							
							<!-- 右侧内容 -->
							<view class="medicine-info">
								<!-- 上方药品名称 -->
								<text class="medicine-name">{{ medicine.name }}</text>
								
								<!-- 中间规格 -->
								<text class="medicine-spec">{{ medicine.specification }}</text>
								
								<!-- 下方价格和操作按钮 -->
								<view class="medicine-bottom">
									<!-- 左侧价格 -->
									<view class="price-section">
										<text class="current-price">¥{{ medicine.price }}</text>
										<text class="original-price" v-if="medicine.originalPrice && medicine.originalPrice > medicine.price">¥{{ medicine.originalPrice }}</text>
									</view>
									
									<!-- 右侧操作按钮 -->
									<view class="medicine-actions">
										<view class="quantity-control" v-if="getCartQuantity(medicine.id) > 0">
											<button class="quantity-btn" @click.stop="decreaseQuantity(medicine)">-</button>
											<text class="quantity-text">{{ getCartQuantity(medicine.id) }}</text>
											<button class="quantity-btn" @click.stop="increaseQuantity(medicine)">+</button>
										</view>
										<button class="add-cart-btn" v-else @click.stop="addToCart(medicine)">
											<text class="add-text">+</text>
										</button>
									</view>
								</view>
							</view>
						</view>
					</view>
					
					<!-- 加载更多 -->
					<view class="load-more" v-if="medicineLoading">
						<view class="loading-spinner"></view>
						<text class="loading-text">加载中...</text>
					</view>
					
					<!-- 没有更多数据 -->
					<view class="no-more" v-if="!medicineLoading && medicineNoMore">
						<text class="no-more-text">没有更多药品了</text>
					</view>
				</scroll-view>
			</view>
		</view>
		
		<!-- 底部购物车 -->
		<view class="bottom-cart" v-if="!searchKeyword">
			<view class="cart-info" @click="toggleCartDetail">
				<view class="cart-icon-wrapper" :class="{ empty: cartItems.length === 0 }">
					<text class="cart-icon">🛒</text>
					<view class="cart-count" v-if="cartCount > 0">
						<text class="count-text">{{ cartCount }}</text>
					</view>
				</view>
				<view class="cart-price">
					<text class="price-label">总计:</text>
					<text class="total-price">¥{{ totalPrice.toFixed(2) }}</text>
				</view>
			</view>
			<button class="checkout-btn" :class="{ disabled: cartItems.length === 0 }" :disabled="cartItems.length === 0" @click="goToCheckout">
				<text class="checkout-text">去结算</text>
			</button>
		</view>
		
		<!-- 购物车详情弹窗 -->
		<view class="cart-detail-mask" v-if="showCartDetail" @click="toggleCartDetail">
			<view class="cart-detail" @click.stop>
				<view class="cart-header">
					<text class="cart-title">购物车</text>
					<text class="clear-cart" @click="clearCart">清空</text>
				</view>
				<scroll-view scroll-y="true" class="cart-list">
					<view v-if="cartItems.length > 0">
						<view class="cart-item" v-for="item in cartItems" :key="item.id">
							<image :src="getImgUrl(item.images)" class="cart-item-image" mode="aspectFill"></image>
							<view class="cart-item-info">
								<text class="cart-item-name">{{ item.name }}</text>
								<text class="cart-item-spec">{{ item.specification }}</text>
								<text class="cart-item-price">¥{{ item.price }}</text>
							</view>
							<view class="cart-item-control">
								<button class="control-btn" @click="decreaseQuantity(item)">-</button>
								<text class="control-quantity">{{ item.quantity }}</text>
								<button class="control-btn" @click="increaseQuantity(item)">+</button>
							</view>
						</view>
					</view>
					<view v-else class="empty-cart-detail">
						<view class="empty-cart-icon">🛒</view>
						<text class="empty-cart-text">购物车空空如也</text>
						<text class="empty-cart-tip">快去选购您需要的药品吧</text>
					</view>
				</scroll-view>
			</view>
		</view>
		
		<!-- 搜索结果 -->
		<view class="search-results" v-if="searchKeyword">
			<view class="results-header">
				<text class="results-title">搜索结果</text>
				<text class="results-count">共找到{{ searchResults.length }}个结果</text>
			</view>
			
			<!-- 加载状态 -->
			<view class="loading-container" v-if="searchLoading">
				<view class="loading-spinner"></view>
				<text class="loading-text">搜索中...</text>
			</view>
			
			<!-- 搜索结果列表 -->
			<view class="search-list" v-else>
				<view 
					class="search-medicine-item" 
					v-for="(medicine, index) in searchResults" 
					:key="medicine.id"
					@click="viewMedicineDetail(medicine)"
				>
					<!-- 左侧图片 -->
					<image :src="getImgUrl(medicine.image)" class="search-medicine-image" mode="aspectFill"></image>
					
					<!-- 右侧内容 -->
					<view class="search-medicine-content">
						<!-- 上方药品名称 -->
						<text class="search-medicine-name">{{ medicine.name }}</text>
						
						<!-- 中间规格 -->
						<text class="search-medicine-spec">{{ medicine.specification }}</text>
						
						<!-- 下方价格和操作按钮 -->
						<view class="search-medicine-bottom">
							<!-- 左侧价格 -->
							<view class="search-price-section">
								<text class="search-current-price">¥{{ medicine.price }}</text>
								<text class="search-original-price" v-if="medicine.originalPrice && medicine.originalPrice > medicine.price">¥{{ medicine.originalPrice }}</text>
							</view>
							
							<!-- 右侧操作按钮 -->
							<view class="search-medicine-actions">
								<view class="quantity-control" v-if="getCartQuantity(medicine.id) > 0">
									<button class="quantity-btn" @click.stop="decreaseQuantity(medicine)">-</button>
									<text class="quantity-text">{{ getCartQuantity(medicine.id) }}</text>
									<button class="quantity-btn" @click.stop="increaseQuantity(medicine)">+</button>
								</view>
								<button class="add-cart-btn" v-else @click.stop="addToCart(medicine)">
									<text class="add-text">+</text>
								</button>
							</view>
						</view>
					</view>
				</view>
				
				<!-- 空状态 -->
				<view class="empty-search" v-if="searchResults.length === 0 && !searchLoading">
					<view class="empty-icon">
						<text class="icon">🔍</text>
					</view>
					<text class="empty-text">未找到相关药品</text>
					<text class="empty-tip">试试其他关键词</text>
				</view>
			</view>
		</view>
		
			</view>
</template>

<script>
import { medicineAPI, medicineCategoryAPI, cartAPI } from '@/utils/api.js'
import { showToast, navigateTo, getUserInfo, debounce, getImgUrl, getMedicineImages } from '@/utils/utils.js'

export default {
	data() {
		return {
			searchKeyword: '',
			searchResults: [],
			searchLoading: false,
			cartCount: 0,
			cartItems: [],
			showCartDetail: false,
			categories: [],
			selectedCategoryId: null,
			selectedCategory: null,
			currentMedicines: [],
			medicineLoading: false,
			medicineNoMore: false,
			medicinePage: 1,
			medicinePageSize: 20,
			userInfo: {}
		}
	},
	
	computed: {
		totalPrice() {
			return this.cartItems.reduce((total, item) => {
				return total + (item.price * item.quantity)
			}, 0)
		}
	},
	
	onLoad() {
		this.userInfo = getUserInfo()
		this.loadPageData()
		this.loadCartData()
	},
	
	onShow() {
		// 页面显示时刷新购物车数据
		this.loadCartData()
	},
	
	methods: {
		// 获取图片URL
		getImgUrl,
		
		// 获取药品图片数组
		getMedicineImages,
		
		// 加载页面数据
		async loadPageData() {
			await this.loadCategories()
			// 默认选择第一个分类
			if (this.categories.length > 0) {
				this.selectCategory(this.categories[0])
			}
		},
		
		// 加载购物车数据
		async loadCartData() {
			try {
				const res = await cartAPI.getPage({
					userId: this.userInfo.id,
					page: 1,
					size: 100
				})
				
				console.log('购物车',res)
				if (res.code === 200) {
					const cartItems = res.data.list || []
					
					// 购物车项需要补充药品详细信息，通过medicineId获取
					for (let item of cartItems) {
						try {
							const medicineRes = await medicineAPI.getById(item.medicineId)
							if (medicineRes.code === 200) {
								const medicine = medicineRes.data
								item.name = medicine.name
								item.specification = medicine.specification
								item.images = medicine.images
								item.price = medicine.price
								item.manufacturer = medicine.manufacturer
							}
						} catch (medicineError) {
							console.error('获取药品详情失败:', medicineError)
						}
					}
					
					this.cartItems = cartItems
					this.cartCount = this.cartItems.reduce((total, item) => total + item.quantity, 0)
				} else {
					this.cartItems = []
					this.cartCount = 0
				}
			} catch (error) {
				console.error('加载购物车数据失败:', error)
				this.cartItems = []
				this.cartCount = 0
			}
		},
		
		// 加载药品分类
		async loadCategories() {
			try {
				const res = await medicineCategoryAPI.getList()
				
				if (res.code === 200) {
					this.categories = res.data || []
				} else {
					// 生成模拟数据
					this.generateMockCategories()
				}
			} catch (error) {
				console.error('加载药品分类失败:', error)
				// 生成模拟数据
				this.generateMockCategories()
			}
		},
		
		// 生成模拟分类数据
		generateMockCategories() {
			this.categories = [
				{ id: 1, name: '感冒发烧', icon: '🤒' },
				{ id: 2, name: '肠胃用药', icon: '💊' },
				{ id: 3, name: '心脑血管', icon: '❤️' },
				{ id: 4, name: '皮肤用药', icon: '🧴' },
				{ id: 5, name: '维生素', icon: '🍊' },
				{ id: 6, name: '妇科用药', icon: '🌸' },
				{ id: 7, name: '儿童用药', icon: '👶' },
				{ id: 8, name: '更多分类', icon: '📋' }
			]
		},
		
		// 选择分类
		selectCategory(category) {
			this.selectedCategoryId = category.id
			this.selectedCategory = category
			this.medicinePage = 1
			this.medicineNoMore = false
			this.currentMedicines = []
			this.loadMedicinesByCategory()
		},
		
		// 根据分类加载药品
		async loadMedicinesByCategory() {
			if (this.medicineLoading || this.medicineNoMore) return
			
			this.medicineLoading = true
			try {
				const res = await medicineAPI.getPage({
					categoryId: this.selectedCategoryId,
					page: this.medicinePage,
					size: this.medicinePageSize
				})
				console.log('药品信息',res)
				if (res.code === 200) {
					const medicines = res.data.list || []
					if (this.medicinePage === 1) {
						this.currentMedicines = medicines
					} else {
						this.currentMedicines.push(...medicines)
					}
					
					if (medicines.length < this.medicinePageSize) {
						this.medicineNoMore = true
					}
				} else {
					// 生成模拟数据
					this.generateMockMedicines()
				}
			} catch (error) {
				console.error('加载药品失败:', error)
				// 生成模拟数据
				this.generateMockMedicines()
			} finally {
				this.medicineLoading = false
			}
		},
		
		// 加载更多药品
		loadMoreMedicines() {
			if (!this.medicineLoading && !this.medicineNoMore) {
				this.medicinePage++
				this.loadMedicinesByCategory()
			}
		},
		
		// 生成模拟药品数据
		generateMockMedicines() {
			const mockMedicines = [
				{ id: 1, name: '999感冒灵颗粒', specification: '10g*9袋', price: 15.8, originalPrice: 18.0, manufacturer: '华润三九', images: '/static/logo.png' },
				{ id: 2, name: '阿莫西林胶囊', specification: '0.25g*24粒', price: 12.5, originalPrice: 15.0, manufacturer: '石药集团', images: '/static/logo.png' },
				{ id: 3, name: '布洛芬缓释胶囊', specification: '0.3g*20粒', price: 22.0, originalPrice: null, manufacturer: '中美史克', images: '/static/logo.png' },
				{ id: 4, name: '维生素C片', specification: '0.1g*100片', price: 8.9, originalPrice: 12.0, manufacturer: '哈药集团', images: '/static/logo.png' },
				{ id: 5, name: '复方甘草片', specification: '50片', price: 6.8, originalPrice: null, manufacturer: '太极集团', images: '/static/logo.png' }
			]
			
			if (this.medicinePage === 1) {
				this.currentMedicines = mockMedicines
			} else {
				this.currentMedicines.push(...mockMedicines)
			}
			this.medicineNoMore = true
		},
		
		// 获取购物车中药品的数量
		getCartQuantity(medicineId) {
			const item = this.cartItems.find(item => item.medicineId === medicineId)
			return item ? item.quantity : 0
		},
		
		// 添加到购物车
		async addToCart(medicine) {
			try {
				const existingItem = this.cartItems.find(item => item.medicineId === medicine.id)
				
				if (existingItem) {
					// 如果已存在，增加数量
					await this.updateCartQuantity(existingItem, existingItem.quantity + 1)
				} else {
					// 新增购物车项
					const cartData = {
						userId: this.userInfo.id,
						medicineId: medicine.id,
						quantity: 1,
						price: medicine.price
					}
					
					const res = await cartAPI.create(cartData)
				if (res.code === 200) {
					// 重新加载购物车数据以确保同步
					await this.loadCartData()
					// showToast('已添加到购物车')
				} else {
						showToast(res.message || '添加失败')
					}
				}
			} catch (error) {
				console.error('添加到购物车失败:', error)
				showToast('添加失败')
			}
		},
		
		// 增加数量
		async increaseQuantity(medicine) {
			// 如果传入的是购物车项(有quantity属性)，直接使用
			if (medicine.quantity !== undefined) {
				await this.updateCartQuantity(medicine, medicine.quantity + 1)
				return
			}
			
			// 如果传入的是药品对象，查找对应的购物车项
			const item = this.cartItems.find(item => item.medicineId === medicine.id)
			if (item) {
				await this.updateCartQuantity(item, item.quantity + 1)
			} else {
				await this.addToCart(medicine)
			}
		},
		
		// 减少数量
		async decreaseQuantity(medicine) {
			// 如果传入的是购物车项(有quantity属性)，直接使用
			if (medicine.quantity !== undefined) {
				if (medicine.quantity > 1) {
					await this.updateCartQuantity(medicine, medicine.quantity - 1)
				} else {
					await this.removeFromCart(medicine)
				}
				return
			}
			
			// 如果传入的是药品对象，查找对应的购物车项
			const item = this.cartItems.find(item => item.medicineId === medicine.id)
			if (item) {
				if (item.quantity > 1) {
					await this.updateCartQuantity(item, item.quantity - 1)
				} else {
					await this.removeFromCart(item)
				}
			}
		},
		
		// 更新购物车数量
		async updateCartQuantity(item, newQuantity) {
			try {
				const res = await cartAPI.update({
					id: item.id,
					userId: this.userInfo.id,
					medicineId: item.medicineId,
					quantity: newQuantity,
					price: item.price
				})
				
				if (res.code === 200) {
				// 重新加载购物车数据以确保同步
				await this.loadCartData()
			} else {
					showToast(res.message || '更新失败')
				}
			} catch (error) {
				console.error('更新购物车失败:', error)
				showToast('更新失败')
			}
		},
		
		// 从购物车移除
		async removeFromCart(item) {
			try {
				const res = await cartAPI.delete(item.id)
				
				if (res.code === 200) {
					// 重新加载购物车数据以确保同步
					await this.loadCartData()
				} else {
					showToast(res.message || '删除失败')
				}
			} catch (error) {
				console.error('删除购物车项失败:', error)
				showToast('删除失败')
			}
		},
		
		// 切换购物车详情显示
		toggleCartDetail() {
			this.showCartDetail = !this.showCartDetail
			// 显示购物车时实时刷新数据
			if (this.showCartDetail) {
				this.loadCartData()
			}
		},
		
		// 清空购物车
		async clearCart() {
			try {
				// 批量删除购物车项
				for (const item of this.cartItems) {
					await cartAPI.delete(item.id)
				}
				this.cartItems = []
				this.cartCount = 0
				this.showCartDetail = false
				showToast('购物车已清空')
			} catch (error) {
				console.error('清空购物车失败:', error)
				showToast('清空失败')
			}
		},
		
		// 去结算
		goToCheckout() {
			if (this.cartItems.length === 0) {
				showToast('购物车为空')
				return
			}
			
			// 构建订单数据
			const orderData = {
				items: this.cartItems.map(item => ({
					medicineId: item.medicineId || item.id,
					medicineName: item.medicineName || item.name,
					medicineSpec: item.medicineSpec || item.spec,
					medicinePrice: item.medicinePrice || item.price,
					medicineImage: item.medicineImage || item.images,
					quantity: item.quantity,
					cartItemId: item.id, // 添加购物车商品ID
					subtotal: (item.medicinePrice || item.price) * item.quantity
				})),
				totalAmount: this.totalPrice,
				fromCart: true // 标识订单来源于购物车
			}
			
			// 跳转到订单确认页面，传递订单数据
			const orderDataStr = encodeURIComponent(JSON.stringify(orderData))
			navigateTo(`/pages/order-confirm/order-confirm?orderData=${orderDataStr}`)
		},
		
		// 去购物车页面
		goToCart() {
			navigateTo('/pages/cart/cart')
		},
		
		// 生成模拟热销药品
		generateMockHotMedicines() {
			const medicines = [
				{ name: '999感冒灵颗粒', spec: '10g*9袋', price: 15.8, originalPrice: 18.0, sales: 1256 },
				{ name: '阿莫西林胶囊', spec: '0.25g*24粒', price: 12.5, originalPrice: 15.0, sales: 987 },
				{ name: '布洛芬缓释胶囊', spec: '0.3g*20粒', price: 22.0, originalPrice: null, sales: 756 },
				{ name: '维生素C片', spec: '0.1g*100片', price: 8.9, originalPrice: 12.0, sales: 2134 },
				{ name: '复方甘草片', spec: '50片', price: 6.8, originalPrice: null, sales: 543 }
			]
			
			this.hotMedicines = medicines.map((medicine, index) => ({
				id: `hot_${index + 1}`,
				name: medicine.name,
				specification: medicine.spec,
				price: medicine.price,
				originalPrice: medicine.originalPrice,
				salesCount: medicine.sales,
				image: '/static/medicine-placeholder.png',
				manufacturer: '某某制药有限公司',
				categoryId: Math.floor(Math.random() * 7) + 1
			}))
		},
		
		// 加载推荐药品
		async loadRecommendedMedicines() {
			try {
				const res = await medicineAPI.getRecommendedList({ page: 1, size: 6 })
				
				if (res.code === 200) {
					this.recommendedMedicines = res.data.list || []
				} else {
					// 生成模拟数据
					this.generateMockRecommendedMedicines()
				}
			} catch (error) {
				console.error('加载推荐药品失败:', error)
				// 生成模拟数据
				this.generateMockRecommendedMedicines()
			}
		},
		
		// 生成模拟推荐药品
		generateMockRecommendedMedicines() {
			const medicines = [
				{ name: '板蓝根颗粒', spec: '10g*20袋', price: 18.5, originalPrice: 22.0 },
				{ name: '健胃消食片', spec: '0.8g*24片', price: 16.8, originalPrice: null },
				{ name: '复合维生素B片', spec: '100片', price: 25.0, originalPrice: 30.0 },
				{ name: '氯雷他定片', spec: '10mg*10片', price: 19.9, originalPrice: null },
				{ name: '蒙脱石散', spec: '3g*10袋', price: 21.5, originalPrice: 25.0 },
				{ name: '开塞露', spec: '20ml*10支', price: 12.8, originalPrice: 15.0 }
			]
			
			this.recommendedMedicines = medicines.map((medicine, index) => ({
				id: `recommended_${index + 1}`,
				name: medicine.name,
				specification: medicine.spec,
				price: medicine.price,
				originalPrice: medicine.originalPrice,
				image: '/static/medicine-placeholder.png',
				manufacturer: '某某制药有限公司',
				categoryId: Math.floor(Math.random() * 7) + 1
			}))
		},
		
		// 加载购物车数量
		async loadCartCount() {
			try {
				const res = await cartAPI.getCount(this.userInfo.id)
				
				if (res.code === 200) {
					this.cartCount = res.data || 0
				} else {
					// 从本地存储获取
					const cartItems = uni.getStorageSync('cartItems') || []
					this.cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
				}
			} catch (error) {
				console.error('加载购物车数量失败:', error)
				// 从本地存储获取
				const cartItems = uni.getStorageSync('cartItems') || []
				this.cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
			}
		},
		
		// 搜索输入防抖
		onSearchInput: debounce(function() {
			if (this.searchKeyword.trim()) {
				this.searchMedicines()
			} else {
				this.searchResults = []
			}
		}, 500),
		
		// 搜索药品
		async searchMedicines() {
			if (!this.searchKeyword.trim()) {
				this.searchResults = []
				return
			}
			
			this.searchLoading = true
			
			try {
				const res = await medicineAPI.search({
					keyword: this.searchKeyword.trim(),
					page: 1,
					size: 20
				})
				
				if (res.code === 200) {
					this.searchResults = res.data.list || []
				} else {
					// 生成模拟搜索结果
					this.generateMockSearchResults()
				}
			} catch (error) {
				console.error('搜索药品失败:', error)
				// 生成模拟搜索结果
				this.generateMockSearchResults()
			} finally {
				this.searchLoading = false
			}
		},
		
		// 生成模拟搜索结果
		generateMockSearchResults() {
			const keyword = this.searchKeyword.toLowerCase()
			const allMedicines = [...this.hotMedicines, ...this.recommendedMedicines]
			
			// 简单的模糊匹配
			this.searchResults = allMedicines.filter(medicine => 
				medicine.name.toLowerCase().includes(keyword) ||
				medicine.specification.toLowerCase().includes(keyword)
			)
			
			// 如果没有匹配结果，返回空数组
			if (this.searchResults.length === 0) {
				this.searchResults = []
			}
		},
		
		// 选择分类
		selectCategory(category) {
			this.selectedCategoryId = category.id
			this.selectedCategory = category
			this.currentMedicines = []
			this.medicinePage = 1
			this.medicineNoMore = false
			this.loadMedicinesByCategory()
		},
		
		// 查看药品详情
		viewMedicineDetail(medicine) {
			navigateTo(`/pages/medicine-detail/medicine-detail?id=${medicine.id}`)
		},
		
		// 查看全部药品
		viewAllMedicines() {
			navigateTo('/pages/medicine/medicine')
		},
		


		
		// 跳转到购物车
		goToCart() {
			navigateTo('/pages/cart/cart')
		},
		
		// 轮播图点击
		onBannerClick(banner) {
			if (banner.link) {
				navigateTo(banner.link)
			}
		}
	}
}
</script>

<style scoped>
.pharmacy-container {
	min-height: 100vh;
	background: #f8f9fa;
}

/* 搜索头部 */
.search-header {
	display: flex;
	align-items: center;
	padding: 24rpx 32rpx;
	background: white;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
	gap: 24rpx;
	border-bottom: 1rpx solid #eee;
}

.search-box {
	flex: 1;
	display: flex;
	align-items: center;
	background: #f8f9fa;
	border-radius: 32rpx;
	padding: 0 24rpx;
	height: 76rpx;
	border: 2rpx solid transparent;
	transition: all 0.3s ease;
}

.search-box:focus-within {
	border-color: #667eea;
	background: white;
	box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.15);
}

.search-icon {
	font-size: 30rpx;
	color: #999;
	margin-right: 16rpx;
}

.search-input {
	flex: 1;
	font-size: 30rpx;
	color: #333;
	height: 100%;
	border: none;
	background: transparent;
	outline: none;
}

.search-btn {
	padding: 0 24rpx;
	height: 56rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 28rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-left: 16rpx;
	box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.3);
	transition: all 0.3s ease;
}

.search-btn:active {
	transform: translateY(2rpx);
	box-shadow: 0 2rpx 8rpx rgba(102, 126, 234, 0.3);
}

.search-text {
	font-size: 26rpx;
	color: white;
	font-weight: 500;
}

.header-actions {
	display: flex;
	align-items: center;
	gap: 20rpx;
}



.cart-icon {
	position: relative;
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
}

.cart-text {
	font-size: 32rpx;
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

/* 轮播图 */
.banner-section {
	padding: 20rpx;
}

.banner-swiper {
	height: 300rpx;
	border-radius: 20rpx;
	overflow: hidden;
}

.banner-image {
	width: 100%;
	height: 100%;
	border-radius: 20rpx;
}

/* 通用区块样式 */
.section-title {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 30rpx 30rpx 20rpx;
}

.title-text {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.title-line {
	flex: 1;
	height: 2rpx;
	background: linear-gradient(to right, #667eea, transparent);
	margin-left: 20rpx;
}

.more-btn {
	display: flex;
	align-items: center;
	gap: 8rpx;
	cursor: pointer;
}

.more-text {
	font-size: 24rpx;
	color: #666;
}

.more-arrow {
	font-size: 20rpx;
	color: #666;
}

/* 主要内容区域 */
.main-content {
	display: flex;
	height: calc(100vh - 120rpx);
	background: white;
	padding-bottom: 140rpx;
}

/* 左侧分类导航 */
.category-sidebar {
	width: 200rpx;
	background: #f8f9fa;
	border-right: 1rpx solid #e9ecef;
}

.category-scroll {
	height: 100%;
}

.category-item {
	padding: 30rpx 20rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 12rpx;
	border-bottom: 1rpx solid #e9ecef;
	cursor: pointer;
	transition: all 0.3s ease;
}

.category-item.active {
	background: white;
	border-right: 4rpx solid #667eea;
	position: relative;
}

.category-item.active::before {
	content: '';
	position: absolute;
	left: 0;
	top: 0;
	bottom: 0;
	width: 4rpx;
	background: #667eea;
}

.category-icon {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: white;
	border-radius: 12rpx;
	box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
}

.category-item.active .category-icon {
	background: #667eea;
}

.icon-text {
	font-size: 28rpx;
}

.category-item.active .icon-text {
	filter: grayscale(1) brightness(10);
}

.category-name {
	font-size: 22rpx;
	color: #666;
	text-align: center;
	line-height: 1.2;
}

.category-item.active .category-name {
	color: #667eea;
	font-weight: bold;
}

/* 右侧药品内容 */
.medicine-content {
	flex: 1;
	display: flex;
	flex-direction: column;
}

.medicine-scroll {
	flex: 1;
	height: 100%;
}

.category-title {
	padding: 30rpx;
	background: white;
	border-bottom: 1rpx solid #e9ecef;
	sticky: top;
	z-index: 10;
}

.category-title .title-text {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

/* 药品列表 */
.medicine-list {
	padding: 24rpx;
	background: #f8f9fa;
}

.medicine-item {
	display: flex;
	align-items: center;
	padding: 24rpx;
	margin-bottom: 16rpx;
	background: white;
	border-radius: 20rpx;
	box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
	cursor: pointer;
	transition: all 0.3s ease;
	border: 1rpx solid #f0f0f0;
}

.medicine-item:hover {
	transform: translateY(-4rpx);
	box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.12);
	border-color: #667eea;
}

.medicine-item:active {
	transform: translateY(-2rpx);
}

.medicine-image {
	width: 128rpx;
	height: 128rpx;
	border-radius: 16rpx;
	margin-right: 24rpx;
	background: #f8f9fa;
	border: 2rpx solid #f0f0f0;
}

.medicine-info {
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	height: 160rpx;
	padding: 8rpx 0;
}

.medicine-name {
	font-size: 30rpx;
	font-weight: 600;
	color: #2c3e50;
	line-height: 1.3;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
	margin-bottom: 8rpx;
}

.medicine-spec {
	font-size: 24rpx;
	color: #7f8c8d;
	background: #f8f9fa;
	padding: 6rpx 10rpx;
	border-radius: 6rpx;
	display: inline-block;
	max-width: fit-content;
	margin-bottom: 8rpx;
}

.medicine-bottom {
	display: flex;
	align-items: center;
	justify-content: space-between;
	width: 100%;
}

.price-section {
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.current-price {
	font-size: 32rpx;
	font-weight: 700;
	color: #ff4757;
}

.original-price {
	font-size: 22rpx;
	color: #999;
	text-decoration: line-through;
}

/* 药品操作区域 */
.medicine-actions {
	display: flex;
	align-items: center;
	justify-content: flex-end;
}

.quantity-control {
	display: flex;
	align-items: center;
	gap: 12rpx;
	background: #f8f9fa;
	border-radius: 25rpx;
	padding: 8rpx 12rpx;
}

.quantity-btn {
	width: 40rpx;
	height: 40rpx;
	border-radius: 20rpx;
	background: #667eea;
	color: white;
	border: none;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
	font-weight: bold;
	cursor: pointer;
}

.quantity-text {
	font-size: 24rpx;
	font-weight: bold;
	color: #333;
	min-width: 30rpx;
	text-align: center;
}

.add-cart-btn {
	width: 50rpx;
	height: 50rpx;
	border-radius: 25rpx;
	background: #667eea;
	color: white;
	border: none;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 28rpx;
	font-weight: bold;
	cursor: pointer;
	transition: all 0.3s ease;
}

.add-cart-btn:hover {
	background: #5a67d8;
	transform: scale(1.1);
}

.add-text {
	color: white;
	font-size: 28rpx;
}

/* 底部购物车 */
.bottom-cart {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	height: 120rpx;
	background: white;
	border-top: 1rpx solid #e9ecef;
	display: flex;
	align-items: center;
	padding: 0 30rpx;
	box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.1);
	z-index: 100;
}

.cart-info {
	flex: 1;
	display: flex;
	align-items: center;
	gap: 20rpx;
	cursor: pointer;
}

.cart-icon-wrapper {
	position: relative;
	width: 80rpx;
	height: 80rpx;
	background: #667eea;
	border-radius: 40rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.3);
}

.cart-icon-wrapper.empty {
	background: #ccc;
	box-shadow: 0 4rpx 12rpx rgba(204, 204, 204, 0.3);
}

.cart-icon {
	font-size: 36rpx;
	color: white;
}

.cart-count {
	position: absolute;
	top: -12rpx;
	right: -12rpx;
	min-width: 36rpx;
	height: 36rpx;
	border-radius: 18rpx;
	background: #ff4757;
	display: flex;
	align-items: center;
	justify-content: center;
}

.count-text {
	font-size: 22rpx;
	color: white;
	font-weight: bold;
}

.cart-price {
	display: flex;
	flex-direction: column;
	gap: 4rpx;
}

.price-label {
	font-size: 24rpx;
	color: #666;
}

.total-price {
	font-size: 32rpx;
	font-weight: bold;
	color: #ff4757;
}

.checkout-btn {
	padding: 0 40rpx;
	height: 70rpx;
	background: #667eea;
	border-radius: 35rpx;
	border: none;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	transition: all 0.3s ease;
}

.checkout-btn:disabled {
	background: #ccc;
	cursor: not-allowed;
}

.checkout-btn:hover:not(:disabled) {
	background: #5a67d8;
	transform: translateY(-2rpx);
}

.checkout-text {
	font-size: 28rpx;
	color: white;
	font-weight: bold;
}

/* 购物车详情弹窗 */
.cart-detail-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 1000;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
}

.cart-detail {
	background: white;
	border-radius: 20rpx 20rpx 0 0;
	max-height: 80vh;
	display: flex;
	flex-direction: column;
	animation: slideUp 0.3s ease;
}

.cart-detail-content {
	background: white;
	border-radius: 20rpx 20rpx 0 0;
	max-height: 80vh;
	display: flex;
	flex-direction: column;
	animation: slideUp 0.3s ease;
}

@keyframes slideUp {
	from {
		transform: translateY(100%);
	}
	to {
		transform: translateY(0);
	}
}

.cart-header {
	padding: 30rpx;
	border-bottom: 1rpx solid #e9ecef;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.cart-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.clear-cart {
	font-size: 24rpx;
	color: #ff4757;
	background: none;
	border: none;
	cursor: pointer;
}

.cart-list {
	flex: 1;
	overflow-y: auto;
	padding: 20rpx;
	max-height: 400rpx;
}

.cart-item {
	display: flex;
	align-items: center;
	padding: 20rpx;
	margin-bottom: 20rpx;
	background: #f8f9fa;
	border-radius: 16rpx;
}

.cart-item-image {
	width: 100rpx;
	height: 100rpx;
	border-radius: 12rpx;
	margin-right: 20rpx;
	background: white;
}

.cart-item-info {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.cart-item-name {
	font-size: 26rpx;
	font-weight: bold;
	color: #333;
}

.cart-item-spec {
	font-size: 22rpx;
	color: #666;
}

.cart-item-price {
	font-size: 24rpx;
	color: #ff4757;
	font-weight: bold;
}

.cart-item-control {
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.control-btn {
	width: 50rpx;
	height: 50rpx;
	border: 2rpx solid #e9ecef;
	background: #f8f9fa;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
	color: #333;
	font-weight: bold;
	transition: all 0.3s ease;
}

.control-btn:active {
	background: #e9ecef;
}

.control-quantity {
	font-size: 24rpx;
	color: #333;
	font-weight: bold;
	min-width: 40rpx;
	text-align: center;
}

.cart-item-actions {
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.cart-detail-footer {
	padding: 30rpx;
	border-top: 1rpx solid #e9ecef;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.cart-total-info {
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.cart-total-count {
	font-size: 24rpx;
	color: #666;
}

.cart-total-price {
	font-size: 36rpx;
	font-weight: bold;
	color: #ff4757;
}

/* 空购物车详情 */
.empty-cart-detail {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 100rpx 40rpx;
	text-align: center;
}

.empty-cart-icon {
	font-size: 120rpx;
	margin-bottom: 30rpx;
	opacity: 0.3;
}

.empty-cart-text {
	font-size: 32rpx;
	color: #999;
	margin-bottom: 15rpx;
}

.empty-cart-tip {
	font-size: 26rpx;
	color: #ccc;
}

/* 加载状态 */
.loading-container {
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 60rpx;
}

.loading-text {
	font-size: 24rpx;
	color: #666;
}

/* 空状态 */
.empty-container {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 100rpx 60rpx;
}

.empty-icon {
	font-size: 120rpx;
	color: #ccc;
	margin-bottom: 30rpx;
}

.empty-text {
	font-size: 28rpx;
	color: #666;
	text-align: center;
	line-height: 1.5;
}

/* 药品分类 */
.category-section {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding-bottom: 30rpx;
}

.category-grid {
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	gap: 30rpx;
	padding: 0 30rpx;
}

.category-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 12rpx;
	cursor: pointer;
	transition: all 0.3s ease;
}

.category-item:active {
	transform: scale(0.95);
}

.category-icon {
	width: 80rpx;
	height: 80rpx;
	background: linear-gradient(135deg, #667eea, #764ba2);
	border-radius: 20rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 8rpx 20rpx rgba(102, 126, 234, 0.3);
}

.icon-text {
	font-size: 36rpx;
}

.category-name {
	font-size: 24rpx;
	color: #333;
	text-align: center;
}

/* 热销药品 */
.hot-medicines-section {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding-bottom: 30rpx;
}

.hot-medicines-scroll {
	white-space: nowrap;
	padding: 0 30rpx;
}

.hot-medicines-list {
	display: flex;
	gap: 20rpx;
}

.medicine-card {
	width: 280rpx;
	background: #f8f9fa;
	border-radius: 16rpx;
	padding: 20rpx;
	flex-shrink: 0;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
	transition: all 0.3s ease;
	cursor: pointer;
}

.medicine-card:active {
	transform: translateY(2rpx);
}

.card-medicine-image {
	width: 100%;
	height: 160rpx;
	border-radius: 12rpx;
	margin-bottom: 16rpx;
}

.card-medicine-info {
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.card-medicine-name {
	font-size: 26rpx;
	font-weight: bold;
	color: #333;
	line-height: 1.3;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.card-medicine-spec {
	font-size: 22rpx;
	color: #666;
}

.price-section {
	display: flex;
	align-items: baseline;
	gap: 8rpx;
	margin: 8rpx 0;
}

.current-price {
	font-size: 28rpx;
	font-weight: bold;
	color: #ff6b35;
}

.original-price {
	font-size: 22rpx;
	color: #999;
	text-decoration: line-through;
}

.card-medicine-actions {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 12rpx;
}

.sales-info {
	flex: 1;
}

.sales-text {
	font-size: 20rpx;
	color: #999;
}

.add-cart-btn {
	width: 50rpx;
	height: 50rpx;
	background: #667eea;
	border: none;
	border-radius: 25rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.3);
}

.add-text {
	font-size: 24rpx;
	color: white;
	font-weight: bold;
}

/* 搜索结果 */
.search-results {
	padding: 24rpx;
	padding-bottom: 164rpx;
	background: #f8f9fa;
	min-height: calc(100vh - 120rpx);
}

.results-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0 16rpx 24rpx;
	background: white;
	border-radius: 16rpx;
	margin-bottom: 24rpx;
	padding: 24rpx;
	box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.results-title {
	font-size: 34rpx;
	font-weight: 600;
	color: #2c3e50;
}

.results-count {
	font-size: 26rpx;
	color: #7f8c8d;
	background: #ecf0f1;
	padding: 8rpx 16rpx;
	border-radius: 20rpx;
}

.search-list {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}

.search-medicine-item {
	background: white;
	border-radius: 20rpx;
	padding: 24rpx;
	display: flex;
	gap: 24rpx;
	box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
	transition: all 0.3s ease;
	cursor: pointer;
	border: 1rpx solid #f0f0f0;
}

.search-medicine-item:hover {
	transform: translateY(-4rpx);
	box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.12);
	border-color: #667eea;
}

.search-medicine-item:active {
	transform: translateY(-2rpx);
}

.search-medicine-image {
	width: 128rpx;
	height: 128rpx;
	border-radius: 16rpx;
	flex-shrink: 0;
	background: #f8f9fa;
	border: 2rpx solid #f0f0f0;
}

.search-medicine-content {
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	height: 128rpx;
	padding: 8rpx 0;
	margin-left: 24rpx;
}

.search-medicine-name {
	font-size: 30rpx;
	font-weight: 600;
	color: #2c3e50;
	line-height: 1.3;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
	margin-bottom: 8rpx;
}

.search-medicine-spec {
	font-size: 24rpx;
	color: #7f8c8d;
	background: #f8f9fa;
	padding: 6rpx 10rpx;
	border-radius: 6rpx;
	display: inline-block;
	max-width: fit-content;
	margin-bottom: 8rpx;
}

.search-medicine-bottom {
	display: flex;
	align-items: center;
	justify-content: space-between;
	width: 100%;
}

.search-price-section {
	display: flex;
	align-items: center;
	gap: 12rpx;
}

.search-current-price {
	font-size: 32rpx;
	font-weight: 700;
	color: #ff4757;
}

.search-original-price {
	font-size: 26rpx;
	color: #bdc3c7;
	text-decoration: line-through;
}

.search-medicine-actions {
	display: flex;
	align-items: center;
	justify-content: flex-end;
}

.search-add-cart-btn {
	padding: 12rpx 24rpx;
	background: #667eea;
	color: white;
	border: none;
	border-radius: 20rpx;
	font-size: 24rpx;
}

.search-add-text {
	color: white;
}

/* 加载状态 */
.loading-container {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 60rpx 0;
}

.loading-spinner {
	width: 60rpx;
	height: 60rpx;
	border: 4rpx solid #f3f3f3;
	border-top: 4rpx solid #667eea;
	border-radius: 50%;
	animation: spin 1s linear infinite;
	margin-bottom: 20rpx;
}

@keyframes spin {
	0% { transform: rotate(0deg); }
	100% { transform: rotate(360deg); }
}

.loading-text {
	font-size: 28rpx;
	color: #999;
}

/* 空状态 */
.empty-search {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 80rpx 0;
}

.empty-icon {
	font-size: 100rpx;
	margin-bottom: 20rpx;
	opacity: 0.5;
}

.empty-text {
	font-size: 28rpx;
	color: #666;
	margin-bottom: 12rpx;
}

.empty-tip {
	font-size: 24rpx;
	color: #999;
}

/* 推荐药品 */
.recommended-section {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding-bottom: 30rpx;
}

.recommended-grid {
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 20rpx;
	padding: 0 30rpx;
}

.recommended-item {
	background: #f8f9fa;
	border-radius: 16rpx;
	padding: 20rpx;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
	transition: all 0.3s ease;
	cursor: pointer;
	position: relative;
}

.recommended-item:active {
	transform: translateY(2rpx);
}

.recommended-image {
	width: 100%;
	height: 140rpx;
	border-radius: 12rpx;
	margin-bottom: 16rpx;
}

.recommended-info {
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.recommended-name {
	font-size: 26rpx;
	font-weight: bold;
	color: #333;
	line-height: 1.3;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.recommended-spec {
	font-size: 22rpx;
	color: #666;
}

.recommended-price {
	display: flex;
	align-items: baseline;
	gap: 8rpx;
	margin: 8rpx 0;
}

.recommended-current-price {
	font-size: 28rpx;
	font-weight: bold;
	color: #ff6b35;
}

.recommended-original-price {
	font-size: 22rpx;
	color: #999;
	text-decoration: line-through;
}

.recommended-add-btn {
	position: absolute;
	bottom: 20rpx;
	right: 20rpx;
	width: 50rpx;
	height: 50rpx;
	background: #667eea;
	border: none;
	border-radius: 25rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.3);
}

.recommended-add-text {
	font-size: 24rpx;
	color: white;
	font-weight: bold;
}
</style>