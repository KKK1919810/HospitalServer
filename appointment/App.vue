<script>
export default {
	onLaunch: function() {
		console.log('App Launch')
		// 初始化应用配置
		this.initApp()
		// 兼容处理：确保在小程序端 getApp().$vm 已初始化，避免真机调试出现 getApp().$vm 未定义
		try {
			// 将当前 App vm 记录到全局，供后续访问
			globalThis.__appVm = this
			if (typeof getApp === 'function') {
				const app = getApp()
				if (app) {
					// 若早期为 stub，则在 onLaunch 时替换为真实 vm
					if (!app.$vm || app.$vm.__isStubVm) {
						app.$vm = this
					}
				}
			}
		} catch (e) {
			console.warn('初始化 $vm 失败:', e)
		}
	},
	onShow: function() {
		console.log('App Show')
	},
	onHide: function() {
		console.log('App Hide')
	},
	methods: {
		// 初始化应用
		initApp() {
			// 设置状态栏样式
			uni.setNavigationBarColor({
				frontColor: '#ffffff',
				backgroundColor: '#007AFF'
			})
			
			// 检查更新
			this.checkUpdate()
			
			// 初始化用户信息
			this.initUserInfo()
		},
		
		// 检查应用更新
		checkUpdate() {
			// #ifdef APP-PLUS
			const updateManager = uni.getUpdateManager()
			updateManager.onCheckForUpdate((res) => {
				if (res.hasUpdate) {
					updateManager.onUpdateReady(() => {
						uni.showModal({
							title: '更新提示',
							content: '新版本已准备好，是否重启应用？',
							success: (res) => {
								if (res.confirm) {
									updateManager.applyUpdate()
								}
							}
						})
					})
					updateManager.onUpdateFailed(() => {
						uni.showToast({
							title: '更新失败',
							icon: 'none'
						})
					})
				}
			})
			// #endif
		},
		
		// 初始化用户信息
		initUserInfo() {
			const userInfo = uni.getStorageSync('userInfo')
			if (userInfo) {
				// 验证token有效性
				this.validateToken(userInfo.token)
			}
		},
		
		// 验证token
		validateToken(token) {
			// 这里可以调用API验证token
			console.log('验证token:', token)
		}
	}
}
</script>

<style>
/* 引入全局样式 */
@import './static/css/global.css';

/* 每个页面公共css */
page {
	background-color: var(--bg-tertiary);
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

/* 全局滚动条样式 */
::-webkit-scrollbar {
	width: 0;
	height: 0;
	color: transparent;
}

/* 全局选择样式 */
::selection {
	background-color: var(--primary-color);
	color: #ffffff;
}

/* 全局焦点样式 */
input:focus,
textarea:focus {
	outline: none;
	border-color: var(--primary-color) !important;
}

/* 全局禁用样式 */
.disabled {
	opacity: 0.5;
	pointer-events: none;
	cursor: not-allowed;
}

/* 全局隐藏样式 */
.hidden {
	display: none !important;
}

/* 全局可见样式 */
.visible {
	visibility: visible !important;
}

.invisible {
	visibility: hidden !important;
}

/* 全局文本省略 */
.text-ellipsis {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.text-ellipsis-2 {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
	text-overflow: ellipsis;
}

.text-ellipsis-3 {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 3;
	overflow: hidden;
	text-overflow: ellipsis;
}

/* 全局清除浮动 */
.clearfix::after {
	content: '';
	display: table;
	clear: both;
}

/* 全局图片样式 */
image {
	display: block;
	max-width: 100%;
	height: auto;
}

/* 全局链接样式 */
a {
	color: var(--primary-color);
	text-decoration: none;
	transition: color 0.3s ease;
}

a:hover {
	color: var(--primary-dark);
}

/* 全局表单样式 */
input, textarea, picker {
	box-sizing: border-box;
	font-size: inherit;
	color: inherit;
}

/* 全局按钮重置 */
button {
	padding: 0;
	margin: 0;
	border: none;
	background: none;
	font-size: inherit;
	color: inherit;
	outline: none;
}

button::after {
	border: none;
}

/* 全局动画类 */
.fade-enter-active,
.fade-leave-active {
	transition: opacity 0.3s ease;
}

.fade-enter,
.fade-leave-to {
	opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
	transition: transform 0.3s ease;
}

.slide-up-enter,
.slide-up-leave-to {
	transform: translateY(100%);
}

.slide-down-enter-active,
.slide-down-leave-active {
	transition: transform 0.3s ease;
}

.slide-down-enter,
.slide-down-leave-to {
	transform: translateY(-100%);
}

.slide-left-enter-active,
.slide-left-leave-active {
	transition: transform 0.3s ease;
}

.slide-left-enter,
.slide-left-leave-to {
	transform: translateX(100%);
}

.slide-right-enter-active,
.slide-right-leave-active {
	transition: transform 0.3s ease;
}

.slide-right-enter,
.slide-right-leave-to {
	transform: translateX(-100%);
}

.zoom-enter-active,
.zoom-leave-active {
	transition: transform 0.3s ease;
}
</style>
