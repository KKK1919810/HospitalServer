<template>
  <div class="code-generator">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>代码生成器</span>
          <el-button type="primary" @click="refreshTables">刷新表列表</el-button>
        </div>
      </template>
      
      <!-- 表格列表 -->
      <el-table 
        :data="tableList" 
        style="width: 100%"
        @selection-change="handleSelectionChange"
        v-loading="loading"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="tableName" label="表名" width="200" />
        <el-table-column prop="tableComment" label="表注释" width="200" />
        <el-table-column label="列数" width="100">
          <template #default="scope">
            {{ scope.row.columns ? scope.row.columns.length : 0 }}
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="openGenerateDialog(scope.row)"
            >
              生成代码
            </el-button>
            <el-button 
              type="info" 
              size="small" 
              @click="handlePreviewCode(scope.row)"
            >
              预览
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 批量操作 -->
      <div class="batch-actions" style="margin-top: 20px;">
        <el-button 
          type="success" 
          @click="batchGenerate"
          :disabled="selectedTables.length === 0"
        >
          批量生成 ({{ selectedTables.length }})
        </el-button>
      </div>
    </el-card>
    
    <!-- 代码生成配置对话框 -->
    <el-dialog 
      v-model="generateDialogVisible" 
      title="代码生成配置" 
      width="600px"
    >
      <el-form :model="generateForm" label-width="120px">
        <el-form-item label="表名">
          <el-input v-model="generateForm.tableName" disabled />
        </el-form-item>
        <el-form-item label="表注释">
          <el-input v-model="generateForm.tableComment" disabled />
        </el-form-item>
        <el-form-item label="类名">
          <el-input v-model="generateForm.className" />
        </el-form-item>
        <el-form-item label="包名">
          <el-input v-model="generateForm.packageName" />
        </el-form-item>
        <el-form-item label="模块名">
          <el-input v-model="generateForm.moduleName" />
        </el-form-item>
        <el-form-item label="作者">
          <el-input v-model="generateForm.author" />
        </el-form-item>
        
        <el-divider>生成选项</el-divider>
        
        <el-form-item label="生成内容">
          <el-checkbox-group v-model="generateOptions">
            <el-checkbox label="entity">Entity实体类</el-checkbox>
            <el-checkbox label="mapper">Mapper接口</el-checkbox>
            <el-checkbox label="mapperXml">Mapper XML</el-checkbox>
            <el-checkbox label="service">Service服务类</el-checkbox>
            <el-checkbox label="controller">Controller控制器</el-checkbox>
            <el-checkbox label="vue">Vue前端页面</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        
        <!-- Vue页面字段配置 -->
        <div v-if="generateOptions.includes('vue')">
          <el-divider>Vue页面字段配置</el-divider>
          
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="搜索字段">
                <div class="field-checkbox-container">
                  <el-checkbox-group v-model="selectedSearchFields">
                    <el-checkbox 
                      v-for="column in currentTableColumns" 
                      :key="column.javaFieldName"
                      :label="column.javaFieldName"
                      :disabled="column.isPrimaryKey"
                      class="field-checkbox"
                    >
                      {{ column.columnComment || column.javaFieldName }}
                    </el-checkbox>
                  </el-checkbox-group>
                </div>
              </el-form-item>
            </el-col>
            
            <el-col :span="12">
              <el-form-item label="显示字段">
                <div class="field-checkbox-container">
                  <el-checkbox-group v-model="selectedDisplayFields">
                    <el-checkbox 
                      v-for="column in currentTableColumns" 
                      :key="column.javaFieldName"
                      :label="column.javaFieldName"
                      class="field-checkbox"
                    >
                      {{ column.columnComment || column.javaFieldName }}
                    </el-checkbox>
                  </el-checkbox-group>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="图片字段">
                <div class="field-checkbox-container">
                  <el-checkbox-group v-model="selectedImageFields">
                    <el-checkbox 
                      v-for="column in currentTableColumns" 
                      :key="column.javaFieldName"
                      :label="column.javaFieldName"
                      :disabled="column.isPrimaryKey"
                      class="field-checkbox"
                    >
                      {{ column.columnComment || column.javaFieldName }}
                    </el-checkbox>
                  </el-checkbox-group>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
          
          <!-- 状态映射配置 -->
          <el-divider>状态映射配置</el-divider>
          <div v-for="(mapping, index) in statusMappings" :key="index" class="status-mapping-item">
            <el-row :gutter="10" style="margin-bottom: 10px; align-items: center;">
              <el-col :span="6">
                <el-select v-model="mapping.fieldName" placeholder="选择字段" clearable>
                  <el-option 
                    v-for="column in currentTableColumns" 
                    :key="column.javaFieldName"
                    :label="column.columnComment || column.javaFieldName"
                    :value="column.javaFieldName"
                  />
                </el-select>
              </el-col>
              <el-col :span="16">
                <el-input 
                  v-model="mapping.mappingConfig" 
                  placeholder="状态映射配置，格式：1-待支付,2-已支付,3-已取票"
                />
              </el-col>
              <el-col :span="2">
                <el-button 
                  type="danger" 
                  size="small" 
                  @click="removeStatusMapping(index)"
                  icon="Delete"
                />
              </el-col>
            </el-row>
          </div>
          <el-button 
            type="primary" 
            size="small" 
            @click="addStatusMapping"
            icon="Plus"
          >
            添加状态映射
          </el-button>
        </div>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="generateDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleGenerateCode">生成代码</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 代码预览对话框 -->
    <el-dialog 
      v-model="previewDialogVisible" 
      title="代码预览" 
      width="80%"
      top="5vh"
    >
      <el-tabs v-model="activeTab">
        <el-tab-pane label="Entity" name="entity">
          <pre><code>{{ previewCodeData.entity }}</code></pre>
        </el-tab-pane>
        <el-tab-pane label="Mapper" name="mapper">
          <pre><code>{{ previewCodeData.mapper }}</code></pre>
        </el-tab-pane>
        <el-tab-pane label="Service" name="service">
          <pre><code>{{ previewCodeData.service }}</code></pre>
        </el-tab-pane>
        <el-tab-pane label="Controller" name="controller">
          <pre><code>{{ previewCodeData.controller }}</code></pre>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTableList, generateCode, previewCode as previewCodeApi, batchGenerateCode, getTableInfo } from '../api/generator'

// 响应式数据
const loading = ref(false)
const tableList = ref([])
const selectedTables = ref([])
const generateDialogVisible = ref(false)
const previewDialogVisible = ref(false)
const activeTab = ref('entity')

// 生成配置表单
const generateForm = ref({
  tableName: '',
  tableComment: '',
  className: '',
  packageName: 'com.product',
  moduleName: '',
  author: ' '
})

// 生成选项
const generateOptions = ref(['entity', 'mapper', 'mapperXml', 'service', 'controller', 'vue'])

// 字段选择
const selectedSearchFields = ref([])
const selectedDisplayFields = ref([])
const selectedImageFields = ref([])
const currentTableColumns = ref([])

// 状态映射配置
const statusMappings = ref([])

// 预览代码数据
const previewCodeData = ref({
  entity: '',
  mapper: '',
  service: '',
  controller: ''
})

// 获取表列表
const getTableListData = async () => {
  loading.value = true
  try {
    const response = await getTableList()
    if (response.code === 200) {
      tableList.value = response.data
    } else {
      ElMessage.error(response.message || '获取表列表失败')
    }
  } catch (error) {
    ElMessage.error('获取表列表失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

// 刷新表列表
const refreshTables = () => {
  getTableListData()
}

// 处理表格选择变化
const handleSelectionChange = (selection) => {
  selectedTables.value = selection
}

// 打开生成对话框
const openGenerateDialog = async (table) => {
  generateForm.value = {
    tableName: table.tableName,
    tableComment: table.tableComment || '',
    className: toCamelCase(table.tableName, true),
    packageName: 'com.product',
    moduleName: toCamelCase(table.tableName, false),
    author: ' '
  }
  
  // 获取表的列信息
  try {
    const response = await getTableInfo(table.tableName)
    if (response.code === 200) {
      currentTableColumns.value = response.data.columns || []
      // 默认选择所有非主键字段作为搜索字段
      selectedSearchFields.value = currentTableColumns.value
        .filter(col => !col.isPrimaryKey)
        .map(col => col.javaFieldName)
      // 默认选择所有字段作为显示字段
      selectedDisplayFields.value = currentTableColumns.value
        .map(col => col.javaFieldName)
      // 初始化图片字段为空
      selectedImageFields.value = []
      // 初始化状态映射为空
      statusMappings.value = []
    }
  } catch (error) {
    console.error('获取表信息失败:', error)
    currentTableColumns.value = []
    selectedSearchFields.value = []
    selectedDisplayFields.value = []
    selectedImageFields.value = []
    statusMappings.value = []
  }
  
  generateDialogVisible.value = true
}

// 生成代码
const handleGenerateCode = async () => {
  try {
    const request = {
      ...generateForm.value,
      generateEntity: generateOptions.value.includes('entity'),
      generateMapper: generateOptions.value.includes('mapper'),
      generateMapperXml: generateOptions.value.includes('mapperXml'),
      generateService: generateOptions.value.includes('service'),
      generateController: generateOptions.value.includes('controller'),
      generateVue: generateOptions.value.includes('vue'),
      selectedSearchFields: selectedSearchFields.value,
      selectedDisplayFields: selectedDisplayFields.value,
      selectedImageFields: selectedImageFields.value,
      statusMappings: statusMappings.value
    }
    
    const response = await generateCode(request)
    if (response.code === 200) {
      ElMessage.success('代码生成成功')
      generateDialogVisible.value = false
    } else {
      ElMessage.error(response.message || '代码生成失败')
    }
  } catch (error) {
    ElMessage.error('代码生成失败: ' + error.message)
  }
}

// 预览代码
const handlePreviewCode = async (table) => {
  try {
    const request = {
      tableName: table.tableName,
      className: toCamelCase(table.tableName, true),
      packageName: 'com.product',
      generateEntity: true,
      generateMapper: true,
      generateService: true,
      generateController: true
    }
    
    const response = await previewCodeApi(request)
    if (response.code === 200) {
      // 解析预览代码
      previewCodeData.value.entity = response.data
      previewDialogVisible.value = true
    } else {
      ElMessage.error(response.message || '代码预览失败')
    }
  } catch (error) {
    ElMessage.error('代码预览失败: ' + error.message)
  }
}

// 批量生成
const batchGenerate = async () => {
  if (selectedTables.value.length === 0) {
    ElMessage.warning('请选择要生成的表')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要为选中的 ${selectedTables.value.length} 个表生成代码吗？`,
      '批量生成确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const tableNames = selectedTables.value.map(table => table.tableName)
    const response = await batchGenerateCode(tableNames)
    
    if (response.code === 200) {
      ElMessage.success(response.data)
    } else {
      ElMessage.error(response.message || '批量生成失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量生成失败: ' + error.message)
    }
  }
}

// 添加状态映射
const addStatusMapping = () => {
  statusMappings.value.push({
    fieldName: '',
    mappingConfig: ''
  })
}

// 删除状态映射
const removeStatusMapping = (index) => {
  statusMappings.value.splice(index, 1)
}

// 转换为驼峰命名
const toCamelCase = (str, firstUpper) => {
  if (!str) return str
  
  const result = str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase())
  
  if (firstUpper) {
    return result.charAt(0).toUpperCase() + result.slice(1)
  } else {
    return result.charAt(0).toLowerCase() + result.slice(1)
  }
}

// 组件挂载时获取表列表
onMounted(() => {
  getTableListData()
})
</script>

<style scoped>
.code-generator {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.batch-actions {
  text-align: left;
}

pre {
  background-color: #f5f5f5;
  padding: 15px;
  border-radius: 4px;
  overflow-x: auto;
  max-height: 500px;
}

code {
  font-family: 'Courier New', Courier, monospace;
  font-size: 14px;
  line-height: 1.5;
}

:deep(.el-dialog__body) {
  max-height: 70vh;
  overflow-y: auto;
}

.status-mapping-item {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 10px;
  background-color: #fafafa;
}

.field-checkbox-container {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 10px;
  background-color: #fafafa;
}

.field-checkbox {
  display: block !important;
  margin-bottom: 8px;
  white-space: nowrap;
}

.field-checkbox:last-child {
  margin-bottom: 0;
}

:deep(.el-checkbox) {
  margin-right: 0;
}

:deep(.el-checkbox__label) {
  font-size: 13px;
  padding-left: 8px;
}
</style>