<template>
  <view class="appointment-container">
    <navbar title="预约挂号" :show-back="true" @back="goBack"></navbar>
    
    <view class="content">
      <!-- 医生信息 -->
      <view class="doctor-info" v-if="doctorInfo">
        <image class="doctor-avatar" :src="doctorInfo.avatar || '/static/default-avatar.png'" mode="aspectFill"></image>
        <view class="doctor-details">
          <text class="doctor-name">{{ doctorInfo.name }}</text>
          <text class="doctor-title">{{ doctorInfo.title }}</text>
          <text class="doctor-department">{{ doctorInfo.departmentName }}</text>
          <text class="doctor-fee">挂号费：¥{{ doctorInfo.registrationFee }}</text>
        </view>
      </view>
      
      <!-- 选择日期 -->
      <view class="section">
        <view class="section-title">选择日期</view>
        <scroll-view class="date-scroll" scroll-x="true">
          <view class="date-list">
            <view 
              v-for="(date, index) in dateList" 
              :key="index" 
              class="date-item"
              :class="{ active: selectedDate === date.date }"
              @click="selectDate(date.date)"
            >
              <text class="date-text">{{ date.display }}</text>
              <text class="weekday-text">{{ date.weekday }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
      
      <!-- 选择时间 -->
      <view class="section">
        <view class="section-title">选择时间</view>
        <view class="time-periods">
          <view class="period-section" v-for="period in timePeriods" :key="period.name">
            <text class="period-title">{{ period.name }}</text>
            <view class="time-grid">
              <view 
                v-for="slot in period.slots" 
                :key="slot.time" 
                class="time-slot"
                :class="{ 
                  active: selectedTime === slot.time,
                  disabled: !slot.available 
                }"
                @click="selectTime(slot)"
              >
                {{ slot.time }}
              </view>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 患者信息 -->
      <view class="section">
        <view class="section-title">患者信息</view>
        <view class="form-item">
          <text class="label">姓名</text>
          <input class="input" v-model="patientInfo.name" placeholder="请输入患者姓名" />
        </view>
        <view class="form-item">
          <text class="label">手机号</text>
          <input class="input" v-model="patientInfo.phone" placeholder="请输入手机号" type="number" />
        </view>
        <view class="form-item">
          <text class="label">身份证号</text>
          <input class="input" v-model="patientInfo.idCard" placeholder="请输入身份证号" />
        </view>
        <view class="form-item">
          <text class="label">症状描述</text>
          <textarea class="textarea" v-model="patientInfo.symptoms" placeholder="请简要描述症状（选填）" />
        </view>
      </view>
    </view>
    
    <!-- 底部确认按钮 -->
    <view class="bottom-bar">
      <view class="price-info">
        <text class="price-label">挂号费：</text>
        <text class="price-value">¥{{ doctorInfo?.registrationFee || 0 }}</text>
      </view>
      <button class="confirm-btn" @click="confirmAppointment" :loading="submitting">
        确认预约
      </button>
    </view>
  </view>
</template>

<script>
import { doctorAPI, appointmentAPI } from '@/utils/api.js'
import { showToast, showModal, getFutureDates, generateTimeSlots, validatePhone, validateIdCard, userManager } from '@/utils/utils.js'
import navbar from '@/components/common/navbar.vue'

export default {
  components: {
    navbar
  },
  
  data() {
    return {
      doctorId: '',
      doctorInfo: null,
      dateList: [],
      selectedDate: '',
      selectedTime: '',
      selectedScheduleId: null,
      selectedSlotId: null,
      timePeriods: [],
      patientInfo: {
        name: '',
        phone: '',
        idCard: '',
        symptoms: ''
      },
      submitting: false
    }
  },
  
  onLoad(options) {
    if (options.doctorId) {
      this.doctorId = options.doctorId
      this.loadDoctorInfo()
      this.initDateList()
      this.initTimeSlots()
    }
  },
  
  methods: {
    goBack() {
      uni.navigateBack()
    },
    
    async loadDoctorInfo() {
      try {
        const result = await doctorAPI.getDetail(this.doctorId)
        if (result.code === 200) {
          this.doctorInfo = result.data
        }
      } catch (error) {
        console.error('加载医生信息失败:', error)
        showToast('加载医生信息失败')
      }
    },
    
    initDateList() {
      this.dateList = getFutureDates(7)
      this.selectedDate = this.dateList[0].date
    },
    
    initTimeSlots() {
      const slots = generateTimeSlots()
      
      // 按时间段分组
      const morningSlots = slots.filter(slot => slot.period === '上午')
      const afternoonSlots = slots.filter(slot => slot.period === '下午')
      
      this.timePeriods = [
        {
          name: '上午',
          slots: morningSlots
        },
        {
          name: '下午', 
          slots: afternoonSlots
        }
      ]
    },
    
    selectDate(date) {
      this.selectedDate = date
      this.selectedTime = ''
      // 这里可以根据日期加载可用时间段
    },
    
    selectTime(slot) {
      if (!slot.available) return
      this.selectedTime = slot.time
      // 临时设置scheduleId和slotId，实际应该从后端排班数据获取
      this.selectedScheduleId = 1 // 临时值
      this.selectedSlotId = 1 // 临时值
    },
    
    validateForm() {
      if (!this.selectedDate) {
        showToast('请选择预约日期')
        return false
      }
      
      if (!this.selectedTime) {
        showToast('请选择预约时间')
        return false
      }
      
      if (!this.patientInfo.name.trim()) {
        showToast('请输入患者姓名')
        return false
      }
      
      if (!this.patientInfo.phone.trim()) {
        showToast('请输入手机号')
        return false
      }
      
      if (!validatePhone(this.patientInfo.phone)) {
        showToast('手机号格式不正确')
        return false
      }
      
      if (!this.patientInfo.idCard.trim()) {
        showToast('请输入身份证号')
        return false
      }
      
      if (!validateIdCard(this.patientInfo.idCard)) {
        showToast('身份证号格式不正确')
        return false
      }
      
      return true
    },
    
    async confirmAppointment() {
      if (!this.validateForm()) return
      
      // 检查用户是否已登录
      const userInfo = userManager.getUserInfo()
      if (!userInfo || !userInfo.id) {
        showToast('请先登录')
        uni.navigateTo({ url: '/pages/login/login' })
        return
      }
      
      this.submitting = true
      
      try {
        const appointmentData = {
          userId: userInfo.id,
          doctorId: this.doctorId,
          departmentId: this.doctorInfo.departmentId,
          scheduleId: this.selectedScheduleId,
          slotId: this.selectedSlotId,
          appointmentDate: this.selectedDate,
          startTime: this.selectedTime,
          patientName: this.patientInfo.name,
          patientPhone: this.patientInfo.phone,
          patientIdCard: this.patientInfo.idCard,
          registrationFee: this.doctorInfo.registrationFee
        }
        
        const result = await appointmentAPI.create(appointmentData)
        
        if (result.code === 200) {
          showModal('预约成功', '您的预约已提交成功，请按时就诊').then(() => {
            uni.navigateBack()
          })
        } else {
          showToast(result.message || '预约失败')
        }
      } catch (error) {
        console.error('预约失败:', error)
        showToast('预约失败，请重试')
      } finally {
        this.submitting = false
      }
    }
  }
}
</script>

<style scoped>
.appointment-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.content {
  padding: 20rpx;
  padding-bottom: 200rpx;
}

.doctor-info {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.1);
}

.doctor-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  margin-right: 30rpx;
}

.doctor-details {
  flex: 1;
}

.doctor-name {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 10rpx;
}

.doctor-title {
  font-size: 28rpx;
  color: #666;
  display: block;
  margin-bottom: 8rpx;
}

.doctor-department {
  font-size: 26rpx;
  color: #999;
  display: block;
  margin-bottom: 10rpx;
}

.doctor-fee {
  font-size: 32rpx;
  color: #ff6b35;
  font-weight: bold;
  display: block;
}

.section {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.1);
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
  display: block;
}

.date-scroll {
  white-space: nowrap;
}

.date-list {
  display: flex;
  gap: 20rpx;
}

.date-item {
  min-width: 120rpx;
  padding: 20rpx 15rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  text-align: center;
  background: white;
}

.date-item.active {
  border-color: #007aff;
  background: #007aff;
  color: white;
}

.date-text {
  font-size: 28rpx;
  display: block;
  margin-bottom: 8rpx;
}

.weekday-text {
  font-size: 24rpx;
  opacity: 0.8;
  display: block;
}

.period-section {
  margin-bottom: 40rpx;
}

.period-section:last-child {
  margin-bottom: 0;
}

.period-title {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 20rpx;
  display: block;
}

.time-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15rpx;
}

.time-slot {
  padding: 20rpx 10rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  text-align: center;
  font-size: 26rpx;
  background: white;
}

.time-slot.active {
  border-color: #007aff;
  background: #007aff;
  color: white;
}

.time-slot.disabled {
  background: #f5f5f5;
  color: #ccc;
  border-color: #f0f0f0;
}

.form-item {
  margin-bottom: 30rpx;
}

.label {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 15rpx;
  display: block;
}

.input {
  width: 100%;
  height: 80rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  background: white;
}

.textarea {
  width: 100%;
  min-height: 120rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  padding: 20rpx;
  font-size: 28rpx;
  background: white;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  padding: 20rpx 30rpx;
  border-top: 1rpx solid #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 -2rpx 12rpx rgba(0,0,0,0.1);
}

.price-info {
  display: flex;
  align-items: center;
}

.price-label {
  font-size: 28rpx;
  color: #666;
}

.price-value {
  font-size: 36rpx;
  color: #ff6b35;
  font-weight: bold;
}

.confirm-btn {
  width: 200rpx;
  height: 80rpx;
  background: linear-gradient(135deg, #007aff, #0056cc);
  color: white;
  border: none;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: bold;
}

.confirm-btn:active {
  opacity: 0.8;
}
</style>