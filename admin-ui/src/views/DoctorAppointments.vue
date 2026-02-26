<template>
  <div class="doctor-appointments">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>我的预约</span>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="预约日期:">
          <el-date-picker 
            v-model="searchForm.appointmentDate" 
            type="date" 
            placeholder="请选择预约日期" 
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            clearable
          />
        </el-form-item>
        <el-form-item label="就诊人姓名:">
          <el-input v-model="searchForm.patientName" placeholder="请输入就诊人姓名" clearable />
        </el-form-item>
        <el-form-item label="预约状态:">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
            <el-option label="待就诊" :value="1" />
            <el-option label="已就诊" :value="2" />
            <el-option label="已取消" :value="3" />
            <el-option label="已退费" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="appointmentNo" label="预约单号" width="180" />
        <el-table-column prop="patientName" label="就诊人姓名" width="120" />
        <el-table-column prop="patientPhone" label="就诊人手机号" width="130" />
        <el-table-column prop="appointmentDate" label="预约日期" width="120" />
        <el-table-column prop="appointmentTime" label="预约时间" width="120" />
        <el-table-column prop="registrationFee" label="挂号费" width="100">
          <template #default="scope">
            ¥{{ scope.row.registrationFee }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="预约时间" width="180" />
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary" size="small" @click="viewDetail(scope.row)">查看详情</el-button>
            <el-button 
              v-if="scope.row.status === 1" 
              type="success" 
              size="small" 
              @click="completeAppointment(scope.row)"
            >
              就诊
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
    <el-dialog v-model="detailDialogVisible" title="预约详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="预约单号">{{ detailData.appointmentNo }}</el-descriptions-item>
        <el-descriptions-item label="就诊人姓名">{{ detailData.patientName }}</el-descriptions-item>
        <el-descriptions-item label="就诊人身份证">{{ detailData.patientIdCard }}</el-descriptions-item>
        <el-descriptions-item label="就诊人手机号">{{ detailData.patientPhone }}</el-descriptions-item>
        <el-descriptions-item label="预约日期">{{ detailData.appointmentDate }}</el-descriptions-item>
        <el-descriptions-item label="预约时间">{{ detailData.appointmentTime }}</el-descriptions-item>
        <el-descriptions-item label="挂号费">¥{{ detailData.registrationFee }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(detailData.status)">
            {{ getStatusText(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="取消原因" :span="2">{{ detailData.cancelReason || '无' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailData.createTime }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ detailData.updateTime }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 就诊确认对话框 -->
    <el-dialog v-model="completeDialogVisible" title="确认就诊" width="400px">
      <p>确认将预约单号 <strong>{{ currentAppointment.appointmentNo }}</strong> 的状态修改为已就诊吗？</p>
      <p>就诊人：{{ currentAppointment.patientName }}</p>
      <p>预约时间：{{ currentAppointment.appointmentDate }} {{ currentAppointment.appointmentTime }}</p>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="completeDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmComplete" :loading="completeLoading">确认就诊</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getDoctorAppointments, getDoctorAppointmentById, completeDoctorAppointment } from '@/api/appointment'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const detailDialogVisible = ref(false)
const detailData = ref({})
const completeDialogVisible = ref(false)
const currentAppointment = ref({})
const completeLoading = ref(false)

// 搜索表单
const searchForm = reactive({
  appointmentDate: '',
  patientName: '',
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
    const response = await getDoctorAppointments({
      page: pagination.currentPage,
      size: pagination.pageSize,
      appointmentDate: searchForm.appointmentDate,
      patientName: searchForm.patientName,
      status: searchForm.status
    })
    console.log('医生预约数据',response)
    if (response.code == 200) {
      tableData.value = response.data.list || []
      pagination.total = response.data.total || 0
    } else {
      ElMessage.error(response.data.message || '获取预约数据失败')
    }
  } catch (error) {
    console.error('获取预约数据失败:', error)
    ElMessage.error('获取预约数据失败')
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
  searchForm.appointmentDate = ''
  searchForm.patientName = ''
  searchForm.status = null
  pagination.currentPage = 1
  getList()
}

// 查看详情
const viewDetail = async (row) => {
  try {
    const response = await getDoctorAppointmentById(row.id)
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

// 完成就诊
const completeAppointment = (row) => {
  currentAppointment.value = row
  completeDialogVisible.value = true
}

// 确认完成就诊
const confirmComplete = async () => {
  completeLoading.value = true
  try {
    const response = await completeDoctorAppointment(currentAppointment.value.id)
    if (response.code == 200) {
      ElMessage.success('就诊状态更新成功')
      completeDialogVisible.value = false
      getList() // 刷新列表
    } else {
      ElMessage.error(response.data.message || '更新就诊状态失败')
    }
  } catch (error) {
    console.error('更新就诊状态失败:', error)
    ElMessage.error('更新就诊状态失败')
  } finally {
    completeLoading.value = false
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
    1: '待就诊',
    2: '已就诊',
    3: '已取消',
    4: '已退费'
  }
  return statusMap[status] || '未知'
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const typeMap = {
    1: 'warning',
    2: 'success',
    3: 'danger',
    4: 'info'
  }
  return typeMap[status] || 'info'
}

// 组件挂载时获取数据
onMounted(() => {
  getList()
})
</script>

<style scoped>
.doctor-appointments {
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