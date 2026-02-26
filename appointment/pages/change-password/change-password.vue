<template>
	<view class="change-password-container">
		
	
		<!-- 表单区域 -->
		<view class="form-container">
			<view class="form-section">
				<view class="form-item">
					<text class="label">当前密码</text>
					<input 
						v-model="passwordForm.currentPassword" 
						placeholder="请输入当前密码" 
						class="input"
						type="password"
						:password="true"
					/>
				</view>
				
				<view class="form-item">
					<text class="label">新密码</text>
					<input 
						v-model="passwordForm.newPassword" 
						placeholder="请输入新密码（6-20位）" 
						class="input"
						type="password"
						:password="true"
					/>
				</view>
				
				<view class="form-item">
					<text class="label">确认密码</text>
					<input 
						v-model="passwordForm.confirmPassword" 
						placeholder="请再次输入新密码" 
						class="input"
						type="password"
						:password="true"
					/>
				</view>
			</view>
			
			<!-- 密码要求提示 -->
			<view class="password-tips">
				<text class="tips-title">密码要求：</text>
				<text class="tips-item">• 长度为6-20位字符</text>
				<text class="tips-item">• 建议包含字母、数字或特殊字符</text>
				<text class="tips-item">• 不能与当前密码相同</text>
			</view>
			
			<button class="submit-btn" @click="changePassword" :disabled="!canSubmit">确认修改</button>
		</view>
	</view>
</template>

<script>
import { userAPI } from '@/utils/api.js'
import { userManager, showToast, navigateBack } from '@/utils/utils.js'

export default {
	data() {
		return {
			passwordForm: {
				currentPassword: '',
				newPassword: '',
				confirmPassword: ''
			}
		}
	},
	
	computed: {
		canSubmit() {
			return this.passwordForm.currentPassword && 
				   this.passwordForm.newPassword && 
				   this.passwordForm.confirmPassword
		}
	},
	
	methods: {
		goBack() {
			navigateBack()
		},
		
		validatePassword() {
			if (!this.passwordForm.currentPassword) {
				showToast('请输入当前密码')
				return false
			}
			
			if (!this.passwordForm.newPassword) {
				showToast('请输入新密码')
				return false
			}
			
			if (this.passwordForm.newPassword.length < 6 || this.passwordForm.newPassword.length > 20) {
				showToast('新密码长度应为6-20位')
				return false
			}
			
			if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
				showToast('两次输入的密码不一致')
				return false
			}
			
			if (this.passwordForm.currentPassword === this.passwordForm.newPassword) {
				showToast('新密码不能与当前密码相同')
				return false
			}
			
			return true
		},
		
		async changePassword() {
			if (!this.validatePassword()) {
				return
			}
			
			try {
				showToast('正在修改密码...')
				
				// TODO: 调用API修改密码
				// const result = await userAPI.changePassword({
				//   currentPassword: this.passwordForm.currentPassword,
				//   newPassword: this.passwordForm.newPassword
				// })
				
				// 模拟API调用
				await new Promise(resolve => setTimeout(resolve, 1000))
				
				showToast('密码修改成功')
				
				// 清空表单
				this.passwordForm = {
					currentPassword: '',
					newPassword: '',
					confirmPassword: ''
				}
				
				// 延迟返回上一页
				setTimeout(() => {
					navigateBack()
				}, 1500)
				
			} catch (error) {
				console.error('修改密码失败:', error)
				showToast('密码修改失败，请重试')
			}
		}
	}
}
</script>

<style scoped>
.change-password-container {
	min-height: 100vh;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.nav-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 88rpx;
	padding: 0 30rpx;
	background: rgba(255, 255, 255, 0.1);
	backdrop-filter: blur(10rpx);
}

.nav-left {
	width: 80rpx;
	height: 80rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.back-icon {
	font-size: 36rpx;
	color: white;
	font-weight: bold;
}

.nav-title {
	font-size: 36rpx;
	font-weight: 600;
	color: white;
}

.nav-right {
	width: 80rpx;
}

.form-container {
	padding: 60rpx 40rpx;
}

.form-section {
	background: white;
	border-radius: 24rpx;
	padding: 40rpx;
	margin-bottom: 40rpx;
	box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
}

.form-item {
	margin-bottom: 40rpx;
}

.form-item:last-child {
	margin-bottom: 0;
}

.label {
	display: block;
	font-size: 28rpx;
	font-weight: 500;
	color: #333;
	margin-bottom: 16rpx;
}

.input {
	width: 100%;
	height: 88rpx;
	padding: 0 24rpx;
	border: 2rpx solid #e5e5e5;
	border-radius: 12rpx;
	font-size: 28rpx;
	color: #333;
	background: #fafafa;
	transition: all 0.3s ease;
}

.input:focus {
	border-color: #667eea;
	background: white;
}

.password-tips {
	background: rgba(255, 255, 255, 0.9);
	border-radius: 16rpx;
	padding: 30rpx;
	margin-bottom: 60rpx;
}

.tips-title {
	display: block;
	font-size: 26rpx;
	font-weight: 600;
	color: #333;
	margin-bottom: 16rpx;
}

.tips-item {
	display: block;
	font-size: 24rpx;
	color: #666;
	margin-bottom: 8rpx;
	line-height: 1.5;
}

.submit-btn {
	width: 100%;
	height: 88rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	border: none;
	border-radius: 44rpx;
	font-size: 32rpx;
	font-weight: 600;
	box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.4);
	transition: all 0.3s ease;
}

.submit-btn:disabled {
	background: #ccc;
	box-shadow: none;
}

.submit-btn:active:not(:disabled) {
	transform: translateY(2rpx);
	box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.4);
}
</style>