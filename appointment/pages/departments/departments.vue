<template>
	<view class="departments-container">
		<!-- 顶部导航 -->
		<!-- <view class="nav-header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">科室医生</text>
			<view class="nav-placeholder"></view>
		</view> -->
		
		<!-- 主要内容区域 -->
		<view class="main-content">
			<!-- 左侧科室菜单 -->
			<view class="left-menu">
				<view class="menu-title">
					<text class="title-text">科室列表</text>
				</view>
				
				<!-- 加载状态 -->
				<view class="loading-container" v-if="loading">
					<view class="loading-spinner"></view>
					<text class="loading-text">加载中...</text>
				</view>
				
				<!-- 科室菜单列表 -->
				<scroll-view class="menu-scroll" scroll-y="true" v-else>
					<view 
						class="menu-item" 
						v-for="(dept, index) in departments" 
						:key="dept.id"
						:class="{ active: selectedDepartment && selectedDepartment.id === dept.id }"
						@click="selectDepartment(dept)"
					>
						<text class="menu-name">{{ dept.name }}</text>
						
					</view>
					
					<!-- 空状态 -->
					<view class="empty-state" v-if="departments.length === 0">
						<text class="empty-text">暂无科室信息</text>
						<button class="retry-btn" @click="loadDepartments">重新加载</button>
					</view>
				</scroll-view>
			</view>
			
			<!-- 右侧医生信息 -->
			<view class="right-content">
				<!-- 默认提示 -->
				<view class="default-tip" v-if="!selectedDepartment">
					<view class="tip-icon">
						<text class="icon">👨‍⚕️</text>
					</view>
					<text class="tip-text">请选择科室查看医生信息</text>
				</view>
				
				<!-- 医生列表 -->
				<view class="doctors-section" v-else>
					<view class="section-header">
						<text class="section-title">{{ selectedDepartment.name }}医生</text>
						<text class="doctor-count" v-if="doctors.length > 0">({{ doctors.length }}位医生)</text>
					</view>
					
					<!-- 医生加载状态 -->
					<view class="loading-container" v-if="doctorLoading">
						<view class="loading-spinner"></view>
						<text class="loading-text">加载医生信息...</text>
					</view>
					
					<!-- 医生列表 -->
					<scroll-view class="doctors-scroll" scroll-y="true" v-else>
						<view 
							class="doctor-card" 
							v-for="(doctor, index) in doctors" 
							:key="doctor.id"
							@click="selectDoctor(doctor)"
						>
							<view class="doctor-avatar">
								<image :src="getDoctorAvatar(doctor.avatar)" class="avatar-img"></image>
  							</view>
						<view class="doctor-info">
							<text class="doctor-name">{{ getDoctorName(doctor) }}</text>
							<text class="doctor-title">{{ doctor.title }}</text>
							<text class="doctor-specialty" v-if="doctor.specialty">{{ doctor.specialty }}</text>
							<view class="doctor-tags" v-if="doctor.tags">
								<text class="tag" v-for="(tag, tagIndex) in doctor.tags" :key="tagIndex">{{ tag }}</text>
							</view>
						</view>
							<view class="doctor-action">
								<text class="action-text">预约</text>
							</view>
						</view>
						
						<!-- 医生空状态 -->
						<view class="empty-doctors" v-if="doctors.length === 0">
							<view class="empty-icon">
								<text class="icon">👨‍⚕️</text>
							</view>
							<text class="empty-text">该科室暂无医生信息</text>
						</view>
					</scroll-view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import { departmentAPI, doctorAPI } from '@/utils/api.js'
import { showToast, navigateTo, getDoctorAvatar } from '@/utils/utils.js'

export default {
	data() {
		return {
			departments: [],
			doctors: [],
			selectedDepartment: null,
			loading: false,
			doctorLoading: false
		}
	},
	

	
	onLoad() {
		this.loadDepartments()
	},
	

	
	methods: {
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},
		
		// 加载科室列表
		async loadDepartments() {
			this.loading = true
			
			try {
			const res = await departmentAPI.getList()
				
				if (res.code === 200) {
					this.departments = res.data || []
					
					
				} else {
					showToast(res.message || '加载科室失败')
				}
			} catch (error) {
				console.error('加载科室失败:', error)
				showToast('网络错误，请稍后重试')
			} finally {
				this.loading = false
			}
		},
		
		// 选择科室
		async selectDepartment(department) {
			this.selectedDepartment = department
			this.doctors = []
			await this.loadDoctors(department.id)
		},
		
		// 加载医生列表
		async loadDoctors(departmentId) {
			this.doctorLoading = true
			
			try {
				const params = {
					page: 1,
					size: 50
				}
				const res = await doctorAPI.getVOPageByDepartment(departmentId, params)
				console.log('医生信息123',res)
				if (res.code === 200) {
					this.doctors = res.data.list || []
				} else {
					showToast(res.message || '加载医生失败')
				}
			} catch (error) {
				console.error('加载医生失败:', error)
				showToast('网络错误，请稍后重试')
			} finally {
				this.doctorLoading = false
			}
		},
		
		// 选择医生
		selectDoctor(doctor) {
			console.log('选择医生:', doctor)
			console.log('医生ID:', doctor.id)
			
			if (!doctor.id) {
				showToast('医生信息错误')
				return
			}
			
			// 跳转到医生详情页面 - 使用doctorId参数名
			navigateTo(`/pages/doctor-detail/doctor-detail?doctorId=${doctor.id}`)
		},
		
		// 获取医生头像URL
		getDoctorAvatar(avatarPath) {
			return getDoctorAvatar(avatarPath)
		},
		// 统一获取医生姓名，优先显示可用字段
		getDoctorName(doctor) {
			if (!doctor) return '未知姓名'
			return (
				doctor.doctorName ||
				doctor.name ||
				doctor.realName ||
				doctor.username ||
				'未知姓名'
			)
		}
	}
}
</script>

<style scoped>
.departments-container {
	height: 100vh;
	display: flex;
	flex-direction: column;
	background-color: #f5f5f5;
}

/* 顶部导航 */
.nav-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 88rpx;
	padding: 0 32rpx;
	background-color: #ffffff;
	border-bottom: 1rpx solid #e5e5e5;
	flex-shrink: 0;
}

.nav-back {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	background-color: #f8f8f8;
}

.back-icon {
	font-size: 36rpx;
	color: #333333;
	font-weight: bold;
}

.nav-title {
	font-size: 36rpx;
	font-weight: 600;
	color: #333333;
}

.nav-placeholder {
	width: 60rpx;
}

/* 主要内容区域 */
.main-content {
	flex: 1;
	display: flex;
	overflow: hidden;
}

/* 左侧科室菜单 */
.left-menu {
	width: 300rpx;
	background-color: #ffffff;
	border-right: 1rpx solid #e5e5e5;
	display: flex;
	flex-direction: column;
}

.menu-title {
	padding: 32rpx 24rpx 16rpx;
	border-bottom: 1rpx solid #f0f0f0;
	flex-shrink: 0;
}

.title-text {
	font-size: 28rpx;
	font-weight: 600;
	color: #333333;
}

.menu-scroll {
	flex: 1;
	height: 100%;
}

.menu-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 24rpx;
	border-bottom: 1rpx solid #f8f8f8;
	transition: background-color 0.3s ease;
	position: relative;
}

.menu-item:active {
	background-color: #f0f0f0;
}

.menu-item.active {
	background-color: #e3f2fd;
	border-right: 4rpx solid #2196f3;
}

.menu-name {
	font-size: 26rpx;
	color: #333333;
	flex: 1;
}

.menu-item.active .menu-name {
	color: #2196f3;
	font-weight: 500;
}

.menu-badge {
	min-width: 32rpx;
	height: 32rpx;
	background-color: #ff4757;
	border-radius: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0 8rpx;
}

.menu-badge .badge-text {
	font-size: 20rpx;
	color: #ffffff;
	line-height: 1;
}

/* 右侧医生信息 */
.right-content {
	flex: 1;
	background-color: #ffffff;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

/* 默认提示 */
.default-tip {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.tip-icon {
	margin-bottom: 24rpx;
}

.tip-icon .icon {
	font-size: 120rpx;
	opacity: 0.3;
}

.tip-text {
	font-size: 28rpx;
	color: #666666;
}

/* 医生列表区域 */
.doctors-section {
	flex: 1;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

.section-header {
	padding: 32rpx 32rpx 16rpx;
	border-bottom: 1rpx solid #f0f0f0;
	flex-shrink: 0;
	display: flex;
	align-items: center;
}

.section-title {
	font-size: 32rpx;
	font-weight: 600;
	color: #333333;
	margin-right: 16rpx;
}

.doctor-count {
	font-size: 24rpx;
	color: #666666;
}

.doctors-scroll {
	flex: 1;
	height: 100%;
	padding: 0 32rpx;
}

/* 医生卡片 */
.doctor-card {
	display: flex;
	align-items: center;
	padding: 24rpx 0;
	border-bottom: 1rpx solid #f0f0f0;
	transition: background-color 0.3s ease;
}

.doctor-card:last-child {
	border-bottom: none;
}

.doctor-card:active {
	background-color: #f8f9fa;
}

.doctor-avatar {
	width: 100rpx;
	height: 100rpx;
	margin-right: 24rpx;
	flex-shrink: 0;
}

.avatar-img {
	width: 100%;
	height: 100%;
	border-radius: 50%;
	object-fit: cover;
	background-color: #f0f0f0;
}

.doctor-info {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 8rpx;
}

.doctor-name {
	font-size: 30rpx;
	font-weight: 500;
	color: #333333;
}

.doctor-title {
	font-size: 26rpx;
	color: #666666;
}

.doctor-specialty {
	font-size: 24rpx;
	color: #999999;
}

.doctor-tags {
	display: flex;
	flex-wrap: wrap;
	gap: 8rpx;
}

.tag {
	padding: 4rpx 8rpx;
	background-color: #e3f2fd;
	color: #2196f3;
	font-size: 20rpx;
	border-radius: 8rpx;
}

.doctor-action {
	width: 80rpx;
	height: 60rpx;
	background-color: #2196f3;
	border-radius: 30rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.action-text {
	font-size: 24rpx;
	color: #ffffff;
}

/* 加载状态 */
.loading-container {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 80rpx 0;
}

.loading-spinner {
	width: 60rpx;
	height: 60rpx;
	border: 4rpx solid #f0f0f0;
	border-top: 4rpx solid #2196f3;
	border-radius: 50%;
	animation: spin 1s linear infinite;
	margin-bottom: 24rpx;
}

@keyframes spin {
	0% { transform: rotate(0deg); }
	100% { transform: rotate(360deg); }
}

.loading-text {
	font-size: 28rpx;
	color: #666666;
}

/* 空状态 */
.empty-state, .empty-doctors {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 80rpx 0;
}

.empty-icon {
	margin-bottom: 24rpx;
}

.empty-icon .icon {
	font-size: 80rpx;
	opacity: 0.3;
}

.empty-text {
	font-size: 28rpx;
	color: #666666;
	margin-bottom: 32rpx;
}

.retry-btn {
	padding: 16rpx 32rpx;
	background-color: #2196f3;
	color: #ffffff;
	border: none;
	border-radius: 24rpx;
	font-size: 26rpx;
}

.retry-btn:active {
	background-color: #1976d2;
}
</style>