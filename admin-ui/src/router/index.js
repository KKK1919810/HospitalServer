import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/dashboard',
    redirect: '/'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layout/Layout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'dashboard',
        name: 'DashboardAlt',
        component: () => import('@/views/Dashboard.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'generator',
        name: 'CodeGenerator',
        component: () => import('@/generator/views/CodeGenerator.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'users',
        name: 'UsersManagement',
        component: () => import('@/views/UsersManagement.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'doctors',
        name: 'DoctorsManagement',
        component: () => import('@/views/DoctorsManagement.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'doctor',
        name: 'DoctorManagement',
        component: () => import('@/views/DoctorManagement.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'department',
        name: 'DepartmentManagement',
        component: () => import('@/views/DepartmentManagement.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'medicineCategory',
        name: 'MedicineCategoryManagement',
        component: () => import('@/views/MedicineCategoryManagement.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'medicine',
        name: 'MedicineManagement',
        component: () => import('@/views/MedicineManagement.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'appointment',
        name: 'AppointmentManagement',
        component: () => import('@/views/AppointmentManagement.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'consultation',
        name: 'ConsultationManagement',
        component: () => import('@/views/ConsultationManagement.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'doctorSchedule',
        name: 'DoctorScheduleManagement',
        component: () => import('@/views/DoctorScheduleManagement.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'medicineOrder',
        name: 'MedicineOrderManagement',
        component: () => import('@/views/MedicineOrderManagement.vue'),
        meta: { requiresAdmin: true }
      },
      {
        path: 'article',
        name: 'ArticleManagement',
        component: () => import('@/views/ArticleManagement.vue'),
        meta: { requiresAdmin: true }
      }

    ]
  },
  {
    path: '/doctor',
    component: () => import('@/layout/Layout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'DoctorDashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { requiresDoctor: true }
      },
      {
          path: 'profile',
          name: 'DoctorProfile',
          component: () => import('@/views/DoctorProfile.vue'),
          meta: { requiresDoctor: true }
        },
        {
          path: 'schedule',
          name: 'DoctorSchedule',
          component: () => import('@/views/DoctorSchedule.vue'),
          meta: { requiresDoctor: true }
        },
        {
          path: 'appointments',
          name: 'DoctorAppointments',
          component: () => import('@/views/DoctorAppointments.vue'),
          meta: { requiresDoctor: true }
        },
        {
          path: 'consultations',
          name: 'DoctorConsultations',
          component: () => import('@/views/DoctorConsultations.vue'),
          meta: { requiresDoctor: true }
        }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guard
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  // 检查token有效性
  const isTokenValid = userStore.checkTokenValidity()
  
  // 如果访问登录页面且已经登录，重定向到首页
  if (to.path === '/login' && isTokenValid) {
    if (userStore.userInfo?.userType === 'merchant') {
      if (userStore.userInfo?.certificationStatus === 1) {
        next('/merchant/dashboard')
      } else {
        next('/merchant/certification')
      }
    } else {
      next('/')
    }
    return
  }
  
  // 检查是否需要登录认证
  if (to.meta.requiresAuth !== false && !isTokenValid) {
    next('/login')
    return
  }
  
  // 检查管理员权限
  if (to.meta.requiresAdmin && userStore.userInfo?.userType !== 'admin') {
    // 如果是商家用户访问管理员页面，重定向到商家首页
    if (userStore.userInfo?.userType === 'merchant') {
      // 检查商家认证状态
      if (userStore.userInfo?.certificationStatus === 1) {
        next('/merchant/dashboard')
      } else {
        next('/merchant/certification')
      }
    } else if (userStore.userInfo?.userType === 'doctor') {
      next('/doctor/dashboard')
    } else {
      next('/login')
    }
    return
  }
  
  // 检查医生权限
  if (to.meta.requiresDoctor && userStore.userInfo?.userType !== 'doctor') {
    // 如果是管理员用户访问医生页面，重定向到管理员首页
    if (userStore.userInfo?.userType === 'admin') {
      next('/')
    } else {
      next('/login')
    }
    return
  }
  
  // 检查商家权限
  if (to.meta.requiresMerchant && userStore.userInfo?.userType !== 'merchant') {
    // 如果是管理员用户访问商家页面，重定向到管理员首页
    if (userStore.userInfo?.userType === 'admin') {
      next('/')
    } else {
      next('/login')
    }
    return
  }
  
  // 商家用户访问商家页面时，检查认证状态
  if (to.meta.requiresMerchant && userStore.userInfo?.userType === 'merchant') {
    if (userStore.userInfo?.certificationStatus !== 1 && to.path !== '/merchant/certification') {
      // 未认证的商家只能访问认证页面
      next('/merchant/certification')
      return
    }
  }
  
  next()
})

export default router