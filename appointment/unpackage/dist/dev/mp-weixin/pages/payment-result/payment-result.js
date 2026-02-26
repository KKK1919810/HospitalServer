"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      status: "success",
      // success | fail
      orderId: "",
      failReason: "",
      orderInfo: {
        orderNo: "",
        type: "",
        payAmount: "0.00",
        payTime: "",
        paymentMethod: ""
      }
    };
  },
  onLoad(options) {
    this.status = options.status || "success";
    this.orderId = options.orderId;
    this.failReason = options.reason || "";
    this.loadOrderInfo();
  },
  methods: {
    async loadOrderInfo() {
      try {
        const response = await utils_api.orderAPI.getById(this.orderId);
        common_vendor.index.__f__("log", "at pages/payment-result/payment-result.vue:124", "订单信息", response);
        this.orderInfo = response.data;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/payment-result/payment-result.vue:127", "加载订单信息失败:", error);
      }
    },
    getOrderTypeText(type) {
      const typeMap = {
        "appointment": "预约挂号",
        "medicine": "在线购药",
        "consultation": "在线问诊"
      };
      return typeMap[type] || "未知类型";
    },
    getPaymentMethodText(method) {
      const methodMap = {
        "wechat": "微信支付",
        "alipay": "支付宝",
        "balance": "余额支付"
      };
      return methodMap[method] || "未知方式";
    },
    formatTime(timestamp) {
      if (!timestamp)
        return "";
      const date = new Date(timestamp);
      return date.toLocaleString();
    },
    viewOrder() {
      let url = "";
      let isTabBar = false;
      switch (this.orderInfo.type) {
        case "appointment":
          url = "/pages/appointment-list/appointment-list";
          break;
        case "medicine":
          url = "/pages/order-list/order-list";
          break;
        case "consultation":
          url = "/pages/consultation-history/consultation-history";
          break;
        default:
          url = "/pages/index/index";
          isTabBar = true;
      }
      if (isTabBar) {
        common_vendor.index.reLaunch({
          url
        });
      } else {
        common_vendor.index.reLaunch({
          url
        });
      }
    },
    retryPayment() {
      common_vendor.index.navigateTo({
        url: "/pages/payment/payment?orderId=" + this.orderId
      });
    },
    goHome() {
      common_vendor.index.reLaunch({
        url: "/pages/index/index"
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.status === "success"
  }, $data.status === "success" ? {
    b: common_vendor.t($data.orderInfo.totalAmount)
  } : {
    c: common_vendor.t($data.failReason || "支付过程中出现问题，请重试"),
    d: common_vendor.t($data.orderInfo.totalAmount)
  }, {
    e: common_vendor.t($data.orderInfo.orderNo),
    f: common_vendor.t($options.formatTime($data.orderInfo.createTime)),
    g: $data.status === "success"
  }, $data.status === "success" ? common_vendor.e({
    h: $data.orderInfo.type === "appointment"
  }, $data.orderInfo.type === "appointment" ? {} : {}, {
    i: $data.orderInfo.type === "appointment"
  }, $data.orderInfo.type === "appointment" ? {} : {}, {
    j: $data.orderInfo.type === "medicine"
  }, $data.orderInfo.type === "medicine" ? {} : {}, {
    k: $data.orderInfo.type === "medicine"
  }, $data.orderInfo.type === "medicine" ? {} : {}, {
    l: $data.orderInfo.type === "consultation"
  }, $data.orderInfo.type === "consultation" ? {} : {}, {
    m: $data.orderInfo.type === "consultation"
  }, $data.orderInfo.type === "consultation" ? {} : {}) : {}, {
    n: $data.status === "success"
  }, $data.status === "success" ? {
    o: common_vendor.o((...args) => $options.viewOrder && $options.viewOrder(...args)),
    p: common_vendor.o((...args) => $options.goHome && $options.goHome(...args))
  } : {
    q: common_vendor.o((...args) => $options.retryPayment && $options.retryPayment(...args)),
    r: common_vendor.o((...args) => $options.goHome && $options.goHome(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-10caf290"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/payment-result/payment-result.js.map
