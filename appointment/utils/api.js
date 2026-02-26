// API配置文件
const BASE_URL = "http://localhost:8080/api";

// 请求封装
const request = (options) => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: BASE_URL + options.url,
      method: options.method || "GET",
      data: options.data || {},
      header: {
        "Content-Type": "application/json",
        Authorization: uni.getStorageSync("token")
          ? "Bearer " + uni.getStorageSync("token")
          : "",
        ...options.header,
      },
      success: (res) => {
        if (res.statusCode === 200) {
          if (res.data.code === 200) {
            resolve(res.data);
          } else {
            uni.showToast({
              title: res.data.message || "请求失败",
              icon: "none",
            });
            reject(res.data);
          }
        } else {
          uni.showToast({
            title: "网络错误",
            icon: "none",
          });
          reject(res);
        }
      },
      fail: (err) => {
        uni.showToast({
          title: "网络连接失败",
          icon: "none",
        });
        reject(err);
      },
    });
  });
};

// 认证相关API
export const authAPI = {
  // 登录
  login: (data) =>
    request({
      url: "/users/login",
      method: "POST",
      data,
    }),

  // 登出
  logout: () =>
    request({
      url: "/auth/logout",
      method: "POST",
    }),
};

// 科室相关API
export const departmentAPI = {
  // 获取科室列表
  getList: () =>
    request({
      url: "/department/list",
    }),

  // 分页查询科室
  getPage: (params) =>
    request({
      url: "/department/page",
      data: params,
    }),
};

// 医生相关API
export const doctorAPI = {
  // 获取医生列表
  getList: () =>
    request({
      url: "/doctor/list",
    }),

  // 分页查询医生
  getPage: (params) =>
    request({
      url: "/doctor/page",
      data: params,
    }),

  // 分页查询医生VO（包含科室名称）
  getVOPage: (params) => {
    const queryString = params
      ? "?" +
        Object.keys(params)
          .map((key) => `${key}=${params[key]}`)
          .join("&")
      : "";
    return request({
      url: "/doctor/vo/page" + queryString,
    });
  },

  // 根据科室ID获取医生列表
  getByDepartment: (departmentId) =>
    request({
      url: `/doctorSchedule/doctors/${departmentId}`,
    }),

  // 根据ID查询医生
  getById: (id) =>
    request({
      url: `/doctor/${id}`,
    }),

  // 根据ID查询医生VO（包含科室名称）
  getVOById: (id) =>
    request({
      url: `/doctor/vo/${id}`,
    }),

  // 查询所有医生VO（包含科室名称）
  getAllVO: () =>
    request({
      url: "/doctor/vo/list",
    }),

  // 根据科室ID分页查询医生VO（包含科室名称）
  getVOPageByDepartment: (departmentId, params) => {
    const queryString = params
      ? "?" +
        Object.keys(params)
          .map((key) => `${key}=${params[key]}`)
          .join("&")
      : "";
    return request({
      url: `/doctor/vo/page/department/${departmentId}` + queryString,
    });
  },
};

// 医生排班相关API
export const scheduleAPI = {
  // 分页查询排班
  getPage: (params) =>
    request({
      url: "/doctorSchedule/page",
      data: params,
    }),

  // 获取排班列表
  getList: () =>
    request({
      url: "/doctorSchedule/list",
    }),

  // 根据医生ID和日期查询排班
  getByDoctorAndDate: (doctorId, date) =>
    request({
      url: `/doctorSchedule/doctor/${doctorId}/date/${date}`,
      method: "GET",
    }),

  // 获取排班的详细时段信息
  getTimeSlots: (scheduleId) =>
    request({
      url: `/schedule/slots/${scheduleId}`,
      method: "GET",
    }),

  // 获取医生指定日期的排班及时段信息
  getDoctorScheduleWithSlots: (doctorId, date) =>
    request({
      url: `/schedule/doctor/${doctorId}/date/${date}`,
      method: "GET",
    }),
};

// 预约相关API
export const appointmentAPI = {
  // 新增预约
  create: (data) =>
    request({
      url: "/appointment",
      method: "POST",
      data,
    }),

  // 分页查询预约VO
  getPageVO: (params) =>
    request({
      url: "/appointment/pageVO",
      data: params,
    }),

  // 根据ID查询预约VO
  getVOById: (id) =>
    request({
      url: `/appointment/vo/${id}`,
    }),

  // 更新预约
  update: (data) =>
    request({
      url: "/appointment",
      method: "PUT",
      data,
    }),

  // 取消预约
  cancel: (id) =>
    request({
      url: `/appointment/${id}/cancel`,
      method: "PUT",
    }),

  // 删除预约
  delete: (id) =>
    request({
      url: `/appointment/${id}`,
      method: "DELETE",
    }),
};

// 问诊相关API
export const consultationAPI = {
  // 新增问诊
  create: (data) =>
    request({
      url: "/consultation",
      method: "POST",
      data,
    }),

  // 分页查询问诊VO
  getPageVO: (params) =>
    request({
      url: "/consultation/vo/page",
      data: params,
    }),

  // 根据ID查询问诊VO
  getVOById: (id) =>
    request({
      url: `/consultation/vo/${id}`,
    }),

  // 更新问诊
  update: (data) =>
    request({
      url: "/consultation",
      method: "PUT",
      data,
    }),

  // 根据患者ID分页查询问诊记录（患者端专用）
  getByPatient: (params) =>
    request({
      url: "/consultation/patient/page",
      data: params,
    }),

  // 分页查询问诊列表
  getList: (params) =>
    request({
      url: "/consultation/page",
      data: params,
    }),
};

// 消息相关API
export const messageAPI = {
  // 发送消息
  send: (data) =>
    request({
      url: "/message/send",
      method: "POST",
      data,
    }),

  // 获取消息列表
  getList: (params) =>
    request({
      url: "/message/list",
      data: params,
    }),

  // 标记消息已读
  markRead: (messageId) =>
    request({
      url: `/message/${messageId}/read`,
      method: "PUT",
    }),

  // 获取未读消息数量
  getUnreadCount: (consultationId) =>
    request({
      url: `/message/unread/count`,
      data: { consultationId },
    }),
};

// 药品相关API
export const medicineAPI = {
  // 分页查询药品
  getPage: (params) =>
    request({
      url: "/medicine/page",
      data: params,
    }),

  // 根据ID查询药品
  getById: (id) =>
    request({
      url: `/medicine/${id}`,
    }),

  // 获取药品列表
  getList: () =>
    request({
      url: "/medicine/list",
    }),
};

// 药品分类相关API
export const medicineCategoryAPI = {
  // 获取分类列表
  getList: () =>
    request({
      url: "/medicineCategory/list",
    }),

  // 分页查询分类
  getPage: (params) =>
    request({
      url: "/medicineCategory/page",
      data: params,
    }),
};

// 购物车相关API
export const cartAPI = {
  // 新增购物车
  create: (data) =>
    request({
      url: "/shoppingCart",
      method: "POST",
      data,
    }),

  // 分页查询购物车
  getPage: (params) =>
    request({
      url: "/shoppingCart/page",
      data: params,
    }),

  // 更新购物车
  update: (data) =>
    request({
      url: "/shoppingCart",
      method: "PUT",
      data,
    }),

  // 删除购物车
  delete: (id) =>
    request({
      url: `/shoppingCart/${id}`,
      method: "DELETE",
    }),
};

// 药品订单相关API
export const orderAPI = {
  // 新增订单
  create: (data) =>
    request({
      url: "/medicineOrder/create",
      method: "POST",
      data,
    }),

  // 分页查询订单
  getPage: (params) =>
    request({
      url: "/medicineOrder/page",
      data: params,
    }),

  // 根据ID查询订单
  getById: (id) =>
    request({
      url: `/medicineOrder/detail/${id}`,
    }),

  // 更新订单
  update: (data) =>
    request({
      url: "/medicineOrder",
      method: "PUT",
      data,
    }),
};

// 用户相关API
export const userAPI = {
  // 新增用户
  create: (data) =>
    request({
      url: "/users",
      method: "POST",
      data,
    }),

  // 根据ID查询用户
  getById: (id) =>
    request({
      url: `/users/${id}`,
    }),

  // 更新用户
  update: (data) =>
    request({
      url: "/users",
      method: "PUT",
      data,
    }),
};

// 支付相关API
export const paymentAPI = {
  // 创建支付订单
  create: (data) =>
    request({
      url: "/payment/create",
      method: "POST",
      data,
    }),

  // 查询支付状态
  getStatus: (paymentId) =>
    request({
      url: `/payment/status/${paymentId}`,
    }),

  // 支付回调
  callback: (data) =>
    request({
      url: "/payment/callback",
      method: "POST",
      data,
    }),

  // 取消支付
  cancel: (paymentId) =>
    request({
      url: `/payment/cancel/${paymentId}`,
      method: "POST",
    }),
};

// 地址相关API
export const addressAPI = {
  // 获取用户地址列表
  getList: (userId) =>
    request({
      url: `/address/user/${userId}`,
    }),

  // 获取默认地址
  getDefault: (userId) => {
    // 暂时返回模拟数据，实际项目中可连接真实后端
    return Promise.resolve({
      code: 200,
      data: null, // 返回null让前端使用模拟地址
      message: "暂无默认地址",
    });
  },

  // 新增地址
  create: (data) =>
    request({
      url: "/address",
      method: "POST",
      data,
    }),

  // 更新地址
  update: (data) =>
    request({
      url: "/address",
      method: "PUT",
      data,
    }),

  // 删除地址
  delete: (id) =>
    request({
      url: `/address/${id}`,
      method: "DELETE",
    }),

  // 设置默认地址
  setDefault: (id) =>
    request({
      url: `/address/default/${id}`,
      method: "PUT",
    }),
};

// 优惠券相关API
export const couponAPI = {
  // 获取用户可用优惠券
  getAvailable: (userId) =>
    request({
      url: `/coupon/available/${userId}`,
    }),

  // 获取用户优惠券列表
  getList: (userId) =>
    request({
      url: `/coupon/user/${userId}`,
    }),

  // 使用优惠券
  use: (data) =>
    request({
      url: "/coupon/use",
      method: "POST",
      data,
    }),

  // 领取优惠券
  receive: (data) =>
    request({
      url: "/coupon/receive",
      method: "POST",
      data,
    }),
};

// 文章相关API
export const articleAPI = {
  // 获取在线文章列表（小程序端使用）
  getOnlineArticles: (params) =>
    request({
      url: "/article/online",
      data: params,
    }),

  // 获取文章详情
  getById: (id) =>
    request({
      url: `/article/${id}`,
    }),

  // 增加阅读次数
  increaseReadCount: (id) =>
    request({
      url: `/article/${id}/read`,
      method: "POST",
    }),
};

export default request;
