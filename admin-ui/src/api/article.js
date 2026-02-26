import request from '@/utils/request'

// 分页查询
export function getArticleList(params) {
  return request({
    url: '/article/page',
    method: 'get',
    params
  })
}

// 根据ID查询
export function getArticleById(id) {
  return request({
    url: `/article/${id}`,
    method: 'get'
  })
}

// 新增
export function addArticle(data) {
  return request({
    url: '/article',
    method: 'post',
    data
  })
}

// 更新
export function updateArticle(data) {
  return request({
    url: '/article',
    method: 'put',
    data
  })
}

// 删除
export function deleteArticle(id) {
  return request({
    url: `/article/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getArticleAll() {
  return request({
    url: '/article/list',
    method: 'get'
  })
}
