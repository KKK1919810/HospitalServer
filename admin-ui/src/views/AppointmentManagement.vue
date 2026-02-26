<template>
  <div class="appointment-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>预约管理</span>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="预约单号:">
          <el-input v-model="searchForm.appointmentNo" placeholder="请输入预约单号" />
        </el-form-item>
        <el-form-item label="就诊人姓名:">
          <el-input v-model="searchForm.patientName" placeholder="请输入就诊人姓名" />
        </el-form-item>
        <el-form-item label="就诊人手机号:">
          <el-input v-model="searchForm.patientPhone" placeholder="请输入就诊人手机号" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="预约ID" />
        <el-table-column prop="appointmentNo" label="预约单号" />
        <el-table-column prop="patientName" label="就诊人姓名" />
        <el-table-column prop="patientPhone" label="就诊人手机号" />
        <el-table-column prop="doctorName" label="医生姓名" />
        <el-table-column prop="departmentName" label="科室名称" />
        <el-table-column prop="appointmentDate" label="预约日期" />
        <el-table-column prop="appointmentTime" label="预约时间" />
        <el-table-column prop="registrationFee" label="挂号费" />
        <el-table-column label="状态">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status, '1-待就诊,2-已就诊,3-已取消,4-已退费') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button type="primary" size="small" @click="viewDetail(scope.row)">查看详情</el-button>
          </template>
        </el-table-column>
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

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="预约详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="预约ID">{{ detailData.id }}</el-descriptions-item>
        <el-descriptions-item label="预约单号">{{ detailData.appointmentNo }}</el-descriptions-item>
        <el-descriptions-item label="就诊人姓名">{{ detailData.patientName }}</el-descriptions-item>
        <el-descriptions-item label="就诊人身份证">{{ detailData.patientIdCard }}</el-descriptions-item>
        <el-descriptions-item label="就诊人手机号">{{ detailData.patientPhone }}</el-descriptions-item>
        <el-descriptions-item label="医生姓名">{{ detailData.doctorName }}</el-descriptions-item>
        <el-descriptions-item label="科室名称">{{ detailData.departmentName }}</el-descriptions-item>
        <el-descriptions-item label="预约日期">{{ detailData.appointmentDate }}</el-descriptions-item>
        <el-descriptions-item label="预约时间">{{ detailData.appointmentTime }}</el-descriptions-item>
        <el-descriptions-item label="挂号费">{{ detailData.registrationFee }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(detailData.status)">
            {{ getStatusText(detailData.status, '1-待就诊,2-已就诊,3-已取消,4-已退费') }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="取消原因" :span="2">{{ detailData.cancelReason || '无' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDateTime(detailData.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDateTime(detailData.updateTime) }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { getAppointmentVOList, getAppointmentVOById } from '@/api/appointment'

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const detailDialogVisible = ref(false)
const detailData = ref({})

// 搜索表单
const searchForm = reactive({
  appointmentNo: '',
  patientName: '',
  patientPhone: '',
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
    const response = await getAppointmentVOList({
      page: pagination.currentPage,
      size: pagination.pageSize,
      ...searchForm
    })
    if (response.code === 200) {
      tableData.value = response.data.list
      pagination.total = response.data.total
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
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
  searchForm.appointmentNo = ''
  searchForm.patientName = ''
  searchForm.patientPhone = ''
  search()
}

// 查看详情
const viewDetail = async (row) => {
  try {
    const response = await getAppointmentVOById(row.id)
    if (response.code === 200) {
      detailData.value = response.data
      detailDialogVisible.value = true
    } else {
      ElMessage.error(response.message || '获取详情失败')
    }
  } catch (error) {
    console.error('获取详情失败:', error)
    ElMessage.error('获取详情失败')
  }
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  getList()
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  getList()
}

// 获取状态文本
const getStatusText = (value, mappingConfig) => {
  if (!value || !mappingConfig) return value
  const mappings = mappingConfig.split(',')
  for (const mapping of mappings) {
    const [key, text] = mapping.split('-')
    if (key && text && key.trim() === String(value)) {
      return text.trim()
    }
  }
  return value
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  switch (status) {
    case 1:
      return 'warning' // 待就诊
    case 2:
      return 'success' // 已就诊
    case 3:
      return 'info' // 已取消
    case 4:
      return 'danger' // 已退费
    default:
      return ''
  }
}

// 时间格式化函数
const formatDateTime = (dateTime) => {
  if (!dateTime) return ''
  const date = new Date(dateTime)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const seconds = String(date.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

// 组件挂载时获取数据
onMounted(() => {
  getList()
})
</script>

<style scoped>
.appointment-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.field-selector .el-checkbox {
  display: block;
  margin-bottom: 8px;
}

.search-form {
  margin-bottom: 20px;
}

.image-upload-container {
  display: flex;
  align-items: center;
  gap: 20px;
}

.uploaded-image {
  position: relative;
  width: 160px;
  height: 160px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.uploaded-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
  cursor: pointer;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  opacity: 0;
  transition: opacity 0.3s;
}

.uploaded-image:hover .image-overlay {
  opacity: 1;
}

.overlay-icon {
  color: white;
  font-size: 40px;
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.overlay-icon:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.image-uploader {
  width: 160px;
  height: 160px;
}

.upload-area {
  width: 160px;
  height: 160px;
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: border-color 0.3s;
  padding: 20px;
  box-sizing: border-box;
}

.upload-area:hover {
  border-color: #409eff;
}

.upload-icon {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #8c939d;
}

.upload-text {
  margin-top: auto;
  font-size: 14px;
  color: #606266;
  text-align: center;
  line-height: 1.4;
}
</style>