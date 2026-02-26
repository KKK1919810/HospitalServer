"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  data() {
    return {
      userInfo: null,
      appointmentCount: 0
    };
  },
  onShow() {
    this.loadUserInfo();
  },
  methods: {
    getImgUrl: utils_utils.getImgUrl,
    // 加载用户信息
    loadUserInfo() {
      this.userInfo = utils_utils.userManager.getUserInfo();
      common_vendor.index.__f__("log", "at pages/profile/profile.vue:121", "用户信息", this.userInfo);
    },
    // 加载预约数量
    async loadAppointmentCount() {
      if (!utils_utils.userManager.isLoggedIn())
        return;
      try {
        const res = await utils_api.appointmentAPI.getPageVO({ page: 1, size: 1, status: "PENDING" });
        if (res.code === 200) {
          this.appointmentCount = res.data.total || 0;
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/profile/profile.vue:134", "加载预约数量失败:", error);
      }
    },
    // 格式化手机号
    formatPhone(phone) {
      if (!phone)
        return "";
      return phone.replace(/(\d{3})(\d{4})(\d{4})/, "$1****$3");
    },
    // 更换头像
    changeAvatar() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          utils_utils.showToast("头像上传功能开发中");
        }
      });
    },
    // 编辑个人信息
    editProfile() {
      utils_utils.navigateTo("/pages/edit-profile/edit-profile");
    },
    // 去登录
    goToLogin() {
      utils_utils.navigateTo("/pages/login/login");
    },
    // 导航到我的预约
    navigateToAppointments() {
      if (!this.checkLogin())
        return;
      utils_utils.navigateTo("/pages/appointment-list/appointment-list");
    },
    // 导航到问诊记录
    navigateToConsultations() {
      if (!this.checkLogin())
        return;
      utils_utils.navigateTo("/pages/consultation-list/consultation-list");
    },
    // 导航到我的订单
    navigateToOrders() {
      if (!this.checkLogin())
        return;
      utils_utils.navigateTo("/pages/order-list/order-list");
    },
    // 导航到修改密码
    navigateToChangePassword() {
      if (!this.checkLogin())
        return;
      utils_utils.navigateTo("/pages/change-password/change-password");
    },
    // 导航到健康档案
    navigateToHealthRecord() {
      if (!this.checkLogin())
        return;
      utils_utils.navigateTo("/pages/health-record/health-record");
    },
    // 导航到家庭成员
    navigateToFamilyMembers() {
      if (!this.checkLogin())
        return;
      utils_utils.navigateTo("/pages/family-members/family-members");
    },
    // 导航到设置
    navigateToSettings() {
      utils_utils.navigateTo("/pages/settings/settings");
    },
    // 导航到帮助
    navigateToHelp() {
      utils_utils.navigateTo("/pages/help/help");
    },
    // 导航到关于我们
    navigateToAbout() {
      utils_utils.navigateTo("/pages/about/about");
    },
    // 检查登录状态
    checkLogin() {
      if (!utils_utils.userManager.isLoggedIn()) {
        this.goToLogin();
        return false;
      }
      return true;
    },
    // 处理退出登录
    handleLogout() {
      utils_utils.showModal({
        title: "确认退出",
        content: "确定要退出登录吗？",
        success: (res) => {
          if (res.confirm) {
            utils_utils.userManager.logout();
            this.userInfo = null;
            this.appointmentCount = 0;
            utils_utils.showToast("已退出登录");
          }
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.userInfo
  }, $data.userInfo ? {
    b: $options.getImgUrl($data.userInfo.avatar, "user") || "/static/default-avatar.png",
    c: common_vendor.o((...args) => $options.changeAvatar && $options.changeAvatar(...args)),
    d: common_vendor.t($data.userInfo.realName || $data.userInfo.username || "未设置姓名"),
    e: common_vendor.t($options.formatPhone($data.userInfo.phone)),
    f: common_vendor.o((...args) => $options.editProfile && $options.editProfile(...args))
  } : {
    g: common_assets._imports_0,
    h: common_vendor.o((...args) => $options.goToLogin && $options.goToLogin(...args))
  }, {
    i: common_vendor.o((...args) => $options.navigateToAppointments && $options.navigateToAppointments(...args)),
    j: common_vendor.o((...args) => $options.navigateToConsultations && $options.navigateToConsultations(...args)),
    k: common_vendor.o((...args) => $options.navigateToOrders && $options.navigateToOrders(...args)),
    l: common_vendor.o((...args) => $options.navigateToChangePassword && $options.navigateToChangePassword(...args)),
    m: $data.userInfo
  }, $data.userInfo ? {
    n: common_vendor.o((...args) => $options.handleLogout && $options.handleLogout(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-dd383ca2"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/profile/profile.js.map
