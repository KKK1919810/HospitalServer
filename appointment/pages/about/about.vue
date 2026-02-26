<template>
	<view class="about-container">
		<view class="header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">关于我们</text>
			<view class="nav-placeholder"></view>
		</view>
		
		<view class="content">
			<view class="app-info">
				<image src="/static/logo.png" class="app-logo" />
				<text class="app-name">智慧医疗</text>
				<text class="app-version">版本 1.0.0</text>
			</view>
			
			<view class="info-sections">
				<view class="info-section">
					<view class="section-title">应用介绍</view>
					<text class="section-content">
						智慧医疗是一款专业的医疗健康服务平台，为用户提供便捷的在线预约挂号、在线问诊、药品购买等服务。我们致力于让医疗服务更加便民、高效。
					</text>
				</view>
				
				<view class="info-section">
					<view class="section-title">主要功能</view>
					<view class="feature-list">
						<view class="feature-item">
							<text class="feature-icon">🏥</text>
							<text class="feature-text">在线预约挂号</text>
						</view>
						<view class="feature-item">
							<text class="feature-icon">👨‍⚕️</text>
							<text class="feature-text">在线问诊咨询</text>
						</view>
						<view class="feature-item">
							<text class="feature-icon">💊</text>
							<text class="feature-text">药品在线购买</text>
						</view>
						<view class="feature-item">
							<text class="feature-icon">📋</text>
							<text class="feature-text">健康档案管理</text>
						</view>
					</view>
				</view>
				
				<view class="info-section">
					<view class="section-title">联系方式</view>
					<view class="contact-info">
						<view class="contact-row">
							<text class="contact-label">客服热线：</text>
							<text class="contact-value" @click="callService">400-123-4567</text>
						</view>
						<view class="contact-row">
							<text class="contact-label">官方邮箱：</text>
							<text class="contact-value">service@smarthealth.com</text>
						</view>
						<view class="contact-row">
							<text class="contact-label">官方网站：</text>
							<text class="contact-value">www.smarthealth.com</text>
						</view>
					</view>
				</view>
				
				<view class="info-section">
					<view class="section-title">法律信息</view>
					<view class="legal-links">
						<text class="legal-link" @click="showPrivacy">隐私政策</text>
						<text class="legal-link" @click="showTerms">服务条款</text>
						<text class="legal-link" @click="showLicense">软件许可</text>
					</view>
				</view>
			</view>
			
			<view class="copyright">
				<text class="copyright-text">© 2024 智慧医疗 版权所有</text>
			</view>
		</view>
	</view>
</template>

<script>
import { showToast, navigateBack } from '@/utils/utils.js'

export default {
	methods: {
		goBack() {
			navigateBack()
		},
		
		callService() {
			uni.makePhoneCall({
				phoneNumber: '400-123-4567'
			})
		},
		
		showPrivacy() {
			showToast('隐私政策页面开发中')
		},
		
		showTerms() {
			showToast('服务条款页面开发中')
		},
		
		showLicense() {
			showToast('软件许可页面开发中')
		}
	}
}
</script>

<style scoped>
.about-container {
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

.app-info {
	display: flex;
	flex-direction: column;
	align-items: center;
	background: white;
	border-radius: 20rpx;
	padding: 60rpx 40rpx;
	margin-bottom: 30rpx;
}

.app-logo {
	width: 120rpx;
	height: 120rpx;
	border-radius: 24rpx;
	margin-bottom: 30rpx;
}

.app-name {
	font-size: 40rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 10rpx;
}

.app-version {
	font-size: 28rpx;
	color: #999;
}

.info-sections {
	margin-bottom: 40rpx;
}

.info-section {
	background: white;
	border-radius: 16rpx;
	padding: 40rpx;
	margin-bottom: 20rpx;
}

.section-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 20rpx;
}

.section-content {
	font-size: 30rpx;
	line-height: 1.6;
	color: #666;
}

.feature-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.feature-item {
	display: flex;
	align-items: center;
}

.feature-icon {
	margin-right: 20rpx;
	font-size: 32rpx;
}

.feature-text {
	font-size: 30rpx;
	color: #333;
}

.contact-info {
	display: flex;
	flex-direction: column;
	gap: 15rpx;
}

.contact-row {
	display: flex;
	align-items: center;
}

.contact-label {
	font-size: 30rpx;
	color: #666;
	width: 160rpx;
}

.contact-value {
	font-size: 30rpx;
	color: #007aff;
	flex: 1;
}

.legal-links {
	display: flex;
	gap: 40rpx;
}

.legal-link {
	font-size: 30rpx;
	color: #007aff;
}

.copyright {
	text-align: center;
	padding: 40rpx 0;
}

.copyright-text {
	font-size: 26rpx;
	color: #999;
}
</style>