<template>
	<view class="profile-container">
		<!-- 用户信息头部 -->
		<view class="profile-header">
			<view class="header-bg">
				<view class="bg-decoration">
					<view class="decoration-circle circle1"></view>
					<view class="decoration-circle circle2"></view>
				</view>
			</view>
			
			<view class="user-info" v-if="userInfo">
				<image :src="getImgUrl(userInfo.avatar, 'user') || '/static/default-avatar.png'" class="user-avatar" @click="changeAvatar"></image>
				<view class="user-details">
					<text class="user-name">{{ userInfo.realName || userInfo.username || '未设置姓名' }}</text>
					<text class="user-phone">{{ formatPhone(userInfo.phone) }}</text>
				</view>
				<view class="edit-btn" @click="editProfile">
					<text class="edit-icon">✏️</text>
				</view>
			</view>
			
			<view class="login-prompt" v-else>
				<image src="/static/default-avatar.png" class="default-avatar"></image>
				<text class="prompt-text">请先登录</text>
				<button class="login-btn" @click="goToLogin">立即登录</button>
			</view>
		</view>
		
		<!-- 功能菜单 -->
		<view class="menu-section">
			<!-- 我的服务 -->
			<view class="menu-group">
				<view class="group-title">我的服务</view>
				<view class="menu-list">
					<view class="menu-item" @click="navigateToAppointments">
						<view class="menu-icon appointment-icon">
							<text class="icon">📅</text>
						</view>
						<view class="menu-content">
							<text class="menu-title">我的预约</text>
							<text class="menu-desc">查看预约记录</text>
						</view>
					
						<text class="menu-arrow">></text>
					</view>
					
					<view class="menu-item" @click="navigateToConsultations">
						<view class="menu-icon consultation-icon">
							<text class="icon">💬</text>
						</view>
						<view class="menu-content">
							<text class="menu-title">问诊记录</text>
							<text class="menu-desc">查看问诊历史</text>
						</view>
						<text class="menu-arrow">></text>
					</view>
					
					<view class="menu-item" @click="navigateToOrders">
						<view class="menu-icon order-icon">
							<text class="icon">📦</text>
						</view>
						<view class="menu-content">
							<text class="menu-title">我的订单</text>
							<text class="menu-desc">药品订单管理</text>
						</view>
						<text class="menu-arrow">></text>
					</view>
				</view>
			</view>
			
			<!-- 账户安全 -->
			<view class="menu-group">
				<view class="group-title">账户安全</view>
				<view class="menu-list">
					<view class="menu-item" @click="navigateToChangePassword">
						<view class="menu-icon password-icon">
							<text class="icon">🔒</text>
						</view>
						<view class="menu-content">
							<text class="menu-title">修改密码</text>
							<text class="menu-desc">更改登录密码</text>
						</view>
						<text class="menu-arrow">></text>
					</view>
				</view>
			</view>
			
			
		</view>
		
		<!-- 退出登录按钮 -->
		<view class="logout-section" v-if="userInfo">
			<button class="logout-btn" @click="handleLogout">退出登录</button>
		</view>
	</view>
</template>

<script>
import { userAPI, appointmentAPI } from '@/utils/api.js'
import { userManager, showToast, showModal, navigateTo, getImgUrl } from '@/utils/utils.js'

export default {
	data() {
		return {
			userInfo: null,
			appointmentCount: 0
		}
	},
	
	onShow() {
		this.loadUserInfo()
		// this.loadAppointmentCount()
	},
	
	methods: {
		getImgUrl,
		// 加载用户信息
		loadUserInfo() {
			this.userInfo = userManager.getUserInfo()
			console.log('用户信息',this.userInfo)
		},
		
		// 加载预约数量
		async loadAppointmentCount() {
			if (!userManager.isLoggedIn()) return
			
			try {
				const res = await appointmentAPI.getPageVO({ page: 1, size: 1, status: 'PENDING' })
				if (res.code === 200) {
					this.appointmentCount = res.data.total || 0
				}
			} catch (error) {
				console.error('加载预约数量失败:', error)
			}
		},
		
		// 格式化手机号
		formatPhone(phone) {
			if (!phone) return ''
			return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1****$3')
		},
		
		// 更换头像
		changeAvatar() {
			uni.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: (res) => {
					// 这里应该上传头像到服务器
					showToast('头像上传功能开发中')
				}
			})
		},
		
		// 编辑个人信息
		editProfile() {
			navigateTo('/pages/edit-profile/edit-profile')
		},
		
		// 去登录
		goToLogin() {
			navigateTo('/pages/login/login')
		},
		
		// 导航到我的预约
		navigateToAppointments() {
			if (!this.checkLogin()) return
			navigateTo('/pages/appointment-list/appointment-list')
		},
		
		// 导航到问诊记录
		navigateToConsultations() {
			if (!this.checkLogin()) return
			navigateTo('/pages/consultation-list/consultation-list')
		},
		
		// 导航到我的订单
		navigateToOrders() {
			if (!this.checkLogin()) return
			navigateTo('/pages/order-list/order-list')
		},
		
		// 导航到修改密码
		navigateToChangePassword() {
			if (!this.checkLogin()) return
			navigateTo('/pages/change-password/change-password')
		},
		
		// 导航到健康档案
		navigateToHealthRecord() {
			if (!this.checkLogin()) return
			navigateTo('/pages/health-record/health-record')
		},
		
		// 导航到家庭成员
		navigateToFamilyMembers() {
			if (!this.checkLogin()) return
			navigateTo('/pages/family-members/family-members')
		},
		
		// 导航到设置
		navigateToSettings() {
			navigateTo('/pages/settings/settings')
		},
		
		// 导航到帮助
		navigateToHelp() {
			navigateTo('/pages/help/help')
		},
		
		// 导航到关于我们
		navigateToAbout() {
			navigateTo('/pages/about/about')
		},
		
		// 检查登录状态
		checkLogin() {
			if (!userManager.isLoggedIn()) {
				this.goToLogin()
				return false
			}
			return true
		},
		
		// 处理退出登录
		handleLogout() {
			showModal({
				title: '确认退出',
				content: '确定要退出登录吗？',
				success: (res) => {
					if (res.confirm) {
						userManager.logout()
						this.userInfo = null
						this.appointmentCount = 0
						showToast('已退出登录')
					}
				}
			})
		}
	}
}
</script>

<style scoped>
.profile-container {
	min-height: 100vh;
	background: #f5f5f5;
}

/* 用户信息头部 */
.profile-header {
	position: relative;
	height: 400rpx;
	overflow: hidden;
}

.header-bg {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.bg-decoration {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	overflow: hidden;
}

.decoration-circle {
	position: absolute;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.1);
}

.circle1 {
	width: 300rpx;
	height: 300rpx;
	top: -150rpx;
	right: -100rpx;
	animation: float 8s ease-in-out infinite;
}

.circle2 {
	width: 200rpx;
	height: 200rpx;
	bottom: -100rpx;
	left: -50rpx;
	animation: float 10s ease-in-out infinite reverse;
}

@keyframes float {
	0%, 100% { transform: translateY(0px) rotate(0deg); }
	50% { transform: translateY(-20px) rotate(180deg); }
}

.user-info {
	position: absolute;
	bottom: 60rpx;
	left: 40rpx;
	right: 40rpx;
	display: flex;
	align-items: center;
}

.user-avatar {
	width: 120rpx;
	height: 120rpx;
	border-radius: 50%;
	border: 6rpx solid rgba(255, 255, 255, 0.3);
	margin-right: 30rpx;
}

.user-details {
	flex: 1;
}

.user-name {
	font-size: 36rpx;
	font-weight: bold;
	color: white;
	display: block;
	margin-bottom: 12rpx;
}

.user-phone {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.8);
	display: block;
}

.edit-btn {
	width: 60rpx;
	height: 60rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.2);
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
}

.edit-icon {
	font-size: 28rpx;
}

.login-prompt {
	position: absolute;
	bottom: 60rpx;
	left: 40rpx;
	right: 40rpx;
	text-align: center;
}

.default-avatar {
	width: 120rpx;
	height: 120rpx;
	border-radius: 50%;
	margin-bottom: 20rpx;
	opacity: 0.7;
}

.prompt-text {
	font-size: 32rpx;
	color: rgba(255, 255, 255, 0.9);
	display: block;
	margin-bottom: 30rpx;
}

.login-btn {
	width: 200rpx;
	height: 60rpx;
	background: rgba(255, 255, 255, 0.2);
	color: white;
	border: 2rpx solid rgba(255, 255, 255, 0.3);
	border-radius: 30rpx;
	font-size: 28rpx;
}

/* 功能菜单 */
.menu-section {
	padding: 20rpx;
}

.menu-group {
	margin-bottom: 30rpx;
}

.group-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 20rpx;
	padding-left: 10rpx;
}

.menu-list {
	background: white;
	border-radius: 20rpx;
	overflow: hidden;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.menu-item {
	display: flex;
	align-items: center;
	padding: 30rpx;
	border-bottom: 2rpx solid #f5f5f5;
	transition: all 0.3s ease;
	cursor: pointer;
}

.menu-item:last-child {
	border-bottom: none;
}

.menu-item:active {
	background-color: #f8f9fa;
}

.menu-icon {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 30rpx;
}

.appointment-icon {
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.consultation-icon {
	background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.order-icon {
	background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.health-icon {
	background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.family-icon {
	background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.settings-icon {
	background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
}

.help-icon {
	background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
}

.about-icon {
	background: linear-gradient(135deg, #e0c3fc 0%, #9bb5ff 100%);
}

.password-icon {
	background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
}

.icon {
	font-size: 36rpx;
	color: white;
}

.menu-content {
	flex: 1;
}

.menu-title {
	font-size: 32rpx;
	font-weight: 500;
	color: #333;
	display: block;
	margin-bottom: 8rpx;
}

.menu-desc {
	font-size: 24rpx;
	color: #999;
	display: block;
}

.menu-badge {
	min-width: 40rpx;
	height: 40rpx;
	background: #ff4757;
	border-radius: 20rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 20rpx;
}

.badge-text {
	font-size: 20rpx;
	color: white;
	font-weight: bold;
	padding: 0 8rpx;
}

.menu-arrow {
	font-size: 28rpx;
	color: #ccc;
}

/* 退出登录 */
.logout-section {
	padding: 40rpx 20rpx;
}

.logout-btn {
	width: 100%;
	height: 88rpx;
	background: white;
	color: #ff4757;
	border: 2rpx solid #ff4757;
	border-radius: 16rpx;
	font-size: 32rpx;
	font-weight: bold;
	transition: all 0.3s ease;
}

.logout-btn:active {
	background: #ff4757;
	color: white;
}
</style>