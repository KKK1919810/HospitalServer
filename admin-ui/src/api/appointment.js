import request from '@/utils/request'

// 分页查询
export function getAppointmentList(params) {
  return request({
    url: '/appointment/page',
    method: 'get',
    params
  })
}

// 分页查询预约信息（包含医生姓名和科室名称）
export function getAppointmentVOList(params) {
  return request({
    url: '/appointment/pageVO',
    method: 'get',
    params
  })
}

// 根据ID查询
export function getAppointmentById(id) {
  return request({
    url: `/appointment/${id}`,
    method: 'get'
  })
}

// 根据ID查询预约详情（包含医生姓名和科室名称）
export function getAppointmentVOById(id) {
  return request({
    url: `/appointment/vo/${id}`,
    method: 'get'
  })
}

// 新增
export function addAppointment(data) {
  return request({
    url: '/appointment',
    method: 'post',
    data
  })
}

// 更新
export function updateAppointment(data) {
  return request({
    url: '/appointment',
    method: 'put',
    data
  })
}

// 删除
export function deleteAppointment(id) {
  return request({
    url: `/appointment/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getAppointmentAll() {
  return request({
    url: '/appointment/list',
    method: 'get'
  })
}

// 获取医生预约列表（医生端专用）
export function getDoctorAppointments(params) {
  return request({
    url: '/appointment/doctor',
    method: 'get',
    params
  })
}

// 获取医生预约详情（医生端专用）
export function getDoctorAppointmentById(id) {
  return request({
    url: `/appointment/doctor/${id}`,
    method: 'get'
  })
}

// 完成就诊（医生端专用）
export function completeDoctorAppointment(id) {
  return request({
    url: `/appointment/doctor/${id}/complete`,
    method: 'post'
  })
}
