<template>
	<view class="edit-profile-container">
		
	
		<view class="content">
			<view class="form-section">
				<view class="form-item">
					<text class="label">头像</text>
					<view class="avatar-section" @click="changeAvatar">
						<image :src="getImgUrl(userInfo.avatar, 'user') || '/static/default-avatar.png'" class="avatar" />
						<text class="change-text">点击更换</text>
					</view>
				</view>
				
				<view class="form-item">
					<text class="label">姓名</text>
					<input v-model="userInfo.realName" class="input" placeholder="请输入真实姓名" />
				</view>
				
				<!-- 电话号码（只读） -->
				<view class="form-item">
					<text class="label">电话号码</text>
					<view class="readonly-field">
						<text class="readonly-text">{{ userInfo.phone || '未设置' }}</text>
					</view>
				</view>
				
				<view class="form-item">
					<text class="label">身份证号</text>
					<input v-model="userInfo.idCard" class="input" placeholder="请输入身份证号" maxlength="18" />
				</view>
				
				<view class="form-item">
					<text class="label">性别</text>
					<view class="gender-section">
						<view class="gender-option" :class="{active: isGenderSelected(1)}" @click="selectGender(1)">
							<text>男</text>
						</view>
						<view class="gender-option" :class="{active: isGenderSelected(2)}" @click="selectGender(2)">
							<text>女</text>
						</view>
					</view>
				</view>
			</view>
			
			
			<view class="save-section">
				<button class="save-btn" @click="saveProfile">保存个人信息</button>
			</view>
		</view>
	</view>
</template>

<script>
import { userAPI } from '@/utils/api.js'
import { userManager, showToast, navigateBack,getImgUrl } from '@/utils/utils.js'


export default {
	data() {
		return {
			userInfo: {
				avatar: '',
				realName: '',
				phone: '',
				idCard: '',
				gender: 0  // 0-未知，1-男，2-女
			},

		}
	},
	
	onLoad() {
		this.loadUserInfo()
	},
	
	methods: {
		getImgUrl,
		
		async loadUserInfo() {
			try {
				// 从本地存储获取用户基本信息
				const localUserInfo = userManager.getUserInfo()
				if (!localUserInfo || !localUserInfo.id) {
					throw new Error('本地用户信息不完整')
				}
				
				// 首先尝试从服务器获取最新的用户信息
				const result = await userAPI.getById(localUserInfo.id)
				console.log('编辑个人信息', result)
				if (result && result.data) {
					// this.userInfo = {
					// 	avatar: result.data.avatar || '',
					// 	realName: result.data.realName || '',
					// 	phone: result.data.phone || '',
					// 	idCard: result.data.idCard || '',
					// 	gender: result.data.gender || 0
					// }

					this.userInfo = result.data
					
					// 更新本地存储的用户信息
					userManager.setUserInfo(result.data)
				} else {
					// 如果服务器请求失败，则从本地存储获取用户信息
					const userInfo = userManager.getUserInfo()
					if (userInfo) {
						this.userInfo = {
							avatar: userInfo.avatar || '',
							realName: userInfo.realName || '',
							phone: userInfo.phone || '',
							idCard: userInfo.idCard || '',
							gender: userInfo.gender || 0
						}
					}
				}
			} catch (error) {
				console.error('获取用户信息失败:', error)
				// 如果API调用失败，尝试从本地存储获取用户信息
				const userInfo = userManager.getUserInfo()
				if (userInfo) {
					this.userInfo = {
						id: userInfo.id || 0,
						avatar: userInfo.avatar || '',
						realName: userInfo.realName || '',
						phone: userInfo.phone || '',
						idCard: userInfo.idCard || '',
						gender: userInfo.gender || 0,
						status: userInfo.status || 1,
						username: userInfo.username || "" 
					}
				}
				showToast('获取用户信息失败，已加载本地数据')
			}
		},
		
		goBack() {
			navigateBack()
		},
		
		changeAvatar() {
			uni.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera'],
				success: (res) => {
					const tempFilePath = res.tempFilePaths[0]
					this.uploadAvatar(tempFilePath)
				},
				fail: (error) => {
					console.error('选择图片失败:', error)
					showToast('选择图片失败')
				}
			})
		},
		
		async uploadAvatar(filePath) {
			try {
				showToast('正在上传头像...')
				
				// TODO: 调用API上传头像
				// const uploadResult = await userAPI.uploadAvatar(filePath)
				// this.userInfo.avatar = uploadResult.url
				
				// 临时设置本地图片路径用于预览
				this.userInfo.avatar = filePath
				
				showToast('头像上传成功')
			} catch (error) {
				console.error('上传头像失败:', error)
				showToast('头像上传失败，请重试')
			}
		},
		
		selectGender(gender) {
			this.userInfo.gender = gender
		},
		
		// 判断性别是否被选中
		isGenderSelected(genderValue) {
			return this.userInfo.gender === genderValue
		},
		
		validateUserInfo() {
			if (!this.userInfo.realName.trim()) {
				showToast('请输入真实姓名')
				return false
			}
			
			if (!this.userInfo.idCard.trim()) {
				showToast('请输入身份证号')
				return false
			}
			
			// 身份证号格式验证
			const idCardReg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
			if (!idCardReg.test(this.userInfo.idCard)) {
				showToast('身份证号格式不正确')
				return false
			}
			
			if (!this.userInfo.gender) {
				showToast('请选择性别')
				return false
			}
			
			return true
		},
		
		async saveProfile() {
			if (!this.validateUserInfo()) {
				return
			}
			
			try {
				// 获取本地用户信息以获取用户ID和username
				const localUserInfo = userManager.getUserInfo()
				if (!localUserInfo || !localUserInfo.id) {
					showToast('用户信息不完整，请重新登录')
					return
				}
				
				// 构建完整的用户数据，包含ID和username等必需字段
				// const updateData = {
					
				// 	...this.userInfo
				// }
				
				// 调用API保存用户信息
				const result = await userAPI.update(this.userInfo)
				
				if (result && result.code === 200) {
					// 更新本地存储的用户信息
					// const updatedUserInfo = {
					// 	...localUserInfo,
					// 	...this.userInfo
					// }
					userManager.setUserInfo(this.userInfo)
					
					showToast('保存成功')
					setTimeout(() => {
						navigateBack()
					}, 1000)
				} else {
					showToast(result.message || '保存失败，请重试')
				}
			} catch (error) {
				console.error('保存用户信息失败:', error)
				showToast('保存失败，请重试')
			}
		},
		

	}
}
</script>

<style scoped>
.edit-profile-container {
	min-height: 100vh;
	background: #f5f5f5;
}

.header {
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

.content {
	padding: 40rpx;
}

.form-section {
	background: white;
	border-radius: 20rpx;
	padding: 40rpx;
	margin-bottom: 40rpx;
}

.form-item {
	display: flex;
	align-items: center;
	margin-bottom: 40rpx;
}

.form-item:last-child {
	margin-bottom: 0;
}

.label {
	width: 120rpx;
	font-size: 32rpx;
	color: #333;
}

.input {
	flex: 1;
	height: 80rpx;
	padding: 0 20rpx;
	background: #f8f9fa;
	border-radius: 12rpx;
	font-size: 30rpx;
}

.readonly-field {
	flex: 1;
	padding: 0 20rpx;
	display: flex;
	align-items: center;
	min-height: 80rpx;
}

.readonly-text {
	font-size: 30rpx;
	color: #666;
}

.avatar-section {
	flex: 1;
	display: flex;
	align-items: center;
}

.avatar {
	width: 100rpx;
	height: 100rpx;
	border-radius: 50%;
	margin-right: 20rpx;
}

.change-text {
	font-size: 28rpx;
	color: #007aff;
}

.gender-section {
	flex: 1;
	display: flex;
	gap: 20rpx;
}

.gender-option {
	flex: 1;
	height: 80rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #f8f9fa;
	border-radius: 12rpx;
	font-size: 30rpx;
	color: #666;
}

.gender-option.active {
	background: #007aff;
	color: white;
}

.save-section {
	padding: 0 20rpx;
}

.save-btn {
	width: 100%;
	height: 88rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	border: none;
	border-radius: 44rpx;
	font-size: 32rpx;
	font-weight: 500;
	margin-top: 60rpx;
}
</style>