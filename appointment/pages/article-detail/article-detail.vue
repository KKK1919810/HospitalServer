<template>
	<view class="container">
	
		
		<!-- 文章内容 -->
		<view class="article-content" v-if="article">
			<!-- 文章标题 -->
			<view class="article-title">{{ article.title }}</view>
			
			<!-- 文章信息 -->
			<view class="article-meta">
				<text class="article-author" v-if="article.author">{{ article.author }}</text>
				<text class="article-time">{{ formatTime(article.createTime) }}</text>
				<text class="article-read-count">阅读 {{ article.readCount }}</text>
			</view>
			
			<!-- 文章封面 -->
			<view class="article-image" v-if="article.image">
				<image :src="getImgUrl(article.image, 'article')" mode="aspectFill" class="cover-image"></image>
			</view>
			
			<!-- 文章正文 -->
			<view class="article-body">
				<text class="article-text">{{ article.content }}</text>
			</view>
		</view>
		
		<!-- 加载状态 -->
		<view class="loading" v-else-if="loading">
			<text>加载中...</text>
		</view>
		
		<!-- 错误状态 -->
		<view class="error" v-else>
			<text>文章加载失败</text>
			<button @click="loadArticle" class="retry-btn">重试</button>
		</view>
	</view>
</template>

<script>
import { articleAPI } from '@/utils/api.js'
import { getImgUrl } from '@/utils/utils.js'

export default {
	data() {
		return {
			articleId: null,
			article: null,
			loading: true
		}
	},
	
	onLoad(options) {
		console.log('文章详情页面加载，参数:', options)
		if (options.articleId) {
			this.articleId = options.articleId
			this.loadArticle()
		} else {
			console.error('缺少文章ID参数')
			uni.showToast({
				title: '参数错误',
				icon: 'none'
			})
		}
	},
	
	methods: {
		// 获取图片URL
		getImgUrl,
		
		// 加载文章详情
		async loadArticle() {
			if (!this.articleId) return
			
			this.loading = true
			try {
				const res = await articleAPI.getById(this.articleId)
				console.log('文章详情数据:', res)
				if (res.code === 200) {
					this.article = res.data
					// 设置页面标题
					uni.setNavigationBarTitle({
						title: this.article.title || '文章详情'
					})
				} else {
					throw new Error(res.message || '获取文章详情失败')
				}
			} catch (error) {
				console.error('加载文章详情失败:', error)
				uni.showToast({
					title: '加载失败',
					icon: 'none'
				})
			} finally {
				this.loading = false
			}
		},
		
		// 格式化时间
		formatTime(time) {
			if (!time) return ''
			const date = new Date(time)
			return date.toLocaleDateString('zh-CN', {
				year: 'numeric',
				month: '2-digit',
				day: '2-digit'
			})
		},
		
		// 返回上一页
		goBack() {
			uni.navigateBack()
		}
	}
}
</script>

<style scoped>
.container {
	background-color: #f5f5f5;
	min-height: 100vh;
}

/* 导航栏 */
.nav-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	height: 88rpx;
	background: white;
	padding: 0 30rpx;
	border-bottom: 1rpx solid #eee;
	position: sticky;
	top: 0;
	z-index: 100;
}

.nav-left {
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
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.nav-right {
	width: 60rpx;
}

/* 文章内容 */
.article-content {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 40rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.article-title {
	font-size: 40rpx;
	font-weight: bold;
	color: #333;
	line-height: 1.4;
	margin-bottom: 30rpx;
}

.article-meta {
	display: flex;
	align-items: center;
	margin-bottom: 30rpx;
	font-size: 28rpx;
	color: #666;
}

.article-author {
	margin-right: 20rpx;
}

.article-time {
	margin-right: 20rpx;
}

.article-read-count {
	color: #999;
}

.article-image {
	margin-bottom: 30rpx;
}

.cover-image {
	width: 100%;
	height: 400rpx;
	border-radius: 16rpx;
}

.article-body {
	line-height: 1.8;
}

.article-text {
	font-size: 32rpx;
	color: #333;
	white-space: pre-wrap;
}

/* 加载和错误状态 */
.loading, .error {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	height: 400rpx;
	color: #666;
}

.retry-btn {
	margin-top: 20rpx;
	background: #007AFF;
	color: white;
	border: none;
	border-radius: 10rpx;
	padding: 20rpx 40rpx;
	font-size: 28rpx;
}
</style>