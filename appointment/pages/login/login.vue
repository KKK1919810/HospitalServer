<template>
	<view class="login-container">
		<!-- 顶部装饰 -->
		<view class="header-decoration">
			<view class="decoration-circle circle1"></view>
			<view class="decoration-circle circle2"></view>
			<view class="decoration-circle circle3"></view>
		</view>
		
		<!-- Logo和标题 -->
		<view class="logo-section">
			
			<text class="app-title">智慧医院</text>
			<text class="app-subtitle">您的健康管家</text>
		</view>
		
		<!-- 登录表单 -->
		<view class="login-form">
			<view class="form-title">欢迎登录</view>
			
			<!-- 手机号输入 -->
			<view class="input-group">
				<view class="input-icon">
					<text class="icon">📱</text>
				</view>
				<input 
					v-model="loginForm.phone" 
					type="number" 
					placeholder="请输入手机号" 
					class="form-input"
					maxlength="11"
				/>
			</view>
			
			<!-- 密码输入 -->
			<view class="input-group">
				<view class="input-icon">
					<text class="icon">🔒</text>
				</view>
				<input 
					v-model="loginForm.password" 
					:password="!showPassword" 
					placeholder="请输入密码" 
					class="form-input"
				/>
				<view class="password-toggle" @click="togglePassword">
					<text class="toggle-icon">{{ showPassword ? '👁️' : '👁️‍🗨️' }}</text>
				</view>
			</view>
			
			<!-- 记住密码 -->
			<view class="remember-section">
				<view class="checkbox-group" @click="toggleRemember">
					<view class="checkbox" :class="{ checked: rememberPassword }">
						<text v-if="rememberPassword" class="check-icon">✓</text>
					</view>
					<text class="checkbox-text">记住密码</text>
				</view>
				
			</view>
			
			<!-- 登录按钮 -->
			<button 
				class="login-btn" 
				:class="{ disabled: !canLogin }"
				:disabled="!canLogin || loading"
				@click="handleLogin"
			>
				<text v-if="loading" class="loading-text">登录中...</text>
				<text v-else>登录</text>
			</button>
			
			<!-- 注册链接 -->
			<view class="register-section">
				<text class="register-text">还没有账号？</text>
				<text class="register-link" @click="goToRegister">立即注册</text>
			</view>
		</view>
		
		<!-- 其他登录方式 -->
		<!-- <view class="other-login">
			<view class="divider">
				<view class="divider-line"></view>
				<text class="divider-text">其他登录方式</text>
				<view class="divider-line"></view>
			</view>
			
			<view class="social-login">
				<view class="social-btn wechat" @click="wechatLogin">
					<text class="social-icon">💬</text>
					<text class="social-text">微信</text>
				</view>
			</view>
		</view> -->
	</view>
</template>

<script>
import { authAPI } from '@/utils/api.js'
import { userManager, showToast, validatePhone } from '@/utils/utils.js'

export default {
	data() {
		return {
			loginForm: {
				phone: '',
				password: ''
			},
			showPassword: false,
			rememberPassword: false,
			loading: false
		}
	},
	
	computed: {
		canLogin() {
			return this.loginForm.phone.length === 11
		}
	},
	
	onLoad() {
		// 检查是否已登录
		if (userManager.isLoggedIn()) {
			uni.switchTab({
				url: '/pages/index/index'
			})
			return
		}
		
		// 加载记住的密码
		this.loadRememberedPassword()
	},
	
	methods: {
		// 切换密码显示
		togglePassword() {
			this.showPassword = !this.showPassword
		},
		
		// 切换记住密码
		toggleRemember() {
			this.rememberPassword = !this.rememberPassword
		},
		
		// 加载记住的密码
		loadRememberedPassword() {
			const remembered = uni.getStorageSync('remembered_password')
			if (remembered) {
				this.loginForm = { ...remembered }
				this.rememberPassword = true
			}
		},
		
		// 保存密码
		savePassword() {
			if (this.rememberPassword) {
				uni.setStorageSync('remembered_password', this.loginForm)
			} else {
				uni.removeStorageSync('remembered_password')
			}
		},
		
		// 处理登录
		async handleLogin() {
			if (!this.canLogin || this.loading) return
			
			// 验证手机号
			if (!validatePhone(this.loginForm.phone)) {
				showToast('请输入正确的手机号')
				return
			}
			
			this.loading = true
			
			try {
				const res = await authAPI.login(this.loginForm)
				
				if (res.code === 200) {
					// 保存用户信息和token
					userManager.setUserInfo(res.data)
					userManager.setToken('user_token_' + res.data.id)
					
					// 保存密码
					this.savePassword()
					
					showToast('登录成功')
					
					// 跳转到首页
					setTimeout(() => {
						uni.switchTab({
							url: '/pages/index/index'
						})
					}, 1000)
				} else {
					showToast(res.message || '登录失败')
				}
			} catch (error) {
				console.error('登录失败:', error)
				showToast('网络错误，请稍后重试')
			} finally {
				this.loading = false
			}
		},
		
		// 忘记密码
		forgotPassword() {
			uni.navigateTo({
				url: '/pages/forgot-password/forgot-password'
			})
		},
		
		// 去注册
		goToRegister() {
			uni.navigateTo({
				url: '/pages/register/register'
			})
		},
		
		// 微信登录
		wechatLogin() {
			showToast('微信登录功能开发中')
		},
		
		// QQ登录
		qqLogin() {
			showToast('QQ登录功能开发中')
		}
	}
}
</script>

<style scoped>
.login-container {
	min-height: 100vh;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	position: relative;
	padding: 0 40rpx;
	display: flex;
	flex-direction: column;
}

/* 顶部装饰 */
.header-decoration {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	height: 300rpx;
	overflow: hidden;
}

.decoration-circle {
	position: absolute;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.1);
}

.circle1 {
	width: 200rpx;
	height: 200rpx;
	top: -100rpx;
	right: -50rpx;
	animation: float 6s ease-in-out infinite;
}

.circle2 {
	width: 150rpx;
	height: 150rpx;
	top: 50rpx;
	left: -75rpx;
	animation: float 8s ease-in-out infinite reverse;
}

.circle3 {
	width: 100rpx;
	height: 100rpx;
	top: 150rpx;
	right: 100rpx;
	animation: float 10s ease-in-out infinite;
}

@keyframes float {
	0%, 100% { transform: translateY(0px); }
	50% { transform: translateY(-20px); }
}

/* Logo区域 */
.logo-section {
	text-align: center;
	margin-top: 120rpx;
	margin-bottom: 80rpx;
}

.logo {
	width: 120rpx;
	height: 120rpx;
	margin-bottom: 30rpx;
}

.app-title {
	font-size: 48rpx;
	font-weight: bold;
	color: white;
	display: block;
	margin-bottom: 16rpx;
}

.app-subtitle {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.8);
	display: block;
}

/* 登录表单 */
.login-form {
	background: white;
	border-radius: 30rpx;
	padding: 60rpx 40rpx;
	box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.1);
	margin-bottom: 40rpx;
}

.form-title {
	font-size: 42rpx;
	font-weight: bold;
	color: #333;
	text-align: center;
	margin-bottom: 60rpx;
}

/* 输入框组 */
.input-group {
	position: relative;
	margin-bottom: 40rpx;
	border: 2rpx solid #e0e0e0;
	border-radius: 16rpx;
	padding: 0 20rpx;
	display: flex;
	align-items: center;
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

/* 记住密码区域 */
.remember-section {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 50rpx;
}

.checkbox-group {
	display: flex;
	align-items: center;
	cursor: pointer;
}

.checkbox {
	width: 32rpx;
	height: 32rpx;
	border: 2rpx solid #ddd;
	border-radius: 6rpx;
	margin-right: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.3s ease;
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

.checkbox-text {
	font-size: 28rpx;
	color: #666;
}

.forgot-password {
	font-size: 28rpx;
	color: #667eea;
	cursor: pointer;
}

/* 登录按钮 */
.login-btn {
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

.login-btn:active {
	transform: translateY(2rpx);
	box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.3);
}

.login-btn.disabled {
	background: #ccc;
	box-shadow: none;
	cursor: not-allowed;
}

.loading-text {
	color: rgba(255, 255, 255, 0.8);
}

/* 注册区域 */
.register-section {
	text-align: center;
}

.register-text {
	font-size: 28rpx;
	color: #999;
}

.register-link {
	font-size: 28rpx;
	color: #667eea;
	margin-left: 8rpx;
	cursor: pointer;
}

/* 其他登录方式 */
.other-login {
	margin-top: auto;
	padding-bottom: 60rpx;
}

.divider {
	display: flex;
	align-items: center;
	margin-bottom: 40rpx;
}

.divider-line {
	flex: 1;
	height: 2rpx;
	background: rgba(255, 255, 255, 0.3);
}

.divider-text {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.8);
	margin: 0 30rpx;
}

.social-login {
	display: flex;
	justify-content: center;
	gap: 60rpx;
}

.social-btn {
	width: 120rpx;
	height: 120rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.2);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	transition: all 0.3s ease;
	cursor: pointer;
}

.social-btn:active {
	transform: scale(0.95);
	background: rgba(255, 255, 255, 0.3);
}

.social-icon {
	font-size: 40rpx;
	margin-bottom: 8rpx;
}

.social-text {
	font-size: 20rpx;
	color: rgba(255, 255, 255, 0.9);
}
</style>