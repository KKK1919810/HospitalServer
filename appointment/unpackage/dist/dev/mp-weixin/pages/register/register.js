"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      registerForm: {
        phone: "",
        code: "",
        name: "",
        idCard: "",
        gender: null,
        // 1-男，2-女
        password: "",
        confirmPassword: ""
      },
      showPassword: false,
      showConfirmPassword: false,
      agreeToTerms: false,
      loading: false,
      countdown: 0,
      countdownTimer: null
    };
  },
  computed: {
    canSendCode() {
      return utils_utils.validatePhone(this.registerForm.phone);
    },
    canRegister() {
      return this.registerForm.phone.length === 11 && this.registerForm.name.trim() && this.registerForm.idCard.length === 18 && this.registerForm.password.length >= 6 && this.registerForm.password === this.registerForm.confirmPassword;
    }
  },
  onUnload() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
    }
  },
  methods: {
    // 返回上一页
    goBack() {
      common_vendor.index.navigateBack();
    },
    // 切换密码显示
    togglePassword() {
      this.showPassword = !this.showPassword;
    },
    // 切换确认密码显示
    toggleConfirmPassword() {
      this.showConfirmPassword = !this.showConfirmPassword;
    },
    // 选择性别
    selectGender(gender) {
      this.registerForm.gender = gender;
    },
    // 切换协议同意
    toggleAgreement() {
      this.agreeToTerms = !this.agreeToTerms;
    },
    // 发送验证码
    async sendCode() {
      if (!this.canSendCode || this.countdown > 0)
        return;
      try {
        const res = await authAPI.sendSmsCode({ phone: this.registerForm.phone });
        if (res.code === 200) {
          utils_utils.showToast("验证码已发送");
          this.startCountdown();
        } else {
          utils_utils.showToast(res.message || "发送失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/register/register.vue:276", "发送验证码失败:", error);
        utils_utils.showToast("网络错误，请稍后重试");
      }
    },
    // 开始倒计时
    startCountdown() {
      this.countdown = 60;
      this.countdownTimer = setInterval(() => {
        this.countdown--;
        if (this.countdown <= 0) {
          clearInterval(this.countdownTimer);
          this.countdownTimer = null;
        }
      }, 1e3);
    },
    // 处理注册
    async handleRegister() {
      if (!this.canRegister || this.loading)
        return;
      if (!utils_utils.validatePhone(this.registerForm.phone)) {
        utils_utils.showToast("请输入正确的手机号");
        return;
      }
      if (!utils_utils.validateIdCard(this.registerForm.idCard)) {
        utils_utils.showToast("请输入正确的身份证号");
        return;
      }
      if (!this.registerForm.gender) {
        utils_utils.showToast("请选择性别");
        return;
      }
      if (this.registerForm.password.length < 6) {
        utils_utils.showToast("密码长度不能少于6位");
        return;
      }
      if (this.registerForm.password !== this.registerForm.confirmPassword) {
        utils_utils.showToast("两次输入的密码不一致");
        return;
      }
      this.loading = true;
      try {
        const registerData = {
          phone: this.registerForm.phone,
          code: this.registerForm.code,
          name: this.registerForm.name,
          idCard: this.registerForm.idCard,
          gender: this.registerForm.gender,
          password: this.registerForm.password,
          status: 1,
          // 用户状态：1-正常
          createTime: (/* @__PURE__ */ new Date()).toISOString()
          // 当前时间
        };
        const res = await utils_api.userAPI.create(registerData);
        if (res.code === 200) {
          utils_utils.showToast("注册成功");
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 1e3);
        } else {
          utils_utils.showToast(res.message || "注册失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/register/register.vue:354", "注册失败:", error);
        utils_utils.showToast("网络错误，请稍后重试");
      } finally {
        this.loading = false;
      }
    },
    // 查看用户协议
    viewUserAgreement() {
      common_vendor.index.navigateTo({
        url: "/pages/agreement/user-agreement"
      });
    },
    // 查看隐私政策
    viewPrivacyPolicy() {
      common_vendor.index.navigateTo({
        url: "/pages/agreement/privacy-policy"
      });
    },
    // 去登录
    goToLogin() {
      common_vendor.index.navigateBack();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    b: $data.registerForm.phone,
    c: common_vendor.o(($event) => $data.registerForm.phone = $event.detail.value),
    d: $data.registerForm.name,
    e: common_vendor.o(($event) => $data.registerForm.name = $event.detail.value),
    f: $data.registerForm.idCard,
    g: common_vendor.o(($event) => $data.registerForm.idCard = $event.detail.value),
    h: $data.registerForm.gender === 1 ? 1 : "",
    i: common_vendor.o(($event) => $options.selectGender(1)),
    j: $data.registerForm.gender === 2 ? 1 : "",
    k: common_vendor.o(($event) => $options.selectGender(2)),
    l: !$data.showPassword,
    m: $data.registerForm.password,
    n: common_vendor.o(($event) => $data.registerForm.password = $event.detail.value),
    o: common_vendor.t($data.showPassword ? "👁️" : "👁️‍🗨️"),
    p: common_vendor.o((...args) => $options.togglePassword && $options.togglePassword(...args)),
    q: !$data.showConfirmPassword,
    r: $data.registerForm.confirmPassword,
    s: common_vendor.o(($event) => $data.registerForm.confirmPassword = $event.detail.value),
    t: common_vendor.t($data.showConfirmPassword ? "👁️" : "👁️‍🗨️"),
    v: common_vendor.o((...args) => $options.toggleConfirmPassword && $options.toggleConfirmPassword(...args)),
    w: $data.loading
  }, $data.loading ? {} : {}, {
    x: !$options.canRegister ? 1 : "",
    y: !$options.canRegister || $data.loading,
    z: common_vendor.o((...args) => $options.handleRegister && $options.handleRegister(...args)),
    A: common_vendor.o((...args) => $options.goToLogin && $options.goToLogin(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-bac4a35d"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/register/register.js.map
