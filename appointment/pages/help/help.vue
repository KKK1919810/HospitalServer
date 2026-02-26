<template>
	<view class="help-container">
		<view class="header">
			<view class="nav-back" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="nav-title">帮助中心</text>
			<view class="nav-placeholder"></view>
		</view>
		
		<view class="content">
			<view class="search-section">
				<view class="search-box">
					<text class="search-icon">🔍</text>
					<input v-model="searchText" placeholder="搜索问题" class="search-input" />
				</view>
			</view>
			
			<view class="help-categories">
				<view class="category-section" v-for="(category, index) in helpCategories" :key="index">
					<view class="category-title">{{ category.title }}</view>
					<view class="question-list">
						<view class="question-item" v-for="(question, qIndex) in category.questions" :key="qIndex" @click="showAnswer(question)">
							<text class="question-text">{{ question.title }}</text>
							<text class="question-arrow">></text>
						</view>
					</view>
				</view>
			</view>
			
			<view class="contact-section">
				<view class="contact-title">联系我们</view>
				<view class="contact-list">
					<view class="contact-item" @click="callService">
						<text class="contact-icon">📞</text>
						<text class="contact-text">客服热线：400-123-4567</text>
					</view>
					<view class="contact-item" @click="openChat">
						<text class="contact-icon">💬</text>
						<text class="contact-text">在线客服</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import { showToast, navigateBack } from '@/utils/utils.js'

export default {
	data() {
		return {
			searchText: '',
			helpCategories: [
				{
					title: '预约挂号',
					questions: [
						{ title: '如何预约挂号？', answer: '您可以通过首页选择科室和医生进行预约挂号。' },
						{ title: '预约成功后如何取消？', answer: '在预约记录中可以取消未开始的预约。' },
						{ title: '预约费用如何支付？', answer: '支持微信支付、支付宝等多种支付方式。' }
					]
				},
				{
					title: '在线问诊',
					questions: [
						{ title: '如何发起在线问诊？', answer: '选择医生后点击在线问诊即可开始咨询。' },
						{ title: '问诊费用如何计算？', answer: '不同医生的问诊费用不同，详情请查看医生介绍。' },
						{ title: '问诊记录在哪里查看？', answer: '在个人中心的问诊记录中可以查看历史记录。' }
					]
				},
				{
					title: '药品购买',
					questions: [
						{ title: '如何购买药品？', answer: '通过药房页面搜索或浏览药品，加入购物车后结算。' },
						{ title: '药品配送范围？', answer: '目前支持市区内配送，具体范围请咨询客服。' },
						{ title: '药品质量保证？', answer: '所有药品均来自正规渠道，质量有保证。' }
					]
				}
			]
		}
	},
	
	methods: {
		goBack() {
			navigateBack()
		},
		
		showAnswer(question) {
			uni.showModal({
				title: question.title,
				content: question.answer,
				showCancel: false
			})
		},
		
		callService() {
			uni.makePhoneCall({
				phoneNumber: '400-123-4567'
			})
		},
		
		openChat() {
			showToast('在线客服功能开发中')
		}
	}
}
</script>

<style scoped>
.help-container {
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

.search-section {
	margin-bottom: 30rpx;
}

.search-box {
	display: flex;
	align-items: center;
	background: white;
	border-radius: 50rpx;
	padding: 20rpx 30rpx;
}

.search-icon {
	margin-right: 20rpx;
	font-size: 32rpx;
}

.search-input {
	flex: 1;
	font-size: 30rpx;
}

.help-categories {
	margin-bottom: 40rpx;
}

.category-section {
	margin-bottom: 30rpx;
}

.category-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 20rpx;
	padding-left: 20rpx;
}

.question-list {
	background: white;
	border-radius: 16rpx;
	overflow: hidden;
}

.question-item {
	display: flex;
	align-items: center;
	padding: 30rpx;
	border-bottom: 1rpx solid #f5f5f5;
}

.question-item:last-child {
	border-bottom: none;
}

.question-text {
	flex: 1;
	font-size: 30rpx;
	color: #333;
}

.question-arrow {
	font-size: 28rpx;
	color: #ccc;
}

.contact-section {
	background: white;
	border-radius: 16rpx;
	padding: 30rpx;
}

.contact-title {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 20rpx;
}

.contact-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.contact-item {
	display: flex;
	align-items: center;
	padding: 20rpx;
	background: #f8f9fa;
	border-radius: 12rpx;
}

.contact-icon {
	margin-right: 20rpx;
	font-size: 32rpx;
}

.contact-text {
	font-size: 30rpx;
	color: #333;
}
</style>