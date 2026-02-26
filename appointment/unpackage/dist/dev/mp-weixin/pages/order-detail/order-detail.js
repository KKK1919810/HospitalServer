"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_utils = require("../../utils/utils.js");
const utils_api = require("../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      loading: true,
      orderId: "",
      orderInfo: {
        orderNo: "",
        status: "",
        totalAmount: "0.00",
        actualAmount: "0.00",
        receiverName: "",
        receiverPhone: "",
        receiverAddress: "",
        createTime: "",
        paymentTime: "",
        shippingTime: "",
        deliveryTime: "",
        items: []
      }
    };
  },
  onLoad(options) {
    this.orderId = options.orderId;
    this.loadOrderDetail();
  },
  methods: {
    // 获取图片URL
    getImgUrl: utils_utils.getImgUrl,
    async loadOrderDetail() {
      try {
        this.loading = true;
        const response = await utils_api.orderAPI.getById(this.orderId);
        this.orderInfo = response.data;
        common_vendor.index.__f__("log", "at pages/order-detail/order-detail.vue:166", "订单详情信息", response);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-detail/order-detail.vue:168", "加载订单详情失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },
    getStatusClass(status) {
      return {
        "pending": status === 1,
        "paid": status === 2,
        "shipped": status === 3,
        "delivered": status === 3,
        "completed": status === 4 || status === 5,
        "cancelled": status === 6
      };
    },
    getStatusIcon(status) {
      const iconMap = {
        1: "icon-clock",
        // 待付款
        2: "icon-check",
        // 待发货
        3: "icon-truck",
        // 待收货
        4: "icon-check-circle",
        // 已完成
        5: "icon-check-circle",
        // 已评价
        6: "icon-close-circle"
        // 已取消
      };
      return iconMap[status] || "icon-info";
    },
    getStatusTitle(status) {
      const titleMap = {
        1: "等待付款",
        2: "等待发货",
        3: "等待收货",
        4: "交易完成",
        5: "已评价",
        6: "订单已取消"
      };
      return titleMap[status] || "未知状态";
    },
    getStatusDesc(status) {
      const descMap = {
        1: "请尽快完成支付，超时订单将自动取消",
        2: "商家正在准备您的商品，请耐心等待",
        3: "商品正在配送中，请注意查收",
        4: "感谢您的购买，欢迎再次光临",
        5: "感谢您的评价，欢迎再次光临",
        6: "订单已取消，如有疑问请联系客服"
      };
      return descMap[status] || "";
    },
    formatTime(timestamp) {
      if (!timestamp)
        return "";
      const date = new Date(timestamp);
      return date.toLocaleString();
    },
    copyOrderNo() {
      common_vendor.index.setClipboardData({
        data: this.orderInfo.orderNo,
        success: () => {
          common_vendor.index.showToast({
            title: "订单号已复制",
            icon: "success"
          });
        }
      });
    },
    contactService() {
      common_vendor.index.navigateTo({
        url: "/pages/customer-service/customer-service"
      });
    },
    async cancelOrder() {
      const result = await common_vendor.index.showModal({
        title: "确认取消",
        content: "确定要取消这个订单吗？",
        confirmText: "确认取消",
        cancelText: "再想想"
      });
      if (!result.confirm)
        return;
      try {
        await this.$api.cancelOrder(this.orderId);
        common_vendor.index.showToast({
          title: "订单已取消",
          icon: "success"
        });
        this.loadOrderDetail();
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-detail/order-detail.vue:268", "取消订单失败:", error);
        common_vendor.index.showToast({
          title: error.message || "取消失败",
          icon: "none"
        });
      }
    },
    payOrder() {
      common_vendor.index.navigateTo({
        url: "/pages/payment/payment?orderId=" + this.orderId
      });
    },
    async remindDelivery() {
      try {
        await this.$api.remindDelivery(this.orderId);
        common_vendor.index.showToast({
          title: "催发货成功",
          icon: "success"
        });
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-detail/order-detail.vue:290", "催发货失败:", error);
        common_vendor.index.showToast({
          title: error.message || "操作失败",
          icon: "none"
        });
      }
    },
    async confirmReceive(order) {
      const result = await common_vendor.index.showModal({
        title: "确认收货",
        content: "确认已收到商品吗？",
        confirmText: "确认收货"
      });
      if (!result.confirm)
        return;
      try {
        await utils_api.orderAPI.update({ id: this.orderId, status: 4 });
        common_vendor.index.showToast({
          title: "确认收货成功",
          icon: "success"
        });
        this.loadOrderDetail();
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-detail/order-detail.vue:314", "确认收货失败:", error);
        common_vendor.index.showToast({
          title: error.message || "操作失败",
          icon: "none"
        });
      }
    },
    reviewOrder() {
      common_vendor.index.navigateTo({
        url: "/pages/order-review/order-review?orderId=" + this.orderId
      });
    },
    rebuyOrder() {
      const items = this.orderInfo.items.map((item) => ({
        id: item.medicineId,
        quantity: item.quantity
      }));
      common_vendor.index.navigateTo({
        url: "/pages/cart/cart?rebuy=" + JSON.stringify(items)
      });
    },
    goBack() {
      common_vendor.index.navigateBack();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : common_vendor.e({
    b: common_vendor.n($options.getStatusIcon($data.orderInfo.status)),
    c: common_vendor.n($options.getStatusClass($data.orderInfo.status)),
    d: common_vendor.t($options.getStatusTitle($data.orderInfo.status)),
    e: common_vendor.t($options.getStatusDesc($data.orderInfo.status)),
    f: common_vendor.t($data.orderInfo.receiverName || ""),
    g: common_vendor.t($data.orderInfo.receiverPhone || ""),
    h: common_vendor.t($data.orderInfo.receiverAddress || ""),
    i: common_vendor.f($data.orderInfo.items, (item, k0, i0) => {
      return {
        a: $options.getImgUrl(item == null ? void 0 : item.image),
        b: common_vendor.t((item == null ? void 0 : item.name) || ""),
        c: common_vendor.t((item == null ? void 0 : item.specification) || ""),
        d: common_vendor.t((item == null ? void 0 : item.price) || "0.00"),
        e: common_vendor.t((item == null ? void 0 : item.quantity) || 0),
        f: item == null ? void 0 : item.id
      };
    }),
    j: common_vendor.t($data.orderInfo.totalAmount || "0.00"),
    k: common_vendor.t($data.orderInfo.actualAmount || "0.00"),
    l: common_vendor.t($data.orderInfo.orderNo || ""),
    m: common_vendor.o((...args) => $options.copyOrderNo && $options.copyOrderNo(...args)),
    n: common_vendor.t($options.formatTime($data.orderInfo.createTime)),
    o: $data.orderInfo.paymentTime
  }, $data.orderInfo.paymentTime ? {
    p: common_vendor.t($options.formatTime($data.orderInfo.paymentTime))
  } : {}, {
    q: $data.orderInfo.shippingTime
  }, $data.orderInfo.shippingTime ? {
    r: common_vendor.t($options.formatTime($data.orderInfo.shippingTime))
  } : {}, {
    s: $data.orderInfo.deliveryTime
  }, $data.orderInfo.deliveryTime ? {
    t: common_vendor.t($options.formatTime($data.orderInfo.deliveryTime))
  } : {}), {
    v: !$data.loading
  }, !$data.loading ? common_vendor.e({
    w: $data.orderInfo.status === 3
  }, $data.orderInfo.status === 3 ? {
    x: common_vendor.o((...args) => $options.confirmReceive && $options.confirmReceive(...args))
  } : {}) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-71729483"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/order-detail/order-detail.js.map
