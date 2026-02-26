<template>
  <view class="loading-container" :class="{ 'loading-overlay': overlay }" v-if="show">
    <!-- 背景遮罩 -->
    <view v-if="overlay" class="loading-mask" @click="handleMaskClick"></view>
    
    <!-- 加载内容 -->
    <view class="loading-content" :class="`loading-${type}`" :style="contentStyle">
      <!-- 加载动画 -->
      <view class="loading-animation">
        <!-- 圆形加载器 -->
        <view v-if="type === 'spinner'" class="spinner" :style="{ borderTopColor: color }"></view>
        
        <!-- 点点加载器 -->
        <view v-else-if="type === 'dots'" class="dots">
          <view 
            v-for="i in 3" 
            :key="i" 
            class="dot" 
            :style="{ backgroundColor: color, animationDelay: (i - 1) * 0.2 + 's' }"
          ></view>
        </view>
        
        <!-- 波浪加载器 -->
        <view v-else-if="type === 'wave'" class="wave">
          <view 
            v-for="i in 5" 
            :key="i" 
            class="wave-bar" 
            :style="{ backgroundColor: color, animationDelay: (i - 1) * 0.1 + 's' }"
          ></view>
        </view>
        
        <!-- 脉冲加载器 -->
        <view v-else-if="type === 'pulse'" class="pulse">
          <view class="pulse-circle" :style="{ borderColor: color }"></view>
          <view class="pulse-circle" :style="{ borderColor: color }"></view>
        </view>
        
        <!-- 骨架屏 -->
        <view v-else-if="type === 'skeleton'" class="skeleton">
          <view class="skeleton-line skeleton-title"></view>
          <view class="skeleton-line skeleton-text"></view>
          <view class="skeleton-line skeleton-text short"></view>
        </view>
        
        <!-- 自定义图标 -->
        <view v-else-if="type === 'icon'" class="loading-icon">
          <uni-icons :type="icon" :size="iconSize" :color="color" class="rotating"></uni-icons>
        </view>
        
        <!-- 默认圆形 -->
        <view v-else class="circle" :style="{ borderTopColor: color }"></view>
      </view>
      
      <!-- 加载文字 -->
      <text v-if="text && type !== 'skeleton'" class="loading-text" :style="{ color: textColor }">
        {{ text }}
      </text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'Loading',
  props: {
    // 是否显示
    show: {
      type: Boolean,
      default: false
    },
    // 加载类型
    type: {
      type: String,
      default: 'spinner', // spinner, dots, wave, pulse, skeleton, icon, circle
      validator: value => ['spinner', 'dots', 'wave', 'pulse', 'skeleton', 'icon', 'circle'].includes(value)
    },
    // 是否显示遮罩
    overlay: {
      type: Boolean,
      default: false
    },
    // 加载文字
    text: {
      type: String,
      default: '加载中...'
    },
    // 主色调
    color: {
      type: String,
      default: '#667eea'
    },
    // 文字颜色
    textColor: {
      type: String,
      default: '#666666'
    },
    // 背景颜色
    backgroundColor: {
      type: String,
      default: 'rgba(255, 255, 255, 0.9)'
    },
    // 大小
    size: {
      type: String,
      default: 'medium', // small, medium, large
      validator: value => ['small', 'medium', 'large'].includes(value)
    },
    // 自定义图标
    icon: {
      type: String,
      default: 'reload'
    },
    // 图标大小
    iconSize: {
      type: Number,
      default: 24
    },
    // 是否可点击遮罩关闭
    maskClosable: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    contentStyle() {
      const sizeMap = {
        small: { padding: '16rpx 24rpx' },
        medium: { padding: '24rpx 32rpx' },
        large: { padding: '32rpx 40rpx' }
      }
      
      return {
        backgroundColor: this.overlay ? this.backgroundColor : 'transparent',
        ...sizeMap[this.size]
      }
    }
  },
  methods: {
    handleMaskClick() {
      if (this.maskClosable) {
        this.$emit('close')
      }
    }
  }
}
</script>

<style scoped>
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
}

.loading-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  z-index: 1;
}

.loading-animation {
  margin-bottom: 16rpx;
}

.loading-text {
  font-size: 28rpx;
  text-align: center;
  line-height: 1.4;
}

/* 圆形加载器 */
.spinner {
  width: 60rpx;
  height: 60rpx;
  border: 6rpx solid #f3f3f3;
  border-top: 6rpx solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.circle {
  width: 40rpx;
  height: 40rpx;
  border: 4rpx solid #f3f3f3;
  border-top: 4rpx solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 点点加载器 */
.dots {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: #667eea;
  animation: bounce 1.4s ease-in-out infinite both;
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

/* 波浪加载器 */
.wave {
  display: flex;
  align-items: center;
  gap: 4rpx;
}

.wave-bar {
  width: 6rpx;
  height: 40rpx;
  background: #667eea;
  border-radius: 3rpx;
  animation: wave 1.2s ease-in-out infinite;
}

@keyframes wave {
  0%, 40%, 100% {
    transform: scaleY(0.4);
  }
  20% {
    transform: scaleY(1);
  }
}

/* 脉冲加载器 */
.pulse {
  position: relative;
  width: 60rpx;
  height: 60rpx;
}

.pulse-circle {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: 4rpx solid #667eea;
  border-radius: 50%;
  opacity: 1;
  animation: pulse 2s ease-out infinite;
}

.pulse-circle:nth-child(2) {
  animation-delay: 1s;
}

@keyframes pulse {
  0% {
    transform: scale(0);
    opacity: 1;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}

/* 骨架屏 */
.skeleton {
  width: 300rpx;
}

.skeleton-line {
  height: 32rpx;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 400% 100%;
  border-radius: 8rpx;
  margin-bottom: 16rpx;
  animation: skeleton 1.5s ease-in-out infinite;
}

.skeleton-title {
  height: 40rpx;
  width: 60%;
}

.skeleton-text {
  width: 100%;
}

.skeleton-text.short {
  width: 80%;
  margin-bottom: 0;
}

@keyframes skeleton {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* 旋转图标 */
.rotating {
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 大小变体 */
.loading-small .spinner {
  width: 40rpx;
  height: 40rpx;
  border-width: 4rpx;
}

.loading-small .circle {
  width: 32rpx;
  height: 32rpx;
  border-width: 3rpx;
}

.loading-small .dot {
  width: 12rpx;
  height: 12rpx;
}

.loading-small .wave-bar {
  width: 4rpx;
  height: 32rpx;
}

.loading-small .pulse {
  width: 40rpx;
  height: 40rpx;
}

.loading-small .loading-text {
  font-size: 24rpx;
}

.loading-large .spinner {
  width: 80rpx;
  height: 80rpx;
  border-width: 8rpx;
}

.loading-large .circle {
  width: 60rpx;
  height: 60rpx;
  border-width: 6rpx;
}

.loading-large .dot {
  width: 20rpx;
  height: 20rpx;
}

.loading-large .wave-bar {
  width: 8rpx;
  height: 48rpx;
}

.loading-large .pulse {
  width: 80rpx;
  height: 80rpx;
}

.loading-large .loading-text {
  font-size: 32rpx;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .loading-content {
    background: rgba(26, 26, 26, 0.9);
  }
  
  .loading-text {
    color: #cccccc;
  }
  
  .spinner,
  .circle {
    border-color: #333333;
  }
  
  .skeleton-line {
    background: linear-gradient(90deg, #333333 25%, #444444 50%, #333333 75%);
  }
}

/* 减少动画效果（无障碍支持） */
@media (prefers-reduced-motion: reduce) {
  .spinner,
  .circle,
  .rotating {
    animation: none;
  }
  
  .dot,
  .wave-bar,
  .pulse-circle {
    animation: none;
    opacity: 0.6;
  }
  
  .skeleton-line {
    animation: none;
    background: #f0f0f0;
  }
}
</style>