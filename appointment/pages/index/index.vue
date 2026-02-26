<template>
	<view class="container">
		<!-- 轮播图 -->
		<swiper class="banner" indicator-dots="true" autoplay="true" interval="3000" duration="500">
			<swiper-item v-for="(item, index) in banners" :key="index">
				<image :src="item.image" mode="aspectFill" class="banner-image"></image>
			</swiper-item>
		</swiper>
		
		<!-- 快捷功能 -->
		<view class="quick-menu">
			<view class="menu-title">快捷服务</view>
			<view class="menu-grid">
				<view class="menu-item" @click="navigateToAppointment">
					<view class="menu-icon appointment-icon">
						<text class="iconfont">📅</text>
					</view>
					<text class="menu-text">预约挂号</text>
				</view>
				<view class="menu-item" @click="navigateToConsultation">
					<view class="menu-icon consultation-icon">
						<text class="iconfont">💬</text>
					</view>
					<text class="menu-text">在线问诊</text>
				</view>
				<view class="menu-item" @click="navigateToMedicine">
					<view class="menu-icon medicine-icon">
						<text class="iconfont">💊</text>
					</view>
					<text class="menu-text">在线购药</text>
				</view>
				<view class="menu-item" @click="navigateToProfile">
					<view class="menu-icon profile-icon">
						<text class="iconfont">👤</text>
					</view>
					<text class="menu-text">个人中心</text>
				</view>
				
			</view>
		</view>
		
		<!-- 科室导航 -->
		<!-- <view class="department-section">
			<view class="section-header">
				<text class="section-title">热门科室</text>
				<text class="more-btn" @click="navigateToDepartments">更多 ></text>
			</view>
			<view class="department-grid">
				<view class="department-item" v-for="(dept, index) in hotDepartments" :key="index" @click="navigateToDoctors(dept.id)">
					<view class="dept-icon">
						<text>{{ dept.icon }}</text>
					</view>
					<text class="dept-name">{{ dept.name }}</text>
				</view>
			</view>
		</view> -->
		
		<!-- 推荐医生 -->
		<view class="doctor-section">
			<view class="section-header">
				<text class="section-title">推荐医生</text>
				<text class="more-btn" @click="navigateToDoctors()">更多 ></text>
			</view>
			<scroll-view scroll-x="true" class="doctor-scroll">
				<view class="doctor-list">
					<view class="doctor-card" v-for="(doctor, index) in recommendDoctors" :key="index" @click="navigateToDoctorDetail(doctor.id)">
						<image :src="getImgUrl(doctor.avatar, 'doctor')" class="doctor-avatar"></image>
						<view class="doctor-info">
							<text class="doctor-name">{{ doctor.name }}</text>
							<text class="doctor-title">{{ doctor.title }}</text>
							<text class="doctor-dept">{{ doctor.departmentName }}</text>
						</view>
					</view>
				</view>
			</scroll-view>
		</view>
		
		<!-- 健康资讯 -->
		<view class="news-section">
			<view class="section-header">
				<text class="section-title">健康资讯</text>
			</view>
			<view class="news-list">
				<view class="news-item" v-for="(article, index) in healthNews" :key="index" @click="navigateToArticleDetail(article)">
					<image :src="getImgUrl(article.image, 'article')" class="news-image"></image>
					<view class="news-content">
						<text class="news-title">{{ article.title }}</text>
						<text class="news-summary">{{ article.content || article.summary }}</text>
						<view class="news-meta">
							<text class="news-author" v-if="article.author">{{ article.author }}</text>
							<text class="news-time">{{ formatTime(article.createTime || article.time) }}</text>
							<text class="news-read-count" v-if="article.readCount">阅读 {{ article.readCount }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import { departmentAPI, doctorAPI, articleAPI } from '@/utils/api.js'
import { navigateTo, switchTab, userManager, getImgUrl } from '@/utils/utils.js'

export default {
	data() {
		return {
			banners: [
				{ image: '/static/banner1.jpg' },
				{ image: '/static/banner2.jpg' },
				{ image: '/static/banner3.jpg' }
			],
			hotDepartments: [
				{ id: 1, name: '内科', icon: '🫀' },
				{ id: 2, name: '外科', icon: '🔪' },
				{ id: 3, name: '儿科', icon: '👶' },
				{ id: 4, name: '妇科', icon: '👩' },
				{ id: 5, name: '骨科', icon: '🦴' },
				{ id: 6, name: '眼科', icon: '👁️' }
			],
			recommendDoctors: [],
			healthNews: []
		}
	},
	
	onLoad() {
		console.log('页面加载，开始获取推荐医生和健康资讯')
		this.loadRecommendDoctors()
		this.loadHealthNews()
	},
	
	onShow() {
		console.log('页面显示，刷新健康资讯数据')
		// 每次页面显示时重新加载健康资讯，确保阅读数量是最新的
		this.loadHealthNews()
	},
	
	methods: {
		// 获取图片URL
		getImgUrl,
		
		// 加载推荐医生
			async loadRecommendDoctors() {
				try {
					const res = await doctorAPI.getVOPage({ page: 1, size: 6 })
					if (res.code === 200) {
						this.recommendDoctors = res.data.list || []
						console.log('推荐医生数据:', this.recommendDoctors)
					}
				} catch (error) {
					console.error('加载推荐医生失败:', error)
				}
			},
		
		// 导航到预约挂号
		navigateToAppointment() {
			if (!userManager.isLoggedIn()) {
				this.navigateToLogin()
				return
			}
			navigateTo('/pages/departments/departments')
		},
		
		// 导航到在线问诊
		navigateToConsultation() {
			// 跳转到医生列表页面，让用户先选择医生
			navigateTo('/pages/doctors/doctors')
		},
		
		// 导航到在线购药
		navigateToMedicine() {
			switchTab('/pages/pharmacy/pharmacy')
		},
		
		// 导航到个人中心
		navigateToProfile() {
			switchTab('/pages/profile/profile')
		},
		
		// 导航到科室列表
		navigateToDepartments() {
			navigateTo('/pages/departments/departments')
		},
		
		// 导航到医生列表
		navigateToDoctors(departmentId) {
			const url = departmentId ? `/pages/doctors/doctors?departmentId=${departmentId}` : '/pages/doctors/doctors'
			navigateTo(url)
		},
		
		// 导航到医生详情
			navigateToDoctorDetail(doctorId) {
				console.log('点击医生卡片，医生ID:', doctorId)
				if (!doctorId) {
					console.error('医生ID为空，无法跳转')
					uni.showToast({
						title: '医生信息错误',
						icon: 'none'
					})
					return
				}
				navigateTo(`/pages/doctor-detail/doctor-detail?doctorId=${doctorId}`)
			},
		
		// 导航到登录页面
		navigateToLogin() {
			navigateTo('/pages/login/login')
		},
		
		// 加载健康资讯
		async loadHealthNews() {
			try {
				const res = await articleAPI.getOnlineArticles({ page: 1, size: 10 })
				console.log('健康咨询',res)
				if (res.code === 200) {
					this.healthNews = res.data.list || []
					console.log('健康资讯数据:', this.healthNews)
				}
			} catch (error) {
				console.error('加载健康资讯失败:', error)
				// 如果加载失败，使用默认数据
				this.healthNews = [
					{
						id: 1,
						title: '春季养生小贴士',
						content: '春季是养生的好时节，注意饮食调理和运动锻炼...',
						createTime: '2024-03-15'
					},
					{
						id: 2,
						title: '预防感冒的有效方法',
						content: '感冒是常见疾病，做好预防工作很重要...',
						createTime: '2024-03-14'
					}
				]
			}
		},
		
		// 导航到文章详情
		navigateToArticleDetail(article) {
			console.log('点击文章，文章ID:', article.id)
			if (!article.id) {
				console.error('文章ID为空，无法跳转')
				uni.showToast({
					title: '文章信息错误',
					icon: 'none'
				})
				return
			}
			// 增加阅读次数
			articleAPI.increaseReadCount(article.id).catch(err => {
				console.error('增加阅读次数失败:', err)
			})
			// 跳转到文章详情页面
			navigateTo(`/pages/article-detail/article-detail?articleId=${article.id}`)
		},
		
		// 导航到接口测试页面
		navigateToTest() {
			navigateTo('/pages/test/test')
		},
		
		// 格式化时间显示
		formatTime(timeStr) {
			if (!timeStr) return ''
			
			// 如果是ISO格式的时间戳，去掉T和秒数
			if (timeStr.includes('T')) {
				const date = new Date(timeStr)
				const year = date.getFullYear()
				const month = String(date.getMonth() + 1).padStart(2, '0')
				const day = String(date.getDate()).padStart(2, '0')
				const hours = String(date.getHours()).padStart(2, '0')
				const minutes = String(date.getMinutes()).padStart(2, '0')
				
				return `${year}-${month}-${day} ${hours}:${minutes}`
			}
			
			// 如果已经是格式化的时间，直接返回
			return timeStr
		}
	}
}
</script>

<style scoped>
.container {
	background-color: #f5f5f5;
	min-height: 100vh;
}

/* 轮播图 */
.banner {
	height: 400rpx;
	width: 100%;
}

.banner-image {
	width: 100%;
	height: 100%;
}

/* 快捷菜单 */
.quick-menu {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.menu-title {
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 30rpx;
}

.menu-grid {
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	gap: 20rpx;
}

.menu-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 20rpx;
	border-radius: 16rpx;
	transition: all 0.3s ease;
}

.menu-item:active {
	transform: scale(0.95);
	background-color: #f0f0f0;
}

.menu-icon {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-bottom: 16rpx;
	font-size: 40rpx;
}

.appointment-icon {
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.consultation-icon {
	background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.medicine-icon {
	background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.profile-icon {
	background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.test-icon {
	background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
}

.menu-text {
	font-size: 24rpx;
	color: #666;
	text-align: center;
}

/* 科室导航 */
.department-section {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.section-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 30rpx;
}

.section-title {
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
}

.more-btn {
	font-size: 28rpx;
	color: #007AFF;
}

.department-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 30rpx;
}

.department-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 30rpx 20rpx;
	border-radius: 16rpx;
	background: #f8f9fa;
	transition: all 0.3s ease;
}

.department-item:active {
	transform: scale(0.95);
	background-color: #e9ecef;
}

.dept-icon {
	font-size: 48rpx;
	margin-bottom: 16rpx;
}

.dept-name {
	font-size: 28rpx;
	color: #333;
	text-align: center;
}

/* 推荐医生 */
.doctor-section {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.doctor-scroll {
	white-space: nowrap;
}

.doctor-list {
	display: flex;
	gap: 20rpx;
}

.doctor-card {
	width: 200rpx;
	flex-shrink: 0;
	padding: 20rpx;
	border-radius: 16rpx;
	background: #f8f9fa;
	text-align: center;
	transition: all 0.3s ease;
}

.doctor-card:active {
	transform: scale(0.95);
	background-color: #e9ecef;
}

.doctor-avatar {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	margin: 0 auto 16rpx auto;
	display: block;
}

.doctor-info {
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.doctor-name {
	font-size: 28rpx;
	font-weight: bold;
	color: #333;
}

.doctor-title {
	font-size: 24rpx;
	color: #007AFF;
}

.doctor-dept {
	font-size: 22rpx;
	color: #999;
}

/* 健康资讯 */
.news-section {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
	margin-bottom: 40rpx;
}

.news-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.news-item {
	display: flex;
	gap: 20rpx;
	padding: 20rpx;
	border-radius: 16rpx;
	background: #f8f9fa;
	transition: all 0.3s ease;
}

.news-item:active {
	transform: scale(0.98);
	background-color: #e9ecef;
}

.news-image {
	width: 120rpx;
	height: 120rpx;
	border-radius: 12rpx;
	flex-shrink: 0;
}

.news-content {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.news-title {
	font-size: 28rpx;
	font-weight: bold;
	color: #333;
	line-height: 1.4;
}

.news-summary {
	font-size: 24rpx;
	color: #666;
	line-height: 1.4;
	overflow: hidden;
	text-overflow: ellipsis;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
}

.news-meta {
	display: flex;
	align-items: center;
	gap: 16rpx;
	flex-wrap: wrap;
}

.news-author {
	font-size: 22rpx;
	color: #007AFF;
	font-weight: bold;
}

.news-time {
	font-size: 22rpx;
	color: #999;
}

.news-read-count {
	font-size: 22rpx;
	color: #666;
	background: #f0f0f0;
	padding: 2rpx 8rpx;
	border-radius: 8rpx;
}
</style>
