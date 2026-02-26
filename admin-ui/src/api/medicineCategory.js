import request from '@/utils/request'

// 分页查询
export function getMedicineCategoryList(params) {
  return request({
    url: '/medicineCategory/page',
    method: 'get',
    params
  })
}

// 根据ID查询
export function getMedicineCategoryById(id) {
  return request({
    url: `/medicineCategory/${id}`,
    method: 'get'
  })
}

// 新增
export function addMedicineCategory(data) {
  return request({
    url: '/medicineCategory',
    method: 'post',
    data
  })
}

// 更新
export function updateMedicineCategory(data) {
  return request({
    url: '/medicineCategory',
    method: 'put',
    data
  })
}

// 删除
export function deleteMedicineCategory(id) {
  return request({
    url: `/medicineCategory/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getMedicineCategoryAll() {
  return request({
    url: '/medicineCategory/list',
    method: 'get'
  })
}
