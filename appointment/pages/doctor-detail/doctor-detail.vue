<template>
	<view class="doctor-detail-container">
		
		
		<!-- 医生基本信息 -->
		<view class="doctor-info-section">
			<view class="doctor-header">
				<view class="avatar-section">
					<image 
			:src="getDoctorAvatar(doctorInfo.avatar)" 
				class="doctor-avatar"
				mode="aspectFill"
			></image>
				</view>
				
				<view class="doctor-basic">
					<view class="name-title">
						<text class="doctor-name">{{ doctorInfo.name }}</text>
						<view class="title-badge">
							<text class="title-text">{{ doctorInfo.title }}</text>
						</view>
					</view>
					
					<text class="department">{{ doctorInfo.departmentName }}</text>
					
				</view>
				
				<!-- 挂号费信息 -->
				<view class="fee-section">
					<text class="fee-number">¥{{ doctorInfo.registrationFee }}</text>
					<text class="fee-label">挂号费</text>
				</view>
			</view>
		</view>
		
		<!-- 专长介绍 -->
		<view class="specialty-section">
			<view class="section-title">
				<text class="title-text">擅长领域</text>
			</view>
			<text class="specialty-content">{{ doctorInfo.specialty || '常见疾病的诊断和治疗，具有丰富的临床经验' }}</text>
		</view>
		
		<!-- 简介 -->
		<view class="introduction-section">
			<view class="section-title">
				<text class="title-text">医生简介</text>
			</view>
			<text class="introduction-content">{{ doctorInfo.introduction || getDefaultIntroduction() }}</text>
		</view>
		
		<!-- 排班信息 -->
		<view class="schedule-section">
			<view class="section-title">
				<text class="title-text">排班信息</text>
				<text class="schedule-tip">点击时间段进行预约</text>
			</view>
			
			<!-- 日期选择 -->
			<scroll-view scroll-x="true" class="date-scroll">
				<view class="date-list">
					<view 
						class="date-item" 
						v-for="(date, index) in dateList" 
						:key="index"
						:class="{ active: selectedDate === date.value }"
						@click="selectDate(date.value)"
					>
						<text class="date-week">{{ date.week }}</text>
						<text class="date-day">{{ date.day }}</text>
						<text class="date-month">{{ date.month }}</text>
					</view>
				</view>
			</scroll-view>
			
			<!-- 时间段 -->
			<view class="time-slots">
				<!-- 上午 -->
				<view class="time-period" v-if="morningSlots.length > 0">
					<view class="period-header">
						<text class="period-title">上午</text>
						<text class="period-time">08:00-12:00</text>
					</view>
					<view class="slots-grid">
						<view 
							class="slot-item" 
							v-for="(slot, index) in morningSlots" 
							:key="index"
							:class="{ 
								selected: selectedSlot === slot.id,
								disabled: slot.status !== 'available'
							}"
							@click="selectSlot(slot)"
						>
							<text class="slot-time">{{ slot.startTime }}-{{ slot.endTime }}</text>
							<text class="slot-status">{{ getSlotStatusText(slot.status) }}</text>
						</view>
					</view>
				</view>
				
				<!-- 下午 -->
				<view class="time-period" v-if="afternoonSlots.length > 0">
					<view class="period-header">
						<text class="period-title">下午</text>
						<text class="period-time">14:00-18:00</text>
					</view>
					<view class="slots-grid">
						<view 
							class="slot-item" 
							v-for="(slot, index) in afternoonSlots" 
							:key="index"
							:class="{ 
								selected: selectedSlot === slot.id,
								disabled: slot.status !== 'available'
							}"
							@click="selectSlot(slot)"
						>
							<text class="slot-time">{{ slot.startTime }}-{{ slot.endTime }}</text>
							<text class="slot-status">{{ getSlotStatusText(slot.status) }}</text>
						</view>
					</view>
				</view>
				
				<!-- 无排班提示 -->
				<view class="no-schedule" v-if="morningSlots.length === 0 && afternoonSlots.length === 0">
					<text class="no-schedule-text">该日期暂无排班</text>
				</view>
			</view>
		</view>
		
		<!-- 底部预约按钮 -->
		<!-- 底部操作按钮 -->
		<view class="bottom-action">
			<button 
				class="consultation-btn" 
				:class="{ disabled: Number(doctorInfo.status) !== 1 }"
				@click="startConsultation"
			>
				{{ Number(doctorInfo.status) === 1 ? '立即问诊' : '医生离线' }}
			</button>
			<button 
				class="appointment-btn" 
				:class="{ disabled: !selectedSlot}"
				@click="makeAppointment"
			>
				{{ getAppointmentButtonText() }}
			</button>
		</view>
	</view>
</template>

<script>
import { doctorAPI, scheduleAPI, appointmentAPI, consultationAPI } from '@/utils/api.js'
import { showToast, showModal, navigateTo, formatDate, getImgUrl, getDoctorAvatar, navigateBack ,userManager} from '@/utils/utils.js'

export default {
	data() {
		return {
			doctorId: '',
			doctorInfo: {},
			dateList: [],
			selectedDate: '',
			scheduleList: [],
			selectedSlot: null,
			loading: false
		}
	},
	
	computed: {
		// 上午时间段
		morningSlots() {
			return this.scheduleList.filter(slot => {
				const hour = parseInt(slot.startTime.split(':')[0])
				return hour < 12
			})
		},
		
		// 下午时间段
		afternoonSlots() {
			return this.scheduleList.filter(slot => {
				const hour = parseInt(slot.startTime.split(':')[0])
				return hour >= 14
			})
		}
	},
	
	onLoad(options) {
		this.doctorId = options.doctorId
		this.initData()
	},
	
	methods: {
			// 获取图片URL
			getImgUrl,
			// 获取医生头像
			getDoctorAvatar,
		
		// 初始化数据
		async initData() {
			await this.loadDoctorInfo()
			this.generateDateList()
			this.selectedDate = this.dateList[0]?.value || ''
			if (this.selectedDate) {
				await this.loadSchedule()
			}
		},
		
		// 返回上一页
		goBack() {
			navigateBack()
		},
		
		// 加载医生信息
		async loadDoctorInfo() {
			if (!this.doctorId) {
				console.error('医生ID为空')
				showToast('医生ID参数错误')
				return
			}
			
			try {
				console.log('正在加载医生信息，ID:', this.doctorId)
				const res = await doctorAPI.getVOById(this.doctorId)
				
				if (res.code === 200) {
					this.doctorInfo = {
						...res.data,
						experience: Math.floor(Math.random() * 20) + 5
					}
					console.log('医生信息加载成功:', this.doctorInfo)
				} else {
					showToast(res.message || '加载医生信息失败')
				}
			} catch (error) {
				console.error('加载医生信息失败:', error)
				showToast('网络错误，请稍后重试')
			}
		},
		
		// 生成日期列表（未来7天）
		generateDateList() {
			const dates = []
			const today = new Date()
			
			for (let i = 0; i < 7; i++) {
				const date = new Date(today)
				date.setDate(today.getDate() + i)
				
				const weekDays = ['日', '一', '二', '三', '四', '五', '六']
				
				dates.push({
					value: formatDate(date, 'YYYY-MM-DD'),
					week: i === 0 ? '今天' : `周${weekDays[date.getDay()]}`,
					day: date.getDate(),
					month: `${date.getMonth() + 1}月`
				})
			}
			
			this.dateList = dates
		},
		
		// 选择日期
		async selectDate(date) {
			this.selectedDate = date
			this.selectedSlot = null
			await this.loadSchedule()
		},
		
		// 加载排班信息
		async loadSchedule() {
			try {
				const res = await scheduleAPI.getByDoctorAndDate(this.doctorId, this.selectedDate)
				console.log('排班数据',res)
				if (res.code === 200 && res.data && res.data.length > 0) {
					// 处理真实排班数据，根据slot_duration生成时间段
					this.scheduleList = await this.processScheduleData(res.data)
				} else {
					// 排班数据为空，清空时间段列表
					this.scheduleList = []
					console.log('该日期暂无排班数据')
				}
			} catch (error) {
				console.error('加载排班失败:', error)
				// 清空时间段列表
				this.scheduleList = []
				// 生成模拟排班数据
				// this.generateMockSchedule()
			}
		},
		
		// 处理后端返回的排班数据，根据slot_duration生成具体时间段
		async processScheduleData(scheduleData) {
			const slots = []
			
			for (const schedule of scheduleData) {
				try {
					// 使用新API获取详细时段信息
					const timeSlotsRes = await scheduleAPI.getTimeSlots(schedule.id)
					console.log('timeSlotsRes = ',timeSlotsRes)
					if (timeSlotsRes.code === 200 && timeSlotsRes.data) {
						// 使用真实的时段数据
						timeSlotsRes.data.forEach((slot, index) => {
							slots.push({
								id: `schedule_${schedule.id}_slot_${index}`,
								startTime: slot.startTime,
								endTime: slot.endTime,
								status: slot.status,
								doctorId: this.doctorId,
								date: this.selectedDate,
								scheduleId: schedule.id,
								slotId: slot.slotId,
								slotDuration: schedule.slotDuration
							})
						})
					} else {
						// API调用失败，使用降级方案
						// const fallbackSlots = this.generateFallbackSlots(schedule)
						// slots.push(...fallbackSlots)
					}
				} catch (error) {
					console.error('获取时段详情失败:', error)
					// 使用降级方案
					// const fallbackSlots = this.generateFallbackSlots(schedule)
					// slots.push(...fallbackSlots)
				}
			}
			
			console.log(`最终生成${slots.length}个可预约时间段`)
			return slots
		},
		
		// 降级处理：生成基于排班信息的时段
		generateFallbackSlots(schedule) {
			const { startTime, endTime, slotDuration, totalSlots, availableSlots } = schedule
			const slots = []
			
			// 根据slot_duration生成时间段
			const timeSlots = this.generateTimeSlots(startTime, endTime, slotDuration || 15)
			
			// 计算每个时间段的状态
			timeSlots.forEach((timeSlot, slotIndex) => {
				let status = 'available'
				if (availableSlots === 0) {
					status = 'booked'
				} else if (slotIndex >= availableSlots) {
					status = Math.random() > 0.5 ? 'booked' : 'available'
				}
				
				slots.push({
					id: `fallback_${schedule.id}_slot_${slotIndex}`,
					startTime: timeSlot.startTime,
					endTime: timeSlot.endTime,
					status: status,
					doctorId: this.doctorId,
					date: this.selectedDate,
					scheduleId: schedule.id,
					slotDuration: slotDuration
				})
			})
			
			return slots
		},
		
		// 生成模拟排班数据
		generateMockSchedule() {
			const slots = []
			// 默认使用15分钟时间段，如果有真实排班数据则使用其slot_duration
			const slotDuration = 15
			
			// 生成上午时间段 08:00-12:00
			const morningSlots = this.generateTimeSlots('08:00', '12:00', slotDuration)
			// 生成下午时间段 14:00-18:00
			const afternoonSlots = this.generateTimeSlots('14:00', '18:00', slotDuration)
			
			const allSlots = [...morningSlots, ...afternoonSlots]
			const statuses = ['available', 'booked', 'unavailable']
			
			allSlots.forEach((slot, index) => {
				const status = statuses[Math.floor(Math.random() * 3)]
				// 增加可预约时间段的概率
				const finalStatus = Math.random() > 0.4 ? 'available' : status
				
				slots.push({
					id: `slot_${index}`,
					startTime: slot.startTime,
					endTime: slot.endTime,
					status: finalStatus,
					doctorId: this.doctorId,
					date: this.selectedDate
				})
			})
			
			this.scheduleList = slots
		},
		
		// 根据开始时间、结束时间和时间间隔生成时间段
		generateTimeSlots(startTime, endTime, slotDuration) {
			const slots = []
			const [startHour, startMinute] = startTime.split(':').map(Number)
			const [endHour, endMinute] = endTime.split(':').map(Number)
			
			let currentHour = startHour
			let currentMinute = startMinute
			const endTotalMinutes = endHour * 60 + endMinute
			
			while (currentHour * 60 + currentMinute < endTotalMinutes) {
				const slotStartTime = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`
				
				// 计算结束时间
				let nextMinute = currentMinute + slotDuration
				let nextHour = currentHour
				
				if (nextMinute >= 60) {
					nextHour += Math.floor(nextMinute / 60)
					nextMinute = nextMinute % 60
				}
				
				// 确保不超过结束时间
				if (nextHour * 60 + nextMinute > endTotalMinutes) {
					break
				}
				
				const slotEndTime = `${String(nextHour).padStart(2, '0')}:${String(nextMinute).padStart(2, '0')}`
				
				slots.push({
					startTime: slotStartTime,
					endTime: slotEndTime
				})
				
				currentHour = nextHour
				currentMinute = nextMinute
			}
			
			return slots
		},
		
		// 选择时间段
		selectSlot(slot) {
			if (slot.status !== 'available') {
				showToast('该时间段不可预约')
				return
			}
			
			this.selectedSlot = slot.id
		},
		
		// 获取时间段状态文本
		getSlotStatusText(status) {
			const statusMap = {
				available: '可约',
				booked: '已约',
				unavailable: '停诊'
			}
			return statusMap[status] || '未知'
		},
		
		// 获取预约按钮文本
		getAppointmentButtonText() {
			if (!this.selectedSlot) {
				return '请选择时间段'
			}
			return '立即预约'
		},
		
		// 预约挂号
		async makeAppointment() {
			if (!this.selectedSlot) {
				return
			}
			
			const selectedSlotInfo = this.scheduleList.find(slot => slot.id === this.selectedSlot)
			if (!selectedSlotInfo) {
				showToast('请选择有效的时间段')
				return
			}
			
			try {
				const confirmed = await showModal({
					title: '确认预约',
					content: `确认预约${this.doctorInfo.name}医生\n时间：${this.selectedDate} ${selectedSlotInfo.startTime}-${selectedSlotInfo.endTime}\n费用：¥${this.doctorInfo.registrationFee}`,
					confirmText: '确认预约',
					cancelText: '取消'
				})
				console.log('jj confirmed =',confirmed)
				if (!confirmed) return

				uni.showLoading({ title: '预约中...' })
				const userInfo = userManager.getUserInfo()
				console.log('jj userInfo',userInfo)

				const appointmentData = {
					doctorId: this.doctorId,
					scheduleId: selectedSlotInfo.scheduleId,
					slotId: selectedSlotInfo.slotId || 1,
					appointmentDate: this.selectedDate,
					startTime: selectedSlotInfo.startTime,
					endTime: selectedSlotInfo.endTime,
					registrationFee: this.doctorInfo.registrationFee,
					userId: userInfo.id,
					patientName: userInfo.realName,
					patientIdCard: userInfo.idCard,
					patientPhone: userInfo.phone,
					departmentId: this.doctorInfo.departmentId

				}
				console.log('jj appointmentData',appointmentData)
				const res = await appointmentAPI.create(appointmentData)
				console.log('预约结果',res)
				
				uni.hideLoading()
				
				if (res.code === 200) {
					showToast('预约成功！')
					
					// 跳转到预约详情页面
					setTimeout(() => {
						navigateTo(`/pages/appointment-detail/appointment-detail?appointmentId=${res.data.id}`)
					}, 1500)
				} else {
					showToast(res.message || '预约失败，请稍后重试')
				}
			} catch (error) {
				uni.hideLoading()
				console.error('预约失败:', error)
				showToast('网络错误，请稍后重试')
			}
		},
		

		
		// 开始在线问诊（参考 consultation-select 实现）
		async startConsultation() {
			// 统一在线状态判断：status === 1 表示在线
			if (Number(this.doctorInfo.status) !== 1) {
				showToast('医生当前离线，无法进行问诊')
				return
			}
			
			try {
				const confirmed = await showModal({
					title: '开始问诊',
					content: `确认与${this.doctorInfo.name}医生开始在线问诊？\n问诊费用：¥${this.doctorInfo.consultationFee || 50}`,
					confirmText: '开始问诊',
					cancelText: '取消'
				})
				
				if (!confirmed) return
				
				// 弹出输入页面收集问诊信息
				const consultationInfo = await this.showConsultationInputDialog()
				if (!consultationInfo) return
				
				// 组合创建问诊数据
				const consultationData = {
					doctorId: Number(this.doctorId),
					consultationFee: this.doctorInfo.consultationFee || 50,
					title: consultationInfo.title,
					description: consultationInfo.description,
					patientName: consultationInfo.patientName || '匿名患者',
					patientGender: consultationInfo.patientGender === '男' ? 1 : (consultationInfo.patientGender === '女' ? 2 : null),
					patientAge: consultationInfo.patientAge,
					images: consultationInfo.images && consultationInfo.images.length > 0 
						? JSON.stringify(consultationInfo.images) 
						: null
				}
				
				// 创建问诊
				const createRes = await consultationAPI.create(consultationData)
				if (createRes.code === 200) {
					// 跳转问诊页，携带问诊ID
					navigateTo(`/pages/consultation/consultation?consultationId=${createRes.data}`)
				} else {
					showToast(createRes.message || '创建问诊失败，请稍后重试')
				}
			} catch (error) {
				console.error('开始问诊失败:', error)
				showToast('开始问诊失败，请稍后重试')
			}
		},

		// 问诊信息输入对话框（使用页面事件返回数据）
		showConsultationInputDialog() {
			return new Promise((resolve) => {
				uni.navigateTo({
					url: '/pages/consultation-input/consultation-input',
					events: {
						consultationInputComplete: (data) => {
							if (data && data.title && data.description && data.patientName) {
								resolve({
									title: data.title,
									description: data.description,
									patientName: data.patientName,
									patientGender: data.patientGender,
									patientAge: data.patientAge,
									images: data.images || []
								})
							} else {
								resolve(null)
							}
						}
					}
				})
			})
		},
		
		// 获取默认简介
		getDefaultIntroduction() {
			return `${this.doctorInfo.name}医生，${this.doctorInfo.title}，从事临床工作${this.doctorInfo.experience || 10}年，具有丰富的临床经验和扎实的理论基础。擅长${this.doctorInfo.specialty || '常见疾病的诊断和治疗'}，对患者耐心细致，深受患者信赖。`
		}
	}
}
</script>

<style scoped>
.doctor-detail-container {
	min-height: 100vh;
	background: #f5f5f5;
	padding-bottom: 120rpx;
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

/* 医生信息区域 */
.doctor-info-section {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 40rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.doctor-header {
	display: flex;
	align-items: flex-start;
	margin-bottom: 40rpx;
}

.avatar-section {
	position: relative;
	margin-right: 30rpx;
}

.doctor-avatar {
	width: 140rpx;
	height: 140rpx;
	border-radius: 50%;
	border: 4rpx solid #f0f0f0;
}



.doctor-basic {
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: center;
	margin-right: 30rpx;
}

.name-title {
	display: flex;
	align-items: center;
	margin-bottom: 16rpx;
}

.doctor-name {
	font-size: 40rpx;
	font-weight: bold;
	color: #333;
	margin-right: 20rpx;
}

.title-badge {
	padding: 6rpx 16rpx;
	background: linear-gradient(135deg, #f0f4ff 0%, #e8f0fe 100%);
	border: 2rpx solid #667eea;
	border-radius: 16rpx;
}

.title-text {
	font-size: 22rpx;
	color: #333;
	font-weight: bold;
}

.department {
	font-size: 30rpx;
	color: #666;
	margin-bottom: 8rpx;
}

.experience {
	font-size: 26rpx;
	color: #999;
}

/* 挂号费信息 */
.fee-section {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	min-width: 120rpx;
	padding: 20rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 16rpx;
}

.fee-number {
	font-size: 32rpx;
	font-weight: bold;
	color: white;
	margin-bottom: 8rpx;
}

.fee-label {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.8);
}

/* 专长区域 */
.specialty-section,
.introduction-section {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.section-title {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20rpx;
}

.title-text {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.specialty-content,
.introduction-content {
	font-size: 28rpx;
	color: #666;
	line-height: 1.6;
}

/* 排班区域 */
.schedule-section {
	background: white;
	margin: 20rpx;
	border-radius: 20rpx;
	padding: 30rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
}

.schedule-tip {
	font-size: 24rpx;
	color: #999;
}

/* 日期选择 */
.date-scroll {
	margin: 30rpx 0;
	white-space: nowrap;
}

.date-list {
	display: flex;
	gap: 20rpx;
	padding: 0 10rpx;
}

.date-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 20rpx;
	border-radius: 16rpx;
	background: #f8f9fa;
	border: 2rpx solid transparent;
	transition: all 0.3s ease;
	cursor: pointer;
	flex-shrink: 0;
	min-width: 120rpx;
}

.date-item.active {
	background: #667eea;
	border-color: #667eea;
}

.date-week {
	font-size: 22rpx;
	color: #999;
	margin-bottom: 8rpx;
}

.date-item.active .date-week {
	color: rgba(255, 255, 255, 0.8);
}

.date-day {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 4rpx;
}

.date-item.active .date-day {
	color: white;
}

.date-month {
	font-size: 20rpx;
	color: #999;
}

.date-item.active .date-month {
	color: rgba(255, 255, 255, 0.8);
}

/* 时间段 */
.time-slots {
	margin-top: 30rpx;
}

.time-period {
	margin-bottom: 40rpx;
}

.period-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20rpx;
	padding-bottom: 16rpx;
	border-bottom: 2rpx solid #f0f0f0;
}

.period-title {
	font-size: 30rpx;
	font-weight: bold;
	color: #333;
}

.period-time {
	font-size: 24rpx;
	color: #999;
}

.slots-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 20rpx;
}

.slot-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 20rpx;
	border-radius: 12rpx;
	background: #f8f9fa;
	border: 2rpx solid transparent;
	transition: all 0.3s ease;
	cursor: pointer;
}

.slot-item.selected {
	background: #667eea;
	border-color: #667eea;
}

.slot-item.disabled {
	background: #f0f0f0;
	cursor: not-allowed;
	opacity: 0.6;
}

.slot-time {
	font-size: 26rpx;
	color: #333;
	margin-bottom: 8rpx;
	font-weight: bold;
}

.slot-item.selected .slot-time {
	color: white;
}

.slot-status {
	font-size: 20rpx;
	color: #999;
}

.slot-item.selected .slot-status {
	color: rgba(255, 255, 255, 0.8);
}

.slot-item.disabled .slot-status {
	color: #ccc;
}

/* 无排班提示 */
.no-schedule {
	text-align: center;
	padding: 60rpx 0;
}

.no-schedule-text {
	font-size: 28rpx;
	color: #999;
}

/* 底部操作 */
.bottom-action {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	padding: 30rpx;
	background: white;
	box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
	display: flex;
	gap: 20rpx;
}

.consultation-btn {
	flex: 1;
	height: 80rpx;
	background: linear-gradient(135deg, #52c41a 0%, #389e0d 100%);
	color: white;
	border: none;
	border-radius: 40rpx;
	font-size: 32rpx;
	font-weight: bold;
	transition: all 0.3s ease;
}

.consultation-btn.disabled {
	background: #ccc;
	cursor: not-allowed;
}

.appointment-btn {
	flex: 1;
	height: 80rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	color: white;
	border: none;
	border-radius: 40rpx;
	font-size: 32rpx;
	font-weight: bold;
	transition: all 0.3s ease;
}

.appointment-btn.disabled {
	background: #ccc;
	cursor: not-allowed;
}
</style>