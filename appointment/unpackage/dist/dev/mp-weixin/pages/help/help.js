"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      searchText: "",
      helpCategories: [
        {
          title: "预约挂号",
          questions: [
            { title: "如何预约挂号？", answer: "您可以通过首页选择科室和医生进行预约挂号。" },
            { title: "预约成功后如何取消？", answer: "在预约记录中可以取消未开始的预约。" },
            { title: "预约费用如何支付？", answer: "支持微信支付、支付宝等多种支付方式。" }
          ]
        },
        {
          title: "在线问诊",
          questions: [
            { title: "如何发起在线问诊？", answer: "选择医生后点击在线问诊即可开始咨询。" },
            { title: "问诊费用如何计算？", answer: "不同医生的问诊费用不同，详情请查看医生介绍。" },
            { title: "问诊记录在哪里查看？", answer: "在个人中心的问诊记录中可以查看历史记录。" }
          ]
        },
        {
          title: "药品购买",
          questions: [
            { title: "如何购买药品？", answer: "通过药房页面搜索或浏览药品，加入购物车后结算。" },
            { title: "药品配送范围？", answer: "目前支持市区内配送，具体范围请咨询客服。" },
            { title: "药品质量保证？", answer: "所有药品均来自正规渠道，质量有保证。" }
          ]
        }
      ]
    };
  },
  methods: {
    goBack() {
      utils_utils.navigateBack();
    },
    showAnswer(question) {
      common_vendor.index.showModal({
        title: question.title,
        content: question.answer,
        showCancel: false
      });
    },
    callService() {
      common_vendor.index.makePhoneCall({
        phoneNumber: "400-123-4567"
      });
    },
    openChat() {
      utils_utils.showToast("在线客服功能开发中");
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    b: $data.searchText,
    c: common_vendor.o(($event) => $data.searchText = $event.detail.value),
    d: common_vendor.f($data.helpCategories, (category, index, i0) => {
      return {
        a: common_vendor.t(category.title),
        b: common_vendor.f(category.questions, (question, qIndex, i1) => {
          return {
            a: common_vendor.t(question.title),
            b: qIndex,
            c: common_vendor.o(($event) => $options.showAnswer(question), qIndex)
          };
        }),
        c: index
      };
    }),
    e: common_vendor.o((...args) => $options.callService && $options.callService(...args)),
    f: common_vendor.o((...args) => $options.openChat && $options.openChat(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-5194e907"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/help/help.js.map
