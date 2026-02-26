<template>
	<view class="settings-container">
		<view class="header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">设置</text>
			<view class="nav-placeholder"></view>
		</view>
		
		<view class="content">
			<view class="settings-group">
				<view class="group-title">账号设置</view>
				<view class="settings-list">
					<view class="setting-item" @click="changePassword">
						<text class="setting-title">修改密码</text>
						<text class="setting-arrow">></text>
					</view>
					<view class="setting-item" @click="bindPhone">
						<text class="setting-title">绑定手机</text>
						<text class="setting-arrow">></text>
					</view>
				</view>
			</view>
			
			<view class="settings-group">
				<view class="group-title">隐私设置</view>
				<view class="settings-list">
					<view class="setting-item">
						<text class="setting-title">消息推送</text>
						<switch :checked="settings.pushNotification" @change="togglePush" />
					</view>
					<view class="setting-item">
						<text class="setting-title">隐私保护</text>
						<switch :checked="settings.privacyProtection" @change="togglePrivacy" />
					</view>
				</view>
			</view>
			
			<view class="settings-group">
				<view class="group-title">其他</view>
				<view class="settings-list">
					<view class="setting-item" @click="clearCache">
						<text class="setting-title">清除缓存</text>
						<text class="setting-desc">{{ cacheSize }}</text>
						<text class="setting-arrow">></text>
					</view>
					<view class="setting-item" @click="checkUpdate">
						<text class="setting-title">检查更新</text>
						<text class="setting-desc">v1.0.0</text>
						<text class="setting-arrow">></text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import { showToast, showModal, navigateBack } from '@/utils/utils.js'

export default {
	data() {
		return {
			settings: {
				pushNotification: true,
				privacyProtection: true
			},
			cacheSize: '12.5MB'
		}
	},
	
	methods: {
		goBack() {
			navigateBack()
		},
		
		changePassword() {
			showToast('修改密码功能开发中')
		},
		
		bindPhone() {
			showToast('绑定手机功能开发中')
		},
		
		togglePush(e) {
			this.settings.pushNotification = e.detail.value
			showToast(e.detail.value ? '已开启消息推送' : '已关闭消息推送')
		},
		
		togglePrivacy(e) {
			this.settings.privacyProtection = e.detail.value
			showToast(e.detail.value ? '已开启隐私保护' : '已关闭隐私保护')
		},
		
		async clearCache() {
			const confirmed = await showModal({
				title: '清除缓存',
				content: '确定要清除所有缓存数据吗？'
			})
			
			if (confirmed) {
				this.cacheSize = '0MB'
				showToast('缓存清除成功')
			}
		},
		
		checkUpdate() {
			showToast('当前已是最新版本')
		}
	}
}
</script>

<style scoped>
.settings-container {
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
	padding: 20rpx;
}

.settings-group {
	margin-bottom: 30rpx;
}

.group-title {
	font-size: 28rpx;
	color: #666;
	margin-bottom: 20rpx;
	padding-left: 20rpx;
}

.settings-list {
	background: white;
	border-radius: 16rpx;
	overflow: hidden;
}

.setting-item {
	display: flex;
	align-items: center;
	padding: 30rpx;
	border-bottom: 1rpx solid #f5f5f5;
}

.setting-item:last-child {
	border-bottom: none;
}

.setting-title {
	font-size: 32rpx;
	color: #333;
	flex: 1;
}

.setting-desc {
	font-size: 28rpx;
	color: #999;
	margin-right: 20rpx;
}

.setting-arrow {
	font-size: 28rpx;
	color: #ccc;
}
</style>