<template>
  <div class="doctor-profile">
    <el-card class="profile-card">
      <template #header>
        <div class="card-header">
          <span>个人信息</span>
        </div>
      </template>
      
      <el-tabs v-model="activeTab" class="profile-tabs">
        <!-- 基本信息 -->
        <el-tab-pane label="基本信息" name="info">
          <el-form 
            :model="profileForm" 
            :rules="profileRules" 
            ref="profileFormRef" 
            label-width="120px"
            style="max-width: 600px;"
          >
            <el-form-item label="头像">
              <div style="display:flex; align-items:center; gap:16px;">
                <el-image v-if="profileForm.avatar" :src="profileForm.avatar" style="width: 100px; height: 100px" fit="cover" />
                <el-upload
                  action="/upload"
                  :show-file-list="false"
                  :on-success="handleAvatarUploadSuccess"
                  :before-upload="beforeUpload"
                >
                  <el-button>上传头像</el-button>
                </el-upload>
                <el-button v-if="profileForm.avatar" type="danger" @click="profileForm.avatar = ''">移除头像</el-button>
              </div>
            </el-form-item>
            <el-form-item label="真实姓名" prop="realName">
              <el-input v-model="profileForm.realName" placeholder="请输入真实姓名" />
            </el-form-item>
            <el-form-item label="用户名" prop="username">
              <el-input v-model="profileForm.username" placeholder="请输入用户名" />
            </el-form-item>
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
            </el-form-item>
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveProfile" :loading="profileSaving">保存修改</el-button>
              <el-button @click="resetProfileForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <!-- 修改密码 -->
        <el-tab-pane label="修改密码" name="password">
          <el-form 
            :model="passwordForm" 
            :rules="passwordRules" 
            ref="passwordFormRef" 
            label-width="120px"
            style="max-width: 500px;"
          >
            <el-form-item label="当前密码" prop="oldPassword">
              <el-input 
                v-model="passwordForm.oldPassword" 
                type="password" 
                placeholder="请输入当前密码"
                show-password
              />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input 
                v-model="passwordForm.newPassword" 
                type="password" 
                placeholder="请输入新密码"
                show-password
              />
            </el-form-item>
            <el-form-item label="确认新密码" prop="confirmPassword">
              <el-input 
                v-model="passwordForm.confirmPassword" 
                type="password" 
                placeholder="请再次输入新密码"
                show-password
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="changePassword" :loading="passwordLoading">
                修改密码
              </el-button>
              <el-button @click="resetPasswordForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getDoctorProfile } from '@/api/doctor'
import { changeDoctorPassword } from '@/api/doctors'
import { updateDoctorProfile } from '@/api/doctor'

const userStore = useUserStore()
const activeTab = ref('info')
const passwordLoading = ref(false)
const passwordFormRef = ref()
const profileFormRef = ref()

// 医生信息
const doctorInfo = reactive({
  realName: '',
  username: '',
  phone: '',
  email: '',
  avatar: ''
})

// 基本信息编辑表单
const profileForm = reactive({
  realName: '',
  username: '',
  phone: '',
  email: '',
  avatar: ''
})

const profileSaving = ref(false)

// 基本信息表单规则
const profileRules = {
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  phone: [{ required: false, message: '请输入手机号', trigger: 'blur' }],
  email: [{ required: false, message: '请输入邮箱', trigger: 'blur' }]
}

// 修改密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 密码验证规则
const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 获取性别文本
const getGenderText = (gender) => {
  const genderMap = {
    0: '未知',
    1: '男',
    2: '女'
  }
  return genderMap[gender] || '未知'
}

// 获取医生信息
const getDoctorInfo = async () => {
  try {
    const response = await getDoctorProfile()
    if (response.code === 200) {
      const data = response.data || {}
      doctorInfo.realName = data.realName || ''
      doctorInfo.username = data.username || ''
      doctorInfo.phone = data.phone || ''
      doctorInfo.email = data.email || ''
      doctorInfo.avatar = data.avatar || ''
      // 初始化编辑表单
      Object.assign(profileForm, doctorInfo)
    } else {
      ElMessage.error(response.message || '获取医生信息失败')
    }
  } catch (error) {
    console.error('获取医生信息失败:', error)
    ElMessage.error('获取医生信息失败')
  }
}

// 保存基本信息
const saveProfile = async () => {
  if (!profileFormRef.value) return
  try {
    await profileFormRef.value.validate()
    profileSaving.value = true
    const response = await updateDoctorProfile(profileForm)
    if (response.code === 200) {
      ElMessage.success('个人信息已保存')
      // 同步展示信息
      Object.assign(doctorInfo, profileForm)
    } else {
      ElMessage.error(response.message || '保存失败')
    }
  } catch (error) {
    console.error('保存个人信息失败:', error)
    ElMessage.error('保存个人信息失败')
  } finally {
    profileSaving.value = false
  }
}

// 重置基本信息表单
const resetProfileForm = () => {
  Object.assign(profileForm, doctorInfo)
  if (profileFormRef.value) {
    profileFormRef.value.clearValidate()
  }
}

// 头像上传成功
const handleAvatarUploadSuccess = (response) => {
  if (response && response.code === 200) {
    profileForm.avatar = response.data
    ElMessage.success('头像上传成功')
  } else {
    ElMessage.error('头像上传失败')
  }
}

// 图片上传前验证
const beforeUpload = (file) => {
  const isValidType = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/gif'
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isValidType) {
    ElMessage.error('上传图片只能是 JPG/PNG/GIF 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('上传图片大小不能超过 2MB!')
  }
  return isValidType && isLt2M
}

// 修改密码
const changePassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    passwordLoading.value = true
    
    const response = await changeDoctorPassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    
    if (response.code === 200) {
      ElMessage.success('密码修改成功')
      resetPasswordForm()
    } else {
      ElMessage.error(response.message || '密码修改失败')
    }
  } catch (error) {
    console.error('修改密码失败:', error)
    ElMessage.error('修改密码失败')
  } finally {
    passwordLoading.value = false
  }
}

// 重置密码表单
const resetPasswordForm = () => {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  if (passwordFormRef.value) {
    passwordFormRef.value.clearValidate()
  }
}

// 组件挂载时获取数据
onMounted(() => {
  getDoctorInfo()
})
</script>

<style scoped>
.doctor-profile {
  padding: 20px;
}

.profile-card {
  max-width: 1000px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
  font-size: 16px;
}

.profile-tabs {
  margin-top: 20px;
}

:deep(.el-descriptions__label) {
  font-weight: bold;
}

:deep(.el-tab-pane) {
  padding: 20px 0;
}
</style>