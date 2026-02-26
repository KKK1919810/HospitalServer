<template>
  <view 
    class="card" 
    :class="[
      `card-${size}`,
      { 
        'card-shadow': shadow,
        'card-border': border,
        'card-hover': hover,
        'card-clickable': clickable
      }
    ]" 
    :style="cardStyle"
    @click="handleClick"
  >
    <!-- 卡片头部 -->
    <view v-if="$slots.header || title" class="card-header" :style="headerStyle">
      <slot name="header">
        <view class="card-title-wrapper">
          <text class="card-title" :style="{ color: titleColor }">{{ title }}</text>
          <text v-if="subtitle" class="card-subtitle" :style="{ color: subtitleColor }">{{ subtitle }}</text>
        </view>
        <view v-if="$slots.extra" class="card-extra">
          <slot name="extra"></slot>
        </view>
      </slot>
    </view>
    
    <!-- 卡片内容 -->
    <view class="card-body" :style="bodyStyle">
      <slot></slot>
    </view>
    
    <!-- 卡片底部 -->
    <view v-if="$slots.footer" class="card-footer" :style="footerStyle">
      <slot name="footer"></slot>
    </view>
    
    <!-- 加载状态 -->
    <view v-if="loading" class="card-loading">
      <view class="loading-overlay"></view>
      <view class="loading-content">
        <view class="loading-spinner"></view>
        <text class="loading-text">{{ loadingText }}</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'Card',
  props: {
    // 标题
    title: {
      type: String,
      default: ''
    },
    // 副标题
    subtitle: {
      type: String,
      default: ''
    },
    // 大小
    size: {
      type: String,
      default: 'medium', // small, medium, large
      validator: value => ['small', 'medium', 'large'].includes(value)
    },
    // 是否显示阴影
    shadow: {
      type: Boolean,
      default: true
    },
    // 是否显示边框
    border: {
      type: Boolean,
      default: false
    },
    // 是否可点击
    clickable: {
      type: Boolean,
      default: false
    },
    // 悬停效果
    hover: {
      type: Boolean,
      default: false
    },
    // 背景颜色
    backgroundColor: {
      type: String,
      default: '#ffffff'
    },
    // 圆角大小
    borderRadius: {
      type: String,
      default: '16rpx'
    },
    // 边框颜色
    borderColor: {
      type: String,
      default: '#f0f0f0'
    },
    // 标题颜色
    titleColor: {
      type: String,
      default: '#333333'
    },
    // 副标题颜色
    subtitleColor: {
      type: String,
      default: '#999999'
    },
    // 内边距
    padding: {
      type: String,
      default: ''
    },
    // 外边距
    margin: {
      type: String,
      default: ''
    },
    // 头部样式
    headerPadding: {
      type: String,
      default: ''
    },
    // 内容样式
    bodyPadding: {
      type: String,
      default: ''
    },
    // 底部样式
    footerPadding: {
      type: String,
      default: ''
    },
    // 加载状态
    loading: {
      type: Boolean,
      default: false
    },
    // 加载文字
    loadingText: {
      type: String,
      default: '加载中...'
    }
  },
  computed: {
    cardStyle() {
      return {
        backgroundColor: this.backgroundColor,
        borderRadius: this.borderRadius,
        borderColor: this.borderColor,
        padding: this.padding,
        margin: this.margin
      }
    },
    headerStyle() {
      return {
        padding: this.headerPadding
      }
    },
    bodyStyle() {
      return {
        padding: this.bodyPadding
      }
    },
    footerStyle() {
      return {
        padding: this.footerPadding
      }
    }
  },
  methods: {
    handleClick(e) {
      if (this.clickable && !this.loading) {
        this.$emit('click', e)
      }
    }
  }
}
</script>

<style scoped>
.card {
  background: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  position: relative;
  transition: all 0.3s ease;
}

.card-shadow {
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.1);
}

.card-border {
  border: 1rpx solid #f0f0f0;
}

.card-clickable {
  cursor: pointer;
}

.card-hover:hover {
  transform: translateY(-4rpx);
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
}

.card-clickable:active {
  transform: scale(0.98);
}

/* 头部样式 */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 32rpx 0;
  border-bottom: 1rpx solid #f8f9fa;
}

.card-title-wrapper {
  flex: 1;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  line-height: 1.4;
  color: #333333;
  margin-bottom: 8rpx;
  display: block;
}

.card-subtitle {
  font-size: 24rpx;
  color: #999999;
  line-height: 1.4;
  display: block;
}

.card-extra {
  margin-left: 24rpx;
}

/* 内容样式 */
.card-body {
  padding: 32rpx;
}

/* 底部样式 */
.card-footer {
  padding: 0 32rpx 32rpx;
  border-top: 1rpx solid #f8f9fa;
  margin-top: 24rpx;
  padding-top: 24rpx;
}

/* 大小变体 */
.card-small {
  border-radius: 12rpx;
}

.card-small .card-header {
  padding: 24rpx 24rpx 0;
}

.card-small .card-body {
  padding: 24rpx;
}

.card-small .card-footer {
  padding: 0 24rpx 24rpx;
  margin-top: 16rpx;
  padding-top: 16rpx;
}

.card-small .card-title {
  font-size: 28rpx;
}

.card-small .card-subtitle {
  font-size: 22rpx;
}

.card-large {
  border-radius: 20rpx;
}

.card-large .card-header {
  padding: 40rpx 40rpx 0;
}

.card-large .card-body {
  padding: 40rpx;
}

.card-large .card-footer {
  padding: 0 40rpx 40rpx;
  margin-top: 32rpx;
  padding-top: 32rpx;
}

.card-large .card-title {
  font-size: 36rpx;
}

.card-large .card-subtitle {
  font-size: 26rpx;
}

/* 加载状态 */
.card-loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(2rpx);
}

.loading-content {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.loading-spinner {
  width: 40rpx;
  height: 40rpx;
  border: 4rpx solid #f3f3f3;
  border-top: 4rpx solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16rpx;
}

.loading-text {
  font-size: 24rpx;
  color: #666666;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 特殊样式变体 */
.card-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.card-gradient .card-title {
  color: #ffffff;
}

.card-gradient .card-subtitle {
  color: rgba(255, 255, 255, 0.8);
}

.card-gradient .card-header,
.card-gradient .card-footer {
  border-color: rgba(255, 255, 255, 0.2);
}

/* 毛玻璃效果 */
.card-glass {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20rpx);
  -webkit-backdrop-filter: blur(20rpx);
  border: 1rpx solid rgba(255, 255, 255, 0.3);
}

/* 响应式适配 */
@media screen and (max-width: 375px) {
  .card-header,
  .card-body,
  .card-footer {
    padding-left: 24rpx;
    padding-right: 24rpx;
  }
  
  .card-small .card-header,
  .card-small .card-body,
  .card-small .card-footer {
    padding-left: 16rpx;
    padding-right: 16rpx;
  }
  
  .card-title {
    font-size: 28rpx;
  }
  
  .card-subtitle {
    font-size: 22rpx;
  }
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .card {
    background: #1a1a1a;
    border-color: #333333;
  }
  
  .card-header,
  .card-footer {
    border-color: #333333;
  }
  
  .card-title {
    color: #ffffff;
  }
  
  .card-subtitle {
    color: #cccccc;
  }
  
  .loading-overlay {
    background: rgba(26, 26, 26, 0.8);
  }
  
  .loading-text {
    color: #cccccc;
  }
}

/* 减少动画效果（无障碍支持） */
@media (prefers-reduced-motion: reduce) {
  .card,
  .loading-spinner {
    transition: none;
    animation: none;
  }
  
  .card-hover:hover,
  .card-clickable:active {
    transform: none;
  }
}

/* 高对比度模式 */
@media (prefers-contrast: high) {
  .card {
    border: 2rpx solid #000000;
  }
  
  .card-title {
    color: #000000;
    font-weight: 700;
  }
  
  .card-subtitle {
    color: #333333;
  }
}
</style>