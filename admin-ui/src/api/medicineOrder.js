import request from '@/utils/request'

// 分页查询
export function getMedicineOrderList(params) {
  return request({
    url: '/medicineOrder/page',
    method: 'get',
    params
  })
}

// 根据ID查询
export function getMedicineOrderById(id) {
  return request({
    url: `/medicineOrder/${id}`,
    method: 'get'
  })
}

// 新增
export function addMedicineOrder(data) {
  return request({
    url: '/medicineOrder',
    method: 'post',
    data
  })
}

// 更新
export function updateMedicineOrder(data) {
  return request({
    url: '/medicineOrder',
    method: 'put',
    data
  })
}

// 删除
export function deleteMedicineOrder(id) {
  return request({
    url: `/medicineOrder/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getMedicineOrderAll() {
  return request({
    url: '/medicineOrder/list',
    method: 'get'
  })
}

// 根据订单ID获取订单明细
export function getMedicineOrderItems(orderId) {
  return request({
    url: `/medicineOrderItem/getByOrderId/${orderId}`,
    method: 'get'
  })
}

// 发货 - 修改订单状态为已发货
export function shipMedicineOrder(id) {
  return request({
    url: `/medicineOrder/ship/${id}`,
    method: 'post'
  })
}
