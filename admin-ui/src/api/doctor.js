import request from '@/utils/request'

// 分页查询
export function getDoctorList(params) {
  return request({
    url: '/doctor/page',
    method: 'get',
    params
  })
}

// 根据ID查询
export function getDoctorById(id) {
  return request({
    url: `/doctor/${id}`,
    method: 'get'
  })
}

// 新增
export function addDoctor(data) {
  return request({
    url: '/doctor',
    method: 'post',
    data
  })
}

// 更新
export function updateDoctor(data) {
  return request({
    url: '/doctor',
    method: 'put',
    data
  })
}

// 删除
export function deleteDoctor(id) {
  return request({
    url: `/doctor/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getDoctorAll() {
  return request({
    url: '/doctor/list',
    method: 'get'
  })
}

// 获取医生个人信息
export function getDoctorProfile() {
  return request({
    url: '/doctor/profile',
    method: 'get'
  })
}

// 更新医生个人信息
export function updateDoctorProfile(data) {
  return request({
    url: '/doctor/profile',
    method: 'put',
    data
  })
}

// 修改医生密码
export function changeDoctorPassword(data) {
  return request({
    url: '/doctor/changePassword',
    method: 'post',
    data
  })
}
