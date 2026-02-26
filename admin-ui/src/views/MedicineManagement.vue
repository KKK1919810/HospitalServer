<template>
  <div class="medicine-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>管理</span>
          <el-button type="primary" @click="openAddDialog">新增</el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="searchForm" :inline="true" class="search-form">
        <el-form-item label="药品名称:">
          <el-input v-model="searchForm.name" placeholder="请输入药品名称" />
        </el-form-item>
        <el-form-item label="药品编码:">
          <el-input v-model="searchForm.code" placeholder="请输入药品编码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 数据表格 -->
      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="药品ID" />
        <el-table-column prop="name" label="药品名称" />
        <el-table-column prop="code" label="药品编码" />
        <el-table-column prop="categoryId" label="分类ID" />
        <el-table-column prop="specification" label="规格" />
        <el-table-column prop="unit" label="单位" />
        <el-table-column prop="manufacturer" label="生产厂家" />
        <el-table-column prop="price" label="价格" />
        <el-table-column prop="stock" label="库存数量" />
        <el-table-column prop="description" label="药品描述" />
        <el-table-column prop="usage" label="用法用量" />
        <el-table-column prop="contraindication" label="禁忌" />
        <el-table-column prop="sideEffects" label="不良反应" />
        <el-table-column label="药品图片" width="120">
          <template #default="scope">
            <el-image v-if="getImageUrl(scope.row.images)" :src="getImageUrl(scope.row.images)" style="width: 80px; height: 80px" fit="cover" />
            <span v-else>暂无图片</span>
          </template>
        </el-table-column>
        <el-table-column label="是否处方药">
          <template #default="scope">
            <el-tag :type="scope.row.isPrescription === 1 ? 'warning' : 'info'">
              {{ getStatusText(scope.row.isPrescription, '0-非处方药,1-处方药') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ getStatusText(scope.row.status, '0-下架,1-上架') }}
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
        <el-form-item label="药品名称:" prop="name">
          <el-input v-model="form.name" placeholder="请输入药品名称" />
        </el-form-item>
        <el-form-item label="药品编码:" prop="code">
          <el-input v-model="form.code" placeholder="请输入药品编码" />
        </el-form-item>
        <el-form-item label="分类ID:" prop="categoryId">
          <el-input-number v-model="form.categoryId" placeholder="请输入分类ID" />
        </el-form-item>
        <el-form-item label="规格:" prop="specification">
          <el-input v-model="form.specification" placeholder="请输入规格" />
        </el-form-item>
        <el-form-item label="单位:" prop="unit">
          <el-input v-model="form.unit" placeholder="请输入单位" />
        </el-form-item>
        <el-form-item label="生产厂家:" prop="manufacturer">
          <el-input v-model="form.manufacturer" placeholder="请输入生产厂家" />
        </el-form-item>
        <el-form-item label="价格:" prop="price">
          <el-input v-model="form.price" placeholder="请输入价格" />
        </el-form-item>
        <el-form-item label="库存数量:" prop="stock">
          <el-input-number v-model="form.stock" placeholder="请输入库存数量" />
        </el-form-item>
        <el-form-item label="药品描述:" prop="description">
          <el-input v-model="form.description" placeholder="请输入药品描述" />
        </el-form-item>
        <el-form-item label="用法用量:" prop="usage">
          <el-input v-model="form.usage" placeholder="请输入用法用量" />
        </el-form-item>
        <el-form-item label="禁忌:" prop="contraindication">
          <el-input v-model="form.contraindication" placeholder="请输入禁忌" />
        </el-form-item>
        <el-form-item label="不良反应:" prop="sideEffects">
          <el-input v-model="form.sideEffects" placeholder="请输入不良反应" />
        </el-form-item>
        <el-form-item label="药品图片（JSON数组）:" prop="images">
          <div class="image-upload-container">
            <!-- 已上传的图片 -->
            <div v-if="getImageUrl(form.images)" class="uploaded-image">
              <img :src="getImageUrl(form.images)" class="uploaded-preview" />
              <div class="image-overlay">
                <el-icon class="overlay-icon view-icon"><ZoomIn /></el-icon>
                <el-icon class="overlay-icon delete-icon" @click="form.images = null"><Delete /></el-icon>
              </div>
            </div>
            
            <!-- 上传区域 -->
            <el-upload
              class="image-uploader"
              action="/upload"
              :show-file-list="false"
              :on-success="(response) => handleUploadSuccess(response, 'images')"
              :before-upload="beforeUpload"
            >
              <div class="upload-area">
                <el-icon class="upload-icon"><Plus /></el-icon>
                <div class="upload-text">支持jpg、png格式，建议尺寸300x400，不超过2MB</div>
              </div>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label="是否处方药:" prop="isPrescription">
          <el-select v-model="form.isPrescription" placeholder="请选择是否处方药：" style="width: 100%">
            <el-option label="非处方药" :value="0" />
            <el-option label="处方药" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态:" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态：" style="width: 100%">
            <el-option label="下架" :value="0" />
            <el-option label="上架" :value="1" />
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
import { getMedicineList, addMedicine, updateMedicine, deleteMedicine } from '@/api/medicine'

// 响应式数据
const loading = ref(false)
const tableData = ref([])
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const formRef = ref()

// 搜索表单
const searchForm = reactive({
  name: '',
  code: '',
})

// 表单数据
const form = reactive({
  id: 0,
  name: '',
  code: '',
  categoryId: 0,
  specification: '',
  unit: '',
  manufacturer: '',
  price: '',
  stock: 0,
  description: '',
  usage: '',
  contraindication: '',
  sideEffects: '',
  images: '',
  isPrescription: 0,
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
  name: [{ required: true, message: '请输入药品名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入药品编码', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请输入分类ID', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
  isPrescription: [{ required: true, message: '请输入是否处方药', trigger: 'blur' }],
  status: [{ required: true, message: '请输入状态', trigger: 'blur' }],

})

// 获取数据列表
const getList = async () => {
  loading.value = true
  try {
    const response = await getMedicineList({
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
  searchForm.name = ''
  searchForm.code = ''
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
  form.name = ''
  form.code = ''
  form.categoryId = 0
  form.specification = ''
  form.unit = ''
  form.manufacturer = ''
  form.price = ''
  form.stock = 0
  form.description = ''
  form.usage = ''
  form.contraindication = ''
  form.sideEffects = ''
  form.images = null
  form.isPrescription = 0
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
    await formRef.value.validate()
    
    if (isEdit.value) {
      await updateMedicine(form)
      ElMessage.success('更新成功')
    } else {
      await addMedicine(form)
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
    
    await deleteMedicine(row.id)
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
    // 对于images字段，需要将URL包装成JSON数组格式
    if (fieldName === 'images') {
      form[fieldName] = JSON.stringify([response.data])
    } else {
      form[fieldName] = response.data
    }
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

// 获取图片URL（解析JSON格式）
const getImageUrl = (images) => {
  if (!images) return null
  try {
    const imageArray = JSON.parse(images)
    return Array.isArray(imageArray) && imageArray.length > 0 ? imageArray[0] : null
  } catch (error) {
    // 如果解析失败，可能是旧格式的字符串，直接返回
    return typeof images === 'string' ? images : null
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
.medicine-management {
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