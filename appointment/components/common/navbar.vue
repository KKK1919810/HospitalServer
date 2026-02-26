<template>
  <view class="navbar" :class="{ 'navbar-transparent': transparent, 'navbar-fixed': fixed }" :style="navbarStyle">
    <!-- 状态栏占位 -->
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>
    
    <!-- 导航栏内容 -->
    <view class="navbar-content">
      <!-- 左侧内容 -->
      <view class="navbar-left" @click="handleLeftClick">
        <slot name="left">
          <view v-if="showBack" class="navbar-back">
            <uni-icons type="left" size="20" :color="iconColor"></uni-icons>
            <text v-if="backText" class="back-text" :style="{ color: textColor }">{{ backText }}</text>
          </view>
        </slot>
      </view>
      
      <!-- 中间标题 -->
      <view class="navbar-center">
        <slot name="center">
          <text class="navbar-title" :style="{ color: textColor }">{{ title }}</text>
        </slot>
      </view>
      
      <!-- 右侧内容 -->
      <view class="navbar-right" @click="handleRightClick">
        <slot name="right">
          <view v-if="rightText" class="navbar-text" :style="{ color: textColor }">
            {{ rightText }}
          </view>
          <view v-if="rightIcon" class="navbar-icon">
            <uni-icons :type="rightIcon" size="20" :color="iconColor"></uni-icons>
          </view>
        </slot>
      </view>
    </view>
    
    <!-- 搜索栏 -->
    <view v-if="showSearch" class="navbar-search">
      <view class="search-box">
        <uni-icons type="search" size="16" color="#999"></uni-icons>
        <input 
          class="search-input" 
          :placeholder="searchPlaceholder" 
          :value="searchValue" 
          @input="handleSearchInput"
          @confirm="handleSearchConfirm"
        />
        <view v-if="searchValue" class="search-clear" @click="clearSearch">
          <uni-icons type="clear" size="14" color="#999"></uni-icons>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'Navbar',
  props: {
    // 标题
    title: {
      type: String,
      default: ''
    },
    // 是否显示返回按钮
    showBack: {
      type: Boolean,
      default: true
    },
    // 返回按钮文字
    backText: {
      type: String,
      default: ''
    },
    // 右侧文字
    rightText: {
      type: String,
      default: ''
    },
    // 右侧图标
    rightIcon: {
      type: String,
      default: ''
    },
    // 背景颜色
    backgroundColor: {
      type: String,
      default: '#ffffff'
    },
    // 文字颜色
    textColor: {
      type: String,
      default: '#333333'
    },
    // 图标颜色
    iconColor: {
      type: String,
      default: '#333333'
    },
    // 是否透明
    transparent: {
      type: Boolean,
      default: false
    },
    // 是否固定定位
    fixed: {
      type: Boolean,
      default: true
    },
    // 是否显示搜索栏
    showSearch: {
      type: Boolean,
      default: false
    },
    // 搜索占位符
    searchPlaceholder: {
      type: String,
      default: '请输入搜索内容'
    },
    // 搜索值
    searchValue: {
      type: String,
      default: ''
    },
    // 是否显示边框
    border: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      statusBarHeight: 0
    }
  },
  computed: {
    navbarStyle() {
      return {
        backgroundColor: this.transparent ? 'transparent' : this.backgroundColor,
        borderBottom: this.border && !this.transparent ? '1rpx solid #f0f0f0' : 'none'
      }
    }
  },
  mounted() {
    this.getSystemInfo()
  },
  methods: {
    // 获取系统信息
    getSystemInfo() {
      const systemInfo = uni.getSystemInfoSync()
      this.statusBarHeight = systemInfo.statusBarHeight || 0
    },
    
    // 左侧点击事件
    handleLeftClick() {
      if (this.showBack) {
        uni.navigateBack()
      }
      this.$emit('leftClick')
    },
    
    // 右侧点击事件
    handleRightClick() {
      this.$emit('rightClick')
    },
    
    // 搜索输入事件
    handleSearchInput(e) {
      this.$emit('searchInput', e.detail.value)
    },
    
    // 搜索确认事件
    handleSearchConfirm(e) {
      this.$emit('searchConfirm', e.detail.value)
    },
    
    // 清除搜索
    clearSearch() {
      this.$emit('searchInput', '')
    }
  }
}
</script>

<style scoped>
.navbar {
  position: relative;
  background: #ffffff;
  z-index: 999;
}

.navbar-fixed {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
}

.navbar-transparent {
  background: transparent !important;
}

.status-bar {
  width: 100%;
}

.navbar-content {
  display: flex;
  align-items: center;
  height: 88rpx;
  padding: 0 32rpx;
  position: relative;
}

.navbar-left {
  display: flex;
  align-items: center;
  min-width: 120rpx;
  z-index: 2;
}

.navbar-back {
  display: flex;
  align-items: center;
  padding: 8rpx 0;
}

.back-text {
  margin-left: 8rpx;
  font-size: 32rpx;
}

.navbar-center {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  max-width: 60%;
  z-index: 1;
}

.navbar-title {
  font-size: 36rpx;
  font-weight: 600;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.navbar-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 120rpx;
  z-index: 2;
}

.navbar-text {
  font-size: 32rpx;
}

.navbar-icon {
  padding: 8rpx;
}

.navbar-search {
  padding: 0 32rpx 24rpx;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f8f9fa;
  border-radius: 48rpx;
  padding: 16rpx 24rpx;
  position: relative;
}

.search-input {
  flex: 1;
  margin-left: 16rpx;
  font-size: 28rpx;
  color: #333;
}

.search-input::placeholder {
  color: #999;
}

.search-clear {
  margin-left: 16rpx;
  padding: 8rpx;
}

/* 动画效果 */
.navbar {
  transition: all 0.3s ease;
}

.navbar-back,
.navbar-icon,
.search-clear {
  transition: opacity 0.2s ease;
}

.navbar-back:active,
.navbar-icon:active,
.search-clear:active {
  opacity: 0.6;
}

/* 响应式适配 */
@media screen and (max-width: 375px) {
  .navbar-content {
    padding: 0 24rpx;
  }
  
  .navbar-left,
  .navbar-right {
    min-width: 100rpx;
  }
  
  .navbar-title {
    font-size: 32rpx;
  }
  
  .back-text,
  .navbar-text {
    font-size: 28rpx;
  }
}
</style>