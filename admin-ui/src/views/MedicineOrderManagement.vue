<template>
  <div class="medicineOrder-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>管理</span>
          <!-- 移除新增按钮 -->
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="订单号:">
          <el-input v-model="searchForm.orderNo" placeholder="请输入订单号" />
        </el-form-item>
        <el-form-item label="状态">
          <el-input v-model="searchForm.status" placeholder="请输入状态：" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="订单ID" />
        <el-table-column prop="orderNo" label="订单号" />
        <el-table-column prop="receiverName" label="收货人姓名" />
        <el-table-column prop="receiverPhone" label="收货人电话" />
        <el-table-column prop="receiverAddress" label="收货地址" />
        <el-table-column prop="totalAmount" label="订单总金额" />
        <el-table-column prop="actualAmount" label="实付金额" />
        <el-table-column label="状态">
          <template #default="scope">
            <span>{{ getStatusText(scope.row.status, '1-待付款,2-待发货,3-待收货,4-已完成,5-已评价') }}</span>
          </template>
        </el-table-column>
        <el-table-column label="付款时间">
          <template #default="scope">
            <span>{{ formatDateTime(scope.row.paymentTime) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" align="center">
          <template #default="scope">
            <el-button type="info" size="small" @click="viewDetails(scope.row)">查看详情</el-button>
            <el-button 
              v-if="scope.row.status === 2" 
              type="success" 
              size="small" 
              @click="shipOrder(scope.row.id)"
            >
              发货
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

    <!-- 订单详情对话框 -->
    <el-dialog title="订单详情" v-model="detailDialogVisible" width="800px">
      <div v-if="orderDetail">
        <!-- 订单基本信息 -->
        <el-card class="detail-card">
          <template #header>
            <span>订单基本信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单号">{{ orderDetail.orderNo }}</el-descriptions-item>
            <el-descriptions-item label="用户名称">{{ orderDetail.userName }}</el-descriptions-item>
            <el-descriptions-item label="收货人姓名">{{ orderDetail.receiverName }}</el-descriptions-item>
            <el-descriptions-item label="收货人电话">{{ orderDetail.receiverPhone }}</el-descriptions-item>
            <el-descriptions-item label="收货地址" :span="2">{{ orderDetail.receiverAddress }}</el-descriptions-item>
            <el-descriptions-item label="订单总金额">¥{{ orderDetail.totalAmount }}</el-descriptions-item>
            <el-descriptions-item label="实付金额">¥{{ orderDetail.actualAmount }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(orderDetail.status)">{{ getStatusText(orderDetail.status, '1-待付款,2-待发货,3-待收货,4-已完成,5-已评价') }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="付款时间">{{ formatDateTime(orderDetail.paymentTime) }}</el-descriptions-item>
            <el-descriptions-item label="发货时间">{{ formatDateTime(orderDetail.shippingTime) }}</el-descriptions-item>
            <el-descriptions-item label="收货时间">{{ formatDateTime(orderDetail.deliveryTime) }}</el-descriptions-item>
            <el-descriptions-item label="取消原因" v-if="orderDetail.cancelReason">{{ orderDetail.cancelReason }}</el-descriptions-item>
            <el-descriptions-item label="备注" v-if="orderDetail.remark">{{ orderDetail.remark }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDateTime(orderDetail.createTime) }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ formatDateTime(orderDetail.updateTime) }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
        
        <!-- 订单明细 -->
        <el-card class="detail-card">
          <template #header>
            <div class="card-header">
              <span>订单明细</span>
            </div>
          </template>
          <el-table :data="orderItems" border style="width: 100%">
            <el-table-column prop="medicineName" label="药品名称" width="200"/>
            <el-table-column prop="medicineCode" label="药品编码" width="120"/>
            <el-table-column prop="specification" label="规格" width="150"/>
            <el-table-column prop="unit" label="单位" width="80"/>
            <el-table-column prop="price" label="单价" width="100">
              <template #default="scope">
                ¥{{ scope.row.price }}
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="80"/>
            <el-table-column prop="totalPrice" label="小计" width="100">
              <template #default="scope">
                ¥{{ scope.row.totalPrice }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete, ZoomIn } from '@element-plus/icons-vue'
import { getMedicineOrderList, getMedicineOrderById, getMedicineOrderItems, shipMedicineOrder } from '@/api/medicineOrder'

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const detailDialogVisible = ref(false)
const orderDetail = ref(null)
const orderItems = ref([])

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  status: null,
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
    const response = await getMedicineOrderList({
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
  searchForm.orderNo = ''
  searchForm.status = null
  search()
}

// 查看详情
const viewDetails = async (row) => {
  try {
    // 获取订单详情
    const orderResponse = await getMedicineOrderById(row.id)
    orderDetail.value = orderResponse.data
    
    // 获取订单明细
    const itemsResponse = await getMedicineOrderItems(row.id)
    orderItems.value = itemsResponse.data || []
    
    detailDialogVisible.value = true
  } catch (error) {
    console.error('获取详情失败:', error)
    ElMessage.error('获取详情失败')
  }
}

// 发货
const shipOrder = async (id) => {
  try {
    await ElMessageBox.confirm('确定要发货吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await shipMedicineOrder(id)
     ElMessage.success('发货成功')
     getList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('发货失败:', error)
      ElMessage.error('发货失败')
    }
  }
}

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
     '待付款': 'warning',
     '待发货': 'info',
     '待收货': 'primary',
     '已完成': 'success',
     '已取消': 'danger'
   }
  return statusMap[status] || 'info'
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
.medicineOrder-management {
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

.detail-card {
  margin-bottom: 20px;
}

.detail-card .el-descriptions {
  margin-top: 10px;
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