<template>
	<view class="consultation-detail-container">
		<!-- 顶部导航 -->
		<view class="nav-header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">问诊详情</text>
			<view class="nav-placeholder"></view>
		</view>
		
		<!-- 加载状态 -->
		<view class="loading-container" v-if="loading">
			<view class="loading-spinner"></view>
			<text class="loading-text">加载中...</text>
		</view>
		
		<!-- 问诊详情内容 -->
		<view class="detail-content" v-else-if="consultationDetail">
			<!-- 问诊状态卡片 -->
			<view class="status-card">
				<view class="status-header">
					<view class="status-badge" :class="getStatusClass(consultationDetail.status)">
						<text class="status-text">{{ getStatusText(consultationDetail.status) }}</text>
					</view>
					<text class="consultation-number">{{ consultationDetail.consultationNumber }}</text>
				</view>
				
				<view class="time-info">
					<view class="time-item">
						<text class="time-label">开始时间</text>
						<text class="time-value">{{ formatDateTime(consultationDetail.startTime) }}</text>
					</view>
					<view class="time-item" v-if="consultationDetail.endTime">
						<text class="time-label">结束时间</text>
						<text class="time-value">{{ formatDateTime(consultationDetail.endTime) }}</text>
					</view>
					<view class="time-item" v-if="consultationDetail.duration">
						<text class="time-label">问诊时长</text>
						<text class="time-value">{{ consultationDetail.duration }}分钟</text>
					</view>
				</view>
			</view>
			
			<!-- 医生信息 -->
			<view class="doctor-card">
				<view class="card-title">
					<text class="title-text">医生信息</text>
				</view>
				
				<view class="doctor-info">
					<image 
						:src="consultationDetail.doctorAvatar || '/static/doctor-avatar.png'" 
						class="doctor-avatar"
						mode="aspectFill"
					></image>
					<view class="doctor-details">
						<text class="doctor-name">{{ consultationDetail.doctorName }}</text>
						<text class="doctor-title">{{ consultationDetail.doctorTitle }}</text>
						<text class="department-name">{{ consultationDetail.departmentName }}</text>
						<view class="doctor-stats">
							<text class="stat-item">从业{{ consultationDetail.experience || 10 }}年</text>
							<text class="stat-item">好评率{{ consultationDetail.rating || 98 }}%</text>
						</view>
					</view>
				</view>
			</view>
			
			<!-- 患者信息 -->
			<view class="patient-card">
				<view class="card-title">
					<text class="title-text">患者信息</text>
				</view>
				
				<view class="patient-info">
					<view class="info-row">
						<text class="info-label">姓名</text>
						<text class="info-value">{{ consultationDetail.patientName }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">性别</text>
						<text class="info-value">{{ consultationDetail.patientGender === 'M' ? '男' : '女' }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">年龄</text>
						<text class="info-value">{{ consultationDetail.patientAge }}岁</text>
					</view>
					<view class="info-row" v-if="consultationDetail.patientPhone">
						<text class="info-label">联系电话</text>
						<text class="info-value">{{ consultationDetail.patientPhone }}</text>
					</view>
				</view>
			</view>
			
			<!-- 主诉信息 -->
			<view class="complaint-card">
				<view class="card-title">
					<text class="title-text">主诉</text>
				</view>
				
				<view class="complaint-content">
					<text class="complaint-text">{{ consultationDetail.chiefComplaint }}</text>
				</view>
				
				<view class="symptom-details" v-if="consultationDetail.symptoms && consultationDetail.symptoms.length > 0">
					<text class="detail-label">症状详情：</text>
					<view class="symptom-list">
						<view 
							class="symptom-tag" 
							v-for="(symptom, index) in consultationDetail.symptoms" 
							:key="index"
						>
							<text class="symptom-text">{{ symptom }}</text>
						</view>
					</view>
				</view>
			</view>
			
			<!-- 问诊记录 -->
			<view class="conversation-card">
				<view class="card-title">
					<text class="title-text">问诊记录</text>
					<text class="message-count">共{{ messages.length }}条消息</text>
				</view>
				
				<view class="message-list">
					<view 
						class="message-item" 
						v-for="(message, index) in messages" 
						:key="message.id"
						:class="{ 'message-right': message.senderType === 'patient' }"
					>
						<view class="message-avatar">
							<image 
								:src="message.senderType === 'doctor' ? (consultationDetail.doctorAvatar || '/static/doctor-avatar.png') : '/static/patient-avatar.png'" 
								class="avatar-img"
								mode="aspectFill"
							></image>
						</view>
						
						<view class="message-content">
							<view class="message-header">
								<text class="sender-name">{{ message.senderType === 'doctor' ? consultationDetail.doctorName : consultationDetail.patientName }}</text>
								<text class="message-time">{{ formatMessageTime(message.sendTime) }}</text>
							</view>
							
							<view class="message-bubble" :class="{ 'bubble-right': message.senderType === 'patient' }">
								<!-- 文本消息 -->
								<text class="message-text" v-if="message.messageType === 'text'">{{ message.content }}</text>
								
								<!-- 图片消息 -->
								<image 
									v-else-if="message.messageType === 'image'"
									:src="message.imageUrl"
									class="message-image"
									mode="aspectFit"
									@click="previewImage(message.imageUrl)"
								></image>
								
								<!-- 处方消息 -->
								<view class="prescription-message" v-else-if="message.messageType === 'prescription'">
									<view class="prescription-header">
										<text class="prescription-icon">📋</text>
										<text class="prescription-title">电子处方</text>
									</view>
									<text class="prescription-desc">医生已开具处方，点击查看详情</text>
									<button class="view-prescription-btn" @click="viewPrescription(message.prescriptionId)">
										查看处方
									</button>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			
			<!-- 诊断结果 -->
			<view class="diagnosis-card" v-if="consultationDetail.diagnosis">
				<view class="card-title">
					<text class="title-text">诊断结果</text>
				</view>
				
				<view class="diagnosis-content">
					<view class="diagnosis-item">
						<text class="diagnosis-label">初步诊断：</text>
						<text class="diagnosis-text">{{ consultationDetail.diagnosis }}</text>
					</view>
					
					<view class="diagnosis-item" v-if="consultationDetail.suggestion">
						<text class="diagnosis-label">医生建议：</text>
						<text class="suggestion-text">{{ consultationDetail.suggestion }}</text>
					</view>
					
					<view class="diagnosis-item" v-if="consultationDetail.followUpAdvice">
						<text class="diagnosis-label">随访建议：</text>
						<text class="followup-text">{{ consultationDetail.followUpAdvice }}</text>
					</view>
				</view>
			</view>
			
			<!-- 费用信息 -->
			<view class="fee-card">
				<view class="card-title">
					<text class="title-text">费用明细</text>
				</view>
				
				<view class="fee-details">
					<view class="fee-item">
						<text class="fee-label">问诊费用</text>
						<text class="fee-value">¥{{ consultationDetail.consultationFee || 50 }}</text>
					</view>
					<view class="fee-item" v-if="consultationDetail.prescriptionFee">
						<text class="fee-label">处方费用</text>
						<text class="fee-value">¥{{ consultationDetail.prescriptionFee }}</text>
					</view>
					<view class="fee-total">
						<text class="total-label">总计</text>
						<text class="total-value">¥{{ getTotalFee() }}</text>
					</view>
				</view>
			</view>
		</view>
		
		<!-- 底部操作按钮 -->
		<view class="bottom-actions" v-if="consultationDetail && consultationDetail.status === 'completed'">
			<button class="action-btn secondary-btn" @click="downloadReport">
				下载报告
			</button>
			<button class="action-btn primary-btn" @click="consultAgain">
				再次问诊
			</button>
		</view>
	</view>
</template>

<script>
import { consultationAPI } from '@/utils/api.js'
import { showToast, navigateTo, formatDateTime, getUserInfo, navigateBack } from '@/utils/utils.js'

export default {
	data() {
		return {
			consultationId: '',
			consultationDetail: null,
			messages: [],
			loading: false,
			userInfo: {}
		}
	},
	
	onLoad(options) {
		this.consultationId = options.id
		this.userInfo = getUserInfo()
		this.loadConsultationDetail()
	},
	
	methods: {
		// 返回上一页
		goBack() {
			navigateBack()
		},
		
		// 加载问诊详情
		async loadConsultationDetail() {
			this.loading = true
			
			try {
				const res = await consultationAPI.getById(this.consultationId)
				
				if (res.code === 200) {
					this.consultationDetail = res.data
					this.loadMessages()
				} else {
					showToast(res.message || '加载问诊详情失败')
					// 生成模拟数据
					this.generateMockDetail()
				}
			} catch (error) {
				console.error('加载问诊详情失败:', error)
				// 生成模拟数据
				this.generateMockDetail()
			} finally {
				this.loading = false
			}
		},
		
		// 加载消息记录
		async loadMessages() {
			try {
				const res = await consultationAPI.getMessages(this.consultationId)
				
				if (res.code === 200) {
					this.messages = res.data || []
				} else {
					// 生成模拟消息
					this.generateMockMessages()
				}
			} catch (error) {
				console.error('加载消息记录失败:', error)
				// 生成模拟消息
				this.generateMockMessages()
			}
		},
		
		// 生成模拟详情
		generateMockDetail() {
			const startTime = new Date()
			startTime.setHours(startTime.getHours() - 2)
			const endTime = new Date()
			endTime.setHours(endTime.getHours() - 1)
			
			this.consultationDetail = {
				id: this.consultationId,
				consultationNumber: `C${Date.now().toString().slice(-8)}`,
				status: 'completed',
				startTime: startTime.toISOString(),
				endTime: endTime.toISOString(),
				duration: 60,
				doctorName: '张医生',
				doctorTitle: '主任医师',
				departmentName: '内科',
				doctorAvatar: '/static/doctor-avatar.png',
				experience: 15,
				rating: 98,
				patientName: this.userInfo.name || '患者',
				patientGender: 'M',
				patientAge: 28,
				patientPhone: '138****8888',
				chiefComplaint: '头痛，持续3天，伴有恶心呕吐，疼痛程度逐渐加重，影响正常工作和休息。',
				symptoms: ['头痛', '恶心', '呕吐', '乏力'],
				diagnosis: '偏头痛',
				suggestion: '建议规律作息，避免熬夜，减少压力，可适当服用止痛药物。如症状持续或加重，建议到医院进一步检查。',
				followUpAdvice: '一周后复诊，如有异常及时就医',
				consultationFee: 50,
				prescriptionFee: 0
			}
			
			this.generateMockMessages()
		},
		
		// 生成模拟消息
		generateMockMessages() {
			const baseTime = new Date(this.consultationDetail.startTime)
			
			this.messages = [
				{
					id: 'msg_1',
					senderType: 'patient',
					messageType: 'text',
					content: '医生您好，我最近几天一直头痛，想咨询一下',
					sendTime: new Date(baseTime.getTime() + 1000).toISOString()
				},
				{
					id: 'msg_2',
					senderType: 'doctor',
					messageType: 'text',
					content: '您好，请详细描述一下头痛的具体情况，比如疼痛的位置、性质、持续时间等',
					sendTime: new Date(baseTime.getTime() + 60000).toISOString()
				},
				{
					id: 'msg_3',
					senderType: 'patient',
					messageType: 'text',
					content: '主要是太阳穴两侧疼痛，跳痛的感觉，已经持续3天了，还伴有恶心想吐',
					sendTime: new Date(baseTime.getTime() + 120000).toISOString()
				},
				{
					id: 'msg_4',
					senderType: 'doctor',
					messageType: 'text',
					content: '根据您的描述，这很可能是偏头痛。请问您最近是否有熬夜、压力大或者饮食不规律的情况？',
					sendTime: new Date(baseTime.getTime() + 180000).toISOString()
				},
				{
					id: 'msg_5',
					senderType: 'patient',
					messageType: 'text',
					content: '是的，最近工作比较忙，经常加班到很晚，睡眠不太好',
					sendTime: new Date(baseTime.getTime() + 240000).toISOString()
				},
				{
					id: 'msg_6',
					senderType: 'doctor',
					messageType: 'text',
					content: '建议您规律作息，避免熬夜，减少工作压力。可以适当服用一些止痛药物缓解症状。如果症状持续或加重，建议到医院进一步检查。',
					sendTime: new Date(baseTime.getTime() + 300000).toISOString()
				}
			]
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
			return formatDateTime(new Date(dateStr), 'YYYY-MM-DD HH:mm')
		},
		
		// 格式化消息时间
		formatMessageTime(dateStr) {
			if (!dateStr) return ''
			return formatDateTime(new Date(dateStr), 'HH:mm')
		},
		
		// 计算总费用
		getTotalFee() {
			const consultationFee = this.consultationDetail.consultationFee || 0
			const prescriptionFee = this.consultationDetail.prescriptionFee || 0
			return consultationFee + prescriptionFee
		},
		
		// 预览图片
		previewImage(imageUrl) {
			uni.previewImage({
				current: imageUrl,
				urls: [imageUrl]
			})
		},
		
		// 查看处方
		viewPrescription(prescriptionId) {
			navigateTo(`/pages/prescription/prescription?id=${prescriptionId}`)
		},
		
		// 下载报告
		downloadReport() {
			showToast('报告下载功能开发中')
		},
		
		// 再次问诊
		consultAgain() {
			navigateTo(`/pages/doctor-detail/doctor-detail?id=${this.consultationDetail.doctorId}`)
		}
	}
}
</script>

<style scoped>
.consultation-detail-container {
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
	padding: 20rpx;
}

/* 卡片通用样式 */
.status-card,
.doctor-card,
.patient-card,
.complaint-card,
.conversation-card,
.diagnosis-card,
.fee-card {
	background: white;
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 20rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.card-title {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
	padding-bottom: 16rpx;
	border-bottom: 2rpx solid #f0f0f0;
}

.title-text {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

/* 状态卡片 */
.status-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24rpx;
}

.status-badge {
	padding: 12rpx 24rpx;
	border-radius: 30rpx;
	font-size: 24rpx;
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

.consultation-number {
	font-size: 24rpx;
	color: #666;
}

.time-info {
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.time-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.time-label {
	font-size: 26rpx;
	color: #666;
}

.time-value {
	font-size: 26rpx;
	color: #333;
	font-weight: bold;
}

/* 医生信息 */
.doctor-info {
	display: flex;
	align-items: center;
	gap: 24rpx;
}

.doctor-avatar {
	width: 100rpx;
	height: 100rpx;
	border-radius: 50%;
	border: 2rpx solid #f0f0f0;
}

.doctor-details {
	display: flex;
	flex-direction: column;
	gap: 8rpx;
	flex: 1;
}

.doctor-name {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.doctor-title {
	font-size: 26rpx;
	color: #666;
}

.department-name {
	font-size: 24rpx;
	color: #999;
}

.doctor-stats {
	display: flex;
	gap: 20rpx;
	margin-top: 8rpx;
}

.stat-item {
	font-size: 22rpx;
	color: #007AFF;
	background: #f0f8ff;
	padding: 4rpx 12rpx;
	border-radius: 12rpx;
}

/* 患者信息 */
.patient-info {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}

.info-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.info-label {
	font-size: 26rpx;
	color: #666;
	width: 120rpx;
	flex-shrink: 0;
}

.info-value {
	font-size: 26rpx;
	color: #333;
	flex: 1;
	text-align: right;
}

/* 主诉信息 */
.complaint-content {
	margin-bottom: 20rpx;
}

.complaint-text {
	font-size: 28rpx;
	color: #333;
	line-height: 1.6;
}

.symptom-details {
	margin-top: 20rpx;
	padding-top: 20rpx;
	border-top: 2rpx solid #f0f0f0;
}

.detail-label {
	font-size: 26rpx;
	color: #666;
	margin-bottom: 12rpx;
	display: block;
}

.symptom-list {
	display: flex;
	flex-wrap: wrap;
	gap: 12rpx;
}

.symptom-tag {
	padding: 8rpx 16rpx;
	background: #f0f8ff;
	border: 2rpx solid #007AFF;
	border-radius: 20rpx;
}

.symptom-text {
	font-size: 24rpx;
	color: #007AFF;
}

/* 问诊记录 */
.message-count {
	font-size: 24rpx;
	color: #999;
}

.message-list {
	display: flex;
	flex-direction: column;
	gap: 24rpx;
}

.message-item {
	display: flex;
	gap: 16rpx;
}

.message-item.message-right {
	flex-direction: row-reverse;
}

.message-avatar {
	flex-shrink: 0;
}

.avatar-img {
	width: 60rpx;
	height: 60rpx;
	border-radius: 50%;
	border: 2rpx solid #f0f0f0;
}

.message-content {
	flex: 1;
	max-width: 500rpx;
}

.message-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 8rpx;
}

.message-right .message-header {
	flex-direction: row-reverse;
}

.sender-name {
	font-size: 22rpx;
	color: #666;
}

.message-time {
	font-size: 20rpx;
	color: #999;
}

.message-bubble {
	padding: 16rpx 20rpx;
	border-radius: 20rpx;
	background: #f8f9fa;
	max-width: 100%;
	word-wrap: break-word;
}

.message-bubble.bubble-right {
	background: #667eea;
}

.message-text {
	font-size: 26rpx;
	color: #333;
	line-height: 1.5;
}

.bubble-right .message-text {
	color: white;
}

.message-image {
	max-width: 200rpx;
	max-height: 200rpx;
	border-radius: 12rpx;
	cursor: pointer;
}

.prescription-message {
	padding: 20rpx;
	background: #f0f8ff;
	border: 2rpx solid #007AFF;
	border-radius: 16rpx;
	text-align: center;
}

.prescription-header {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 8rpx;
	margin-bottom: 12rpx;
}

.prescription-icon {
	font-size: 32rpx;
}

.prescription-title {
	font-size: 28rpx;
	font-weight: bold;
	color: #007AFF;
}

.prescription-desc {
	font-size: 24rpx;
	color: #666;
	margin-bottom: 16rpx;
	display: block;
}

.view-prescription-btn {
	padding: 12rpx 24rpx;
	background: #007AFF;
	color: white;
	border: none;
	border-radius: 20rpx;
	font-size: 24rpx;
}

/* 诊断结果 */
.diagnosis-content {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.diagnosis-item {
	display: flex;
	align-items: flex-start;
	gap: 12rpx;
}

.diagnosis-label {
	font-size: 26rpx;
	color: #666;
	flex-shrink: 0;
	width: 120rpx;
}

.diagnosis-text {
	font-size: 26rpx;
	color: #007AFF;
	font-weight: bold;
	flex: 1;
}

.suggestion-text,
.followup-text {
	font-size: 26rpx;
	color: #333;
	line-height: 1.5;
	flex: 1;
}

/* 费用信息 */
.fee-details {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}

.fee-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
}

.fee-label {
	font-size: 26rpx;
	color: #666;
}

.fee-value {
	font-size: 26rpx;
	color: #333;
}

.fee-total {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding-top: 16rpx;
	border-top: 2rpx solid #f0f0f0;
	margin-top: 8rpx;
}

.total-label {
	font-size: 28rpx;
	font-weight: bold;
	color: #333;
}

.total-value {
	font-size: 32rpx;
	font-weight: bold;
	color: #ff6b35;
}

/* 底部操作 */
.bottom-actions {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	padding: 20rpx 30rpx;
	background: white;
	border-top: 2rpx solid #f0f0f0;
	display: flex;
	gap: 20rpx;
	box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.action-btn {
	flex: 1;
	height: 80rpx;
	border-radius: 40rpx;
	font-size: 28rpx;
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
</style>