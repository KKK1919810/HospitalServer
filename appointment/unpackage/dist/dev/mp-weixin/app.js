"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
if (!Math) {
  "./pages/index/index.js";
  "./pages/login/login.js";
  "./pages/register/register.js";
  "./pages/profile/profile.js";
  "./pages/departments/departments.js";
  "./pages/doctors/doctors.js";
  "./pages/doctor-detail/doctor-detail.js";
  "./pages/appointment/appointment.js";
  "./pages/appointment-list/appointment-list.js";
  "./pages/appointment-detail/appointment-detail.js";
  "./pages/consultation/consultation.js";
  "./pages/consultation-list/consultation-list.js";
  "./pages/consultation-detail/consultation-detail.js";
  "./pages/consultation-input/consultation-input.js";
  "./pages/consultation-select/consultation-select.js";
  "./pages/edit-profile/edit-profile.js";
  "./pages/change-password/change-password.js";
  "./pages/settings/settings.js";
  "./pages/help/help.js";
  "./pages/about/about.js";
  "./pages/article-detail/article-detail.js";
  "./pages/pharmacy/pharmacy.js";
  "./pages/medicine/medicine.js";
  "./pages/medicine-detail/medicine-detail.js";
  "./pages/cart/cart.js";
  "./pages/order/order.js";
  "./pages/order-confirm/order-confirm.js";
  "./pages/order-list/order-list.js";
  "./pages/payment/payment.js";
  "./pages/payment-result/payment-result.js";
  "./pages/order-detail/order-detail.js";
}
const _sfc_main = {
  onLaunch: function() {
    common_vendor.index.__f__("log", "at App.vue:4", "App Launch");
    this.initApp();
    try {
      globalThis.__appVm = this;
      if (typeof getApp === "function") {
        const app = getApp();
        if (app) {
          if (!app.$vm || app.$vm.__isStubVm) {
            app.$vm = this;
          }
        }
      }
    } catch (e) {
      common_vendor.index.__f__("warn", "at App.vue:21", "初始化 $vm 失败:", e);
    }
  },
  onShow: function() {
    common_vendor.index.__f__("log", "at App.vue:25", "App Show");
  },
  onHide: function() {
    common_vendor.index.__f__("log", "at App.vue:28", "App Hide");
  },
  methods: {
    // 初始化应用
    initApp() {
      common_vendor.index.setNavigationBarColor({
        frontColor: "#ffffff",
        backgroundColor: "#007AFF"
      });
      this.checkUpdate();
      this.initUserInfo();
    },
    // 检查应用更新
    checkUpdate() {
    },
    // 初始化用户信息
    initUserInfo() {
      const userInfo = common_vendor.index.getStorageSync("userInfo");
      if (userInfo) {
        this.validateToken(userInfo.token);
      }
    },
    // 验证token
    validateToken(token) {
      common_vendor.index.__f__("log", "at App.vue:86", "验证token:", token);
    }
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
