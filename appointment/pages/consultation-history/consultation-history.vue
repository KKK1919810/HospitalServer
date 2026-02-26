<template>
	<view class="consultation-history-container">
		<!-- 顶部导航 -->
		<view class="nav-header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">问诊记录</text>
			<view class="nav-placeholder"></view>
		</view>
		
		<!-- 筛选标签 -->
		<view class="filter-section">
			<scroll-view scroll-x="true" class="filter-scroll">
				<view class="filter-list">
					<view 
						class="filter-item" 
						:class="{ active: selectedStatus === '' }"
						@click="filterByStatus('')"
					>
						<text class="filter-text">全部</text>
					</view>
					<view 
						class="filter-item" 
						v-for="(status, index) in statusList" 
						:key="index"
						:class="{ active: selectedStatus === status.value }"
						@click="filterByStatus(status.value)"
					>
						<text class="filter-text">{{ status.label }}</text>
					</view>
				</view>
			</scroll-view>
		</view>
		
		<!-- 问诊记录列表 -->
		<view class="consultation-list">
			<!-- 加载状态 -->
			<view class="loading-container" v-if="loading">
				<view class="loading-spinner"></view>
				<text class="loading-text">加载中...</text>
			</view>
			
			<!-- 记录列表 -->
			<view class="record-list" v-else>
				<view 
					class="record-item" 
					v-for="(record, index) in filteredRecords" 
					:key="record.id"
					@click="viewRecord(record)"
				>
					<view class="record-header">
						<view class="doctor-info">
							<image 
							:src="getImgUrl(record.doctorAvatar, 'doctor')" 
							class="doctor-avatar"
							mode="aspectFill"
						></image>
							<view class="doctor-details">
								<text class="doctor-name">{{ record.doctorName }}</text>
								<text class="doctor-title">{{ record.doctorTitle }}</text>
								<text class="department-name">{{ record.departmentName }}</text>
							</view>
						</view>
						
						<view class="record-status">
							<view class="status-badge" :class="getStatusClass(record.status)">
								<text class="status-text">{{ getStatusText(record.status) }}</text>
							</view>
						</view>
					</view>
					
					<view class="record-content">
						<view class="consultation-info">
							<text class="consultation-number">问诊单号：{{ record.consultationNumber }}</text>
							<text class="consultation-time">{{ formatDateTime(record.startTime) }}</text>
						</view>
						
						<view class="chief-complaint" v-if="record.chiefComplaint">
							<text class="complaint-label">主诉：</text>
							<text class="complaint-text">{{ record.chiefComplaint }}</text>
						</view>
						
						<view class="diagnosis" v-if="record.diagnosis">
							<text class="diagnosis-label">诊断：</text>
							<text class="diagnosis-text">{{ record.diagnosis }}</text>
						</view>
					</view>
					
					<view class="record-footer">
						<view class="fee-info">
							<text class="fee-label">问诊费用</text>
							<text class="fee-value">¥{{ record.consultationFee || 50 }}</text>
						</view>
						
						<view class="action-buttons">
							<button 
								class="action-btn secondary-btn" 
								v-if="record.status === 'completed' && record.prescriptionId"
								@click.stop="viewPrescription(record.prescriptionId)"
							>
								查看处方
							</button>
							
							<button 
								class="action-btn primary-btn" 
								v-if="record.status === 'ongoing'"
								@click.stop="continueConsultation(record)"
							>
								继续问诊
							</button>
							
							<button 
								class="action-btn primary-btn" 
								v-if="record.status === 'completed'"
								@click.stop="viewRecord(record)"
							>
								查看详情
							</button>
						</view>
					</view>
				</view>
				
				<!-- 空状态 -->
				<view class="empty-state" v-if="filteredRecords.length === 0 && !loading">
					<view class="empty-icon">
						<text class="icon">💬</text>
					</view>
					<text class="empty-text">{{ selectedStatus ? '暂无相关问诊记录' : '暂无问诊记录' }}</text>
					<button class="start-consultation-btn" @click="startNewConsultation">
						开始问诊
					</button>
				</view>
			</view>
		</view>
		
		<!-- 底部提示 -->
		<view class="bottom-tip" v-if="filteredRecords.length > 0">
			<text class="tip-text">点击记录查看详细问诊内容</text>
		</view>
	</view>
</template>

<script>
import { consultationAPI } from '@/utils/api.js'
import { showToast, navigateTo, formatDateTime, getUserInfo, getImgUrl } from '@/utils/utils.js'

export default {
	data() {
		return {
			consultationRecords: [],
			selectedStatus: '',
			statusList: [
				{ label: '进行中', value: 'ongoing' },
				{ label: '已完成', value: 'completed' },
				{ label: '已取消', value: 'cancelled' }
			],
			loading: false,
			userInfo: {}
		}
	},
	
	computed: {
		filteredRecords() {
			if (!this.selectedStatus) {
				return this.consultationRecords
			}
			return this.consultationRecords.filter(record => record.status === this.selectedStatus)
		}
	},
	
	onLoad() {
		this.userInfo = getUserInfo()
		this.loadConsultationRecords()
	},
	
	onShow() {
		// 页面显示时刷新数据
		this.loadConsultationRecords()
	},
	
	methods: {
		// 获取图片URL
		getImgUrl,
		
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},
		
		// 加载问诊记录
		async loadConsultationRecords() {
			this.loading = true
			
			try {
				const res = await consultationAPI.getByPatient({
					patientId: this.userInfo.id,
					page: 1,
					size: 50
				})
				
				if (res.code === 200) {
					this.consultationRecords = res.data.list || []
				} else {
					showToast(res.message || '加载问诊记录失败')
					// 生成模拟数据
					this.generateMockRecords()
				}
			} catch (error) {
				console.error('加载问诊记录失败:', error)
				// 生成模拟数据
				this.generateMockRecords()
			} finally {
				this.loading = false
			}
		},
		
		// 生成模拟记录
		generateMockRecords() {
			const doctors = [
				{ name: '张医生', title: '主任医师', department: '内科' },
				{ name: '李医生', title: '副主任医师', department: '外科' },
				{ name: '王医生', title: '主治医师', department: '儿科' },
				{ name: '赵医生', title: '主任医师', department: '妇科' }
			]
			
			const complaints = [
				'头痛，持续3天，伴有恶心',
				'咳嗽，有痰，持续1周',
				'腹痛，位于右下腹，疼痛加重',
				'发热，体温38.5°C，伴有乏力',
				'胸闷，气短，活动后加重'
			]
			
			const diagnoses = [
				'偏头痛',
				'急性支气管炎',
				'急性阑尾炎',
				'上呼吸道感染',
				'心律不齐'
			]
			
			const statuses = ['ongoing', 'completed', 'cancelled']
			
			const records = []
			for (let i = 0; i < 8; i++) {
				const doctor = doctors[Math.floor(Math.random() * doctors.length)]
				const status = i === 0 ? 'ongoing' : statuses[Math.floor(Math.random() * statuses.length)]
				const startTime = new Date()
				startTime.setDate(startTime.getDate() - Math.floor(Math.random() * 30))
				startTime.setHours(Math.floor(Math.random() * 12) + 8)
				
				records.push({
					id: `consultation_${i + 1}`,
					consultationNumber: `C${Date.now().toString().slice(-8)}${i}`,
					status,
					startTime: startTime.toISOString(),
					endTime: status === 'completed' ? new Date(startTime.getTime() + 1800000).toISOString() : null,
					doctorName: doctor.name,
					doctorTitle: doctor.title,
					departmentName: doctor.department,
					doctorAvatar: '/static/doctor-avatar.png',
					chiefComplaint: complaints[Math.floor(Math.random() * complaints.length)],
					diagnosis: status === 'completed' ? diagnoses[Math.floor(Math.random() * diagnoses.length)] : null,
					consultationFee: [30, 50, 80][Math.floor(Math.random() * 3)],
					prescriptionId: status === 'completed' && Math.random() > 0.5 ? `prescription_${i}` : null
				})
			}
			
			// 按时间倒序排列
			this.consultationRecords = records.sort((a, b) => 
				new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
			)
		},
		
		// 按状态筛选
		filterByStatus(status) {
			this.selectedStatus = status
		},
		
		// 获取状态样式类
		getStatusClass(status) {
			return `status-${status}`
		},
		
		// 获取状态文本
		getStatusText(status) {
			const statusMap = {
				waiting: '等待中',
				ongoing: '进行中',
				completed: '已完成',
				cancelled: '已取消'
			}
			return statusMap[status] || '未知'
		},
		
		// 格式化日期时间
		formatDateTime(dateStr) {
			if (!dateStr) return ''
			const date = new Date(dateStr)
			const now = new Date()
			
			// 如果是今天
			if (date.toDateString() === now.toDateString()) {
				return '今天 ' + formatDateTime(date, 'HH:mm')
			}
			
			// 如果是昨天
			const yesterday = new Date(now)
			yesterday.setDate(yesterday.getDate() - 1)
			if (date.toDateString() === yesterday.toDateString()) {
				return '昨天 ' + formatDateTime(date, 'HH:mm')
			}
			
			// 其他日期
			return formatDateTime(date, 'MM-DD HH:mm')
		},
		
		// 查看记录详情
		viewRecord(record) {
			if (record.status === 'ongoing') {
				// 继续问诊
				this.continueConsultation(record)
			} else {
				// 查看问诊详情
				navigateTo(`/pages/consultation-detail/consultation-detail?id=${record.id}`)
			}
		},
		
		// 继续问诊
		continueConsultation(record) {
			navigateTo(`/pages/consultation/consultation?consultationId=${record.id}&doctorId=${record.doctorId}`)
		},
		
		// 查看处方
		viewPrescription(prescriptionId) {
			navigateTo(`/pages/prescription/prescription?id=${prescriptionId}`)
		},
		
		// 开始新问诊
		startNewConsultation() {
			navigateTo('/pages/departments/departments')
		}
	}
}
</script>

<style scoped>
.consultation-history-container {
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

/* 问诊记录列表 */
.consultation-list {
	padding: 20rpx;
}

.record-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.record-item {
	background: white;
	border-radius: 20rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
	transition: all 0.3s ease;
	cursor: pointer;
}

.record-item:active {
	transform: translateY(2rpx);
	box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}

.record-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	margin-bottom: 24rpx;
}

.doctor-info {
	display: flex;
	align-items: center;
	gap: 20rpx;
}

.doctor-avatar {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	border: 2rpx solid #f0f0f0;
}

.doctor-details {
	display: flex;
	flex-direction: column;
	gap: 4rpx;
}

.doctor-name {
	font-size: 30rpx;
	font-weight: bold;
	color: #333;
}

.doctor-title {
	font-size: 24rpx;
	color: #666;
}

.department-name {
	font-size: 22rpx;
	color: #999;
}

.record-status {
	flex-shrink: 0;
}

.status-badge {
	padding: 8rpx 16rpx;
	border-radius: 20rpx;
	font-size: 22rpx;
	color: white;
}

.status-waiting {
	background: #ffc107;
}

.status-ongoing {
	background: #28a745;
}

.status-completed {
	background: #6c757d;
}

.status-cancelled {
	background: #dc3545;
}

.record-content {
	margin-bottom: 24rpx;
}

.consultation-info {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 16rpx;
}

.consultation-number {
	font-size: 24rpx;
	color: #666;
}

.consultation-time {
	font-size: 24rpx;
	color: #999;
}

.chief-complaint,
.diagnosis {
	margin-bottom: 12rpx;
	display: flex;
	align-items: flex-start;
}

.complaint-label,
.diagnosis-label {
	font-size: 26rpx;
	color: #666;
	flex-shrink: 0;
	width: 80rpx;
}

.complaint-text,
.diagnosis-text {
	font-size: 26rpx;
	color: #333;
	line-height: 1.5;
	flex: 1;
}

.diagnosis-text {
	color: #007AFF;
	font-weight: bold;
}

.record-footer {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding-top: 20rpx;
	border-top: 2rpx solid #f0f0f0;
}

.fee-info {
	display: flex;
	align-items: baseline;
	gap: 8rpx;
}

.fee-label {
	font-size: 24rpx;
	color: #999;
}

.fee-value {
	font-size: 28rpx;
	font-weight: bold;
	color: #ff6b35;
}

.action-buttons {
	display: flex;
	gap: 16rpx;
}

.action-btn {
	padding: 12rpx 24rpx;
	border-radius: 20rpx;
	font-size: 24rpx;
	border: none;
	transition: all 0.3s ease;
}

.secondary-btn {
	background: #f8f9fa;
	color: #666;
	border: 2rpx solid #e9ecef;
}

.primary-btn {
	background: #667eea;
	color: white;
}

.action-btn:active {
	transform: scale(0.95);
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

.start-consultation-btn {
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