<template>
  <div class="users-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>管理</span>
          <el-button type="primary" @click="openAddDialog">新增</el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="用户名:">
          <el-input v-model="searchForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="手机号:">
          <el-input v-model="searchForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="真实姓名:">
          <el-input v-model="searchForm.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="用户ID" />
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="password" label="密码（加密）" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column prop="realName" label="真实姓名" />
        <el-table-column prop="idCard" label="身份证号" />
        <el-table-column label="性别">
          <template #default="scope">
            <span>{{ getStatusText(scope.row.gender, '0-未知,1-男,2-女') }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="birthDate" label="出生日期" />
        <el-table-column label="头像URL" width="120">
          <template #default="scope">
            <el-image v-if="scope.row.avatar" :src="scope.row.avatar" style="width: 80px; height: 80px" fit="cover" />
            <span v-else>暂无图片</span>
          </template>
        </el-table-column>
        <el-table-column label="状态">
          <template #default="scope">
            <span>{{ getStatusText(scope.row.status, '0-禁用,1-正常') }}</span>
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
        <el-form-item label="用户名:" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码:" prop="password">
          <el-input v-model="form.password" placeholder="请输入密码" type="password" show-password />
        </el-form-item>
        <el-form-item label="手机号:" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="真实姓名:" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="身份证号:" prop="idCard">
          <el-input v-model="form.idCard" placeholder="请输入身份证号" />
        </el-form-item>
        <el-form-item label="性别:" prop="gender">
          <el-select v-model="form.gender" placeholder="请选择性别：0-未知，1-男，2-女" style="width: 100%">
            <el-option label="未知" :value="0" />
            <el-option label="男" :value="1" />
            <el-option label="女" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="出生日期:" prop="birthDate">
          <el-input v-model="form.birthDate" placeholder="请输入出生日期" />
        </el-form-item>
        <el-form-item label="头像URL:" prop="avatar">
          <div class="image-upload-container">
            <!-- 已上传的图片 -->
            <div v-if="form.avatar" class="uploaded-image">
              <img :src="form.avatar" class="uploaded-preview" />
              <div class="image-overlay">
                <el-icon class="overlay-icon view-icon"><ZoomIn /></el-icon>
                <el-icon class="overlay-icon delete-icon" @click="form.avatar = ''"><Delete /></el-icon>
              </div>
            </div>
            
            <!-- 上传区域 -->
            <el-upload
              class="image-uploader"
              action="/upload"
              :show-file-list="false"
              :on-success="(response) => handleUploadSuccess(response, 'avatar')"
              :before-upload="beforeUpload"
            >
              <div class="upload-area">
                <el-icon class="upload-icon"><Plus /></el-icon>
                <div class="upload-text">支持jpg、png格式，建议尺寸300x400，不超过2MB</div>
              </div>
            </el-upload>
          </div>
        </el-form-item>
       
        <el-form-item label="状态:" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态：" style="width: 100%">
            <el-option label="禁用" :value="0" />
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
import { getUsersList, addUsers, updateUsers, deleteUsers } from '@/api/users'

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const formRef = ref()

// 搜索表单
const searchForm = reactive({
  username: '',
  phone: '',
  realName: '',
  gender: null,
})

// 表单数据
const form = reactive({
  id: 0,
  username: '',
  password: '',
  phone: '',
  realName: '',
  idCard: '',
  gender: 0,
  birthDate: '',
  avatar: '',
  openid: '',
  unionid: '',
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

// 表单验证规则
const rules = reactive({
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '密码不能为空', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }],
  status: [{ required: true, message: '请输入状态：0-禁用，1-正常', trigger: 'blur' }],
  createTime: [{ required: true, message: '请输入创建时间', trigger: 'blur' }],
  updateTime: [{ required: true, message: '请输入更新时间', trigger: 'blur' }],
})

// 获取数据列表
const getList = async () => {
  loading.value = true
  try {
    const response = await getUsersList({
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
  searchForm.username = ''
  searchForm.phone = ''
  searchForm.realName = ''
  searchForm.gender = null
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
  // 规范类型，确保下拉框显示正确的标签
  form.gender = typeof form.gender === 'string' ? Number(form.gender) : form.gender
  form.status = typeof form.status === 'string' ? Number(form.status) : form.status
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  form.id = 0
  form.username = ''
  form.password = ''
  form.phone = ''
  form.realName = ''
  form.idCard = ''
  form.gender = 0
  form.birthDate = ''
  form.avatar = ''
  form.openid = ''
  form.unionid = ''
  form.status = 0
  form.createTime = null
  form.updateTime = null
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  try {
    // 新增用户必须填写密码
    if (!isEdit.value && (!form.password || !String(form.password).trim())) {
      ElMessage.error('新增用户必须填写密码')
      return
    }
    await formRef.value.validate()
    
    if (isEdit.value) {
      await updateUsers(form)
      ElMessage.success('更新成功')
    } else {
      await addUsers(form)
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
    
    await deleteUsers(row.id)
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

// 图片上传成功回调
const handleUploadSuccess = (response, fieldName) => {
  if (response.code === 200) {
    form[fieldName] = response.data
    ElMessage.success('图片上传成功')
  } else {
    ElMessage.error('图片上传失败')
  }
}

// 图片上传前验证
const beforeUpload = (file) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/gif'
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isJPG) {
    ElMessage.error('上传图片只能是 JPG/PNG/GIF 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('上传图片大小不能超过 2MB!')
  }
  return isJPG && isLt2M
}

// 获取状态文本
const getStatusText = (value, mappingConfig) => {
  if (value === null || value === undefined || !mappingConfig) return value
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
.users-management {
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