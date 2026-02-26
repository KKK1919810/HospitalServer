import request from '@/utils/request'

// 分页查询
export function getDepartmentList(params) {
  return request({
    url: '/department/page',
    method: 'get',
    params
  })
}

// 根据ID查询
export function getDepartmentById(id) {
  return request({
    url: `/department/${id}`,
    method: 'get'
  })
}

// 新增
export function addDepartment(data) {
  return request({
    url: '/department',
    method: 'post',
    data
  })
}

// 更新
export function updateDepartment(data) {
  return request({
    url: '/department',
    method: 'put',
    data
  })
}

// 删除
export function deleteDepartment(id) {
  return request({
    url: `/department/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getDepartmentAll() {
  return request({
    url: '/department/list',
    method: 'get'
  })
}
