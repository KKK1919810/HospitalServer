"use strict";
const common_vendor = require("../common/vendor.js");
const formatDate = (date, format = "YYYY-MM-DD") => {
  if (!date)
    return "";
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hour = String(d.getHours()).padStart(2, "0");
  const minute = String(d.getMinutes()).padStart(2, "0");
  const second = String(d.getSeconds()).padStart(2, "0");
  return format.replace("YYYY", year).replace("MM", month).replace("DD", day).replace("HH", hour).replace("mm", minute).replace("ss", second);
};
const formatTime = (time) => {
  if (!time)
    return "";
  if (time.includes("-") && time.includes(":")) {
    const date = new Date(time);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hour = String(date.getHours()).padStart(2, "0");
    const minute = String(date.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day} ${hour}:${minute}`;
  }
  return time.substring(0, 5);
};
const formatDateTime = (datetime) => {
  return formatDate(datetime, "YYYY-MM-DD HH:mm");
};
const getToday = () => {
  return formatDate(/* @__PURE__ */ new Date());
};
const getTomorrow = () => {
  const tomorrow = /* @__PURE__ */ new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return formatDate(tomorrow);
};
const getFutureDates = (days = 7) => {
  const dates = [];
  for (let i = 0; i < days; i++) {
    const date = /* @__PURE__ */ new Date();
    date.setDate(date.getDate() + i);
    dates.push({
      date: formatDate(date),
      display: i === 0 ? "今天" : i === 1 ? "明天" : formatDate(date, "MM-DD"),
      weekday: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][date.getDay()]
    });
  }
  return dates;
};
const generateTimeSlots = () => {
  const slots = [];
  for (let hour = 8; hour < 12; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
      slots.push({
        time,
        period: "上午",
        available: true
      });
    }
  }
  for (let hour = 14; hour < 18; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
      slots.push({
        time,
        period: "下午",
        available: true
      });
    }
  }
  return slots;
};
const getStatusText = (status, type) => {
  var _a;
  const statusMap = {
    appointment: {
      1: "待就诊",
      2: "已就诊",
      3: "已取消",
      4: "已退费"
    },
    consultation: {
      1: "待回复",
      2: "已回复",
      3: "已关闭"
    },
    order: {
      1: "待支付",
      2: "已支付",
      3: "配送中",
      4: "已完成",
      5: "已取消"
    }
  };
  return ((_a = statusMap[type]) == null ? void 0 : _a[status]) || "未知状态";
};
const getGenderText = (gender) => {
  const genderMap = {
    1: "男",
    2: "女"
  };
  return genderMap[gender] || "未知";
};
const getPrescriptionText = (isPrescription) => {
  return isPrescription === 1 ? "处方药" : "非处方药";
};
const validatePhone = (phone) => {
  const phoneReg = /^1[3-9]\d{9}$/;
  return phoneReg.test(phone);
};
const validateIdCard = (idCard) => {
  const idCardReg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
  return idCardReg.test(idCard);
};
const validateEmail = (email) => {
  const emailReg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailReg.test(email);
};
const storage = {
  set: (key, value) => {
    try {
      common_vendor.index.setStorageSync(key, JSON.stringify(value));
    } catch (e) {
      common_vendor.index.__f__("error", "at utils/utils.js:170", "存储失败:", e);
    }
  },
  get: (key) => {
    try {
      const value = common_vendor.index.getStorageSync(key);
      return value ? JSON.parse(value) : null;
    } catch (e) {
      common_vendor.index.__f__("error", "at utils/utils.js:179", "读取失败:", e);
      return null;
    }
  },
  remove: (key) => {
    try {
      common_vendor.index.removeStorageSync(key);
    } catch (e) {
      common_vendor.index.__f__("error", "at utils/utils.js:188", "删除失败:", e);
    }
  },
  clear: () => {
    try {
      common_vendor.index.clearStorageSync();
    } catch (e) {
      common_vendor.index.__f__("error", "at utils/utils.js:196", "清空失败:", e);
    }
  }
};
const userManager = {
  // 保存用户信息
  setUserInfo: (userInfo) => {
    storage.set("userInfo", userInfo);
  },
  // 获取用户信息
  getUserInfo: () => {
    return storage.get("userInfo");
  },
  // 保存token
  setToken: (token) => {
    common_vendor.index.setStorageSync("token", token);
  },
  // 获取token
  getToken: () => {
    return common_vendor.index.getStorageSync("token");
  },
  // 清除用户信息
  clearUserInfo: () => {
    storage.remove("userInfo");
    common_vendor.index.removeStorageSync("token");
  },
  // 退出登录
  logout: () => {
    storage.remove("userInfo");
    common_vendor.index.removeStorageSync("token");
  },
  // 检查是否已登录
  isLoggedIn: () => {
    return !!userManager.getToken();
  }
};
const navigateTo = (url, params = {}) => {
  let fullUrl = url;
  if (Object.keys(params).length > 0) {
    const query = Object.keys(params).map((key) => `${key}=${encodeURIComponent(params[key])}`).join("&");
    fullUrl += `?${query}`;
  }
  common_vendor.index.navigateTo({
    url: fullUrl,
    fail: (err) => {
      common_vendor.index.__f__("error", "at utils/utils.js:254", "页面跳转失败:", err);
    }
  });
};
const navigateBack = (delta = 1) => {
  const pages = getCurrentPages();
  if (pages.length <= delta) {
    common_vendor.index.reLaunch({
      url: "/pages/index/index"
    });
  } else {
    common_vendor.index.navigateBack({
      delta
    });
  }
};
const switchTab = (url) => {
  common_vendor.index.switchTab({
    url
  });
};
const showLoading = (title = "加载中...") => {
  common_vendor.index.showLoading({
    title,
    mask: true
  });
};
const hideLoading = () => {
  common_vendor.index.hideLoading();
};
const showToast = (title, icon = "none", duration = 2e3) => {
  common_vendor.index.showToast({
    title,
    icon,
    duration
  });
};
const showModal = (options) => {
  if (typeof options === "string") {
    const title = arguments[0];
    const content = arguments[1];
    return new Promise((resolve) => {
      common_vendor.index.showModal({
        title,
        content,
        success: (res) => {
          resolve(res.confirm);
        },
        fail: () => {
          resolve(false);
        }
      });
    });
  } else {
    return new Promise((resolve) => {
      common_vendor.index.showModal({
        ...options,
        success: (res) => {
          if (options.success) {
            options.success(res);
          }
          resolve(res.confirm);
        },
        fail: (err) => {
          if (options.fail) {
            options.fail(err);
          }
          resolve(false);
        }
      });
    });
  }
};
const chooseImage = (count = 1) => {
  return new Promise((resolve, reject) => {
    common_vendor.index.chooseImage({
      count,
      sizeType: ["compressed"],
      sourceType: ["album", "camera"],
      success: (res) => {
        resolve(res.tempFilePaths);
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
};
const previewImage = (urls, current = 0) => {
  common_vendor.index.previewImage({
    urls,
    current: typeof current === "number" ? urls[current] : current
  });
};
const getUserInfo = () => {
  return userManager.getUserInfo();
};
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
const getImgUrl = (imagePath, defaultImage = "") => {
  common_vendor.index.__f__("log", "at utils/utils.js:393", "getImgUrl 输入参数:", imagePath, defaultImage);
  if (!imagePath || imagePath === "null" || imagePath === "undefined") {
    common_vendor.index.__f__("log", "at utils/utils.js:396", "图片路径为空，返回默认图片:", defaultImage);
    return defaultImage;
  }
  if (typeof imagePath === "string" && imagePath.trim().startsWith("[")) {
    try {
      const trimmedPath = imagePath.trim();
      if (trimmedPath.length < 2) {
        return defaultImage;
      }
      const imageArray = JSON.parse(trimmedPath);
      if (Array.isArray(imageArray) && imageArray.length > 0) {
        imagePath = imageArray[0];
      } else {
        return defaultImage;
      }
    } catch (e) {
      common_vendor.index.__f__("error", "at utils/utils.js:416", "解析图片JSON失败:", e, "原始数据:", imagePath);
      return defaultImage;
    }
  }
  if (Array.isArray(imagePath)) {
    if (imagePath.length > 0) {
      imagePath = imagePath[0];
    } else {
      common_vendor.index.__f__("log", "at utils/utils.js:426", "处理后图片路径为空，返回默认图片:", defaultImage);
      return defaultImage;
    }
  }
  if (!imagePath) {
    common_vendor.index.__f__("log", "at utils/utils.js:432", "处理后图片路径为空，返回默认图片:", defaultImage);
    return defaultImage;
  }
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    common_vendor.index.__f__("log", "at utils/utils.js:438", "完整URL，直接返回:", imagePath);
    return imagePath;
  }
  const baseUrl = "http://localhost:8080/api";
  let result;
  if (imagePath.startsWith("/")) {
    result = baseUrl + imagePath;
  } else {
    result = baseUrl + "/" + imagePath;
  }
  common_vendor.index.__f__("log", "at utils/utils.js:451", "拼接后的图片URL:", result);
  return result;
};
const getDoctorAvatar = (avatarPath) => {
  return getImgUrl(avatarPath, "/static/default-avatar.png");
};
const getMedicineImage = (imagePath) => {
  return getImgUrl(imagePath, "/static/medicine-placeholder.png");
};
const getMedicineImages = (imagePath) => {
  if (!imagePath) {
    return ["/static/medicine-placeholder.png"];
  }
  if (typeof imagePath === "string" && imagePath.startsWith("[")) {
    try {
      const imageArray = JSON.parse(imagePath);
      if (Array.isArray(imageArray) && imageArray.length > 0) {
        return imageArray.map((img) => {
          if (img.startsWith("/")) {
            return `http://localhost:8080/api${img}`;
          }
          return `http://localhost:8080/api/upload/${img}`;
        });
      }
    } catch (e) {
      common_vendor.index.__f__("error", "at utils/utils.js:484", "解析图片JSON失败:", e);
    }
  }
  if (Array.isArray(imagePath)) {
    if (imagePath.length > 0) {
      return imagePath.map((img) => {
        if (img.startsWith("/")) {
          return `http://localhost:8080/api${img}`;
        }
        return `http://localhost:8080/api/upload/${img}`;
      });
    }
  }
  return [getImgUrl(imagePath, "/static/medicine-placeholder.png")];
};
const utils = {
  formatDate,
  formatTime,
  formatDateTime,
  getToday,
  getTomorrow,
  getFutureDates,
  generateTimeSlots,
  getStatusText,
  getGenderText,
  getPrescriptionText,
  validatePhone,
  validateIdCard,
  validateEmail,
  storage,
  userManager,
  navigateTo,
  navigateBack,
  switchTab,
  showLoading,
  hideLoading,
  showToast,
  showModal,
  chooseImage,
  previewImage,
  getUserInfo,
  debounce,
  getImgUrl,
  getDoctorAvatar,
  getMedicineImage,
  getMedicineImages
};
exports.debounce = debounce;
exports.formatDate = formatDate;
exports.formatDateTime = formatDateTime;
exports.formatTime = formatTime;
exports.generateTimeSlots = generateTimeSlots;
exports.getDoctorAvatar = getDoctorAvatar;
exports.getFutureDates = getFutureDates;
exports.getGenderText = getGenderText;
exports.getImgUrl = getImgUrl;
exports.getMedicineImages = getMedicineImages;
exports.getStatusText = getStatusText;
exports.getUserInfo = getUserInfo;
exports.navigateBack = navigateBack;
exports.navigateTo = navigateTo;
exports.showModal = showModal;
exports.showToast = showToast;
exports.switchTab = switchTab;
exports.userManager = userManager;
exports.utils = utils;
exports.validateIdCard = validateIdCard;
exports.validatePhone = validatePhone;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/utils.js.map
