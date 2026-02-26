<template>
	<view class="consultation-select-container">
		
		
		<!-- 问诊说明卡片 -->
		<view class="consultation-info-card">
			<view class="info-header">
				<view class="info-icon">💬</view>
				<text class="info-title">在线问诊</text>
			</view>
			<text class="info-desc">选择专业医生进行在线咨询，快速获得专业医疗建议</text>
			<view class="info-features">
				<view class="feature-item">
					<text class="feature-icon">⚡</text>
					<text class="feature-text">即时响应</text>
				</view>
				<view class="feature-item">
					<text class="feature-icon">🔒</text>
					<text class="feature-text">隐私保护</text>
				</view>
				<view class="feature-item">
					<text class="feature-icon">💰</text>
					<text class="feature-text">费用透明</text>
				</view>
			</view>
		</view>
		
		<!-- 主要内容区域 -->
		<view class="main-content">
			<!-- 左侧科室导航 -->
			<view class="department-sidebar">
				<scroll-view scroll-y="true" class="department-scroll">
					<view 
						class="department-item"
						:class="{ 'active': Number(selectedDepartment) === Number(dept.id) }"
						v-for="(dept, index) in departments" 
						:key="dept.id"
						@click="selectDepartment(dept.id)"
					>
						<text class="dept-name">{{ dept.name }}</text>
					</view>
				</scroll-view>
			</view>
			
			<!-- 右侧医生列表 -->
			<view class="doctors-content">
				<scroll-view scroll-y="true" class="doctors-scroll">
					<!-- 科室标题 -->
					<view class="department-title" v-if="selectedDepartmentName">
						<text class="title-text">{{ selectedDepartmentName }}</text>
						<text class="online-count">{{ onlineDoctorsCount }}位医生在线</text>
					</view>
					
					<!-- 医生列表 -->
					<view class="doctors-list" v-if="filteredDoctors.length > 0">
						<view 
							class="doctor-card" 
							v-for="(doctor, index) in filteredDoctors" 
							:key="doctor.id"
							@click="viewDoctorDetail(doctor.id)"
						>
							<view class="doctor-info">
								<view class="doctor-avatar-section">
									<image 
										:src="getDoctorAvatar(doctor.avatar)" 
										class="doctor-avatar"
										mode="aspectFill"
									></image>
									<view class="online-status" :class="{ online: doctor.isOnline }">
										<text class="status-dot"></text>
										<text class="status-text">{{ doctor.isOnline ? '在线' : '离线' }}</text>
									</view>
								</view>
								
								<view class="doctor-details">
									<view class="doctor-header">
										<text class="doctor-name">{{ doctor.name }}</text>
										<view class="title-badge">
											<text class="title-text">{{ doctor.title }}</text>
										</view>
									</view>
									
									<text class="department-name">{{ doctor.departmentName }}</text>
									
									<view class="doctor-stats">
										<!-- <view class="stat-item">
											<text class="stat-label">经验</text>
											<text class="stat-value">{{ doctor.experience || 10 }}年</text>
										</view> -->
										<view class="stat-item">
											<text class="stat-label">问诊费</text>
											<text class="stat-value">¥{{ doctor.consultationFee || 50 }}</text>
										</view>
									</view>
									
									<text class="doctor-specialty">{{ doctor.specialty || '擅长常见疾病诊疗' }}</text>
								</view>
							</view>
							
							<view class="consultation-action">
								<button 
									class="consultation-btn" 
									:class="{ disabled: !doctor.isOnline }"
									@click.stop="startConsultation(doctor)"
								>
									{{ doctor.isOnline ? '立即问诊' : '医生离线' }}
								</button>
							</view>
						</view>
					</view>
					
					<!-- 无医生提示 -->
					<view class="no-doctors" v-else>
						<view class="no-doctors-icon">👨‍⚕️</view>
						<text class="no-doctors-text">该科室暂无在线医生</text>
						<text class="no-doctors-tip">请选择其他科室或稍后再试</text>
					</view>
				</scroll-view>
			</view>
		</view>
	</view>
</template>

<script>
import { doctorAPI, departmentAPI, consultationAPI } from '@/utils/api.js'
import { showToast, showModal, navigateTo, getDoctorAvatar } from '@/utils/utils.js'

export default {
	data() {
		return {
			departments: [],
			doctors: [],
			selectedDepartment: null,
			loading: false,
			isFirstLoad: true
		}
	},
	
	computed: {
		// 筛选后的医生列表
		filteredDoctors() {
			if (this.selectedDepartment === null || this.selectedDepartment === undefined) {
				return this.doctors
			}
			const selected = Number(this.selectedDepartment)
			return this.doctors.filter(d => Number(d.departmentId) === selected)
		},
		
		// 在线医生数量
		onlineDoctorsCount() {
			return this.filteredDoctors.filter(doctor => doctor.isOnline).length
		},
		
		// 选中科室名称
		selectedDepartmentName() {
			if (!this.selectedDepartment) {
				return '全部科室'
			}
			const selected = Number(this.selectedDepartment)
			const dept = this.departments.find(d => Number(d.id) === selected)
			return dept ? dept.name : '全部科室'
		}
	},
	
	onLoad() {
		this.isFirstLoad = true
		this.initData()
	},
	
	onShow() {
		// 避免首次加载时重复调用，只在页面重新显示时刷新医生状态
		if (!this.isFirstLoad) {
			this.loadDoctors()
		}
		this.isFirstLoad = false
	},
	
	methods: {
		// 获取医生头像
		getDoctorAvatar,
		
		// 初始化数据
		async initData() {
			await Promise.all([
				this.loadDepartments(),
				this.loadDoctors()
			])
		},
		
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},
		
		// 加载科室列表
		async loadDepartments() {
			try {
				const res = await departmentAPI.getList()
				if (res.code === 200) {
					this.departments = [
						{ id: null, name: '全部科室' },
						...res.data
					]
				}
			} catch (error) {
				console.error('加载科室失败:', error)
			}
		},
		
		// 加载医生列表
		async loadDoctors() {
			try {
				const res = await doctorAPI.getVOPage({ page: 1, size: 50 })
				console.log('加载医生列表',res)
				if (res.code === 200) {
					this.doctors = res.data.list.map(doctor => ({
						...doctor,
						isOnline: doctor.status === 1 // 使用数据库中的status字段判断在线状态
					}))
				}
			} catch (error) {
				console.error('加载医生列表失败:', error)
			}
		},
		
		// 选择科室
		selectDepartment(departmentId) {
			this.selectedDepartment = departmentId
		},
		
		// 查看医生详情
		viewDoctorDetail(doctorId) {
			navigateTo(`/pages/doctor-detail/doctor-detail?doctorId=${doctorId}`)
		},
		
		// 开始问诊
		async startConsultation(doctor) {
			if (!doctor.isOnline) {
				showToast('医生当前离线，无法进行问诊')
				return
			}
			
			try {
				const confirmed = await showModal({
					title: '开始问诊',
					content: `确认与${doctor.name}医生开始在线问诊？\n问诊费用：¥${doctor.consultationFee || 50}`,
					confirmText: '开始问诊',
					cancelText: '取消'
				})
				
				if (!confirmed) return
				
				// 弹出输入框让用户输入问诊信息
				const consultationInfo = await this.showConsultationInputDialog()
				if (!consultationInfo) return
				
				// 创建问诊数据，使用用户在输入页面填写的完整信息
				const consultationData = {
					doctorId: doctor.id,
					consultationFee: doctor.consultationFee || 50,
					title: consultationInfo.title,
					description: consultationInfo.description,
					patientName: consultationInfo.patientName || '匿名患者',
					patientGender: consultationInfo.patientGender === '男' ? 1 : (consultationInfo.patientGender === '女' ? 2 : null),
					patientAge: consultationInfo.patientAge,
					images: consultationInfo.images && consultationInfo.images.length > 0 
						? JSON.stringify(consultationInfo.images) 
						: null
				}
				
				// 调用API创建问诊
				const createRes = await consultationAPI.create(consultationData)
				if (createRes.code === 200) {
					// 跳转到问诊页面，传递问诊ID
					navigateTo(`/pages/consultation/consultation?consultationId=${createRes.data}`)
				} else {
					showToast('创建问诊失败，请稍后重试')
				}
			} catch (error) {
				console.error('开始问诊失败:', error)
				showToast('开始问诊失败，请稍后重试')
			}
		},
		
		// 显示问诊信息输入对话框
		showConsultationInputDialog() {
			return new Promise((resolve) => {
				// 使用自定义页面作为弹框
				uni.navigateTo({
					url: '/pages/consultation-input/consultation-input',
					events: {
						// 接收从输入页面返回的数据
						consultationInputComplete: (data) => {
							if (data && data.title && data.description && data.patientName) {
								resolve({
									title: data.title,
									description: data.description,
									patientName: data.patientName,
									patientGender: data.patientGender,
									patientAge: data.patientAge,
									images: data.images || []
								})
							} else {
								resolve(null)
							}
						}
					}
				})
			})
		}
	}
}
</script>

<style scoped>
.consultation-select-container {
	min-height: 100vh;
	background: #f5f5f5;
	padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
	display: flex;
	flex-direction: column;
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

.nav-placeholder {
	width: 60rpx;
}

/* 问诊说明卡片 */
.consultation-info-card {
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 40rpx;
	color: white;
}

.info-header {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;
}

.info-icon {
	font-size: 48rpx;
	margin-right: 20rpx;
}

.info-title {
	font-size: 40rpx;
	font-weight: bold;
}

.info-desc {
	font-size: 28rpx;
	line-height: 1.6;
	margin-bottom: 30rpx;
	opacity: 0.9;
}

.info-features {
	display: flex;
	justify-content: space-between;
}

.feature-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	flex: 1;
}

.feature-icon {
	font-size: 32rpx;
	margin-bottom: 8rpx;
}

.feature-text {
	font-size: 24rpx;
	opacity: 0.9;
}

/* 主要内容区域 */
.main-content {
	display: flex;
	flex: 1;
	min-height: 0; /* 允许flex子项收缩 */
	margin: 20rpx;
	background: white;
	border-radius: 20rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
	overflow: hidden;
}

/* 左侧科室导航 */
.department-sidebar {
	width: 200rpx;
	background: #f8f9fa;
	border-right: 2rpx solid #e9ecef;
}

.department-scroll {
	height: 100%;
}

.department-item {
	padding: 30rpx 20rpx;
	border-bottom: 2rpx solid #e9ecef;
	transition: all 0.3s ease;
	cursor: pointer;
	position: relative;
}

.department-item:last-child {
	border-bottom: none;
}

.department-item.active {
	background: #667eea;
	color: white;
}

.department-item.active::after {
	content: '';
	position: absolute;
	right: 0;
	top: 50%;
	transform: translateY(-50%);
	width: 6rpx;
	height: 40rpx;
	background: #667eea;
	border-radius: 6rpx 0 0 6rpx;
}

.dept-name {
	font-size: 26rpx;
	color: #333;
	text-align: center;
	line-height: 1.4;
	word-break: break-all;
}

.department-item.active .dept-name {
	color: white;
	font-weight: bold;
}

/* 右侧医生内容 */
.doctors-content {
	flex: 1;
	display: flex;
	flex-direction: column;
}

.doctors-scroll {
	flex: 1;
	padding: 30rpx;
	padding-bottom: 80rpx;
}

/* 科室标题 */
.department-title {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 30rpx;
	padding-bottom: 20rpx;
	border-bottom: 2rpx solid #e9ecef;
}

.department-title .title-text {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.online-count {
	font-size: 24rpx;
	color: #52c41a;
	background: rgba(82, 196, 26, 0.1);
	padding: 8rpx 16rpx;
	border-radius: 16rpx;
}

.doctors-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.doctor-card {
	background: #f8f9fa;
	border-radius: 16rpx;
	padding: 30rpx;
	border: 2rpx solid transparent;
	transition: all 0.3s ease;
	cursor: pointer;
}

.doctor-card:hover {
	border-color: #667eea;
	box-shadow: 0 4rpx 20rpx rgba(102, 126, 234, 0.2);
}

.doctor-info {
	display: flex;
	margin-bottom: 20rpx;
}

.doctor-avatar-section {
	position: relative;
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
	display: flex;
	align-items: center;
	padding: 4rpx 12rpx;
	background: #f5f5f5;
	border-radius: 16rpx;
	border: 2rpx solid white;
}

.online-status.online {
	background: rgba(82, 196, 26, 0.1);
}

.status-dot {
	width: 12rpx;
	height: 12rpx;
	border-radius: 50%;
	background: #ccc;
	margin-right: 8rpx;
}

.online-status.online .status-dot {
	background: #52c41a;
}

.status-text {
	font-size: 20rpx;
	color: #666;
}

.online-status.online .status-text {
	color: #52c41a;
}

.doctor-details {
	flex: 1;
}

.doctor-header {
	display: flex;
	align-items: center;
	margin-bottom: 12rpx;
}

.doctor-name {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-right: 16rpx;
}

.title-badge {
	padding: 4rpx 12rpx;
	background: linear-gradient(135deg, #f0f4ff 0%, #e8f0fe 100%);
	border: 2rpx solid #667eea;
	border-radius: 12rpx;
}

.title-text {
	font-size: 20rpx;
	color: #667eea;
	font-weight: bold;
}

.department-name {
	font-size: 26rpx;
	color: #666;
	margin-bottom: 16rpx;
}

.doctor-stats {
	display: flex;
	gap: 30rpx;
	margin-bottom: 16rpx;
}

.stat-item {
	display: flex;
	align-items: center;
	gap: 8rpx;
}

.stat-label {
	font-size: 24rpx;
	color: #999;
}

.stat-value {
	font-size: 24rpx;
	color: #333;
	font-weight: bold;
}

.doctor-specialty {
	font-size: 24rpx;
	color: #666;
	line-height: 1.4;
}

.consultation-action {
	display: flex;
	justify-content: flex-end;
}

.consultation-btn {
	padding: 16rpx 40rpx;
	background: linear-gradient(135deg, #52c41a 0%, #389e0d 100%);
	color: white;
	border: none;
	border-radius: 30rpx;
	font-size: 28rpx;
	font-weight: bold;
	transition: all 0.3s ease;
}

.consultation-btn.disabled {
	background: #ccc;
	cursor: not-allowed;
}

/* 无医生提示 */
.no-doctors {
	text-align: center;
	padding: 80rpx 0;
}

.no-doctors-icon {
	font-size: 120rpx;
	margin-bottom: 30rpx;
}

.no-doctors-text {
	font-size: 32rpx;
	color: #666;
	margin-bottom: 16rpx;
}

.no-doctors-tip {
	font-size: 26rpx;
	color: #999;
}
</style>