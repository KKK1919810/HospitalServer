"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_utils = require("../../utils/utils.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  methods: {
    goBack() {
      utils_utils.navigateBack();
    },
    callService() {
      common_vendor.index.makePhoneCall({
        phoneNumber: "400-123-4567"
      });
    },
    showPrivacy() {
      utils_utils.showToast("隐私政策页面开发中");
    },
    showTerms() {
      utils_utils.showToast("服务条款页面开发中");
    },
    showLicense() {
      utils_utils.showToast("软件许可页面开发中");
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    b: common_assets._imports_0$3,
    c: common_vendor.o((...args) => $options.callService && $options.callService(...args)),
    d: common_vendor.o((...args) => $options.showPrivacy && $options.showPrivacy(...args)),
    e: common_vendor.o((...args) => $options.showTerms && $options.showTerms(...args)),
    f: common_vendor.o((...args) => $options.showLicense && $options.showLicense(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-13a78ac6"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/about/about.js.map
