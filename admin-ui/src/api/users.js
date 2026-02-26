import request from '@/utils/request'

// 分页查询
export function getUsersList(params) {
  return request({
    url: '/users/page',
    method: 'get',
    params
  })
}

// 根据ID查询
export function getUsersById(id) {
  return request({
    url: `/users/${id}`,
    method: 'get'
  })
}

// 新增
export function addUsers(data) {
  return request({
    url: '/users',
    method: 'post',
    data
  })
}

// 更新
export function updateUsers(data) {
  return request({
    url: '/users',
    method: 'put',
    data
  })
}

// 删除
export function deleteUsers(id) {
  return request({
    url: `/users/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getUsersAll() {
  return request({
    url: '/users/list',
    method: 'get'
  })
}
