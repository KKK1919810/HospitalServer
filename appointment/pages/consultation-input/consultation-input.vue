<template>
	<view class="consultation-input-container">
		<!-- 顶部导航 -->
		<view class="nav-header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">填写问诊信息</text>
			<view class="nav-placeholder"></view>
		</view>
		
		<!-- 表单内容 -->
		<view class="form-content">
			<!-- 病人基本信息 -->
			<view class="form-section">
				<text class="section-title">病人基本信息</text>
				
				<!-- 病人姓名 -->
				<view class="form-item">
					<text class="form-label">病人姓名</text>
					<input 
						v-model="patientName"
						class="form-input"
						placeholder="请输入病人姓名"
						maxlength="20"
					/>
				</view>
				
				<!-- 性别选择 -->
				<view class="form-item">
					<text class="form-label">性别</text>
					<view class="gender-select">
						<view 
							class="gender-option"
							:class="{ active: patientGender === '男' }"
							@click="patientGender = '男'"
						>
							<text>男</text>
						</view>
						<view 
							class="gender-option"
							:class="{ active: patientGender === '女' }"
							@click="patientGender = '女'"
						>
							<text>女</text>
						</view>
					</view>
				</view>
				
				<!-- 年龄 -->
				<view class="form-item">
					<text class="form-label">年龄</text>
					<input 
						v-model="patientAge"
						class="form-input"
						placeholder="请输入年龄"
						type="number"
						maxlength="3"
					/>
					<text class="age-unit">岁</text>
				</view>
			</view>
			
			<!-- 问诊内容 -->
			<view class="form-section">
				<text class="section-title">问诊内容</text>
				
				<!-- 问诊标题 -->
				<view class="form-item">
					<text class="form-label">问诊标题</text>
					<input 
						v-model="title"
						class="form-input"
						placeholder="请输入问诊标题（如：头痛咨询）"
						maxlength="50"
					/>
					<text class="input-counter">{{ title.length }}/50</text>
				</view>
				
				<!-- 病情描述 -->
				<view class="form-item">
					<text class="form-label">病情描述</text>
					<textarea 
						v-model="description"
						class="form-textarea"
						placeholder="请详细描述您的病情症状、持续时间、用药情况等"
						maxlength="500"
						:auto-height="true"
					></textarea>
					<text class="input-counter">{{ description.length }}/500</text>
				</view>
			</view>
			
			<!-- 图片上传 -->
			<view class="form-section">
				<text class="section-title">上传图片</text>
				<view class="image-upload-section">
					<text class="upload-tip">可上传多张图片（症状部位、检查报告等），最多9张</text>
					
					<!-- 图片列表 -->
					<view class="image-list">
						<!-- 已上传的图片 -->
						<view 
							v-for="(image, imageIndex) in images" 
							:key="imageIndex"
							class="image-item"
						>
							<image :src="image" class="uploaded-image" mode="aspectFill"></image>
							<view class="image-remove" @click="removeImage(imageIndex)">
								<text class="remove-icon">×</text>
							</view>
						</view>
						
						<!-- 上传按钮 -->
						<view 
							v-if="images.length < 9"
							class="upload-btn"
							@click="chooseImage"
						>
							<text class="upload-icon">+</text>
							<text class="upload-text">添加图片</text>
						</view>
					</view>
				</view>
			</view>
		</view>
		
		<!-- 底部操作按钮 -->
		<view class="action-footer">
			<button class="cancel-btn" @click="goBack">取消</button>
			<button class="confirm-btn" :class="{ disabled: !canSubmit }" @click="confirmInput">
				提交问诊
			</button>
		</view>
	</view>
</template>

<script>
// 导入 API 配置
const BASE_URL = 'http://localhost:8080'

export default {
	data() {
		return {
			patientName: '',
			patientGender: '',
			patientAge: '',
			title: '',
			description: '',
			images: [],
			doctorInfo: null
		}
	},
	
	computed: {
		canSubmit() {
			return this.patientName.trim().length > 0 && 
				   this.patientGender && 
				   this.patientAge && 
				   this.title.trim().length > 0 && 
				   this.description.trim().length > 0
		},
		
		// 获取所有图片的总数
		totalImages() {
			return this.images.length
		}
	},
	
	methods: {
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},
		
		// 选择图片
		chooseImage() {
			const maxCount = 9 - this.images.length // 最多支持9张图片
			
			if (maxCount <= 0) {
				uni.showToast({
					title: '最多只能上传9张图片',
					icon: 'none'
				})
				return
			}
			
			uni.chooseImage({
				count: maxCount,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: (res) => {
					this.images = [...this.images, ...res.tempFilePaths]
				}
			})
		},
		
		// 删除图片
		removeImage(imageIndex) {
			this.images.splice(imageIndex, 1)
		},
		
		// 确认提交
		async confirmInput() {
			if (!this.canSubmit) {
				uni.showToast({
					title: '请填写完整的问诊信息',
					icon: 'none'
				})
				return
			}
			
			uni.showLoading({
				title: '提交中...'
			})
			
			try {
				// 上传所有图片到服务器
				const uploadedImages = []
				for (const imagePath of this.images) {
					const uploadResult = await this.uploadImage(imagePath)
					if (uploadResult) {
						uploadedImages.push(uploadResult)
					}
				}
				
				// 返回数据到问诊选择页面
				const eventChannel = this.getOpenerEventChannel()
				eventChannel.emit('consultationInputComplete', {
					patientName: this.patientName.trim(),
					patientGender: this.patientGender,
					patientAge: parseInt(this.patientAge),
					title: this.title.trim(),
					description: this.description.trim(),
					images: uploadedImages,
					doctorInfo: this.doctorInfo
				})
				
				uni.hideLoading()
				uni.navigateBack()
				
			} catch (error) {
				console.error('错误',error)
				uni.hideLoading()
				uni.showToast({
					title: '提交失败，请重试',
					icon: 'none'
				})
			}
		},
		
		// 上传图片
		uploadImage(filePath) {
			return new Promise((resolve, reject) => {
				uni.uploadFile({
					url: BASE_URL + '/api/upload',
					filePath: filePath,
					name: 'file',
					header: {
						'Authorization': uni.getStorageSync('token') || ''
					},
					success: (res) => {
						console.log('上传响应:', res)
						console.log('响应状态码:', res.statusCode)
						console.log('响应数据:', res.data)
						console.log('响应数据类型:', typeof res.data)
						
						try {
							// 检查响应状态码
							if (res.statusCode !== 200) {
								uni.showToast({
									title: `服务器错误: ${res.statusCode}`,
									icon: 'none'
								})
								reject(new Error(`HTTP ${res.statusCode}`))
								return
							}
							
							// 如果响应数据已经是对象，直接使用
							let data
							if (typeof res.data === 'string') {
								data = JSON.parse(res.data)
							} else {
								data = res.data
							}
							
							console.log('解析后的数据:', data)
							
							if (data.code === 200) {
								console.log('上传成功，URL:', data.data)
								resolve(data.data)
							} else {
								const errorMsg = data.message || '上传失败'
								console.error('服务器返回错误:', errorMsg)
								uni.showToast({
									title: errorMsg,
									icon: 'none'
								})
								reject(new Error(errorMsg))
							}
						} catch (e) {
							console.error('响应解析错误:', e)
							console.error('原始响应数据:', res.data)
							uni.showToast({
								title: '响应解析失败: ' + e.message,
								icon: 'none'
							})
							reject(new Error('响应解析失败: ' + e.message))
						}
					},
					fail: (err) => {
						console.error('上传失败:', err)
						uni.showToast({
							title: '上传失败: ' + (err.errMsg || '未知错误'),
							icon: 'none'
						})
						reject(err)
					}
				})
			})
		}
	},
	
	onLoad(options) {
		// 获取医生信息
		if (options.doctorInfo) {
			this.doctorInfo = JSON.parse(decodeURIComponent(options.doctorInfo))
		}
		
		// 获取事件通道
		this.eventChannel = this.getOpenerEventChannel()
	}
}
</script>

<style scoped>
.consultation-input-container {
	min-height: 100vh;
	background: #f5f5f5;
	padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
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

/* 表单内容 */
.form-content {
	padding: 0;
}

.form-section {
	background: white;
	margin: 20rpx;
	padding: 30rpx;
	border-radius: 16rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
	margin-bottom: 20rpx;
}

.section-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 30rpx;
	display: block;
	border-left: 6rpx solid #667eea;
	padding-left: 20rpx;
}

.form-item {
	margin-bottom: 40rpx;
	position: relative;
}

.form-label {
	display: block;
	font-size: 28rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 16rpx;
}

.form-input {
	width: 100%;
	height: 80rpx;
	padding: 0 20rpx;
	border: 2rpx solid #e9ecef;
	border-radius: 8rpx;
	font-size: 28rpx;
	background: #f8f9fa;
}

.form-input:focus {
	border-color: #667eea;
	background: white;
}

/* 性别选择 */
.gender-select {
	display: flex;
	gap: 20rpx;
}

.gender-option {
	flex: 1;
	height: 80rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border: 2rpx solid #e9ecef;
	border-radius: 8rpx;
	font-size: 28rpx;
	color: #666;
	background: #f8f9fa;
	cursor: pointer;
}

.gender-option.active {
	background: #667eea;
	color: white;
	border-color: #667eea;
}

/* 年龄输入 */
.age-unit {
	position: absolute;
	right: 20rpx;
	top: 50%;
	transform: translateY(-50%);
	font-size: 28rpx;
	color: #666;
}

/* 文本域 */
.form-textarea {
	width: 100%;
	min-height: 200rpx;
	padding: 20rpx;
	border: 2rpx solid #e9ecef;
	border-radius: 8rpx;
	font-size: 28rpx;
	line-height: 1.5;
	background: #f8f9fa;
}

.form-textarea:focus {
	border-color: #667eea;
	background: white;
}

.input-counter {
	display: block;
	text-align: right;
	font-size: 24rpx;
	color: #999;
	margin-top: 8rpx;
}

/* 图片上传 */
.image-upload-section {
	margin-top: 20rpx;
}

.upload-tip {
	font-size: 24rpx;
	color: #999;
	margin-bottom: 20rpx;
	display: block;
}

/* 图片列表 */

.image-list {
	display: flex;
	flex-wrap: wrap;
	gap: 20rpx;
}

.image-item {
	width: 160rpx;
	height: 160rpx;
	position: relative;
	border-radius: 8rpx;
	overflow: hidden;
}

.uploaded-image {
	width: 100%;
	height: 100%;
}

.image-remove {
	position: absolute;
	top: 8rpx;
	right: 8rpx;
	width: 40rpx;
	height: 40rpx;
	background: rgba(0, 0, 0, 0.6);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
}

.remove-icon {
	color: white;
	font-size: 24rpx;
	font-weight: bold;
}

.upload-btn {
	width: 160rpx;
	height: 160rpx;
	border: 2rpx dashed #ddd;
	border-radius: 8rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	background: white;
}

.upload-icon {
	font-size: 48rpx;
	color: #999;
	margin-bottom: 8rpx;
}

.upload-text {
	font-size: 24rpx;
	color: #999;
}



/* 底部操作按钮 */
.action-footer {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	background: white;
	padding: 20rpx 30rpx;
	padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
	border-top: 2rpx solid #f0f0f0;
	display: flex;
	gap: 20rpx;
}

.cancel-btn {
	flex: 1;
	height: 80rpx;
	background: #f8f9fa;
	color: #666;
	border: 2rpx solid #e9ecef;
	border-radius: 40rpx;
	font-size: 28rpx;
	font-weight: bold;
}

.confirm-btn {
	flex: 1;
	height: 80rpx;
	background: #667eea;
	color: white;
	border: none;
	border-radius: 40rpx;
	font-size: 28rpx;
	font-weight: bold;
}

.confirm-btn.disabled {
	background: #ccc;
	cursor: not-allowed;
}
</style>