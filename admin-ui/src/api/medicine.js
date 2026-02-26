import request from '@/utils/request'

// 分页查询
export function getMedicineList(params) {
  return request({
    url: '/medicine/page',
    method: 'get',
    params
  })
}

// 根据ID查询
export function getMedicineById(id) {
  return request({
    url: `/medicine/${id}`,
    method: 'get'
  })
}

// 新增
export function addMedicine(data) {
  return request({
    url: '/medicine',
    method: 'post',
    data
  })
}

// 更新
export function updateMedicine(data) {
  return request({
    url: '/medicine',
    method: 'put',
    data
  })
}

// 删除
export function deleteMedicine(id) {
  return request({
    url: `/medicine/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getMedicineAll() {
  return request({
    url: '/medicine/list',
    method: 'get'
  })
}
