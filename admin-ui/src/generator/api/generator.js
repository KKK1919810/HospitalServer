import request from '@/utils/request'

// 获取数据库表列表
export function getTableList() {
  return request({
    url: '/generator/tables',
    method: 'get'
  })
}

// 获取表详细信息
export function getTableInfo(tableName) {
  return request({
    url: `/generator/table/${tableName}`,
    method: 'get'
  })
}

// 生成代码
export function generateCode(data) {
  return request({
    url: '/generator/generate',
    method: 'post',
    data
  })
}

// 预览代码
export function previewCode(data) {
  return request({
    url: '/generator/preview',
    method: 'post',
    data
  })
}

// 批量生成代码
export function batchGenerateCode(tableNames) {
  return request({
    url: '/generator/batch',
    method: 'post',
    data: { tableNames }
  })
}