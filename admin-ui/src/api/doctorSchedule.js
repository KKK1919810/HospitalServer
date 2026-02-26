import request from '@/utils/request'

// 分页查询医生排班（医生端专用）
export function getDoctorScheduleList(params) {
  return request({
    url: '/doctor/schedules',
    method: 'get',
    params,
    headers: {
      'Authorization': localStorage.getItem('token')
    }
  })
}

// 根据ID查询
export function getDoctorScheduleById(id) {
  return request({
    url: `/doctorSchedule/${id}`,
    method: 'get'
  })
}

// 新增
export function addDoctorSchedule(data) {
  return request({
    url: '/doctorSchedule',
    method: 'post',
    data
  })
}

// 更新
export function updateDoctorSchedule(data) {
  return request({
    url: '/doctorSchedule',
    method: 'put',
    data
  })
}

// 删除
export function deleteDoctorSchedule(id) {
  return request({
    url: `/doctorSchedule/${id}`,
    method: 'delete'
  })
}

// 查询所有列表
export function getDoctorScheduleAll() {
  return request({
    url: '/doctorSchedule/list',
    method: 'get'
  })
}

// 分页查询排班VO（包含医生姓名和科室名称）
export function getDoctorScheduleVOList(params) {
  return request({
    url: '/doctorSchedule/vo/page',
    method: 'get',
    params
  })
}

// 根据ID查询排班VO（包含医生姓名和科室名称）
export function getDoctorScheduleVOById(id) {
  return request({
    url: `/doctorSchedule/vo/${id}`,
    method: 'get'
  })
}

// 根据科室ID查询医生列表
export function getDoctorsByDepartmentId(departmentId) {
  return request({
    url: `/doctorSchedule/doctors/${departmentId}`,
    method: 'get'
  })
}
