import request from '@/utils/request'

// 分页查询
export function getConsultationList(params) {
  return request({
    url: '/consultation/page',
    method: 'get',
    params
  })
}

// 根据ID查询
export function getConsultationById(id) {
  return request({
    url: `/consultation/${id}`,
    method: 'get'
  })
}

// 新增
export function addConsultation(data) {
  return request({
    url: '/consultation',
    method: 'post',
    data
  })
}

// 更新
export function updateConsultation(data) {
  return request({
    url: '/consultation',
    method: 'put',
    data
  })
}

// 删除
export function deleteConsultation(id) {
  return request({
    url: `/consultation/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getConsultationAll() {
  return request({
    url: '/consultation/list',
    method: 'get'
  })
}

// 分页查询ConsultationVO（包含医生姓名）
export function getConsultationVOList(params) {
  return request({
    url: '/consultation/vo/page',
    method: 'get',
    params
  })
}

// 根据ID查询ConsultationVO（包含医生姓名）
export function getConsultationVOById(id) {
  return request({
    url: `/consultation/vo/${id}`,
    method: 'get'
  })
}

// 获取医生问诊列表（医生端专用）
export function getDoctorConsultationList(params) {
  return request({
    url: '/doctor/consultations',
    method: 'get',
    params,
    headers: {
      'Authorization': localStorage.getItem('token')
    }
  })
}

// 获取医生问诊详情（医生端专用）
export function getDoctorConsultationById(id) {
  return request({
    url: `/doctor/consultations/${id}`,
    method: 'get',
    headers: {
      'Authorization': localStorage.getItem('token')
    }
  })
}

// 回复问诊（医生端专用）
export function replyDoctorConsultation(id, data) {
  return request({
    url: `/doctor/consultations/${id}/reply`,
    method: 'post',
    data,
    headers: {
      'Authorization': localStorage.getItem('token')
    }
  })
}
