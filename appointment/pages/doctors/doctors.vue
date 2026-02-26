<template>
	<view class="doctors-container">
		
		<!-- 筛选条件 -->
		<view class="filter-section">
			<scroll-view scroll-x="true" class="filter-scroll">
				<view class="filter-list">
					<view 
						class="filter-item" 
						:class="{ active: selectedTitle === '' }"
						@click="filterByTitle('')"
					>
						<text class="filter-text">全部</text>
					</view>
					<view 
						class="filter-item" 
						v-for="(title, index) in doctorTitles" 
						:key="index"
						:class="{ active: selectedTitle === title }"
						@click="filterByTitle(title)"
					>
						<text class="filter-text">{{ title }}</text>
					</view>
				</view>
			</scroll-view>
		</view>
		
		<!-- 医生列表 -->
		<view class="doctors-section">
			<!-- 加载状态 -->
			<view class="loading-container" v-if="loading">
				<view class="loading-spinner"></view>
				<text class="loading-text">加载中...</text>
			</view>
			
			<!-- 医生列表 -->
			<view class="doctors-list" v-else>
				<view 
					class="doctor-card" 
					v-for="(doctor, index) in filteredDoctors" 
					:key="doctor.id"
					@click="selectDoctor(doctor)"
				>
					<view class="doctor-avatar-section">
						<image 
							:src="getImgUrl(doctor.avatar)" 
							class="doctor-avatar"
							mode="aspectFill"
						></image>
						<view class="online-status" :class="{ online: doctor.status }">
							<text class="status-text">{{ doctor.status ? '在线' : '离线' }}</text>
						</view>
					</view>
					
					<view class="doctor-info">
						<view class="doctor-header">
							<text class="doctor-name">{{ doctor.name }}</text>
							<view class="doctor-title-badge">
								<text class="title-text">{{ doctor.title }}</text>
							</view>
						</view>
						
						<view class="doctor-details">
							<text class="department-name">{{ doctor.departmentName }}</text>
							<text class="experience">从业{{ doctor.experience || 10 }}年</text>
						</view>
						
						<text class="doctor-specialty" v-if="doctor.specialty">{{ doctor.specialty }}</text>
						
						<view class="doctor-stats">
							<view class="stat-item">
								<text class="stat-label">好评率</text>
								<text class="stat-value">{{ doctor.rating || 98 }}%</text>
							</view>
							<view class="stat-item">
								<text class="stat-label">接诊量</text>
								<text class="stat-value">{{ doctor.consultationCount || 1200 }}+</text>
							</view>
						</view>
						
						<view class="appointment-info">
							<view class="price-section">
								<text class="price-label">挂号费</text>
								<text class="price-value">¥{{ doctor.registrationFee || 50 }}</text>
							</view>
							
						</view>
					</view>
				</view>
				
				<!-- 空状态 -->
				<view class="empty-state" v-if="filteredDoctors.length === 0 && !loading">
					<view class="empty-icon">
						<text class="icon">👨‍⚕️</text>
					</view>
					<text class="empty-text">{{ selectedTitle ? '该职称暂无医生' : '暂无医生信息' }}</text>
					<button class="retry-btn" @click="loadDoctors">重新加载</button>
				</view>
			</view>
		</view>
		
		<!-- 底部提示 -->
		<view class="bottom-tip" v-if="filteredDoctors.length > 0">
			<text class="tip-text">点击医生卡片查看详情并预约</text>
		</view>
	</view>
</template>

<script>
import { doctorAPI } from '@/utils/api.js'
import { showToast, navigateTo, getImgUrl } from '@/utils/utils.js'

export default {
	data() {
		return {
			departmentId: '',
			departmentName: '',
			doctors: [],
			selectedTitle: '',
			doctorTitles: ['主任医师', '副主任医师', '主治医师', '住院医师'],
			loading: false
		}
	},
	
	computed: {
		filteredDoctors() {
			if (!this.selectedTitle) {
				return this.doctors
			}
			return this.doctors.filter(doctor => doctor.title === this.selectedTitle)
		}
	},
	
	onLoad(options) {
		this.departmentId = options.departmentId || ''
		this.departmentName = decodeURIComponent(options.departmentName || '')
		this.loadDoctors()
	},
	
	methods: {
		// 获取图片URL
		getImgUrl,
		
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},
		
		// 加载医生列表
		async loadDoctors() {
			this.loading = true
			
			try {
				const params = {
					page: 1,
					size: 50
				}
				
				let res
				if (this.departmentId) {
					// 如果有科室ID，使用按科室查询的接口
					res = await doctorAPI.getVOPageByDepartment(this.departmentId, params)
					console.log('医生信息1',res)
				} else {
					// 否则查询所有医生
					res = await doctorAPI.getVOPage(params)
					console.log('医生信息2',res)
				}
				
				if (res.code === 200) {
					this.doctors = res.data.list

					// this.doctors = (res.data.list || []).map(doctor => {
					// 	// 添加一些模拟数据
					// 	return {
					// 		...doctor,
					// 		isOnline: Math.random() > 0.3, // 70%概率在线
					// 		experience: Math.floor(Math.random() * 20) + 5,
					// 		rating: Math.floor(Math.random() * 10) + 90,
					// 		consultationCount: Math.floor(Math.random() * 2000) + 500,
					// 		registrationFee: [30, 50, 80, 120][Math.floor(Math.random() * 4)],
					// 		specialty: this.getRandomSpecialty(doctor.departmentName)
					// 	}
					// })
				} else {
					showToast(res.message || '加载医生失败')
				}
			} catch (error) {
				console.error('加载医生失败:', error)
				showToast('网络错误，请稍后重试')
			} finally {
				this.loading = false
			}
		},
		
		// 获取随机专长
		getRandomSpecialty(departmentName) {
			const specialties = {
				'内科': ['高血压', '糖尿病', '心脏病', '呼吸系统疾病'],
				'外科': ['普通外科', '骨科手术', '微创手术', '肿瘤切除'],
				'儿科': ['儿童感冒', '儿童发育', '疫苗接种', '儿童营养'],
				'妇科': ['妇科炎症', '不孕不育', '妇科肿瘤', '产前检查'],
				'骨科': ['骨折治疗', '关节疾病', '脊柱疾病', '运动损伤'],
				'眼科': ['近视治疗', '白内障', '青光眼', '眼底疾病']
			}
			
			const deptSpecialties = specialties[departmentName] || ['常见疾病诊治']
			return deptSpecialties[Math.floor(Math.random() * deptSpecialties.length)]
		},
		
		// 按职称筛选
		filterByTitle(title) {
			this.selectedTitle = title
		},
		
		// 选择医生
		selectDoctor(doctor) {
			
			
			// 跳转到医生详情页面
			navigateTo(`/pages/doctor-detail/doctor-detail?doctorId=${doctor.id}`)
		}
	}
}
</script>

<style scoped>
.doctors-container {
	min-height: 100vh;
	background: #f5f5f5;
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
	max-width: 400rpx;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.nav-placeholder {
	width: 60rpx;
}

/* 筛选区域 */
.filter-section {
	padding: 20rpx 0;
	background: white;
	border-bottom: 2rpx solid #f0f0f0;
}

.filter-scroll {
	white-space: nowrap;
}

.filter-list {
	display: flex;
	padding: 0 30rpx;
	gap: 20rpx;
}

.filter-item {
	padding: 16rpx 32rpx;
	border-radius: 40rpx;
	background: #f8f9fa;
	border: 2rpx solid transparent;
	transition: all 0.3s ease;
	cursor: pointer;
	flex-shrink: 0;
}

.filter-item.active {
	background: #667eea;
	border-color: #667eea;
}

.filter-text {
	font-size: 28rpx;
	color: #666;
	white-space: nowrap;
}

.filter-item.active .filter-text {
	color: white;
}

/* 医生列表 */
.doctors-section {
	padding: 20rpx;
}

.doctors-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.doctor-card {
	background: white;
	border-radius: 20rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
	transition: all 0.3s ease;
	cursor: pointer;
}

.doctor-card:active {
	transform: translateY(2rpx);
	box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.doctor-avatar-section {
	position: relative;
	width: 120rpx;
	float: left;
	margin-right: 30rpx;
}

.doctor-avatar {
	width: 120rpx;
	height: 120rpx;
	border-radius: 50%;
	border: 4rpx solid #f0f0f0;
}

.online-status {
	position: absolute;
	bottom: 0;
	right: 0;
	width: 40rpx;
	height: 24rpx;
	border-radius: 12rpx;
	background: #ccc;
	display: flex;
	align-items: center;
	justify-content: center;
}

.online-status.online {
	background: #4caf50;
}

.status-text {
	font-size: 18rpx;
	color: white;
	font-weight: bold;
}

.doctor-info {
	overflow: hidden;
}

.doctor-header {
	display: flex;
	align-items: center;
	margin-bottom: 16rpx;
}

.doctor-name {
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
	margin-right: 20rpx;
}

.doctor-title-badge {
	padding: 4rpx 12rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 12rpx;
}

.title-text {
	font-size: 20rpx;
	color: white;
	font-weight: bold;
}

.doctor-details {
	display: flex;
	align-items: center;
	margin-bottom: 16rpx;
	gap: 20rpx;
}

.department-name {
	font-size: 28rpx;
	color: #666;
}

.experience {
	font-size: 24rpx;
	color: #999;
}

.doctor-specialty {
	font-size: 26rpx;
	color: #007AFF;
	margin-bottom: 20rpx;
	display: block;
}

.doctor-stats {
	display: flex;
	gap: 40rpx;
	margin-bottom: 24rpx;
}

.stat-item {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.stat-label {
	font-size: 22rpx;
	color: #999;
	margin-bottom: 4rpx;
}

.stat-value {
	font-size: 28rpx;
	font-weight: bold;
	color: #333;
}

.appointment-info {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 20rpx;
	padding-top: 20rpx;
	border-top: 2rpx solid #f0f0f0;
}

.price-section {
	display: flex;
	align-items: baseline;
	gap: 8rpx;
}

.price-label {
	font-size: 24rpx;
	color: #999;
}

.price-value {
	font-size: 32rpx;
	font-weight: bold;
	color: #ff6b35;
}

.appointment-btn {
	width: 160rpx;
	height: 60rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	border: none;
	border-radius: 30rpx;
	font-size: 24rpx;
	font-weight: bold;
	transition: all 0.3s ease;
}

.appointment-btn.disabled {
	background: #ccc;
	cursor: not-allowed;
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

/* 空状态 */
.empty-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 100rpx 0;
}

.empty-icon {
	font-size: 120rpx;
	margin-bottom: 30rpx;
	opacity: 0.5;
}

.empty-text {
	font-size: 28rpx;
	color: #999;
	margin-bottom: 40rpx;
}

.retry-btn {
	width: 200rpx;
	height: 60rpx;
	background: #667eea;
	color: white;
	border: none;
	border-radius: 30rpx;
	font-size: 24rpx;
}

/* 底部提示 */
.bottom-tip {
	padding: 30rpx;
	text-align: center;
}

.tip-text {
	font-size: 24rpx;
	color: #999;
}
</style>