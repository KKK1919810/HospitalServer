<template>
  <div class="doctor-schedule">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>我的排班</span>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="排班日期:">
          <el-date-picker 
            v-model="searchForm.scheduleDate" 
            type="date" 
            placeholder="请选择排班日期" 
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            clearable
          />
        </el-form-item>
        <el-form-item label="时段:">
          <el-select v-model="searchForm.timePeriod" placeholder="请选择时段" clearable style="width: 120px">
            <el-option label="上午" :value="1" />
            <el-option label="下午" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态:">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
            <el-option label="正常" :value="1" />
            <el-option label="停诊" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="scheduleDate" label="排班日期" width="120" />
        <el-table-column label="时段" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.timePeriod === 1 ? 'warning' : 'info'">
              {{ scope.row.timePeriod === 1 ? '上午' : '下午' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="100" />
        <el-table-column prop="endTime" label="结束时间" width="100" />
        <el-table-column prop="totalSlots" label="总号源数" width="100" />
        <el-table-column prop="availableSlots" label="可用号源数" width="120" />
        <el-table-column prop="slotDuration" label="号源时长(分钟)" width="120" />
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '正常' : '停诊' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="预约情况" width="120">
          <template #default="scope">
            <span>{{ scope.row.totalSlots - scope.row.availableSlots }}/{{ scope.row.totalSlots }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        style="margin-top: 20px; text-align: right"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { getDoctorScheduleList } from '@/api/doctorSchedule'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 响应式数据
const loading = ref(false)
const tableData = ref([])

// 搜索表单
const searchForm = reactive({
  scheduleDate: '',
  timePeriod: null,
  status: null
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 获取数据列表
const getList = async () => {
  loading.value = true
  try {
    const response = await getDoctorScheduleList({
      page: pagination.currentPage,
      size: pagination.pageSize,
      scheduleDate: searchForm.scheduleDate,
      timePeriod: searchForm.timePeriod,
      status: searchForm.status
    })
    console.log('排班数据',response)
    if (response.code == 200) {
      tableData.value = response.data.list || []
      pagination.total = response.data.total || 0
    } else {
      ElMessage.error(response.data.message || '获取排班数据失败')
    }
  } catch (error) {
    console.error('获取排班数据失败:', error)
    ElMessage.error('获取排班数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const search = () => {
  pagination.currentPage = 1
  getList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.scheduleDate = ''
  searchForm.timePeriod = null
  searchForm.status = null
  pagination.currentPage = 1
  getList()
}

// 分页大小改变
const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  getList()
}

// 当前页改变
const handleCurrentChange = (page) => {
  pagination.currentPage = page
  getList()
}

// 组件挂载时获取数据
onMounted(() => {
  getList()
})
</script>

<style scoped>
.doctor-schedule {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 16px;
}

.search-form {
  margin-bottom: 20px;
}

.search-form .el-form-item {
  margin-bottom: 15px;
}
</style>