<template>
  <button 
    class="btn" 
    :class="[
      `btn-${type}`,
      `btn-${size}`,
      {
        'btn-disabled': disabled || loading,
        'btn-block': block,
        'btn-round': round,
        'btn-plain': plain,
        'btn-gradient': gradient,
        'btn-shadow': shadow
      }
    ]"
    :style="buttonStyle"
    :disabled="disabled || loading"
    @click="handleClick"
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
  >
    <!-- 加载状态 -->
    <view v-if="loading" class="btn-loading">
      <view class="loading-spinner" :style="{ borderTopColor: loadingColor }"></view>
      <text v-if="loadingText" class="loading-text">{{ loadingText }}</text>
    </view>
    
    <!-- 正常内容 -->
    <view v-else class="btn-content">
      <!-- 左侧图标 -->
      <view v-if="leftIcon" class="btn-icon btn-icon-left">
        <uni-icons :type="leftIcon" :size="iconSize" :color="iconColor"></uni-icons>
      </view>
      
      <!-- 文字内容 -->
      <text class="btn-text">
        <slot>{{ text }}</slot>
      </text>
      
      <!-- 右侧图标 -->
      <view v-if="rightIcon" class="btn-icon btn-icon-right">
        <uni-icons :type="rightIcon" :size="iconSize" :color="iconColor"></uni-icons>
      </view>
    </view>
    
    <!-- 波纹效果 -->
    <view v-if="ripple && !disabled" class="btn-ripple" ref="ripple"></view>
  </button>
</template>

<script>
export default {
  name: 'Button',
  props: {
    // 按钮文字
    text: {
      type: String,
      default: ''
    },
    // 按钮类型
    type: {
      type: String,
      default: 'primary', // primary, secondary, success, warning, error, info, ghost
      validator: value => ['primary', 'secondary', 'success', 'warning', 'error', 'info', 'ghost'].includes(value)
    },
    // 按钮大小
    size: {
      type: String,
      default: 'medium', // mini, small, medium, large
      validator: value => ['mini', 'small', 'medium', 'large'].includes(value)
    },
    // 是否禁用
    disabled: {
      type: Boolean,
      default: false
    },
    // 是否加载中
    loading: {
      type: Boolean,
      default: false
    },
    // 加载文字
    loadingText: {
      type: String,
      default: ''
    },
    // 是否块级元素
    block: {
      type: Boolean,
      default: false
    },
    // 是否圆角
    round: {
      type: Boolean,
      default: false
    },
    // 是否朴素按钮
    plain: {
      type: Boolean,
      default: false
    },
    // 是否渐变
    gradient: {
      type: Boolean,
      default: false
    },
    // 是否显示阴影
    shadow: {
      type: Boolean,
      default: false
    },
    // 是否波纹效果
    ripple: {
      type: Boolean,
      default: true
    },
    // 左侧图标
    leftIcon: {
      type: String,
      default: ''
    },
    // 右侧图标
    rightIcon: {
      type: String,
      default: ''
    },
    // 图标大小
    iconSize: {
      type: Number,
      default: 16
    },
    // 自定义颜色
    color: {
      type: String,
      default: ''
    },
    // 自定义背景色
    backgroundColor: {
      type: String,
      default: ''
    },
    // 自定义边框色
    borderColor: {
      type: String,
      default: ''
    },
    // 自定义宽度
    width: {
      type: String,
      default: ''
    },
    // 自定义高度
    height: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      isPressed: false
    }
  },
  computed: {
    buttonStyle() {
      const style = {}
      
      if (this.color) style.color = this.color
      if (this.backgroundColor) style.backgroundColor = this.backgroundColor
      if (this.borderColor) style.borderColor = this.borderColor
      if (this.width) style.width = this.width
      if (this.height) style.height = this.height
      
      return style
    },
    iconColor() {
      if (this.color) return this.color
      
      const colorMap = {
        primary: this.plain ? '#667eea' : '#ffffff',
        secondary: this.plain ? '#6c757d' : '#ffffff',
        success: this.plain ? '#28a745' : '#ffffff',
        warning: this.plain ? '#ffc107' : '#ffffff',
        error: this.plain ? '#dc3545' : '#ffffff',
        info: this.plain ? '#17a2b8' : '#ffffff',
        ghost: '#666666'
      }
      
      return colorMap[this.type] || '#666666'
    },
    loadingColor() {
      return this.plain ? this.iconColor : '#ffffff'
    }
  },
  methods: {
    handleClick(e) {
      if (this.disabled || this.loading) return
      
      // 波纹效果
      if (this.ripple) {
        this.createRipple(e)
      }
      
      this.$emit('click', e)
    },
    
    handleTouchStart() {
      this.isPressed = true
    },
    
    handleTouchEnd() {
      this.isPressed = false
    },
    
    // 创建波纹效果
    createRipple(e) {
      const button = e.currentTarget
      const ripple = button.querySelector('.btn-ripple')
      
      if (!ripple) return
      
      const rect = button.getBoundingClientRect()
      const size = Math.max(rect.width, rect.height)
      const x = e.clientX - rect.left - size / 2
      const y = e.clientY - rect.top - size / 2
      
      ripple.style.width = ripple.style.height = size + 'px'
      ripple.style.left = x + 'px'
      ripple.style.top = y + 'px'
      ripple.classList.add('ripple-animate')
      
      setTimeout(() => {
        ripple.classList.remove('ripple-animate')
      }, 600)
    }
  }
}
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 16rpx 32rpx;
  border: 2rpx solid transparent;
  border-radius: 12rpx;
  font-size: 28rpx;
  font-weight: 500;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  user-select: none;
  box-sizing: border-box;
}

.btn:active {
  transform: scale(0.95);
}

/* 按钮类型 */
.btn-primary {
  background: #667eea;
  color: #ffffff;
  border-color: #667eea;
}

.btn-primary:hover {
  background: #5a6fd8;
  border-color: #5a6fd8;
}

.btn-secondary {
  background: #6c757d;
  color: #ffffff;
  border-color: #6c757d;
}

.btn-secondary:hover {
  background: #5a6268;
  border-color: #5a6268;
}

.btn-success {
  background: #28a745;
  color: #ffffff;
  border-color: #28a745;
}

.btn-success:hover {
  background: #218838;
  border-color: #218838;
}

.btn-warning {
  background: #ffc107;
  color: #212529;
  border-color: #ffc107;
}

.btn-warning:hover {
  background: #e0a800;
  border-color: #e0a800;
}

.btn-error {
  background: #dc3545;
  color: #ffffff;
  border-color: #dc3545;
}

.btn-error:hover {
  background: #c82333;
  border-color: #c82333;
}

.btn-info {
  background: #17a2b8;
  color: #ffffff;
  border-color: #17a2b8;
}

.btn-info:hover {
  background: #138496;
  border-color: #138496;
}

.btn-ghost {
  background: transparent;
  color: #666666;
  border-color: #d9d9d9;
}

.btn-ghost:hover {
  background: #f8f9fa;
  border-color: #adb5bd;
}

/* 朴素按钮 */
.btn-plain.btn-primary {
  background: transparent;
  color: #667eea;
  border-color: #667eea;
}

.btn-plain.btn-primary:hover {
  background: rgba(102, 126, 234, 0.1);
}

.btn-plain.btn-secondary {
  background: transparent;
  color: #6c757d;
  border-color: #6c757d;
}

.btn-plain.btn-secondary:hover {
  background: rgba(108, 117, 125, 0.1);
}

.btn-plain.btn-success {
  background: transparent;
  color: #28a745;
  border-color: #28a745;
}

.btn-plain.btn-success:hover {
  background: rgba(40, 167, 69, 0.1);
}

.btn-plain.btn-warning {
  background: transparent;
  color: #ffc107;
  border-color: #ffc107;
}

.btn-plain.btn-warning:hover {
  background: rgba(255, 193, 7, 0.1);
}

.btn-plain.btn-error {
  background: transparent;
  color: #dc3545;
  border-color: #dc3545;
}

.btn-plain.btn-error:hover {
  background: rgba(220, 53, 69, 0.1);
}

.btn-plain.btn-info {
  background: transparent;
  color: #17a2b8;
  border-color: #17a2b8;
}

.btn-plain.btn-info:hover {
  background: rgba(23, 162, 184, 0.1);
}

/* 渐变按钮 */
.btn-gradient.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: transparent;
}

.btn-gradient.btn-success {
  background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
  border-color: transparent;
}

.btn-gradient.btn-warning {
  background: linear-gradient(135deg, #ffc107 0%, #fd7e14 100%);
  border-color: transparent;
}

.btn-gradient.btn-error {
  background: linear-gradient(135deg, #dc3545 0%, #e83e8c 100%);
  border-color: transparent;
}

.btn-gradient.btn-info {
  background: linear-gradient(135deg, #17a2b8 0%, #6f42c1 100%);
  border-color: transparent;
}

/* 按钮大小 */
.btn-mini {
  padding: 8rpx 16rpx;
  font-size: 20rpx;
  border-radius: 8rpx;
}

.btn-small {
  padding: 12rpx 24rpx;
  font-size: 24rpx;
  border-radius: 10rpx;
}

.btn-medium {
  padding: 16rpx 32rpx;
  font-size: 28rpx;
  border-radius: 12rpx;
}

.btn-large {
  padding: 20rpx 40rpx;
  font-size: 32rpx;
  border-radius: 16rpx;
}

/* 块级按钮 */
.btn-block {
  width: 100%;
  display: flex;
}

/* 圆角按钮 */
.btn-round {
  border-radius: 50rpx;
}

/* 阴影效果 */
.btn-shadow {
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.15);
}

.btn-shadow:hover {
  box-shadow: 0 6rpx 16rpx rgba(0, 0, 0, 0.2);
}

/* 禁用状态 */
.btn-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

/* 按钮内容 */
.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-text {
  line-height: 1;
}

.btn-icon {
  display: flex;
  align-items: center;
}

.btn-icon-left {
  margin-right: 8rpx;
}

.btn-icon-right {
  margin-left: 8rpx;
}

/* 加载状态 */
.btn-loading {
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-spinner {
  width: 32rpx;
  height: 32rpx;
  border: 3rpx solid rgba(255, 255, 255, 0.3);
  border-top: 3rpx solid #ffffff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: 8rpx;
}

.loading-text {
  font-size: inherit;
  color: inherit;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 波纹效果 */
.btn-ripple {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: scale(0);
  pointer-events: none;
}

.btn-ripple.ripple-animate {
  animation: ripple 0.6s ease-out;
}

@keyframes ripple {
  to {
    transform: scale(2);
    opacity: 0;
  }
}

/* 响应式适配 */
@media screen and (max-width: 375px) {
  .btn-mini {
    padding: 6rpx 12rpx;
    font-size: 18rpx;
  }
  
  .btn-small {
    padding: 10rpx 20rpx;
    font-size: 22rpx;
  }
  
  .btn-medium {
    padding: 14rpx 28rpx;
    font-size: 26rpx;
  }
  
  .btn-large {
    padding: 18rpx 36rpx;
    font-size: 30rpx;
  }
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .btn-ghost {
    color: #cccccc;
    border-color: #555555;
  }
  
  .btn-ghost:hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: #777777;
  }
}

/* 减少动画效果（无障碍支持） */
@media (prefers-reduced-motion: reduce) {
  .btn,
  .loading-spinner,
  .btn-ripple {
    transition: none;
    animation: none;
  }
  
  .btn:active {
    transform: none;
  }
}

/* 高对比度模式 */
@media (prefers-contrast: high) {
  .btn {
    border-width: 3rpx;
    font-weight: 700;
  }
  
  .btn-ghost {
    border-color: #000000;
    color: #000000;
  }
}
</style>