<template>
  <view class="tabbar" :class="{ 'tabbar-safe': safeArea }" :style="tabbarStyle">
    <view 
      v-for="(item, index) in list" 
      :key="index"
      class="tabbar-item"
      :class="{ 'tabbar-item-active': current === index }"
      @click="switchTab(item, index)"
    >
      <!-- 图标 -->
      <view class="tabbar-icon">
        <image 
          v-if="item.iconPath" 
          class="tabbar-icon-img" 
          :src="current === index ? item.selectedIconPath || item.iconPath : item.iconPath"
          mode="aspectFit"
        ></image>
        <uni-icons 
          v-else-if="item.icon"
          :type="current === index ? item.selectedIcon || item.icon : item.icon"
          :size="iconSize"
          :color="current === index ? activeColor : inactiveColor"
        ></uni-icons>
        
        <!-- 徽标 -->
        <view v-if="item.badge" class="tabbar-badge">
          <text v-if="item.badge === true" class="badge-dot"></text>
          <text v-else class="badge-text">{{ item.badge > 99 ? '99+' : item.badge }}</text>
        </view>
      </view>
      
      <!-- 文字 -->
      <text 
        class="tabbar-text" 
        :style="{ 
          color: current === index ? activeColor : inactiveColor,
          fontSize: fontSize + 'rpx'
        }"
      >
        {{ item.text }}
      </text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'Tabbar',
  props: {
    // 标签列表
    list: {
      type: Array,
      default: () => []
    },
    // 当前选中索引
    current: {
      type: Number,
      default: 0
    },
    // 激活颜色
    activeColor: {
      type: String,
      default: '#667eea'
    },
    // 未激活颜色
    inactiveColor: {
      type: String,
      default: '#999999'
    },
    // 背景颜色
    backgroundColor: {
      type: String,
      default: '#ffffff'
    },
    // 边框颜色
    borderColor: {
      type: String,
      default: '#f0f0f0'
    },
    // 图标大小
    iconSize: {
      type: Number,
      default: 22
    },
    // 字体大小
    fontSize: {
      type: Number,
      default: 20
    },
    // 是否适配安全区域
    safeArea: {
      type: Boolean,
      default: true
    },
    // 是否显示边框
    border: {
      type: Boolean,
      default: true
    },
    // 高度
    height: {
      type: Number,
      default: 100
    }
  },
  computed: {
    tabbarStyle() {
      return {
        backgroundColor: this.backgroundColor,
        borderTop: this.border ? `1rpx solid ${this.borderColor}` : 'none',
        height: this.height + 'rpx'
      }
    }
  },
  methods: {
    // 切换标签
    switchTab(item, index) {
      if (this.current === index) return
      
      this.$emit('change', {
        index,
        item
      })
      
      // 如果有页面路径，进行跳转
      if (item.pagePath) {
        if (item.isTabBar) {
          uni.switchTab({
            url: item.pagePath
          })
        } else {
          uni.navigateTo({
            url: item.pagePath
          })
        }
      }
    }
  }
}
</script>

<style scoped>
.tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  background: #ffffff;
  border-top: 1rpx solid #f0f0f0;
  z-index: 998;
}

.tabbar-safe {
  padding-bottom: env(safe-area-inset-bottom);
}

.tabbar-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8rpx 0;
  position: relative;
  transition: all 0.2s ease;
}

.tabbar-item:active {
  background: rgba(0, 0, 0, 0.05);
}

.tabbar-item-active {
  transform: scale(1.05);
}

.tabbar-icon {
  position: relative;
  margin-bottom: 4rpx;
}

.tabbar-icon-img {
  width: 44rpx;
  height: 44rpx;
}

.tabbar-badge {
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  z-index: 1;
}

.badge-dot {
  display: block;
  width: 16rpx;
  height: 16rpx;
  background: #ff4757;
  border-radius: 50%;
  border: 2rpx solid #ffffff;
}

.badge-text {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 32rpx;
  height: 32rpx;
  padding: 0 8rpx;
  background: #ff4757;
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 600;
  border-radius: 16rpx;
  border: 2rpx solid #ffffff;
  line-height: 1;
}

.tabbar-text {
  font-size: 20rpx;
  line-height: 1.2;
  text-align: center;
  transition: all 0.2s ease;
}

/* 动画效果 */
.tabbar-item {
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.tabbar-item-active .tabbar-icon {
  animation: bounce 0.6s ease;
}

@keyframes bounce {
  0%, 20%, 53%, 80%, 100% {
    transform: translate3d(0, 0, 0);
  }
  40%, 43% {
    transform: translate3d(0, -6rpx, 0);
  }
  70% {
    transform: translate3d(0, -3rpx, 0);
  }
  90% {
    transform: translate3d(0, -1rpx, 0);
  }
}

/* 毛玻璃效果 */
.tabbar-blur {
  backdrop-filter: blur(20rpx);
  -webkit-backdrop-filter: blur(20rpx);
  background: rgba(255, 255, 255, 0.8);
}

/* 渐变背景 */
.tabbar-gradient {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.8) 20%, rgba(255, 255, 255, 1) 100%);
}

/* 响应式适配 */
@media screen and (max-width: 375px) {
  .tabbar-item {
    padding: 6rpx 0;
  }
  
  .tabbar-icon-img {
    width: 40rpx;
    height: 40rpx;
  }
  
  .tabbar-text {
    font-size: 18rpx;
  }
  
  .badge-text {
    min-width: 28rpx;
    height: 28rpx;
    font-size: 18rpx;
    border-radius: 14rpx;
  }
  
  .badge-dot {
    width: 14rpx;
    height: 14rpx;
  }
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .tabbar {
    background: #1a1a1a;
    border-top-color: #333333;
  }
  
  .tabbar-item:active {
    background: rgba(255, 255, 255, 0.1);
  }
}
</style>