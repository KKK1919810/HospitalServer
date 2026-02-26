<template>
  <view class="empty-container" :style="containerStyle">
    <!-- 图标或图片 -->
    <view class="empty-image">
      <image 
        v-if="image" 
        :src="image" 
        class="empty-img" 
        mode="aspectFit"
      ></image>
      <view v-else-if="icon" class="empty-icon">
        <uni-icons :type="icon" :size="iconSize" :color="iconColor"></uni-icons>
      </view>
      <view v-else class="empty-default-icon">
        <svg viewBox="0 0 64 41" class="empty-svg">
          <g transform="translate(0 1)" fill="none" fill-rule="evenodd">
            <ellipse fill="#f5f5f5" cx="32" cy="33" rx="32" ry="7"></ellipse>
            <g fill-rule="nonzero" stroke="#d9d9d9">
              <path d="M55 12.76L44.854 1.258C44.367.474 43.656 0 42.907 0H21.093c-.749 0-1.46.474-1.947 1.257L9 12.761V22h46v-9.24z"></path>
              <path d="M41.613 15.931c0-1.605.994-2.93 2.227-2.931H55v18.137C55 33.26 53.68 35 52.05 35h-40.1C10.32 35 9 33.259 9 31.137V13h11.16c1.233 0 2.227 1.323 2.227 2.928v.022c0 1.605 1.005 2.901 2.237 2.901h14.752c1.232 0 2.237-1.308 2.237-2.913v-.007z" fill="#fafafa"></path>
            </g>
          </g>
        </svg>
      </view>
    </view>
    
    <!-- 标题 -->
    <text v-if="title" class="empty-title" :style="titleStyle">
      {{ title }}
    </text>
    
    <!-- 描述 -->
    <text v-if="description" class="empty-description" :style="descriptionStyle">
      {{ description }}
    </text>
    
    <!-- 操作按钮 -->
    <view v-if="showButton" class="empty-actions">
      <button 
        class="empty-button" 
        :class="buttonType" 
        :style="buttonStyle"
        @click="handleButtonClick"
      >
        {{ buttonText }}
      </button>
    </view>
    
    <!-- 自定义插槽 -->
    <view v-if="$slots.default" class="empty-custom">
      <slot></slot>
    </view>
  </view>
</template>

<script>
export default {
  name: 'Empty',
  props: {
    // 图片地址
    image: {
      type: String,
      default: ''
    },
    // 图标类型
    icon: {
      type: String,
      default: ''
    },
    // 图标大小
    iconSize: {
      type: Number,
      default: 80
    },
    // 图标颜色
    iconColor: {
      type: String,
      default: '#d9d9d9'
    },
    // 标题
    title: {
      type: String,
      default: '暂无数据'
    },
    // 描述
    description: {
      type: String,
      default: ''
    },
    // 是否显示按钮
    showButton: {
      type: Boolean,
      default: false
    },
    // 按钮文字
    buttonText: {
      type: String,
      default: '重新加载'
    },
    // 按钮类型
    buttonType: {
      type: String,
      default: 'primary', // primary, secondary, ghost
      validator: value => ['primary', 'secondary', 'ghost'].includes(value)
    },
    // 按钮颜色
    buttonColor: {
      type: String,
      default: '#667eea'
    },
    // 标题颜色
    titleColor: {
      type: String,
      default: '#333333'
    },
    // 描述颜色
    descriptionColor: {
      type: String,
      default: '#999999'
    },
    // 背景颜色
    backgroundColor: {
      type: String,
      default: 'transparent'
    },
    // 容器高度
    height: {
      type: String,
      default: 'auto'
    },
    // 垂直居中
    center: {
      type: Boolean,
      default: true
    },
    // 顶部间距
    marginTop: {
      type: String,
      default: '0'
    }
  },
  computed: {
    containerStyle() {
      return {
        backgroundColor: this.backgroundColor,
        height: this.height,
        marginTop: this.marginTop,
        justifyContent: this.center ? 'center' : 'flex-start',
        paddingTop: this.center ? '0' : '100rpx'
      }
    },
    titleStyle() {
      return {
        color: this.titleColor
      }
    },
    descriptionStyle() {
      return {
        color: this.descriptionColor
      }
    },
    buttonStyle() {
      const baseStyle = {
        borderColor: this.buttonColor
      }
      
      if (this.buttonType === 'primary') {
        baseStyle.backgroundColor = this.buttonColor
        baseStyle.color = '#ffffff'
      } else if (this.buttonType === 'secondary') {
        baseStyle.backgroundColor = 'transparent'
        baseStyle.color = this.buttonColor
      } else {
        baseStyle.backgroundColor = 'transparent'
        baseStyle.color = '#666666'
        baseStyle.borderColor = '#d9d9d9'
      }
      
      return baseStyle
    }
  },
  methods: {
    handleButtonClick() {
      this.$emit('buttonClick')
    }
  }
}
</script>

<style scoped>
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx 32rpx;
  text-align: center;
  min-height: 400rpx;
}

.empty-image {
  margin-bottom: 32rpx;
}

.empty-img {
  width: 200rpx;
  height: 150rpx;
}

.empty-icon {
  margin-bottom: 16rpx;
}

.empty-default-icon {
  width: 128rpx;
  height: 82rpx;
  margin: 0 auto 16rpx;
}

.empty-svg {
  width: 100%;
  height: 100%;
}

.empty-title {
  font-size: 32rpx;
  font-weight: 600;
  line-height: 1.4;
  margin-bottom: 16rpx;
  color: #333333;
}

.empty-description {
  font-size: 28rpx;
  line-height: 1.5;
  margin-bottom: 32rpx;
  color: #999999;
  max-width: 400rpx;
}

.empty-actions {
  margin-bottom: 24rpx;
}

.empty-button {
  padding: 16rpx 32rpx;
  border-radius: 48rpx;
  font-size: 28rpx;
  font-weight: 500;
  border: 2rpx solid;
  transition: all 0.3s ease;
  min-width: 160rpx;
}

.empty-button:active {
  transform: scale(0.95);
  opacity: 0.8;
}

.empty-button.primary {
  background: #667eea;
  color: #ffffff;
  border-color: #667eea;
}

.empty-button.secondary {
  background: transparent;
  color: #667eea;
  border-color: #667eea;
}

.empty-button.ghost {
  background: transparent;
  color: #666666;
  border-color: #d9d9d9;
}

.empty-custom {
  margin-top: 24rpx;
}

/* 预设场景样式 */
.empty-network {
  .empty-title {
    color: #ff6b6b;
  }
}

.empty-search {
  .empty-description {
    color: #666666;
  }
}

.empty-cart {
  .empty-title {
    color: #ffa726;
  }
}

.empty-order {
  .empty-title {
    color: #42a5f5;
  }
}

/* 动画效果 */
.empty-container {
  animation: fadeIn 0.5s ease-out;
}

.empty-image {
  animation: slideInDown 0.6s ease-out 0.1s both;
}

.empty-title {
  animation: slideInUp 0.6s ease-out 0.2s both;
}

.empty-description {
  animation: slideInUp 0.6s ease-out 0.3s both;
}

.empty-actions {
  animation: slideInUp 0.6s ease-out 0.4s both;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideInDown {
  from {
    transform: translateY(-30rpx);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes slideInUp {
  from {
    transform: translateY(30rpx);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* 响应式适配 */
@media screen and (max-width: 375px) {
  .empty-container {
    padding: 32rpx 24rpx;
    min-height: 320rpx;
  }
  
  .empty-img {
    width: 160rpx;
    height: 120rpx;
  }
  
  .empty-default-icon {
    width: 100rpx;
    height: 64rpx;
  }
  
  .empty-title {
    font-size: 28rpx;
    margin-bottom: 12rpx;
  }
  
  .empty-description {
    font-size: 24rpx;
    margin-bottom: 24rpx;
    max-width: 320rpx;
  }
  
  .empty-button {
    padding: 12rpx 24rpx;
    font-size: 24rpx;
    min-width: 120rpx;
  }
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .empty-title {
    color: #ffffff;
  }
  
  .empty-description {
    color: #cccccc;
  }
  
  .empty-button.ghost {
    color: #cccccc;
    border-color: #555555;
  }
  
  .empty-svg {
    opacity: 0.6;
  }
}

/* 减少动画效果（无障碍支持） */
@media (prefers-reduced-motion: reduce) {
  .empty-container,
  .empty-image,
  .empty-title,
  .empty-description,
  .empty-actions {
    animation: none;
  }
  
  .empty-button {
    transition: none;
  }
  
  .empty-button:active {
    transform: none;
  }
}

/* 高对比度模式 */
@media (prefers-contrast: high) {
  .empty-title {
    color: #000000;
    font-weight: 700;
  }
  
  .empty-description {
    color: #333333;
  }
  
  .empty-button {
    border-width: 3rpx;
  }
}
</style>