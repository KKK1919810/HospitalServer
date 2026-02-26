"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      passwordForm: {
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      }
    };
  },
  computed: {
    canSubmit() {
      return this.passwordForm.currentPassword && this.passwordForm.newPassword && this.passwordForm.confirmPassword;
    }
  },
  methods: {
    goBack() {
      utils_utils.navigateBack();
    },
    validatePassword() {
      if (!this.passwordForm.currentPassword) {
        utils_utils.showToast("请输入当前密码");
        return false;
      }
      if (!this.passwordForm.newPassword) {
        utils_utils.showToast("请输入新密码");
        return false;
      }
      if (this.passwordForm.newPassword.length < 6 || this.passwordForm.newPassword.length > 20) {
        utils_utils.showToast("新密码长度应为6-20位");
        return false;
      }
      if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
        utils_utils.showToast("两次输入的密码不一致");
        return false;
      }
      if (this.passwordForm.currentPassword === this.passwordForm.newPassword) {
        utils_utils.showToast("新密码不能与当前密码相同");
        return false;
      }
      return true;
    },
    async changePassword() {
      if (!this.validatePassword()) {
        return;
      }
      try {
        utils_utils.showToast("正在修改密码...");
        await new Promise((resolve) => setTimeout(resolve, 1e3));
        utils_utils.showToast("密码修改成功");
        this.passwordForm = {
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        };
        setTimeout(() => {
          utils_utils.navigateBack();
        }, 1500);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/change-password/change-password.vue:144", "修改密码失败:", error);
        utils_utils.showToast("密码修改失败，请重试");
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.passwordForm.currentPassword,
    b: common_vendor.o(($event) => $data.passwordForm.currentPassword = $event.detail.value),
    c: $data.passwordForm.newPassword,
    d: common_vendor.o(($event) => $data.passwordForm.newPassword = $event.detail.value),
    e: $data.passwordForm.confirmPassword,
    f: common_vendor.o(($event) => $data.passwordForm.confirmPassword = $event.detail.value),
    g: common_vendor.o((...args) => $options.changePassword && $options.changePassword(...args)),
    h: !$options.canSubmit
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-1cf4ae80"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/change-password/change-password.js.map
