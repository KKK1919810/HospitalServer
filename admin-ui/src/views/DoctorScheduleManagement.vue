<template>
  <div class="doctorSchedule-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>管理</span>
          <el-button type="primary" @click="openAddDialog">新增</el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="医生姓名:">
          <el-input v-model="searchForm.doctorName" placeholder="请输入医生姓名" />
        </el-form-item>
        <el-form-item label="科室名称:">
          <el-input v-model="searchForm.departmentName" placeholder="请输入科室名称" />
        </el-form-item>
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
        <el-form-item>
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="排班ID" />
        <el-table-column prop="doctorName" label="医生姓名" />
          <el-table-column prop="departmentName" label="所在科室" />
        <el-table-column prop="scheduleDate" label="排班日期" />
        <el-table-column label="时段">
          <template #default="scope">
            <el-tag :type="scope.row.timePeriod === 1 ? 'warning' : 'info'">
              {{ getStatusText(scope.row.timePeriod, '1-上午,2-下午') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" />
        <el-table-column prop="endTime" label="结束时间" />
        <el-table-column prop="totalSlots" label="总号源数" />
        <el-table-column prop="availableSlots" label="可用号源数" />
        <el-table-column prop="slotDuration" label="每个号源时长（分钟）" />
        <el-table-column label="状态">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ getStatusText(scope.row.status, '0-停诊,1-正常') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteRecord(scope.row)">删除</el-button>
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

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="科室:" prop="departmentId">
          <el-select v-model="form.departmentId" placeholder="请选择科室" style="width: 100%" @change="onDepartmentChange">
            <el-option 
              v-for="dept in departmentList" 
              :key="dept.id" 
              :label="dept.name" 
              :value="dept.id" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="医生:" prop="doctorId">
          <el-select v-model="form.doctorId" placeholder="请先选择科室" style="width: 100%" :disabled="!form.departmentId">
            <el-option 
              v-for="doctor in doctorList" 
              :key="doctor.doctorId" 
              :label="doctor.doctorName" 
              :value="doctor.doctorId" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="排班日期:" prop="scheduleDate">
          <el-date-picker 
            v-model="form.scheduleDate" 
            type="date" 
            placeholder="请选择排班日期" 
            style="width: 100%"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="时段" prop="timePeriod">
          <el-select v-model="form.timePeriod" placeholder="请选择时段：1-上午，2-下午" style="width: 100%">
            <el-option label="上午" :value="1" />
            <el-option label="下午" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始时间:" prop="startTime">
          <el-time-picker 
            v-model="form.startTime" 
            placeholder="请选择开始时间" 
            style="width: 100%"
            format="HH:mm"
            value-format="HH:mm"
          />
        </el-form-item>
        <el-form-item label="结束时间:" prop="endTime">
          <el-time-picker 
            v-model="form.endTime" 
            placeholder="请选择结束时间" 
            style="width: 100%"
            format="HH:mm"
            value-format="HH:mm"
          />
        </el-form-item>
        <el-form-item label="总号源数:" prop="totalSlots">
          <el-input-number v-model="form.totalSlots" placeholder="请输入总号源数" />
        </el-form-item>
        <el-form-item label="可用号源数:" prop="availableSlots">
          <el-input-number v-model="form.availableSlots" placeholder="请输入可用号源数" />
        </el-form-item>
        <el-form-item label="号源时长:" prop="slotDuration">
          <el-input-number v-model="form.slotDuration" placeholder="请输入每个号源时长" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="停诊" :value="0" />
            <el-option label="正常" :value="1" />
          </el-select>
        </el-form-item>
        
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete, ZoomIn } from '@element-plus/icons-vue'
import { getDoctorScheduleVOList, getDoctorScheduleVOById, addDoctorSchedule, updateDoctorSchedule, deleteDoctorSchedule, getDoctorsByDepartmentId } from '@/api/doctorSchedule'
import { getDepartmentAll } from '@/api/department'

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const formRef = ref()

// 搜索表单
const searchForm = reactive({
  doctorName: '',
  departmentName: '',
  scheduleDate: '',
})

// 表单数据
const form = reactive({
  id: 0,
  departmentId: null,
  doctorId: null,
  scheduleDate: '',
  timePeriod: 0,
  startTime: '',
  endTime: '',
  totalSlots: 0,
  availableSlots: 0,
  slotDuration: 0,
  status: 0,
  createTime: null,
  updateTime: null,
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 科室和医生数据
const departmentList = ref([])
const doctorList = ref([])

// 表单验证规则
const rules = reactive({
  departmentId: [{ required: true, message: '请选择科室', trigger: 'change' }],
  doctorId: [{ required: true, message: '请选择医生', trigger: 'change' }],
  scheduleDate: [{ required: true, message: '请输入排班日期', trigger: 'blur' }],
  timePeriod: [{ required: true, message: '请输入时段：1-上午，2-下午', trigger: 'blur' }],
  startTime: [{ required: true, message: '请输入开始时间', trigger: 'blur' }],
  endTime: [{ required: true, message: '请输入结束时间', trigger: 'blur' }],
  totalSlots: [{ required: true, message: '请输入总号源数', trigger: 'blur' }],
  availableSlots: [{ required: true, message: '请输入可用号源数', trigger: 'blur' }],
  slotDuration: [{ required: true, message: '请输入每个号源时长（分钟）', trigger: 'blur' }],
  status: [{ required: true, message: '请输入状态：0-停诊，1-正常', trigger: 'blur' }],
  createTime: [{ required: true, message: '请输入创建时间', trigger: 'blur' }],
  updateTime: [{ required: true, message: '请输入更新时间', trigger: 'blur' }],
})

// 获取数据列表
const getList = async () => {
  loading.value = true
  try {
    const response = await getDoctorScheduleVOList({
      page: pagination.currentPage,
      size: pagination.pageSize,
      doctorName: searchForm.doctorName,
      departmentName: searchForm.departmentName,
      scheduleDate: searchForm.scheduleDate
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
  searchForm.doctorName = ''
  searchForm.departmentName = ''
  searchForm.scheduleDate = ''
  search()
}

// 打开新增对话框
const openAddDialog = () => {
  dialogTitle.value = '新增'
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (row) => {
  dialogTitle.value = '编辑'
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  form.id = 0
  form.departmentId = null
  form.doctorId = null
  form.scheduleDate = ''
  form.timePeriod = 0
  form.startTime = ''
  form.endTime = ''
  form.totalSlots = 0
  form.availableSlots = 0
  form.slotDuration = 0
  form.status = 0
  form.createTime = null
  form.updateTime = null
  doctorList.value = []
}

// 科室变化处理
const onDepartmentChange = async (departmentId) => {
  form.doctorId = null
  doctorList.value = []
  if (departmentId) {
    try {
      const response = await getDoctorsByDepartmentId(departmentId)
      if (response.code === 200) {
        doctorList.value = response.data
      }
    } catch (error) {
      ElMessage.error('获取医生列表失败')
    }
  }
}

// 获取科室列表
const getDepartments = async () => {
  try {
    const response = await getDepartmentAll()
    console.log('科室列表响应:', response)
    if (response.code === 200) {
      departmentList.value = response.data
      console.log('科室列表数据:', departmentList.value)
    }
  } catch (error) {
    console.error('获取科室列表错误:', error)
    ElMessage.error('获取科室列表失败')
  }
}

// 初始化
const init = () => {
  getList()
  getDepartments()
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    if (isEdit.value) {
      await updateDoctorSchedule(form)
      ElMessage.success('更新成功')
    } else {
      await addDoctorSchedule(form)
      ElMessage.success('新增成功')
    }
    
    dialogVisible.value = false
    getList()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 删除记录
const deleteRecord = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除这条记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteDoctorSchedule(row.id)
    ElMessage.success('删除成功')
    getList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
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
  init()
})
</script>

<style scoped>
.doctorSchedule-management {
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