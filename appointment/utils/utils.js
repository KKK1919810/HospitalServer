// 通用工具函数

// 格式化日期
export const formatDate = (date, format = 'YYYY-MM-DD') => {
	if (!date) return ''
	
	const d = new Date(date)
	const year = d.getFullYear()
	const month = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate()).padStart(2, '0')
	const hour = String(d.getHours()).padStart(2, '0')
	const minute = String(d.getMinutes()).padStart(2, '0')
	const second = String(d.getSeconds()).padStart(2, '0')
	
	return format
		.replace('YYYY', year)
		.replace('MM', month)
		.replace('DD', day)
		.replace('HH', hour)
		.replace('mm', minute)
		.replace('ss', second)
}

// 格式化时间
export const formatTime = (time) => {
	if (!time) return ''
	
	// 如果是完整的日期时间格式，提取日期和时间
	if (time.includes('-') && time.includes(':')) {
		const date = new Date(time)
		const year = date.getFullYear()
		const month = String(date.getMonth() + 1).padStart(2, '0')
		const day = String(date.getDate()).padStart(2, '0')
		const hour = String(date.getHours()).padStart(2, '0')
		const minute = String(date.getMinutes()).padStart(2, '0')
		return `${year}-${month}-${day} ${hour}:${minute}`
	}
	
	// 如果只是时间格式，返回前5个字符
	return time.substring(0, 5) // HH:mm
}

// 格式化日期时间
export const formatDateTime = (datetime) => {
	return formatDate(datetime, 'YYYY-MM-DD HH:mm')
}

// 获取今天日期
export const getToday = () => {
	return formatDate(new Date())
}

// 获取明天日期
export const getTomorrow = () => {
	const tomorrow = new Date()
	tomorrow.setDate(tomorrow.getDate() + 1)
	return formatDate(tomorrow)
}

// 获取未来N天的日期列表
export const getFutureDates = (days = 7) => {
	const dates = []
	for (let i = 0; i < days; i++) {
		const date = new Date()
		date.setDate(date.getDate() + i)
		dates.push({
			date: formatDate(date),
			display: i === 0 ? '今天' : i === 1 ? '明天' : formatDate(date, 'MM-DD'),
			weekday: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]
		})
	}
	return dates
}

// 生成时间段列表
export const generateTimeSlots = () => {
	const slots = []
	
	// 上午 8:00-12:00
	for (let hour = 8; hour < 12; hour++) {
		for (let minute = 0; minute < 60; minute += 15) {
			const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
			slots.push({
				time,
				period: '上午',
				available: true
			})
		}
	}
	
	// 下午 14:00-18:00
	for (let hour = 14; hour < 18; hour++) {
		for (let minute = 0; minute < 60; minute += 15) {
			const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
			slots.push({
				time,
				period: '下午',
				available: true
			})
		}
	}
	
	return slots
}

// 状态文本映射
export const getStatusText = (status, type) => {
	const statusMap = {
		appointment: {
			1: '待就诊',
			2: '已就诊',
			3: '已取消',
			4: '已退费'
		},
		consultation: {
			1: '待回复',
			2: '已回复',
			3: '已关闭'
		},
		order: {
			1: '待支付',
			2: '已支付',
			3: '配送中',
			4: '已完成',
			5: '已取消'
		}
	}
	
	return statusMap[type]?.[status] || '未知状态'
}

// 性别文本映射
export const getGenderText = (gender) => {
	const genderMap = {
		1: '男',
		2: '女'
	}
	return genderMap[gender] || '未知'
}

// 处方药文本映射
export const getPrescriptionText = (isPrescription) => {
	return isPrescription === 1 ? '处方药' : '非处方药'
}

// 验证手机号
export const validatePhone = (phone) => {
	const phoneReg = /^1[3-9]\d{9}$/
	return phoneReg.test(phone)
}

// 验证身份证号
export const validateIdCard = (idCard) => {
	const idCardReg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
	return idCardReg.test(idCard)
}

// 验证邮箱
export const validateEmail = (email) => {
	const emailReg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
	return emailReg.test(email)
}

// 本地存储封装
export const storage = {
	set: (key, value) => {
		try {
			uni.setStorageSync(key, JSON.stringify(value))
		} catch (e) {
			console.error('存储失败:', e)
		}
	},
	
	get: (key) => {
		try {
			const value = uni.getStorageSync(key)
			return value ? JSON.parse(value) : null
		} catch (e) {
			console.error('读取失败:', e)
			return null
		}
	},
	
	remove: (key) => {
		try {
			uni.removeStorageSync(key)
		} catch (e) {
			console.error('删除失败:', e)
		}
	},
	
	clear: () => {
		try {
			uni.clearStorageSync()
		} catch (e) {
			console.error('清空失败:', e)
		}
	}
}

// 用户信息管理
export const userManager = {
	// 保存用户信息
	setUserInfo: (userInfo) => {
		storage.set('userInfo', userInfo)
	},
	
	// 获取用户信息
	getUserInfo: () => {
		return storage.get('userInfo')
	},
	
	// 保存token
	setToken: (token) => {
		uni.setStorageSync('token', token)
	},
	
	// 获取token
	getToken: () => {
		return uni.getStorageSync('token')
	},
	
	// 清除用户信息
	clearUserInfo: () => {
		storage.remove('userInfo')
		uni.removeStorageSync('token')
	},
	
	// 退出登录
	logout: () => {
		storage.remove('userInfo')
		uni.removeStorageSync('token')
	},
	
	// 检查是否已登录
	isLoggedIn: () => {
		return !!userManager.getToken()
	}
}

// 页面跳转封装
export const navigateTo = (url, params = {}) => {
	let fullUrl = url
	if (Object.keys(params).length > 0) {
		const query = Object.keys(params)
			.map(key => `${key}=${encodeURIComponent(params[key])}`)
			.join('&')
		fullUrl += `?${query}`
	}
	
	uni.navigateTo({
		url: fullUrl,
		fail: (err) => {
			console.error('页面跳转失败:', err)
		}
	})
}

// 返回上一页
export const navigateBack = (delta = 1) => {
	// 获取当前页面栈
	const pages = getCurrentPages()
	
	// 如果页面栈深度不足，跳转到首页而不是返回
	if (pages.length <= delta) {
		uni.reLaunch({
			url: '/pages/index/index'
		})
	} else {
		uni.navigateBack({
			delta
		})
	}
}

// 切换到tabBar页面
export const switchTab = (url) => {
	uni.switchTab({
		url
	})
}

// 显示加载中
export const showLoading = (title = '加载中...') => {
	uni.showLoading({
		title,
		mask: true
	})
}

// 隐藏加载中
export const hideLoading = () => {
	uni.hideLoading()
}

// 显示消息提示
export const showToast = (title, icon = 'none', duration = 2000) => {
	uni.showToast({
		title,
		icon,
		duration
	})
}

// 显示确认对话框
export const showModal = (options) => {
	// 支持两种调用方式：showModal(title, content) 或 showModal({title, content, success})
	if (typeof options === 'string') {
		// 兼容旧的调用方式
		const title = arguments[0]
		const content = arguments[1]
		return new Promise((resolve) => {
			uni.showModal({
				title,
				content,
				success: (res) => {
					resolve(res.confirm)
				},
				fail: () => {
					resolve(false)
				}
			})
		})
	} else {
		// 新的对象参数方式
		return new Promise((resolve) => {
			uni.showModal({
				...options,
				success: (res) => {
					// 如果用户提供了success回调，先调用用户的回调
					if (options.success) {
						options.success(res)
					}
					resolve(res.confirm)
				},
				fail: (err) => {
					// 如果用户提供了fail回调，先调用用户的回调
					if (options.fail) {
						options.fail(err)
					}
					resolve(false)
				}
			})
		})
	}
}

// 选择图片
export const chooseImage = (count = 1) => {
	return new Promise((resolve, reject) => {
		uni.chooseImage({
			count,
			sizeType: ['compressed'],
			sourceType: ['album', 'camera'],
			success: (res) => {
				resolve(res.tempFilePaths)
			},
			fail: (err) => {
				reject(err)
			}
		})
	})
}

// 预览图片
export const previewImage = (urls, current = 0) => {
	uni.previewImage({
		urls,
		current: typeof current === 'number' ? urls[current] : current
	})
}

// 获取用户信息（兼容性导出）
export const getUserInfo = () => {
	return userManager.getUserInfo()
}

// 防抖函数
export const debounce = (func, wait) => {
	let timeout
	return function executedFunction(...args) {
		const later = () => {
			clearTimeout(timeout)
			func(...args)
		}
		clearTimeout(timeout)
		timeout = setTimeout(later, wait)
	}
}

// 图片URL处理函数
export const getImgUrl = (imagePath, defaultImage = '') => {
	console.log('getImgUrl 输入参数:', imagePath, defaultImage)
	
	if (!imagePath || imagePath === 'null' || imagePath === 'undefined') {
		console.log('图片路径为空，返回默认图片:', defaultImage)
		return defaultImage
	}
	
	// 处理JSON数组格式的图片路径
	if (typeof imagePath === 'string' && imagePath.trim().startsWith('[')) {
		try {
			// 确保字符串不为空且格式正确
			const trimmedPath = imagePath.trim()
			if (trimmedPath.length < 2) {
				return defaultImage
			}
			
			const imageArray = JSON.parse(trimmedPath)
			if (Array.isArray(imageArray) && imageArray.length > 0) {
				imagePath = imageArray[0] // 取第一张图片
			} else {
				return defaultImage
			}
		} catch (e) {
			console.error('解析图片JSON失败:', e, '原始数据:', imagePath)
			return defaultImage
		}
	}
	
	// 处理数组格式的图片路径
	if (Array.isArray(imagePath)) {
		if (imagePath.length > 0) {
			imagePath = imagePath[0] // 取第一张图片
		} else {
			console.log('处理后图片路径为空，返回默认图片:', defaultImage)
			return defaultImage
		}
	}
	
	if (!imagePath) {
		console.log('处理后图片路径为空，返回默认图片:', defaultImage)
		return defaultImage
	}
	
	// 如果已经是完整的URL（http或https开头），直接返回
	if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
		console.log('完整URL，直接返回:', imagePath)
		return imagePath
	}
	
	// 如果是相对路径，拼接baseUrl
	const baseUrl = 'http://localhost:8080/api'
	let result
	if (imagePath.startsWith('/')) {
		result = baseUrl + imagePath
	} else {
		result = baseUrl + '/' + imagePath
	}
	
	console.log('拼接后的图片URL:', result)
	return result
}

// 医生头像处理函数
export const getDoctorAvatar = (avatarPath) => {
	return getImgUrl(avatarPath, '/static/default-avatar.png')
}

// 药品图片处理函数
export const getMedicineImage = (imagePath) => {
	return getImgUrl(imagePath, '/static/medicine-placeholder.png')
}

// 获取药品图片数组
export const getMedicineImages = (imagePath) => {
	if (!imagePath) {
		return ['/static/medicine-placeholder.png']
	}
	
	// 处理JSON数组格式的图片路径
	if (typeof imagePath === 'string' && imagePath.startsWith('[')) {
		try {
			const imageArray = JSON.parse(imagePath)
			if (Array.isArray(imageArray) && imageArray.length > 0) {
				return imageArray.map(img => {
					if (img.startsWith('/')) {
						return `http://localhost:8080/api${img}`
					}
					return `http://localhost:8080/api/upload/${img}`
				})
			}
		} catch (e) {
			console.error('解析图片JSON失败:', e)
		}
	}
	
	// 处理数组格式的图片路径
	if (Array.isArray(imagePath)) {
		if (imagePath.length > 0) {
			return imagePath.map(img => {
				if (img.startsWith('/')) {
					return `http://localhost:8080/api${img}`
				}
				return `http://localhost:8080/api/upload/${img}`
			})
		}
	}
	
	// 处理单个图片路径
	return [getImgUrl(imagePath, '/static/medicine-placeholder.png')]
}

export default {
	formatDate,
	formatTime,
	formatDateTime,
	getToday,
	getTomorrow,
	getFutureDates,
	generateTimeSlots,
	getStatusText,
	getGenderText,
	getPrescriptionText,
	validatePhone,
	validateIdCard,
	validateEmail,
	storage,
	userManager,
	navigateTo,
	navigateBack,
	switchTab,
	showLoading,
	hideLoading,
	showToast,
	showModal,
	chooseImage,
	previewImage,
	getUserInfo,
	debounce,
	getImgUrl,
	getDoctorAvatar,
	getMedicineImage,
	getMedicineImages
}