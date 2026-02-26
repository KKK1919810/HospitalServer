import request from '@/utils/request'

// 分页查询
export function getDoctorsList(params) {
  return request({
    url: '/doctors/page',
    method: 'get',
    params
  })
}

// 根据ID查询
export function getDoctorsById(id) {
  return request({
    url: `/doctors/${id}`,
    method: 'get'
  })
}

// 新增
export function addDoctors(data) {
  return request({
    url: '/doctors',
    method: 'post',
    data
  })
}

// 更新
export function updateDoctors(data) {
  return request({
    url: '/doctors',
    method: 'put',
    data
  })
}

// 删除
export function deleteDoctors(id) {
  return request({
    url: `/doctors/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getDoctorsAll() {
  return request({
    url: '/doctors/list',
    method: 'get'
  })
}


// 修改医生密码
export function changeDoctorPassword(data) {
  return request({
    url: '/doctors/changePassword',
    method: 'post',
    data
  })
}
