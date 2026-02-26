<template>
  <div class="doctor-consultations">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>我的问诊</span>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="问诊单号:">
          <el-input v-model="searchForm.consultationNo" placeholder="请输入问诊单号" clearable />
        </el-form-item>
        <el-form-item label="患者姓名:">
          <el-input v-model="searchForm.patientName" placeholder="请输入患者姓名" clearable />
        </el-form-item>
        <el-form-item label="问诊状态:">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
            <el-option label="待回复" :value="1" />
            <el-option label="已回复" :value="2" />
            <el-option label="已关闭" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="consultationNo" label="问诊单号" width="180" />
        <el-table-column prop="patientName" label="患者姓名" width="120" />
        <el-table-column prop="title" label="问诊标题" width="200" show-overflow-tooltip />
        <el-table-column prop="consultationFee" label="问诊费用" width="100">
          <template #default="scope">
            ¥{{ scope.row.consultationFee }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary" size="small" @click="viewDetail(scope.row)">查看详情</el-button>
            <el-button 
              v-if="scope.row.status === 1" 
              type="success" 
              size="small" 
              @click="openReplyDialog(scope.row)"
            >
              回复
            </el-button>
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
    <el-dialog v-model="detailDialogVisible" title="问诊详情" width="800px">
      <div class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="问诊单号">{{ detailData.consultationNo }}</el-descriptions-item>
          <el-descriptions-item label="患者姓名">{{ detailData.patientName }}</el-descriptions-item>
          <el-descriptions-item label="患者年龄">{{ detailData.patientAge }}</el-descriptions-item>
          <el-descriptions-item label="患者性别">{{ detailData.patientGender === 1 ? '男' : '女' }}</el-descriptions-item>
          <el-descriptions-item label="问诊费用">¥{{ detailData.consultationFee }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(detailData.status)">{{ getStatusText(detailData.status) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ formatDateTime(detailData.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="回复时间" :span="2">{{ formatDateTime(detailData.replyTime) || '暂未回复' }}</el-descriptions-item>
        </el-descriptions>
        
        <div class="consultation-content">
          <h4>问诊标题</h4>
          <p>{{ detailData.title }}</p>
          
          <h4>病情描述</h4>
          <div class="description-content">
            <p>{{ detailData.description }}</p>
            <div v-if="detailData.images" class="images-preview">
              <div v-for="(image, index) in parseImages(detailData.images)" :key="index" class="image-item">
                <img :src="image" :alt="`相关图片${index + 1}`" class="detail-image" @click="previewImage(image)" />
              </div>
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
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button 
            v-if="detailData.status === 1" 
            type="primary" 
            @click="openReplyDialog(detailData)"
          >
            回复
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 回复对话框 -->
    <el-dialog v-model="replyDialogVisible" title="回复问诊" width="600px">
      <div class="reply-form">
        <div class="consultation-info">
          <h4>问诊信息</h4>
          <p><strong>患者：</strong>{{ currentConsultation.patientName }}</p>
          <p><strong>标题：</strong>{{ currentConsultation.title }}</p>
          <p><strong>描述：</strong>{{ currentConsultation.description }}</p>
        </div>
        
        <el-form :model="replyForm" :rules="replyRules" ref="replyFormRef" label-width="80px">
          <el-form-item label="回复内容" prop="content">
            <el-input 
              v-model="replyForm.content" 
              type="textarea" 
              :rows="6" 
              placeholder="请输入回复内容"
              maxlength="1000"
              show-word-limit
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="replyDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitReply" :loading="replyLoading">提交回复</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { getDoctorConsultationList, getDoctorConsultationById, replyDoctorConsultation } from '@/api/consultation'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const detailDialogVisible = ref(false)
const detailData = ref({})
const replyDialogVisible = ref(false)
const currentConsultation = ref({})
const replyLoading = ref(false)
const replyFormRef = ref()

// 搜索表单
const searchForm = reactive({
  consultationNo: '',
  patientName: '',
  status: null
})

// 回复表单
const replyForm = reactive({
  content: ''
})

// 回复表单验证规则
const replyRules = {
  content: [
    { required: true, message: '请输入回复内容', trigger: 'blur' },
    { min: 10, message: '回复内容至少10个字符', trigger: 'blur' }
  ]
}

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
    const response = await getDoctorConsultationList({
      page: pagination.currentPage,
      size: pagination.pageSize,
      consultationNo: searchForm.consultationNo,
      patientName: searchForm.patientName,
      status: searchForm.status
    })
    if (response.code == 200) {
      tableData.value = response.data.list || []
      pagination.total = response.data.total || 0
    } else {
      ElMessage.error(response.data.message || '获取问诊数据失败')
    }
  } catch (error) {
    console.error('获取问诊数据失败:', error)
    ElMessage.error('获取问诊数据失败')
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
  searchForm.status = null
  pagination.currentPage = 1
  getList()
}

// 查看详情
const viewDetail = async (row) => {
  try {
    const response = await getDoctorConsultationById(row.id)
    if (response.code == 200) {
      detailData.value = response.data
      detailDialogVisible.value = true
    } else {
      ElMessage.error(response.data.message || '获取详情失败')
    }
  } catch (error) {
    console.error('获取详情失败:', error)
    ElMessage.error('获取详情失败')
  }
}

// 打开回复对话框
const openReplyDialog = (row) => {
  currentConsultation.value = row
  replyForm.content = ''
  replyDialogVisible.value = true
  detailDialogVisible.value = false
}

// 提交回复
const submitReply = async () => {
  if (!replyFormRef.value) return
  
  try {
    await replyFormRef.value.validate()
    
    replyLoading.value = true
    const response = await replyDoctorConsultation(currentConsultation.value.id, {
      content: replyForm.content
    })
    
    if (response.code == 200) {
      ElMessage.success('回复成功')
      replyDialogVisible.value = false
      getList() // 刷新列表
    } else {
      ElMessage.error(response.data.message || '回复失败')
    }
  } catch (error) {
    console.error('回复失败:', error)
    ElMessage.error('回复失败')
  } finally {
    replyLoading.value = false
  }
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

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    1: '待回复',
    2: '已回复',
    3: '已关闭'
  }
  return statusMap[status] || '未知'
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const typeMap = {
    1: 'warning',
    2: 'success',
    3: 'info'
  }
  return typeMap[status] || 'info'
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

// 解析图片数组
const parseImages = (images) => {
  if (!images) return []
  
  // 如果是字符串，尝试解析为JSON数组
  if (typeof images === 'string') {
    try {
      const parsed = JSON.parse(images)
      return Array.isArray(parsed) ? parsed : [images]
    } catch (e) {
      // 如果解析失败，当作单个图片URL处理
      return [images]
    }
  }
  
  // 如果已经是数组，直接返回
  if (Array.isArray(images)) {
    return images
  }
  
  // 其他情况返回空数组
  return []
}

// 预览图片
const previewImage = (imageUrl) => {
  // 创建一个新窗口来预览图片
  const newWindow = window.open('', '_blank')
  newWindow.document.write(`
    <html>
      <head>
        <title>图片预览</title>
        <style>
          body { margin: 0; padding: 20px; background: #000; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
          img { max-width: 90%; max-height: 90%; object-fit: contain; border-radius: 8px; }
        </style>
      </head>
      <body>
        <img src="${imageUrl}" alt="图片预览" />
      </body>
    </html>
  `)
}

// 组件挂载时获取数据
onMounted(() => {
  getList()
})
</script>

<style scoped>
.doctor-consultations {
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
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.image-item {
  position: relative;
  display: inline-block;
}

.detail-image {
  max-width: 150px;
  max-height: 150px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  object-fit: cover;
}

.detail-image:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.reply-form {
  margin-bottom: 20px;
}

.consultation-info {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.consultation-info h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
}

.consultation-info p {
  margin: 5px 0;
  color: #606266;
  line-height: 1.6;
}
</style>