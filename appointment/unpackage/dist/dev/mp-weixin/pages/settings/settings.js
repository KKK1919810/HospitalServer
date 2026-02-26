"use strict";
const utils_utils = require("../../utils/utils.js");
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      settings: {
        pushNotification: true,
        privacyProtection: true
      },
      cacheSize: "12.5MB"
    };
  },
  methods: {
    goBack() {
      utils_utils.navigateBack();
    },
    changePassword() {
      utils_utils.showToast("修改密码功能开发中");
    },
    bindPhone() {
      utils_utils.showToast("绑定手机功能开发中");
    },
    togglePush(e) {
      this.settings.pushNotification = e.detail.value;
      utils_utils.showToast(e.detail.value ? "已开启消息推送" : "已关闭消息推送");
    },
    togglePrivacy(e) {
      this.settings.privacyProtection = e.detail.value;
      utils_utils.showToast(e.detail.value ? "已开启隐私保护" : "已关闭隐私保护");
    },
    async clearCache() {
      const confirmed = await utils_utils.showModal({
        title: "清除缓存",
        content: "确定要清除所有缓存数据吗？"
      });
      if (confirmed) {
        this.cacheSize = "0MB";
        utils_utils.showToast("缓存清除成功");
      }
    },
    checkUpdate() {
      utils_utils.showToast("当前已是最新版本");
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    b: common_vendor.o((...args) => $options.changePassword && $options.changePassword(...args)),
    c: common_vendor.o((...args) => $options.bindPhone && $options.bindPhone(...args)),
    d: $data.settings.pushNotification,
    e: common_vendor.o((...args) => $options.togglePush && $options.togglePush(...args)),
    f: $data.settings.privacyProtection,
    g: common_vendor.o((...args) => $options.togglePrivacy && $options.togglePrivacy(...args)),
    h: common_vendor.t($data.cacheSize),
    i: common_vendor.o((...args) => $options.clearCache && $options.clearCache(...args)),
    j: common_vendor.o((...args) => $options.checkUpdate && $options.checkUpdate(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-7fad0a1c"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/settings/settings.js.map
