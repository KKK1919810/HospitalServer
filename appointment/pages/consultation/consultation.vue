<template>
	<view class="consultation-container">
	
		
		<!-- 帖子内容区域 -->
		<scroll-view class="post-container" scroll-y="true">
			<!-- 主贴内容 -->
			<view class="main-post" v-if="consultationInfo">

				<view class="post-header">
					<image class="user-avatar" :src="getImgUrl(consultationInfo.patientAvatar || userInfo.avatar, '/static/images/default-avatar.png')" mode="aspectFill" />
					<view class="post-user-info">
						<text class="user-name">{{ consultationInfo.patientName }}</text>
						<text class="user-meta">{{ getGenderText(consultationInfo.patientGender) }} | {{ consultationInfo.patientAge }}岁</text>
						<text class="post-time">{{ formatTime(consultationInfo.createTime) }}</text>
					</view>
				</view>
				
				<view class="post-content">
					<text class="post-title">{{ consultationInfo.title }}</text>
					<text class="post-description">{{ consultationInfo.description }}</text>
					
					<!-- 图片展示 -->
					<view class="image-gallery" v-if="parsedImages && parsedImages.length > 0">
						<view class="image-grid">
							<image 
								v-for="(img, index) in parsedImages" 
								:key="index"
								:src="getImgUrl(img)" 
								class="post-image"
								mode="aspectFill"
								@click="previewImage(parsedImages, index)"
							/>
						</view>
					</view>
				</view>
				
				<view class="post-footer">
					<view class="post-meta">
						<text class="meta-item">问诊费用：¥{{ consultationInfo.consultationFee }}</text>
						<text class="meta-item">状态：{{ getStatusText(consultationInfo.status) }}</text>
					</view>
				</view>
			</view>
			
			<!-- 回复列表 -->
			<view class="replies-section">
				<view class="section-title">
					<text class="title-text">医生回复</text>
					<text class="reply-count" v-if="replies.length > 0">({{ replies.length }})</text>
					<button class="refresh-btn" @click="refreshConsultation">刷新</button>
				</view>
				
				<view class="reply-list">
					<view class="reply-item" v-for="reply in replies" :key="reply.id">
						<view class="reply-header">
							<image class="user-avatar" :src="getImgUrl(reply.doctorAvatar, getDoctorAvatar())" mode="aspectFill" @error="onImageError" @load="onImageLoad" />
							<view class="reply-user-info">
							<view class="user-info-top">
								<text class="user-name">{{ reply.doctorName }}</text>
								<text class="user-badge">医生</text>
							</view>
							<text class="reply-time">{{ formatTime(reply.createTime) }}</text>
						</view>
						</view>
						<view class="reply-content">
							<text class="reply-text">{{ reply.content }}</text>
							
							<!-- 回复中的图片 -->
							<view class="image-gallery" v-if="parseReplyImages(reply.images).length > 0">
								<view class="image-grid">
									<image 
										v-for="(img, index) in parseReplyImages(reply.images)" 
										:key="index"
										:src="getImgUrl(img)" 
										class="reply-image"
										mode="aspectFill"
										@click="previewImage(parseReplyImages(reply.images), index)"
									/>
								</view>
							</view>
						</view>
					</view>
					
					<view class="no-replies" v-if="replies.length === 0">
						<text class="no-replies-text">暂无医生回复</text>
					</view>
				</view>
			</view>
		</scroll-view>
		
		<!-- 医生回复输入区域 -->
		<view class="reply-input-area" v-if="userRole === 'doctor' && consultationInfo && consultationInfo.status === 1">
			<view class="input-container">
				<textarea 
					class="reply-textarea" 
					v-model="replyContent" 
					placeholder="请输入回复内容..." 
					maxlength="1000"
					auto-height
				></textarea>
				<view class="input-actions">
					<view class="image-upload-btn" @click="chooseImages">
						<text class="upload-icon">📷</text>
						<text class="upload-text">添加图片</text>
					</view>
					<button class="send-reply-btn" @click="sendReply">发表回复</button>
				</view>
				
				<!-- 已选择的图片预览 -->
				<view class="selected-images-preview" v-if="selectedImages.length > 0">
					<view class="preview-grid">
						<view 
							v-for="(img, index) in selectedImages" 
							:key="index"
							class="preview-item"
						>
							<image :src="img" class="preview-image" mode="aspectFill" />
							<view class="remove-btn" @click="removeImage(index)">×</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		
		<!-- 患者操作区域 -->
		<view class="patient-actions" v-if="userRole === 'patient'">
			<view class="action-info">
				
				<text class="doctor-info">主治医生：{{ consultationInfo?.doctorName }}</text>
			</view>
			
		</view>
	</view>
</template>

<script>
import { consultationAPI, messageAPI } from '@/utils/api.js'
import { showToast, showModal, formatTime, getUserInfo, navigateBack, getGenderText, getImgUrl } from '@/utils/utils.js'

export default {
	data() {
		return {
			consultationId: '',
			consultationInfo: {},
			replies: [],
			replyContent: '',
			selectedImages: [],
			userRole: 'patient', // patient 或 doctor
			userInfo: {}
		}
	},
	
	computed: {
		// 解析images JSON字符串为数组
		parsedImages() {
			if (!this.consultationInfo.images) {
				return []
			}
			
			// 如果已经是数组，直接返回
			if (Array.isArray(this.consultationInfo.images)) {
				return this.consultationInfo.images
			}
			
			// 如果是字符串，尝试解析JSON
			try {
				const parsed = JSON.parse(this.consultationInfo.images)
				return Array.isArray(parsed) ? parsed : []
			} catch (e) {
				console.error('解析images JSON失败:', e)
				return []
			}
		}
	},
	
	onLoad(options) {
		this.consultationId = options.consultationId || options.id || ''
		this.userInfo = getUserInfo()
		// 根据用户信息判断角色
		this.userRole = this.userInfo.role || 'patient'
		
		if (!this.consultationId) {
			showToast('问诊ID不存在')
			setTimeout(() => {
				navigateBack()
			}, 1500)
			return
		}
		
		this.loadConsultationInfo()
		this.loadReplies()
	},

	onPullDownRefresh() {
		// 下拉刷新时同时更新问诊信息与回复
		this.refreshConsultation()
		// 结束下拉刷新动画
		uni.stopPullDownRefresh()
	},

	methods: {
		// 返回上一页
		goBack() {
			navigateBack()
		},
		
		// 加载问诊信息
		async loadConsultationInfo() {
			try {
				const res = await consultationAPI.getVOById(this.consultationId)
				console.log('问诊信息',res)
				if (res.code === 200) {
					this.consultationInfo = res.data
					// 确保images字段存在，如果不存在则设为空数组
					if (!this.consultationInfo.images) {
						this.consultationInfo.images = []
					}
				} else {
					showToast('加载问诊信息失败')
				}
			} catch (error) {
				console.error('加载问诊信息失败:', error)
				showToast('网络错误，请重试')
			}
		},
		
		// 加载回复列表
		async loadReplies() {
			try {
				// 使用消息API获取回复列表
				const res = await messageAPI.getList({
					consultationId: this.consultationId,
					page: 1,
					size: 50
				})
				console.log('问诊回复',res)
				
				if (res.code === 200) {
				// API返回的数据结构是 res.data.records
				this.replies = res.data.records || res.data.list || []
				console.log('回复列表:', this.replies)
			}
			} catch (error) {
				console.error('加载回复失败:', error)
			}
		},

		// 刷新问诊与回复
		async refreshConsultation() {
			try {
				uni.showLoading({ title: '刷新中...' })
				await Promise.all([
					this.loadConsultationInfo(),
					this.loadReplies()
				])
			} catch (error) {
				console.error('刷新失败:', error)
				showToast('刷新失败，请稍后重试')
			} finally {
				uni.hideLoading()
			}
		},
		
		// 发送回复
		async sendReply() {
			if (!this.replyContent.trim()) {
				showToast('请输入回复内容')
				return
			}
			
			try {
				const replyData = {
					consultationId: this.consultationId,
					content: this.replyContent.trim(),
					messageType: 'text',
					images: this.selectedImages
				}
				
				const res = await messageAPI.send(replyData)
				if (res.code === 200) {
					showToast('回复成功')
					this.replyContent = ''
					this.selectedImages = []
					this.loadReplies() // 重新加载回复列表
				} else {
					showToast('回复失败，请重试')
				}
			} catch (error) {
				console.error('发送回复失败:', error)
				showToast('网络错误，请重试')
			}
		},
		
		// 选择图片
		chooseImages() {
			uni.chooseImage({
				count: 9,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: (res) => {
					this.selectedImages = [...this.selectedImages, ...res.tempFilePaths]
				}
			})
		},
		
		// 移除图片
		removeImage(index) {
			this.selectedImages.splice(index, 1)
		},
		
		// 预览图片
		previewImage(images, index) {
			uni.previewImage({
				current: images[index],
				urls: images
			})
		},
		
		// 解析回复中的images JSON字符串
		parseReplyImages(images) {
			if (!images) {
				return []
			}
			
			// 如果已经是数组，直接返回
			if (Array.isArray(images)) {
				return images
			}
			
			// 如果是字符串，尝试解析JSON
			try {
				const parsed = JSON.parse(images)
				return Array.isArray(parsed) ? parsed : []
			} catch (e) {
				console.error('解析回复images JSON失败:', e)
				return []
			}
		},
		
		// 结束问诊
		async endConsultation() {
			const result = await showModal('确认结束问诊', '确定要结束本次问诊吗？')
			if (result) {
				try {
					const res = await consultationAPI.updateStatus(this.consultationId, 2) // 2表示已完成
					if (res.code === 200) {
						showToast('问诊已结束')
						this.loadConsultationInfo()
					} else {
						showToast('操作失败，请重试')
					}
				} catch (error) {
					console.error('结束问诊失败:', error)
					showToast('网络错误，请重试')
				}
			}
		},
		
		// 支付问诊
		async payConsultation() {
			// 跳转到支付页面
			uni.navigateTo({
				url: `/pages/payment/payment?type=consultation&id=${this.consultationId}&amount=${this.consultationInfo.consultationFee}`
			})
		},
		
		// 获取医生头像
		getDoctorAvatar() {
			return '/static/default-avatar.png'
		},
		
		// 格式化时间
		formatTime(timeStr) {
			return formatTime(timeStr)
		},
		
		// 获取状态文本
		getStatusText(status) {
			const statusMap = {
				0: '待支付',
				1: '进行中',
				2: '已完成',
				3: '已取消'
			}
			return statusMap[status] || '未知'
		},
		
		// 获取性别文本
		getGenderText(gender) {
			return getGenderText(gender)
		},
		
		// 获取图片URL
		getImgUrl(imagePath, defaultImage = '') {
			const result = getImgUrl(imagePath, defaultImage)
			console.log('医生头像路径处理:', imagePath, '->', result)
			return result
		},
		
		// 图片加载成功
		onImageLoad(e) {
			console.log('图片加载成功:', e.target.src)
		},
		
		// 图片加载失败
		onImageError(e) {
			console.error('图片加载失败:', e.target.src)
		}
	}
}
</script>

<style scoped>
.consultation-container {
	height: 100vh;
	display: flex;
	flex-direction: column;
	background: #f5f5f5;
}

/* 顶部导航 */
.nav-header {
	display: flex;
	align-items: center;
	height: 88rpx;
	padding: 0 30rpx;
	background: white;
	border-bottom: 2rpx solid #f0f0f0;
}

.nav-back {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.back-icon {
	font-size: 36rpx;
	color: #333;
}

.nav-title {
	flex: 1;
	text-align: center;
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.nav-placeholder {
	width: 60rpx;
}

/* 帖子容器 */
.post-container {
	flex: 1;
	padding: 30rpx;
}

/* 主贴样式 */
.main-post {
	background: white;
	border-radius: 16rpx;
	padding: 30rpx;
	margin-bottom: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.post-header {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;
}

.user-avatar {
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	margin-right: 20rpx;
}

.post-user-info {
	flex: 1;
}

.user-name {
	font-size: 28rpx;
	font-weight: bold;
	color: #333;
	display: block;
	margin-bottom: 4rpx;
}

.user-meta {
	font-size: 24rpx;
	color: #666;
	display: block;
	margin-bottom: 4rpx;
}

.post-time {
	font-size: 22rpx;
	color: #999;
}

.post-content {
	margin-bottom: 20rpx;
}

.post-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	display: block;
	margin-bottom: 16rpx;
}

.post-description {
	font-size: 28rpx;
	color: #666;
	line-height: 1.6;
	display: block;
	margin-bottom: 20rpx;
}

/* 图片展示 */
.image-gallery {
	margin-top: 20rpx;
}



.image-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 10rpx;
}

.post-image, .reply-image {
	width: 100%;
	height: 200rpx;
	border-radius: 8rpx;
}

.post-footer {
	border-top: 2rpx solid #f0f0f0;
	padding-top: 20rpx;
}

.post-meta {
	display: flex;
	justify-content: space-between;
}

.meta-item {
	font-size: 24rpx;
	color: #666;
}

/* 回复区域 */
.replies-section {
	background: white;
	border-radius: 16rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.section-title {
	display: flex;
	align-items: center;
	margin-bottom: 20rpx;
	padding-bottom: 20rpx;
	border-bottom: 2rpx solid #f0f0f0;
}

.title-text {
	font-size: 28rpx;
	font-weight: bold;
	color: #333;
}

.reply-count {
	font-size: 24rpx;
	color: #666;
	margin-left: 10rpx;
}

/* 回复项 */
.reply-item {
	padding: 20rpx 0;
	border-bottom: 2rpx solid #f8f8f8;
}

.reply-item:last-child {
	border-bottom: none;
}

.reply-header {
	display: flex;
	align-items: center;
	margin-bottom: 16rpx;
}

.reply-user-info {
	flex: 1;
}

.user-info-top {
	display: flex;
	align-items: center;
	margin-bottom: 8rpx;
}

.user-badge {
	font-size: 20rpx;
	color: #007AFF;
	background: rgba(0, 122, 255, 0.1);
	padding: 4rpx 12rpx;
	border-radius: 12rpx;
	margin-left: 10rpx;
}

.reply-time {
	font-size: 22rpx;
	color: #999;
}

.reply-text {
	font-size: 28rpx;
	color: #333;
	line-height: 1.6;
}

.no-replies {
	text-align: center;
	padding: 60rpx 0;
}

.no-replies-text {
	font-size: 28rpx;
	color: #999;
}

/* 回复输入区域 */
.reply-input-area {
	background: white;
	border-top: 2rpx solid #f0f0f0;
	padding: 20rpx;
}

.input-container {
	background: #f8f9fa;
	border-radius: 16rpx;
	padding: 20rpx;
}

.reply-textarea {
	width: 100%;
	min-height: 120rpx;
	font-size: 28rpx;
	line-height: 1.5;
	background: transparent;
	border: none;
	outline: none;
	resize: none;
}

.input-actions {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 20rpx;
}

.image-upload-btn {
	display: flex;
	align-items: center;
	gap: 10rpx;
	padding: 12rpx 20rpx;
	background: white;
	border-radius: 20rpx;
	border: 2rpx solid #e9ecef;
	cursor: pointer;
}

.upload-icon {
	font-size: 24rpx;
}

.upload-text {
	font-size: 24rpx;
	color: #666;
}

.send-reply-btn {
	padding: 12rpx 30rpx;
	background: #007AFF;
	color: white;
	border: none;
	border-radius: 20rpx;
	font-size: 26rpx;
	font-weight: bold;
}

/* 已选择图片预览 */
.selected-images-preview {
	margin-top: 20rpx;
}

.preview-grid {
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	gap: 10rpx;
}

.preview-item {
	position: relative;
}

.preview-image {
	width: 100%;
	height: 120rpx;
	border-radius: 8rpx;
}

.remove-btn {
	position: absolute;
	top: -10rpx;
	right: -10rpx;
	width: 40rpx;
	height: 40rpx;
	background: #ff4757;
	color: white;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 24rpx;
	cursor: pointer;
}

/* 患者操作区域 */
.patient-actions {
	background: white;
	border-top: 2rpx solid #f0f0f0;
	padding: 20rpx;
}

.action-info {
	text-align: center;
	margin-bottom: 20rpx;
}

.info-text {
	font-size: 28rpx;
	color: #333;
	display: block;
	margin-bottom: 8rpx;
}

.doctor-info {
	font-size: 24rpx;
	color: #666;
}

.action-buttons {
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
}

.end-btn {
	background: #f8f9fa;
	color: #666;
	border: 2rpx solid #e9ecef;
}

.pay-btn {
	background: #007AFF;
	color: white;
}
</style>