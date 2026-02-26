<template>
  <view class="medicine-container">
    <navbar title="药品查询" :show-back="true" @back="goBack"></navbar>
    
    <view class="content">
      <!-- 搜索栏 -->
      <view class="search-section">
        <view class="search-bar">
          <input 
            class="search-input" 
            type="text" 
            placeholder="请输入药品名称或症状" 
            v-model="searchKeyword"
            @input="onSearchInput"
            @confirm="searchMedicine"
          />
          <button class="search-btn" @click="searchMedicine">
            <text class="search-icon">🔍</text>
          </button>
        </view>
        
        <!-- 快速筛选 -->
        <view class="filter-tags">
          <view 
            v-for="(tag, index) in filterTags" 
            :key="index"
            class="filter-tag"
            :class="{ active: selectedTags.includes(tag.value) }"
            @click="toggleTag(tag.value)"
          >
            {{ tag.label }}
          </view>
        </view>
      </view>
      
      <!-- 药品分类 -->
      <view class="category-section" v-if="!searchKeyword && medicineList.length === 0">
        <text class="section-title">药品分类</text>
        <view class="category-grid">
          <view 
            v-for="(category, index) in medicineCategories" 
            :key="index"
            class="category-item"
            @click="selectCategory(category)"
          >
            <view class="category-icon">{{ category.icon }}</view>
            <text class="category-name">{{ category.name }}</text>
          </view>
        </view>
      </view>
      
      <!-- 药品列表 -->
      <view class="medicine-list" v-if="medicineList.length > 0">
        <text class="section-title">搜索结果 ({{ totalCount }})</text>
        <view 
          v-for="medicine in medicineList" 
          :key="medicine.id"
          class="medicine-item"
          @click="viewMedicineDetail(medicine)"
        >
          <image class="medicine-image" :src="getImgUrl(medicine.image, '/static/default-medicine.png')" mode="aspectFill"></image>
          <view class="medicine-info">
            <text class="medicine-name">{{ medicine.name }}</text>
            <text class="medicine-spec">{{ medicine.specification }}</text>
            <text class="medicine-manufacturer">{{ medicine.manufacturer }}</text>
            <view class="medicine-tags">
              <text class="tag" v-if="medicine.isPrescription">处方药</text>
              <text class="tag otc" v-else>非处方药</text>
              <text class="tag category">{{ medicine.categoryName }}</text>
            </view>
            <view class="price-section">
              <text class="price">¥{{ medicine.price }}</text>
              <text class="unit">/ {{ medicine.unit }}</text>
            </view>
          </view>
          <view class="medicine-actions">
            <button class="btn btn-detail" @click.stop="viewMedicineDetail(medicine)">详情</button>
            <button 
              class="btn btn-consult" 
              @click.stop="consultMedicine(medicine)"
              v-if="medicine.isPrescription"
            >
              咨询
            </button>
          </view>
        </view>
      </view>
      
      <!-- 热门药品推荐 -->
      <view class="recommend-section" v-if="!searchKeyword && medicineList.length === 0">
        <text class="section-title">热门药品</text>
        <view class="recommend-list">
          <view 
            v-for="medicine in recommendMedicines" 
            :key="medicine.id"
            class="recommend-item"
            @click="viewMedicineDetail(medicine)"
          >
            <image class="recommend-image" :src="getImgUrl(medicine.image, '/static/default-medicine.png')" mode="aspectFill"></image>
            <text class="recommend-name">{{ medicine.name }}</text>
            <text class="recommend-price">¥{{ medicine.price }}</text>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view class="empty-state" v-if="searchKeyword && medicineList.length === 0 && !loading">
        <image class="empty-icon" src="/static/empty-medicine.png" mode="aspectFit"></image>
        <text class="empty-text">未找到相关药品</text>
        <text class="empty-tip">请尝试其他关键词或联系医生咨询</text>
      </view>
    </view>
    
    <!-- 加载更多 -->
    <view class="load-more" v-if="hasMore && medicineList.length > 0">
      <text class="load-text" v-if="!loading">上拉加载更多</text>
      <text class="load-text" v-else>加载中...</text>
    </view>
    
    <!-- 加载中 -->
    <view class="loading-overlay" v-if="loading && medicineList.length === 0">
      <text class="loading-text">搜索中...</text>
    </view>
  </view>
</template>

<script>
import { medicineAPI } from '@/utils/api.js'
import { showToast, debounce, getImgUrl } from '@/utils/utils.js'
import navbar from '@/components/common/navbar.vue'

export default {
  components: {
    navbar
  },
  
  data() {
    return {
      searchKeyword: '',
      selectedTags: [],
      medicineList: [],
      recommendMedicines: [],
      loading: false,
      hasMore: true,
      page: 1,
      pageSize: 10,
      totalCount: 0,
      
      filterTags: [
        { label: '处方药', value: 'prescription' },
        { label: '非处方药', value: 'otc' },
        { label: '中成药', value: 'chinese' },
        { label: '西药', value: 'western' },
        { label: '外用药', value: 'external' }
      ],
      
      medicineCategories: [
        { name: '感冒发热', icon: '🤒', value: 'cold' },
        { name: '消化系统', icon: '🍽️', value: 'digestive' },
        { name: '心血管', icon: '❤️', value: 'cardiovascular' },
        { name: '呼吸系统', icon: '🫁', value: 'respiratory' },
        { name: '皮肤用药', icon: '🧴', value: 'dermatology' },
        { name: '妇科用药', icon: '👩', value: 'gynecology' },
        { name: '儿科用药', icon: '👶', value: 'pediatrics' },
        { name: '维生素', icon: '💊', value: 'vitamin' }
      ]
    }
  },
  
  onLoad(options) {
    if (options.keyword) {
      this.searchKeyword = options.keyword
      this.searchMedicine()
    } else {
      this.loadRecommendMedicines()
    }
  },
  
  onReachBottom() {
    if (this.hasMore && !this.loading && this.medicineList.length > 0) {
      this.loadMore()
    }
  },
  
  methods: {
    getImgUrl,
    
    goBack() {
      uni.navigateBack()
    },
    
    onSearchInput: debounce(function() {
      if (this.searchKeyword.trim()) {
        this.searchMedicine()
      } else {
        this.medicineList = []
        this.loadRecommendMedicines()
      }
    }, 500),
    
    toggleTag(tagValue) {
      const index = this.selectedTags.indexOf(tagValue)
      if (index > -1) {
        this.selectedTags.splice(index, 1)
      } else {
        this.selectedTags.push(tagValue)
      }
      
      if (this.searchKeyword.trim() || this.selectedTags.length > 0) {
        this.searchMedicine()
      }
    },
    
    selectCategory(category) {
      this.searchKeyword = ''
      this.selectedTags = []
      this.searchMedicineByCategory(category.value)
    },
    
    async searchMedicine(isLoadMore = false) {
      if (this.loading) return
      
      this.loading = true
      
      try {
        const params = {
          keyword: this.searchKeyword.trim(),
          tags: this.selectedTags,
          page: isLoadMore ? this.page : 1,
          pageSize: this.pageSize
        }
        
        const result = await medicineAPI.search(params)
        
        if (result.code === 200) {
          const newList = result.data.list || []
          
          if (isLoadMore) {
            this.medicineList = [...this.medicineList, ...newList]
          } else {
            this.medicineList = newList
            this.page = 1
          }
          
          this.totalCount = result.data.total || 0
          this.hasMore = newList.length === this.pageSize
          
          if (isLoadMore) {
            this.page++
          }
        } else {
          showToast(result.message || '搜索失败')
        }
      } catch (error) {
        console.error('搜索药品失败:', error)
        showToast('搜索失败，请重试')
      } finally {
        this.loading = false
      }
    },
    
    async searchMedicineByCategory(category) {
      this.loading = true
      
      try {
        const result = await medicineAPI.getByCategory(category)
        
        if (result.code === 200) {
          this.medicineList = result.data.list || []
          this.totalCount = result.data.total || 0
          this.hasMore = false
        } else {
          showToast(result.message || '加载失败')
        }
      } catch (error) {
        console.error('加载分类药品失败:', error)
        showToast('加载失败，请重试')
      } finally {
        this.loading = false
      }
    },
    
    async loadRecommendMedicines() {
      try {
        const result = await medicineAPI.getRecommend()
        
        if (result.code === 200) {
          this.recommendMedicines = result.data.list || []
        }
      } catch (error) {
        console.error('加载推荐药品失败:', error)
      }
    },
    
    loadMore() {
      this.searchMedicine(true)
    },
    
    viewMedicineDetail(medicine) {
      uni.navigateTo({
        url: `/pages/medicine-detail/medicine-detail?id=${medicine.id}`
      })
    },
    
    consultMedicine(medicine) {
      uni.navigateTo({
        url: `/pages/consultation/consultation?medicineId=${medicine.id}&medicineName=${medicine.name}`
      })
    }
  }
}
</script>

<style scoped>
.medicine-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.content {
  padding: 20rpx;
}

.search-section {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.1);
}

.search-bar {
  display: flex;
  align-items: center;
  background: #f8f9fa;
  border-radius: 25rpx;
  padding: 10rpx 20rpx;
  margin-bottom: 25rpx;
}

.search-input {
  flex: 1;
  font-size: 28rpx;
  color: #333;
  background: transparent;
  border: none;
  outline: none;
}

.search-btn {
  background: #007aff;
  border: none;
  border-radius: 20rpx;
  padding: 10rpx 15rpx;
  margin-left: 10rpx;
}

.search-icon {
  font-size: 24rpx;
  color: white;
}

.filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.filter-tag {
  padding: 10rpx 20rpx;
  background: #f8f9fa;
  border-radius: 20rpx;
  font-size: 24rpx;
  color: #666;
  border: 1rpx solid #e0e0e0;
}

.filter-tag.active {
  background: #007aff;
  color: white;
  border-color: #007aff;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 25rpx;
  display: block;
}

.category-section {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.1);
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 25rpx;
}

.category-item {
  text-align: center;
  padding: 25rpx 10rpx;
  border-radius: 12rpx;
  background: #f8f9fa;
}

.category-icon {
  font-size: 40rpx;
  margin-bottom: 10rpx;
  display: block;
}

.category-name {
  font-size: 24rpx;
  color: #333;
  display: block;
}

.medicine-list {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.1);
}

.medicine-item {
  display: flex;
  padding: 25rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.medicine-item:last-child {
  border-bottom: none;
}

.medicine-image {
  width: 120rpx;
  height: 120rpx;
  border-radius: 12rpx;
  margin-right: 25rpx;
}

.medicine-info {
  flex: 1;
}

.medicine-name {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.medicine-spec {
  font-size: 24rpx;
  color: #666;
  display: block;
  margin-bottom: 5rpx;
}

.medicine-manufacturer {
  font-size: 22rpx;
  color: #999;
  display: block;
  margin-bottom: 15rpx;
}

.medicine-tags {
  display: flex;
  gap: 10rpx;
  margin-bottom: 15rpx;
}

.tag {
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  font-size: 20rpx;
  background: #ff6b35;
  color: white;
}

.tag.otc {
  background: #28a745;
}

.tag.category {
  background: #6c757d;
}

.price-section {
  display: flex;
  align-items: baseline;
}

.price {
  font-size: 28rpx;
  font-weight: bold;
  color: #ff6b35;
}

.unit {
  font-size: 22rpx;
  color: #999;
  margin-left: 5rpx;
}

.medicine-actions {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  justify-content: center;
}

.btn {
  padding: 12rpx 20rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  border: none;
  min-width: 100rpx;
  text-align: center;
}

.btn-detail {
  background: #f8f9fa;
  color: #666;
  border: 1rpx solid #e0e0e0;
}

.btn-consult {
  background: #007aff;
  color: white;
}

.recommend-section {
  background: white;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.1);
}

.recommend-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.recommend-item {
  text-align: center;
  padding: 20rpx;
  border-radius: 12rpx;
  background: #f8f9fa;
}

.recommend-image {
  width: 80rpx;
  height: 80rpx;
  border-radius: 8rpx;
  margin-bottom: 10rpx;
}

.recommend-name {
  font-size: 24rpx;
  color: #333;
  display: block;
  margin-bottom: 5rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommend-price {
  font-size: 22rpx;
  color: #ff6b35;
  font-weight: bold;
  display: block;
}

.empty-state {
  text-align: center;
  padding: 100rpx 50rpx;
}

.empty-icon {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
  display: block;
  margin-bottom: 15rpx;
}

.empty-tip {
  font-size: 24rpx;
  color: #ccc;
  display: block;
}

.load-more {
  text-align: center;
  padding: 30rpx;
}

.load-text {
  font-size: 26rpx;
  color: #999;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-text {
  background: white;
  padding: 30rpx 50rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #333;
}
</style>