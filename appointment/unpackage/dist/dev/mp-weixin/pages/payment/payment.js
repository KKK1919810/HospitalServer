"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_utils = require("../../utils/utils.js");
const utils_api = require("../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      loading: true,
      paying: false,
      showPasswordModal: false,
      password: "",
      passwordError: "",
      orderId: "",
      orderInfo: {},
      selectedMethod: "",
      selectedCoupon: null,
      paymentMethods: [
        {
          id: "wechat",
          name: "微信支付",
          description: "推荐使用微信支付",
          icon: "/static/images/wechat-pay.png"
        },
        {
          id: "alipay",
          name: "支付宝",
          description: "支持花呗分期付款",
          icon: "/static/images/alipay.png"
        },
        {
          id: "balance",
          name: "余额支付",
          description: "当前余额：¥128.50",
          icon: "/static/images/balance.png"
        }
      ],
      keyboard: [
        [{ value: "1", label: "1" }, { value: "2", label: "2" }, { value: "3", label: "3" }],
        [{ value: "4", label: "4" }, { value: "5", label: "5" }, { value: "6", label: "6" }],
        [{ value: "7", label: "7" }, { value: "8", label: "8" }, { value: "9", label: "9" }],
        [{ value: "", label: "" }, { value: "0", label: "0" }, { value: "delete", label: "删除", type: "delete" }]
      ]
    };
  },
  computed: {
    finalAmount() {
      let amount = parseFloat(this.orderInfo.originalAmount || 0);
      if (this.orderInfo.deliveryFee) {
        amount += parseFloat(this.orderInfo.deliveryFee);
      }
      if (this.selectedCoupon) {
        amount -= parseFloat(this.selectedCoupon.amount);
      }
      return amount.toFixed(2);
    }
  },
  onLoad(options) {
    this.orderId = options.orderId;
    this.loadOrderInfo();
  },
  methods: {
    getImgUrl: utils_utils.getImgUrl,
    async loadOrderInfo() {
      try {
        this.loading = true;
        const response = await utils_api.orderAPI.getById(this.orderId);
        this.orderInfo = response.data;
        this.selectedMethod = "wechat";
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/payment/payment.vue:276", "加载订单信息失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },
    selectPaymentMethod(methodId) {
      this.selectedMethod = methodId;
    },
    selectCoupon() {
      common_vendor.index.navigateTo({
        url: "/pages/coupon-list/coupon-list?orderId=" + this.orderId
      });
    },
    getOrderTypeText(type) {
      const typeMap = {
        "appointment": "预约挂号",
        "medicine": "在线购药",
        "consultation": "在线问诊"
      };
      return typeMap[type] || "未知类型";
    },
    formatTime(timestamp) {
      const date = new Date(timestamp);
      return date.toLocaleString();
    },
    submitPayment() {
      if (!this.selectedMethod || this.paying)
        return;
      if (this.selectedMethod === "balance") {
        this.showPasswordModal = true;
      } else {
        this.processPayment();
      }
    },
    async processPayment() {
      var _a;
      try {
        this.paying = true;
        const paymentData = {
          orderId: this.orderId,
          paymentMethod: this.selectedMethod,
          amount: this.finalAmount,
          couponId: (_a = this.selectedCoupon) == null ? void 0 : _a.id
        };
        if (this.selectedMethod === "balance") {
          paymentData.password = this.password;
        }
        const response = await utils_api.paymentAPI.create(paymentData);
        if (this.selectedMethod === "wechat") {
          await this.wechatPay(response.data);
        } else if (this.selectedMethod === "alipay") {
          await this.alipay(response.data);
        } else {
          this.paymentSuccess();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/payment/payment.vue:348", "支付失败:", error);
        if (error.message.includes("密码")) {
          this.passwordError = "支付密码错误";
        } else {
          common_vendor.index.showToast({
            title: error.message || "支付失败",
            icon: "none"
          });
        }
      } finally {
        this.paying = false;
      }
    },
    async wechatPay(paymentInfo) {
      return new Promise((resolve, reject) => {
        common_vendor.index.requestPayment({
          provider: "wxpay",
          timeStamp: paymentInfo.timeStamp,
          nonceStr: paymentInfo.nonceStr,
          package: paymentInfo.package,
          signType: paymentInfo.signType,
          paySign: paymentInfo.paySign,
          success: () => {
            this.paymentSuccess();
            resolve();
          },
          fail: (error) => {
            reject(new Error("微信支付失败"));
          }
        });
      });
    },
    async alipay(paymentInfo) {
      return new Promise((resolve, reject) => {
        common_vendor.index.requestPayment({
          provider: "alipay",
          orderInfo: paymentInfo.orderInfo,
          success: () => {
            this.paymentSuccess();
            resolve();
          },
          fail: (error) => {
            reject(new Error("支付宝支付失败"));
          }
        });
      });
    },
    paymentSuccess() {
      this.showPasswordModal = false;
      common_vendor.index.showToast({
        title: "支付成功",
        icon: "success"
      });
      setTimeout(() => {
        common_vendor.index.redirectTo({
          url: "/pages/payment-result/payment-result?orderId=" + this.orderId + "&status=success"
        });
      }, 1500);
    },
    handleKeyboard(key) {
      if (key.value === "delete") {
        this.password = this.password.slice(0, -1);
        this.passwordError = "";
      } else if (key.value && this.password.length < 6) {
        this.password += key.value;
        this.passwordError = "";
        if (this.password.length === 6) {
          setTimeout(() => {
            this.processPayment();
          }, 300);
        }
      }
    },
    closePasswordModal() {
      this.showPasswordModal = false;
      this.password = "";
      this.passwordError = "";
    },
    goBack() {
      common_vendor.index.navigateBack();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    b: $data.loading
  }, $data.loading ? {} : common_vendor.e({
    c: common_vendor.t($data.orderInfo.orderNo),
    d: common_vendor.t($options.formatTime($data.orderInfo.createTime)),
    e: common_vendor.t($options.getOrderTypeText($data.orderInfo.type)),
    f: $data.orderInfo.type === "appointment"
  }, $data.orderInfo.type === "appointment" ? {
    g: common_vendor.t($data.orderInfo.departmentName),
    h: common_vendor.t($data.orderInfo.doctorName),
    i: common_vendor.t($data.orderInfo.appointmentDate),
    j: common_vendor.t($data.orderInfo.appointmentTime)
  } : $data.orderInfo.type === "medicine" ? {
    l: common_vendor.f($data.orderInfo.items, (item, k0, i0) => {
      return {
        a: $options.getImgUrl(item.image, "/static/medicine-placeholder.png"),
        b: common_vendor.t(item.name),
        c: common_vendor.t(item.specification),
        d: common_vendor.t(item.quantity),
        e: common_vendor.t(item.price),
        f: item.id
      };
    })
  } : $data.orderInfo.type === "consultation" ? {
    n: common_vendor.t($data.orderInfo.doctorName),
    o: common_vendor.t($data.orderInfo.departmentName)
  } : {}, {
    k: $data.orderInfo.type === "medicine",
    m: $data.orderInfo.type === "consultation",
    p: common_vendor.f($data.paymentMethods, (method, k0, i0) => {
      return common_vendor.e({
        a: method.icon,
        b: common_vendor.t(method.name),
        c: common_vendor.t(method.description),
        d: $data.selectedMethod === method.id
      }, $data.selectedMethod === method.id ? {} : {}, {
        e: $data.selectedMethod === method.id ? 1 : "",
        f: method.id,
        g: $data.selectedMethod === method.id ? 1 : "",
        h: common_vendor.o(($event) => $options.selectPaymentMethod(method.id), method.id)
      });
    }),
    q: $data.selectedCoupon
  }, $data.selectedCoupon ? {
    r: common_vendor.t($data.selectedCoupon.amount)
  } : {}, {
    s: common_vendor.o((...args) => $options.selectCoupon && $options.selectCoupon(...args)),
    t: common_vendor.t($data.orderInfo.originalAmount),
    v: $data.orderInfo.deliveryFee > 0
  }, $data.orderInfo.deliveryFee > 0 ? {
    w: common_vendor.t($data.orderInfo.deliveryFee)
  } : {}, {
    x: $data.selectedCoupon
  }, $data.selectedCoupon ? {
    y: common_vendor.t($data.selectedCoupon.amount)
  } : {}, {
    z: common_vendor.t($options.finalAmount)
  }), {
    A: common_vendor.t($options.finalAmount),
    B: common_vendor.t($data.paying ? "支付中..." : "立即支付"),
    C: !$data.selectedMethod || $data.paying ? 1 : "",
    D: common_vendor.o((...args) => $options.submitPayment && $options.submitPayment(...args)),
    E: $data.showPasswordModal
  }, $data.showPasswordModal ? common_vendor.e({
    F: common_vendor.o((...args) => $options.closePasswordModal && $options.closePasswordModal(...args)),
    G: common_vendor.t($options.finalAmount),
    H: common_vendor.f(6, (item, index, i0) => {
      return common_vendor.e({
        a: $data.password.length > index
      }, $data.password.length > index ? {} : {}, {
        b: index,
        c: $data.password.length > index ? 1 : ""
      });
    }),
    I: $data.passwordError
  }, $data.passwordError ? {
    J: common_vendor.t($data.passwordError)
  } : {}, {
    K: common_vendor.f($data.keyboard, (row, rowIndex, i0) => {
      return {
        a: common_vendor.f(row, (key, k1, i1) => {
          return common_vendor.e({
            a: key.type === "delete"
          }, key.type === "delete" ? {} : {
            b: common_vendor.t(key.label)
          }, {
            c: key.value,
            d: common_vendor.n(key.type),
            e: common_vendor.o(($event) => $options.handleKeyboard(key), key.value)
          });
        }),
        b: rowIndex
      };
    }),
    L: common_vendor.o(() => {
    }),
    M: common_vendor.o((...args) => $options.closePasswordModal && $options.closePasswordModal(...args))
  }) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-eade9ab2"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/payment/payment.js.map
