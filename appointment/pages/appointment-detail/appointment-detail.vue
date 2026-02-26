<template>
	<view class="appointment-detail-container">
		<!-- 顶部导航 -->
		<view class="nav-header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">预约详情</text>
			<view class="nav-placeholder"></view>
		</view>
		
		<!-- 预约状态卡片 -->
		<view class="status-card">
			<view class="status-header">
				<view class="status-icon" :class="getStatusClass(appointmentInfo.status)">
					<text class="icon-text">{{ getStatusIcon(appointmentInfo.status) }}</text>
				</view>
				<view class="status-info">
					<text class="status-text">{{ getStatusText(appointmentInfo.status) }}</text>
					<text class="appointment-number">预约号：{{ appointmentInfo.appointmentNumber || 'A' + appointmentInfo.id }}</text>
				</view>
			</view>
			
			<view class="status-description">
				<text class="description-text">{{ getStatusDescription(appointmentInfo.status) }}</text>
			</view>
		</view>
		
		<!-- 预约信息 -->
		<view class="appointment-info-section">
			<view class="section-title">
				<text class="title-text">预约信息</text>
			</view>
			
			<view class="info-list">
				<view class="info-item">
					<text class="info-label">就诊时间</text>
					<text class="info-value">{{ appointmentInfo.appointmentDate }} {{ appointmentInfo.appointmentTime }}</text>
				</view>
				
				<view class="info-item">
					<text class="info-label">就诊科室</text>
					<text class="info-value">{{ appointmentInfo.departmentName }}</text>
				</view>
				
				<view class="info-item">
					<text class="info-label">就诊医生</text>
					<text class="info-value">{{ appointmentInfo.doctorName }} {{ appointmentInfo.doctorTitle }}</text>
				</view>
				
				<view class="info-item">
					<text class="info-label">挂号费用</text>
					<text class="info-value price">¥{{ appointmentInfo.registrationFee }}</text>
				</view>
				
				<view class="info-item">
					<text class="info-label">预约时间</text>
					<text class="info-value">{{ formatDateTime(appointmentInfo.createTime) }}</text>
				</view>
				
				<view class="info-item" v-if="appointmentInfo.remark">
					<text class="info-label">备注信息</text>
					<text class="info-value">{{ appointmentInfo.remark }}</text>
				</view>
			</view>
		</view>
		
		<!-- 患者信息 -->
		<view class="patient-info-section">
			<view class="section-title">
				<text class="title-text">患者信息</text>
			</view>
			
			<view class="info-list">
				<view class="info-item">
					<text class="info-label">患者姓名</text>
					<text class="info-value">{{ appointmentInfo.patientName || userInfo.name }}</text>
				</view>
				
				<view class="info-item">
					<text class="info-label">联系电话</text>
					<text class="info-value">{{ appointmentInfo.patientPhone || userInfo.phone }}</text>
				</view>
				
				<view class="info-item">
					<text class="info-label">身份证号</text>
					<text class="info-value">{{ appointmentInfo.patientIdCard || userInfo.idCard || '未填写' }}</text>
				</view>
			</view>
		</view>
		
		<!-- 就诊须知 -->
		<view class="notice-section">
			<view class="section-title">
				<text class="title-text">就诊须知</text>
			</view>
			
			<view class="notice-list">
				<view class="notice-item">
					<text class="notice-number">1</text>
					<text class="notice-text">请提前15分钟到达医院，携带身份证等有效证件</text>
				</view>
				
				<view class="notice-item">
					<text class="notice-number">2</text>
					<text class="notice-text">如需取消预约，请提前2小时操作，避免影响其他患者就诊</text>
				</view>
				
				<view class="notice-item">
					<text class="notice-number">3</text>
					<text class="notice-text">就诊当日请按时到达，超时15分钟将自动取消预约</text>
				</view>
				
				<view class="notice-item">
					<text class="notice-number">4</text>
					<text class="notice-text">如有疑问，请联系客服电话：400-123-4567</text>
				</view>
			</view>
		</view>
		
		<!-- 底部操作按钮 -->
		<view class="bottom-actions">
			<button 
				class="action-btn cancel-btn" 
				v-if="canCancel(appointmentInfo.status)"
				@click="cancelAppointment"
			>
				取消预约
			</button>
			
			<button 
				class="action-btn reschedule-btn" 
				v-if="canReschedule(appointmentInfo.status)"
				@click="rescheduleAppointment"
			>
				改约时间
			</button>
			
			<button 
				class="action-btn primary-btn" 
				v-if="appointmentInfo.status === 'completed'"
				@click="viewMedicalRecord"
			>
				查看病历
			</button>
			
			<button 
				class="action-btn primary-btn" 
				v-if="appointmentInfo.status === 'confirmed'"
				@click="startConsultation"
			>
				开始问诊
			</button>
		</view>
	</view>
</template>

<script>
import { appointmentAPI } from '@/utils/api.js'
import { showToast, showModal, navigateTo, formatDateTime, getUserInfo } from '@/utils/utils.js'

export default {
	data() {
		return {
			appointmentId: '',
			appointmentInfo: {},
			userInfo: {},
			loading: false
		}
	},
	
	onLoad(options) {
		// 兼容新的 appointmentId 与旧的 id 参数名
		this.appointmentId = options.appointmentId || options.id || ''
		this.userInfo = getUserInfo()
		this.loadAppointmentDetail()
	},
	
	methods: {
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},
		
		// 加载预约详情
		async loadAppointmentDetail() {
			this.loading = true
			console.log('appointmentId ',this.appointmentId)
			try {
				const res = await appointmentAPI.getVOById(this.appointmentId)
				console.log('预约详情 ',res)
				if (res.code === 200) {
					this.appointmentInfo = {
						...res.data,
						// 添加一些模拟数据
						status: res.data.status || 'confirmed',
						appointmentNumber: res.data.appointmentNumber || `A${Date.now().toString().slice(-6)}`,
						createTime: res.data.createTime || new Date().toISOString(),
						patientName: res.data.patientName || this.userInfo.name,
						patientPhone: res.data.patientPhone || this.userInfo.phone,
						patientIdCard: res.data.patientIdCard || this.userInfo.idCard
					}
				} else {
					showToast(res.message || '加载预约详情失败')
				}
			} catch (error) {
				console.error('加载预约详情失败:', error)
				showToast('网络错误，请稍后重试')
				
				// 生成模拟数据用于演示
				this.generateMockData()
			} finally {
				this.loading = false
			}
		},
		
		// 生成模拟数据
		generateMockData() {
			const statuses = ['pending', 'confirmed', 'completed', 'cancelled']
			const departments = ['内科', '外科', '儿科', '妇科', '骨科', '眼科']
			const doctors = [
				{ name: '张医生', title: '主任医师' },
				{ name: '李医生', title: '副主任医师' },
				{ name: '王医生', title: '主治医师' }
			]
			
			const randomDoctor = doctors[Math.floor(Math.random() * doctors.length)]
			const tomorrow = new Date()
			tomorrow.setDate(tomorrow.getDate() + 1)
			
			this.appointmentInfo = {
				id: this.appointmentId || '123456',
				status: 'confirmed',
				appointmentNumber: `A${Date.now().toString().slice(-6)}`,
				appointmentDate: tomorrow.toISOString().split('T')[0],
				startTime: '09:00',
				endTime: '09:30',
				departmentName: departments[Math.floor(Math.random() * departments.length)],
				doctorName: randomDoctor.name,
				doctorTitle: randomDoctor.title,
				registrationFee: [30, 50, 80, 120][Math.floor(Math.random() * 4)],
				createTime: new Date().toISOString(),
				patientName: this.userInfo.name || '张三',
				patientPhone: this.userInfo.phone || '138****5678',
				patientIdCard: this.userInfo.idCard || '320***********1234',
				remark: ''
			}
		},
		
		// 获取状态图标
		getStatusIcon(status) {
			const iconMap = {
				1: '⏳',
				2: '✅',
				3: '❌'
			}
			return iconMap[status] || '❓'
		},
		
		// 获取状态样式类
		getStatusClass(status) {
			return `status-${status}`
		},
		
		// 获取状态文本
		getStatusText(status) {
			const statusMap = {
				1: '待就诊，2',
				2: '已就诊，3',
				3: '已取消',
			}
			return statusMap[status] || '未知状态'
		},
		
		// 获取状态描述
		getStatusDescription(status) {
			const descriptionMap = {
				pending: '您的预约正在等待医院确认，请耐心等待',
				confirmed: '预约已确认，请按时到院就诊',
				completed: '就诊已完成，感谢您的信任',
				cancelled: '预约已取消，如有需要可重新预约'
			}
			return descriptionMap[status] || ''
		},
		
		// 格式化日期时间
		formatDateTime(dateTimeStr) {
			if (!dateTimeStr) return ''
			return formatDateTime(new Date(dateTimeStr), 'YYYY-MM-DD HH:mm')
		},
		
		// 是否可以取消
		canCancel(status) {
			return ['pending', 'confirmed'].includes(status)
		},
		
		// 是否可以改约
		canReschedule(status) {
			return ['pending', 'confirmed'].includes(status)
		},
		
		// 取消预约
		async cancelAppointment() {
			try {
				const confirmed = await showModal({
					title: '确认取消',
					content: '确定要取消这个预约吗？取消后将无法恢复。',
					confirmText: '确认取消',
					cancelText: '再想想'
				})
				
				if (!confirmed) return
				
				uni.showLoading({ title: '取消中...' })
				
				const res = await appointmentAPI.cancel(this.appointmentId)
				
				uni.hideLoading()
				
				if (res.code === 200) {
					showToast('取消成功')
					this.appointmentInfo.status = 'cancelled'
				} else {
					showToast(res.message || '取消失败，请稍后重试')
				}
			} catch (error) {
				uni.hideLoading()
				console.error('取消预约失败:', error)
				showToast('网络错误，请稍后重试')
			}
		},
		
		// 改约时间
		rescheduleAppointment() {
			navigateTo(`/pages/doctor-detail/doctor-detail?id=${this.appointmentInfo.doctorId}&reschedule=true&appointmentId=${this.appointmentId}`)
		},
		
		// 查看病历
		viewMedicalRecord() {
			navigateTo(`/pages/medical-record/medical-record?appointmentId=${this.appointmentId}`)
		},
		
		// 开始问诊
		startConsultation() {
			navigateTo(`/pages/consultation/consultation?appointmentId=${this.appointmentId}&doctorId=${this.appointmentInfo.doctorId}`)
		}
	}
}
</script>

<style scoped>
.appointment-detail-container {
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

.nav-placeholder {
	width: 60rpx;
}

/* 状态卡片 */
.status-card {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 40rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.status-header {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;
}

.status-icon {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 30rpx;
}

.status-pending {
	background: #fff3cd;
}

.status-confirmed {
	background: #d1ecf1;
}

.status-completed {
	background: #d4edda;
}

.status-cancelled {
	background: #f8d7da;
}

.icon-text {
	font-size: 36rpx;
}

.status-info {
	flex: 1;
}

.status-text {
	font-size: 36rpx;
	font-weight: bold;
	color: #333;
	display: block;
	margin-bottom: 8rpx;
}

.appointment-number {
	font-size: 26rpx;
	color: #666;
}

.status-description {
	padding: 20rpx;
	background: #f8f9fa;
	border-radius: 12rpx;
}

.description-text {
	font-size: 28rpx;
	color: #666;
	line-height: 1.5;
}

/* 信息区域 */
.appointment-info-section,
.patient-info-section,
.notice-section {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.section-title {
	margin-bottom: 30rpx;
	padding-bottom: 20rpx;
	border-bottom: 2rpx solid #f0f0f0;
}

.title-text {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.info-list {
	display: flex;
	flex-direction: column;
	gap: 24rpx;
}

.info-item {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
}

.info-label {
	font-size: 28rpx;
	color: #666;
	flex-shrink: 0;
	width: 160rpx;
}

.info-value {
	font-size: 28rpx;
	color: #333;
	flex: 1;
	text-align: right;
	word-break: break-all;
}

.info-value.price {
	color: #ff6b35;
	font-weight: bold;
}

/* 须知区域 */
.notice-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.notice-item {
	display: flex;
	align-items: flex-start;
}

.notice-number {
	width: 40rpx;
	height: 40rpx;
	border-radius: 50%;
	background: #667eea;
	color: white;
	font-size: 22rpx;
	font-weight: bold;
	display: flex;
	align-items: center;
	justify-content: center;
	margin-right: 20rpx;
	flex-shrink: 0;
	margin-top: 4rpx;
}

.notice-text {
	font-size: 26rpx;
	color: #666;
	line-height: 1.6;
	flex: 1;
}

/* 底部操作 */
.bottom-actions {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	padding: 30rpx;
	background: white;
	box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
	display: flex;
	gap: 20rpx;
}

.action-btn {
	flex: 1;
	height: 80rpx;
	border: none;
	border-radius: 40rpx;
	font-size: 28rpx;
	font-weight: bold;
	transition: all 0.3s ease;
}

.cancel-btn {
	background: #f8f9fa;
	color: #666;
	border: 2rpx solid #e9ecef;
}

.reschedule-btn {
	background: #ffc107;
	color: white;
}

.primary-btn {
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
}

.action-btn:active {
	transform: translateY(2rpx);
}
</style>