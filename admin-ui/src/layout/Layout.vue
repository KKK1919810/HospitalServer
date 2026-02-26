<template>
  <el-container class="layout-container">
    <el-aside width="250px" class="sidebar">
      <div class="logo">
        <h2>医院管理系统</h2>
      </div>
      
      <!-- 管理员导航 -->
      <el-menu
        v-if="userStore.isAdmin"
        :default-active="$route.path"
        router
        background-color="#8B4513"
        text-color="#fff"
        active-text-color="#FFA500"
      >
        <el-menu-item index="/">
          <el-icon><Histogram /></el-icon>
          <span>系统首页</span>
        </el-menu-item>
        <el-menu-item index="/users">
          <el-icon><User /></el-icon>
          <span>患者管理</span>
        </el-menu-item>

              <el-menu-item index="/doctors">
          <el-icon><Avatar /></el-icon>
          <span>医生管理</span>
        </el-menu-item>

              <el-menu-item index="/doctor">
          <el-icon><UserFilled /></el-icon>
          <span>医生信息管理</span>
        </el-menu-item>

              <el-menu-item index="/department">
          <el-icon><OfficeBuilding /></el-icon>
          <span>科室管理</span>
        </el-menu-item>

              <el-menu-item index="/medicineCategory">
          <el-icon><Menu /></el-icon>
          <span>药品分类管理</span>
        </el-menu-item>

              <el-menu-item index="/medicine">
          <el-icon><FirstAidKit /></el-icon>
          <span>药品管理</span>
        </el-menu-item>

              <el-menu-item index="/appointment">
          <el-icon><Calendar /></el-icon>
          <span>预约管理</span>
        </el-menu-item>

              <el-menu-item index="/consultation">
          <el-icon><ChatLineRound /></el-icon>
          <span>问诊管理</span>
        </el-menu-item>

              <el-menu-item index="/doctorSchedule">
          <el-icon><Clock /></el-icon>
          <span>医生排班管理</span>
        </el-menu-item>

              <el-menu-item index="/medicineOrder">
          <el-icon><ShoppingBag /></el-icon>
          <span>药品订单管理</span>
        </el-menu-item>

              <el-menu-item index="/article">
          <el-icon><Document /></el-icon>
          <span>文章管理</span>
        </el-menu-item>

      </el-menu>
      
      <!-- 医生导航 -->
      <el-menu
        v-if="userStore.isDoctor"
        :default-active="$route.path"
        router
        background-color="#8B4513"
        text-color="#fff"
        active-text-color="#FFA500"
      >
        <el-menu-item index="/doctor/dashboard">
          <el-icon><Histogram /></el-icon>
          <span>医生工作台</span>
        </el-menu-item>
        <el-menu-item index="/doctor/schedule">
          <el-icon><Clock /></el-icon>
          <span>我的排班</span>
        </el-menu-item>
        <el-menu-item index="/doctor/appointments">
          <el-icon><Calendar /></el-icon>
          <span>我的预约</span>
        </el-menu-item>
        <el-menu-item index="/doctor/consultations">
          <el-icon><ChatLineRound /></el-icon>
          <span>我的问诊</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ getCurrentPageTitle() }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              {{ userStore.userInfo?.username }}
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-if="userStore.isDoctor" command="profile">个人信息</el-dropdown-item>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import {
  Histogram,
  Setting,
  List,
  Menu,
  Goods,
  Present,
  Tickets,
  Picture,
  Bell,
  Money,
  Wallet,
  ChatDotRound,
  User,
  UserFilled,
  Document,
  Shop,
  ArrowDown,
  TrendCharts,
  ShoppingCart,
  Avatar,
  Tools,
  OfficeBuilding,
  FirstAidKit,
  Calendar,
  ChatLineRound,
  Clock,
  ShoppingBag
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const getCurrentPageTitle = () => {
  const routeMap = {
    '/': '系统首页',
    '/generator': '代码生成器',
    '/users': '患者管理',
    '/doctors': '医生管理',
    '/doctor': '医生信息管理',
    '/department': '科室管理',
    '/medicineCategory': '药品分类管理',
    '/medicine': '药品管理',
    '/appointment': '预约管理',
    '/consultation': '问诊管理',
    '/doctorSchedule': '医生排班管理',
    '/medicineOrder': '药品订单管理',
    '/doctor/dashboard': '医生工作台',
    '/doctor/profile': '个人信息',
    '/doctor/schedule': '我的排班',
    '/doctor/appointments': '我的预约',
    '/doctor/consultations': '我的问诊'
  }
  return routeMap[router.currentRoute.value.path] || '页面'
}

const handleCommand = async (command) => {
  if (command === 'logout') {
    await userStore.logoutAction()
    ElMessage.success('退出登录成功')
    router.push('/login')
  } else if (command === 'profile') {
    router.push('/doctor/profile')
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.sidebar {
  background-color: #8B4513;
  color: #fff;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  border-bottom: 1px solid #A0522D;
  background-color: #A0522D;
}

.logo h2 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
}

.header {
  background-color: #DEB887;
  border-bottom: 1px solid #D2691E;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  color: #8B4513;
}

.header-left {
  flex: 1;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: #8B4513;
  font-weight: bold;
}

.user-info:hover {
  color: #D2691E;
}

.main-content {
  background-color: #F5F5DC;
  padding: 20px;
}

:deep(.el-menu) {
  border-right: none;
}

:deep(.el-menu-item) {
  color: #fff !important;
}

:deep(.el-menu-item:hover) {
  background-color: #A0522D !important;
  color: #fff !important;
}

:deep(.el-menu-item.is-active) {
  background-color: #FFA500 !important;
  color: #fff !important;
}

:deep(.el-sub-menu__title) {
  color: #fff !important;
}

:deep(.el-sub-menu__title:hover) {
  background-color: #A0522D !important;
  color: #fff !important;
}

:deep(.el-sub-menu.is-active .el-sub-menu__title) {
  color: #FFA500 !important;
}
</style>