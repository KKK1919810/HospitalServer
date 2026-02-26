<template>
  <div class="consultation-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>管理</span>
  
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="问诊单号:">
          <el-input v-model="searchForm.consultationNo" placeholder="请输入问诊单号" />
        </el-form-item>
        <el-form-item label="患者姓名:">
          <el-input v-model="searchForm.patientName" placeholder="请输入患者姓名" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="问诊ID" />
        <el-table-column prop="consultationNo" label="问诊单号" />
        <el-table-column prop="doctorName" label="医生姓名" />
        <el-table-column prop="patientName" label="患者姓名" />
        <el-table-column prop="title" label="问诊标题" />
        <el-table-column prop="description" label="病情描述" />
        <el-table-column prop="consultationFee" label="问诊费用" />
        <el-table-column label="状态">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status, '1-待回复,2-已回复,3-已关闭') }}
            </el-tag>
           
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="openDetailDialog(row)">查看详情</el-button>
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
    <el-dialog v-model="dialogVisible" title="问诊详情" width="800px">
      <div class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="问诊单号">{{ detailData.consultationNo }}</el-descriptions-item>
          <el-descriptions-item label="患者姓名">{{ detailData.patientName }}</el-descriptions-item>
          <el-descriptions-item label="用户名">{{ detailData.userName || '暂无' }}</el-descriptions-item>
          <el-descriptions-item label="医生姓名">{{ detailData.doctorName || '暂无' }}</el-descriptions-item>
          <el-descriptions-item label="患者年龄">{{ detailData.patientAge }}</el-descriptions-item>
          <el-descriptions-item label="患者性别">{{ detailData.patientGender === 1 ? '男' : '女' }}</el-descriptions-item>
          <el-descriptions-item label="问诊费用">{{ detailData.consultationFee }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(detailData.status)">{{ getStatusText(detailData.status, '1-待回复,2-已回复,3-已关闭') }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ formatDateTime(detailData.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="医生回复时间" :span="2">{{ formatDateTime(detailData.replyTime) }}</el-descriptions-item>
        </el-descriptions>
        
        <div class="consultation-content">
          <h4>问诊标题</h4>
          <p>{{ detailData.title }}</p>
          
          <h4>病情描述</h4>
          <div class="description-content">
            <p>{{ detailData.description }}</p>
            <div v-if="detailData.images" class="images-preview">
              <img :src="detailData.images" alt="相关图片" class="detail-image" />
            </div>
          </div>
          
          <h4>医生回复</h4>
          <div class="reply-content">
            <p v-if="detailData.replyContent">{{ detailData.replyContent }}</p>
            <p v-else class="no-reply">暂无回复</p>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { getConsultationVOList, getConsultationVOById } from '@/api/consultation'

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const dialogVisible = ref(false)
const detailData = ref({})

// 搜索表单
const searchForm = reactive({
  consultationNo: '',
  patientName: '',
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
    const response = await getConsultationVOList({
      page: pagination.currentPage,
      size: pagination.pageSize,
      consultationNo: searchForm.consultationNo,
      patientName: searchForm.patientName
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
  searchForm.consultationNo = ''
  searchForm.patientName = ''
  search()
}

// 打开详情对话框
const openDetailDialog = async (row) => {
  try {
    const response = await getConsultationVOById(row.id)
    if (response.code === 200) {
      detailData.value = response.data
      dialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取详情失败')
  }
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  switch (status) {
    case 1:
      return 'warning' // 待回复
    case 2:
      return 'success' // 已回复
    case 3:
      return 'info' // 已关闭
    default:
      return ''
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
.consultation-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.detail-content {
  max-height: 600px;
  overflow-y: auto;
}

.consultation-content {
  margin-top: 20px;
}

.consultation-content h4 {
  margin: 20px 0 10px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
}

.consultation-content p {
  margin: 0 0 10px 0;
  color: #606266;
  line-height: 1.6;
}

.description-content {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  border-left: 4px solid #409eff;
}

.reply-content {
  background: #f0f9ff;
  padding: 15px;
  border-radius: 8px;
  border-left: 4px solid #67c23a;
}

.no-reply {
  color: #909399;
  font-style: italic;
}

.images-preview {
  margin-top: 10px;
}

.detail-image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>