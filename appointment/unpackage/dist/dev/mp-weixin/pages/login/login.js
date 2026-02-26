"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      loginForm: {
        phone: "",
        password: ""
      },
      showPassword: false,
      rememberPassword: false,
      loading: false
    };
  },
  computed: {
    canLogin() {
      return this.loginForm.phone.length === 11;
    }
  },
  onLoad() {
    if (utils_utils.userManager.isLoggedIn()) {
      common_vendor.index.switchTab({
        url: "/pages/index/index"
      });
      return;
    }
    this.loadRememberedPassword();
  },
  methods: {
    // 切换密码显示
    togglePassword() {
      this.showPassword = !this.showPassword;
    },
    // 切换记住密码
    toggleRemember() {
      this.rememberPassword = !this.rememberPassword;
    },
    // 加载记住的密码
    loadRememberedPassword() {
      const remembered = common_vendor.index.getStorageSync("remembered_password");
      if (remembered) {
        this.loginForm = { ...remembered };
        this.rememberPassword = true;
      }
    },
    // 保存密码
    savePassword() {
      if (this.rememberPassword) {
        common_vendor.index.setStorageSync("remembered_password", this.loginForm);
      } else {
        common_vendor.index.removeStorageSync("remembered_password");
      }
    },
    // 处理登录
    async handleLogin() {
      if (!this.canLogin || this.loading)
        return;
      if (!utils_utils.validatePhone(this.loginForm.phone)) {
        utils_utils.showToast("请输入正确的手机号");
        return;
      }
      this.loading = true;
      try {
        const res = await utils_api.authAPI.login(this.loginForm);
        if (res.code === 200) {
          utils_utils.userManager.setUserInfo(res.data);
          utils_utils.userManager.setToken("user_token_" + res.data.id);
          this.savePassword();
          utils_utils.showToast("登录成功");
          setTimeout(() => {
            common_vendor.index.switchTab({
              url: "/pages/index/index"
            });
          }, 1e3);
        } else {
          utils_utils.showToast(res.message || "登录失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/login/login.vue:198", "登录失败:", error);
        utils_utils.showToast("网络错误，请稍后重试");
      } finally {
        this.loading = false;
      }
    },
    // 忘记密码
    forgotPassword() {
      common_vendor.index.navigateTo({
        url: "/pages/forgot-password/forgot-password"
      });
    },
    // 去注册
    goToRegister() {
      common_vendor.index.navigateTo({
        url: "/pages/register/register"
      });
    },
    // 微信登录
    wechatLogin() {
      utils_utils.showToast("微信登录功能开发中");
    },
    // QQ登录
    qqLogin() {
      utils_utils.showToast("QQ登录功能开发中");
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loginForm.phone,
    b: common_vendor.o(($event) => $data.loginForm.phone = $event.detail.value),
    c: !$data.showPassword,
    d: $data.loginForm.password,
    e: common_vendor.o(($event) => $data.loginForm.password = $event.detail.value),
    f: common_vendor.t($data.showPassword ? "👁️" : "👁️‍🗨️"),
    g: common_vendor.o((...args) => $options.togglePassword && $options.togglePassword(...args)),
    h: $data.rememberPassword
  }, $data.rememberPassword ? {} : {}, {
    i: $data.rememberPassword ? 1 : "",
    j: common_vendor.o((...args) => $options.toggleRemember && $options.toggleRemember(...args)),
    k: $data.loading
  }, $data.loading ? {} : {}, {
    l: !$options.canLogin ? 1 : "",
    m: !$options.canLogin || $data.loading,
    n: common_vendor.o((...args) => $options.handleLogin && $options.handleLogin(...args)),
    o: common_vendor.o((...args) => $options.goToRegister && $options.goToRegister(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-e4e4508d"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/login/login.js.map
