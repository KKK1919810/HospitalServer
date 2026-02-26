<template>
	<view class="register-container">
		<!-- 顶部导航 -->
		<view class="nav-header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">用户注册</text>
			<view class="nav-placeholder"></view>
		</view>
		
		<!-- 注册表单 -->
		<view class="register-form">
			<view class="form-header">
				<text class="form-title">创建账号</text>
				<text class="form-subtitle">请填写以下信息完成注册</text>
			</view>
			
			<!-- 手机号输入 -->
			<view class="input-section">
				<text class="input-label">手机号</text>
				<view class="input-group">
					<view class="input-icon">
						<text class="icon">📱</text>
					</view>
					<input 
						v-model="registerForm.phone" 
						type="number" 
						placeholder="请输入11位手机号" 
						class="form-input"
						maxlength="11"
					/>
				</view>
			</view>
			
			<!-- 验证码输入 -->
			<!-- <view class="input-section">
				<text class="input-label">验证码</text>
				<view class="input-group">
					<view class="input-icon">
						<text class="icon">🔢</text>
					</view>
					<input 
						v-model="registerForm.code" 
						type="number" 
						placeholder="请输入验证码" 
						class="form-input"
						maxlength="6"
					/>
					<button 
						class="code-btn" 
						:class="{ disabled: !canSendCode || countdown > 0 }"
						:disabled="!canSendCode || countdown > 0"
						@click="sendCode"
					>
						{{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
					</button>
				</view>
			</view> -->
			
			<!-- 姓名输入 -->
			<view class="input-section">
				<text class="input-label">真实姓名</text>
				<view class="input-group">
					<view class="input-icon">
						<text class="icon">👤</text>
					</view>
					<input 
						v-model="registerForm.name" 
						type="text" 
						placeholder="请输入真实姓名" 
						class="form-input"
					/>
				</view>
			</view>
			
			<!-- 身份证号输入 -->
			<view class="input-section">
				<text class="input-label">身份证号</text>
				<view class="input-group">
					<view class="input-icon">
						<text class="icon">🆔</text>
					</view>
					<input 
						v-model="registerForm.idCard" 
						type="text" 
						placeholder="请输入身份证号" 
						class="form-input"
						maxlength="18"
					/>
				</view>
			</view>
			
			<!-- 性别选择 -->
			<view class="input-section">
				<text class="input-label">性别</text>
				<view class="gender-group">
					<view 
						class="gender-option" 
						:class="{ active: registerForm.gender === 1 }"
						@click="selectGender(1)"
					>
						<view class="gender-icon">👨</view>
						<text class="gender-text">男</text>
					</view>
					<view 
						class="gender-option" 
						:class="{ active: registerForm.gender === 2 }"
						@click="selectGender(2)"
					>
						<view class="gender-icon">👩</view>
						<text class="gender-text">女</text>
					</view>
				</view>
			</view>
			
			<!-- 密码输入 -->
			<view class="input-section">
				<text class="input-label">登录密码</text>
				<view class="input-group">
					<view class="input-icon">
						<text class="icon">🔒</text>
					</view>
					<input 
						v-model="registerForm.password" 
						:password="!showPassword" 
						placeholder="请输入6-20位密码" 
						class="form-input"
					/>
					<view class="password-toggle" @click="togglePassword">
						<text class="toggle-icon">{{ showPassword ? '👁️' : '👁️‍🗨️' }}</text>
					</view>
				</view>
			</view>
			
			<!-- 确认密码输入 -->
			<view class="input-section">
				<text class="input-label">确认密码</text>
				<view class="input-group">
					<view class="input-icon">
						<text class="icon">🔐</text>
					</view>
					<input 
						v-model="registerForm.confirmPassword" 
						:password="!showConfirmPassword" 
						placeholder="请再次输入密码" 
						class="form-input"
					/>
					<view class="password-toggle" @click="toggleConfirmPassword">
						<text class="toggle-icon">{{ showConfirmPassword ? '👁️' : '👁️‍🗨️' }}</text>
					</view>
				</view>
			</view>
			
			<!-- 协议同意 -->
			<!-- <view class="agreement-section">
				<view class="checkbox-group" @click="toggleAgreement">
					<view class="checkbox" :class="{ checked: agreeToTerms }">
						<text v-if="agreeToTerms" class="check-icon">✓</text>
					</view>
					<text class="agreement-text">
						我已阅读并同意
						<text class="link-text" @click.stop="viewUserAgreement">《用户协议》</text>
						和
						<text class="link-text" @click.stop="viewPrivacyPolicy">《隐私政策》</text>
					</text>
				</view>
			</view> -->
			
			<!-- 注册按钮 -->
			<button 
				class="register-btn" 
				:class="{ disabled: !canRegister }"
				:disabled="!canRegister || loading"
				@click="handleRegister"
			>
				<text v-if="loading" class="loading-text">注册中...</text>
				<text v-else>立即注册</text>
			</button>
			
			<!-- 登录链接 -->
			<view class="login-section">
				<text class="login-text">已有账号？</text>
				<text class="login-link" @click="goToLogin">立即登录</text>
			</view>
		</view>
	</view>
</template>

<script>
import { userAPI } from '@/utils/api.js'
import { showToast, validatePhone, validateIdCard } from '@/utils/utils.js'

export default {
	data() {
		return {
			registerForm: {
				phone: '',
				code: '',
				name: '',
				idCard: '',
				gender: null, // 1-男，2-女
				password: '',
				confirmPassword: ''
			},
			showPassword: false,
			showConfirmPassword: false,
			agreeToTerms: false,
			loading: false,
			countdown: 0,
			countdownTimer: null
		}
	},
	
	computed: {
		canSendCode() {
			return validatePhone(this.registerForm.phone)
		},
		
		canRegister() {
			return this.registerForm.phone.length === 11 &&
				   this.registerForm.name.trim() &&
				   this.registerForm.idCard.length === 18 &&
				   this.registerForm.password.length >= 6 &&
				   this.registerForm.password === this.registerForm.confirmPassword
				   
		}
	},
	
	onUnload() {
		if (this.countdownTimer) {
			clearInterval(this.countdownTimer)
		}
	},
	
	methods: {
		// 返回上一页
		goBack() {
			uni.navigateBack()
		},
		
		// 切换密码显示
		togglePassword() {
			this.showPassword = !this.showPassword
		},
		
		// 切换确认密码显示
		toggleConfirmPassword() {
			this.showConfirmPassword = !this.showConfirmPassword
		},
		
		// 选择性别
		selectGender(gender) {
			this.registerForm.gender = gender
		},
		
		// 切换协议同意
		toggleAgreement() {
			this.agreeToTerms = !this.agreeToTerms
		},
		
		// 发送验证码
		async sendCode() {
			if (!this.canSendCode || this.countdown > 0) return
			
			try {
				const res = await authAPI.sendSmsCode({ phone: this.registerForm.phone })
				
				if (res.code === 200) {
					showToast('验证码已发送')
					this.startCountdown()
				} else {
					showToast(res.message || '发送失败')
				}
			} catch (error) {
				console.error('发送验证码失败:', error)
				showToast('网络错误，请稍后重试')
			}
		},
		
		// 开始倒计时
		startCountdown() {
			this.countdown = 60
			this.countdownTimer = setInterval(() => {
				this.countdown--
				if (this.countdown <= 0) {
					clearInterval(this.countdownTimer)
					this.countdownTimer = null
				}
			}, 1000)
		},
		
		// 处理注册
		async handleRegister() {
			if (!this.canRegister || this.loading) return
			
			// 验证手机号
			if (!validatePhone(this.registerForm.phone)) {
				showToast('请输入正确的手机号')
				return
			}
			
			// 验证身份证号
			if (!validateIdCard(this.registerForm.idCard)) {
				showToast('请输入正确的身份证号')
				return
			}
			
			// 验证性别
			if (!this.registerForm.gender) {
				showToast('请选择性别')
				return
			}
			
			// 验证密码
			if (this.registerForm.password.length < 6) {
				showToast('密码长度不能少于6位')
				return
			}
			
			// 验证确认密码
			if (this.registerForm.password !== this.registerForm.confirmPassword) {
				showToast('两次输入的密码不一致')
				return
			}
			
			this.loading = true
			
			try {
				const registerData = {
					phone: this.registerForm.phone,
					code: this.registerForm.code,
					name: this.registerForm.name,
					idCard: this.registerForm.idCard,
					gender: this.registerForm.gender,
					password: this.registerForm.password,
					status: 1, // 用户状态：1-正常
					createTime: new Date().toISOString() // 当前时间
				}
				
				const res = await userAPI.create(registerData)
				
				if (res.code === 200) {
					showToast('注册成功')
					
					// 跳转到登录页面
					setTimeout(() => {
						uni.navigateBack()
					}, 1000)
				} else {
					showToast(res.message || '注册失败')
				}
			} catch (error) {
				console.error('注册失败:', error)
				showToast('网络错误，请稍后重试')
			} finally {
				this.loading = false
			}
		},
		
		// 查看用户协议
		viewUserAgreement() {
			uni.navigateTo({
				url: '/pages/agreement/user-agreement'
			})
		},
		
		// 查看隐私政策
		viewPrivacyPolicy() {
			uni.navigateTo({
				url: '/pages/agreement/privacy-policy'
			})
		},
		
		// 去登录
		goToLogin() {
			uni.navigateBack()
		}
	}
}
</script>

<style scoped>
.register-container {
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

/* 注册表单 */
.register-form {
	padding: 40rpx 30rpx;
}

.form-header {
	text-align: center;
	margin-bottom: 60rpx;
}

.form-title {
	font-size: 48rpx;
	font-weight: bold;
	color: #333;
	display: block;
	margin-bottom: 16rpx;
}

.form-subtitle {
	font-size: 28rpx;
	color: #999;
	display: block;
}

/* 输入区域 */
.input-section {
	margin-bottom: 40rpx;
}

.input-label {
	font-size: 28rpx;
	color: #333;
	font-weight: 500;
	display: block;
	margin-bottom: 16rpx;
}

.input-group {
	position: relative;
	border: 2rpx solid #e0e0e0;
	border-radius: 16rpx;
	padding: 0 20rpx;
	display: flex;
	align-items: center;
	background: white;
	transition: all 0.3s ease;
}

.input-group:focus-within {
	border-color: #667eea;
	box-shadow: 0 0 0 4rpx rgba(102, 126, 234, 0.1);
}

.input-icon {
	width: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.icon {
	font-size: 32rpx;
	color: #999;
}

.form-input {
	flex: 1;
	height: 88rpx;
	font-size: 32rpx;
	color: #333;
	border: none;
	outline: none;
	background: transparent;
}

.password-toggle {
	width: 60rpx;
	height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
}

.toggle-icon {
	font-size: 32rpx;
	color: #999;
}

.code-btn {
	height: 60rpx;
	padding: 0 24rpx;
	background: #667eea;
	color: white;
	border: none;
	border-radius: 12rpx;
	font-size: 24rpx;
	white-space: nowrap;
	transition: all 0.3s ease;
}

.code-btn.disabled {
	background: #ccc;
	cursor: not-allowed;
}

/* 性别选择 */
.gender-group {
	display: flex;
	gap: 20rpx;
}

.gender-option {
	flex: 1;
	height: 88rpx;
	border: 2rpx solid #e0e0e0;
	border-radius: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: white;
	cursor: pointer;
	transition: all 0.3s ease;
}

.gender-option.active {
	border-color: #667eea;
	background: rgba(102, 126, 234, 0.1);
}

.gender-icon {
	font-size: 32rpx;
	margin-right: 12rpx;
}

.gender-text {
	font-size: 32rpx;
	color: #333;
	font-weight: 500;
}

.gender-option.active .gender-text {
	color: #667eea;
}

/* 协议区域 */
.agreement-section {
	margin-bottom: 50rpx;
}

.checkbox-group {
	display: flex;
	align-items: flex-start;
	cursor: pointer;
}

.checkbox {
	width: 32rpx;
	height: 32rpx;
	border: 2rpx solid #ddd;
	border-radius: 6rpx;
	margin-right: 16rpx;
	margin-top: 4rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s ease;
	flex-shrink: 0;
}

.checkbox.checked {
	background: #667eea;
	border-color: #667eea;
}

.check-icon {
	color: white;
	font-size: 20rpx;
	font-weight: bold;
}

.agreement-text {
	font-size: 28rpx;
	color: #666;
	line-height: 1.6;
}

.link-text {
	color: #667eea;
	cursor: pointer;
}

/* 注册按钮 */
.register-btn {
	width: 100%;
	height: 88rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	border: none;
	border-radius: 16rpx;
	font-size: 32rpx;
	font-weight: bold;
	margin-bottom: 40rpx;
	transition: all 0.3s ease;
	box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.3);
}

.register-btn:active {
	transform: translateY(2rpx);
	box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.3);
}

.register-btn.disabled {
	background: #ccc;
	box-shadow: none;
	cursor: not-allowed;
}

.loading-text {
	color: rgba(255, 255, 255, 0.8);
}

/* 登录区域 */
.login-section {
	text-align: center;
}

.login-text {
	font-size: 28rpx;
	color: #999;
}

.login-link {
	font-size: 28rpx;
	color: #667eea;
	margin-left: 8rpx;
	cursor: pointer;
}
</style>