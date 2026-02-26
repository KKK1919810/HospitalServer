"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  data() {
    return {
      loading: true,
      currentStatus: "all",
      orderList: [],
      statusTabs: [
        { label: "全部", value: "all", count: 0 },
        { label: "待发货", value: 2, count: 0 },
        { label: "待收货", value: 3, count: 0 },
        { label: "已完成", value: 4, count: 0 }
      ]
    };
  },
  onLoad(options) {
    this.currentStatus = options.status || "all";
    this.loadOrderList();
  },
  onShow() {
    this.loadOrderList();
  },
  onPullDownRefresh() {
    this.loadOrderList().then(() => {
      common_vendor.index.stopPullDownRefresh();
    });
  },
  methods: {
    // 获取图片URL
    getImgUrl: utils_utils.getImgUrl,
    async loadOrderList() {
      try {
        this.loading = true;
        const params = {
          page: 1,
          size: 20
        };
        const userInfo = utils_utils.utils.userManager.getUserInfo();
        if (userInfo && userInfo.id) {
          params.userId = userInfo.id;
        }
        if (this.currentStatus !== "all") {
          params.status = this.currentStatus;
        }
        const response = await utils_api.orderAPI.getPage(params);
        this.orderList = response.data.list || [];
        this.updateStatusCounts(response.data.statusCounts || {});
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-list/order-list.vue:203", "加载订单列表失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },
    updateStatusCounts(counts) {
      this.statusTabs.forEach((tab) => {
        tab.count = counts[tab.value] || 0;
      });
    },
    switchStatus(status) {
      if (this.currentStatus === status)
        return;
      this.currentStatus = status;
      this.loadOrderList();
    },
    getStatusText(status) {
      const statusMap = {
        1: "待支付",
        2: "待发货",
        3: "待收货",
        4: "已完成",
        5: "已评价",
        "pending": "待支付",
        "paid": "待发货",
        "shipped": "已发货",
        "delivered": "待收货",
        "completed": "已完成",
        "cancelled": "已取消",
        "refunded": "已退款"
      };
      return statusMap[status] || "未知状态";
    },
    getStatusClass(status) {
      return {
        "pending": status === "pending" || status === 1,
        "paid": status === "paid" || status === 2,
        "shipped": status === "shipped",
        "delivered": status === "delivered" || status === 3,
        "completed": status === "completed" || status === 4 || status === 5,
        "cancelled": status === "cancelled",
        "refunded": status === "refunded"
      };
    },
    formatTime(timestamp) {
      const date = new Date(timestamp);
      return date.toLocaleString();
    },
    viewOrderDetail(order) {
      let url = "";
      switch (order.type) {
        case "medicine":
          url = "/pages/order-detail/order-detail?orderId=" + order.id;
          break;
        case "appointment":
          url = "/pages/appointment-detail/appointment-detail?appointmentId=" + order.id;
          break;
        case "consultation":
          url = "/pages/consultation-detail/consultation-detail?consultationId=" + order.id;
          break;
        default:
          return;
      }
      common_vendor.index.navigateTo({ url });
    },
    async cancelOrder(order) {
      const result = await common_vendor.index.showModal({
        title: "确认取消",
        content: "确定要取消这个订单吗？",
        confirmText: "确认取消",
        cancelText: "再想想"
      });
      if (!result.confirm)
        return;
      try {
        await utils_api.orderAPI.update({ id: order.id, status: 6 });
        common_vendor.index.showToast({
          title: "订单已取消",
          icon: "success"
        });
        this.loadOrderList();
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-list/order-list.vue:297", "取消订单失败:", error);
        common_vendor.index.showToast({
          title: error.message || "取消失败",
          icon: "none"
        });
      }
    },
    payOrder(order) {
      common_vendor.index.navigateTo({
        url: "/pages/payment/payment?orderId=" + order.id
      });
    },
    async remindDelivery(order) {
      try {
        await utils_api.orderAPI.update({ id: order.id, status: 2 });
        common_vendor.index.showToast({
          title: "催发货成功",
          icon: "success"
        });
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-list/order-list.vue:319", "催发货失败:", error);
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
        await utils_api.orderAPI.update({ id: order.id, status: 4 });
        common_vendor.index.showToast({
          title: "确认收货成功",
          icon: "success"
        });
        this.loadOrderList();
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-list/order-list.vue:344", "确认收货失败:", error);
        common_vendor.index.showToast({
          title: error.message || "操作失败",
          icon: "none"
        });
      }
    },
    reviewOrder(order) {
      common_vendor.index.navigateTo({
        url: "/pages/order-review/order-review?orderId=" + order.id
      });
    },
    goShopping() {
      common_vendor.index.switchTab({
        url: "/pages/pharmacy/pharmacy"
      });
    },
    goBack() {
      common_vendor.index.navigateBack();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.f($data.statusTabs, (tab, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(tab.label),
        b: tab.count > 0
      }, tab.count > 0 ? {
        c: common_vendor.t(tab.count)
      } : {}, {
        d: tab.value,
        e: $data.currentStatus === tab.value ? 1 : "",
        f: common_vendor.o(($event) => $options.switchStatus(tab.value), tab.value)
      });
    }),
    b: $data.loading
  }, $data.loading ? {} : $data.orderList.length > 0 ? {
    d: common_vendor.f($data.orderList, (order, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(order.orderNo),
        b: common_vendor.t($options.formatTime(order.createTime)),
        c: common_vendor.t($options.getStatusText(order.status)),
        d: common_vendor.n($options.getStatusClass(order.status)),
        e: order.type === "medicine"
      }, order.type === "medicine" ? common_vendor.e({
        f: common_vendor.f(order.items.slice(0, 3), (item, k1, i1) => {
          return {
            a: $options.getImgUrl(item.image),
            b: common_vendor.t(item.name),
            c: common_vendor.t(item.specification),
            d: common_vendor.t(item.quantity),
            e: common_vendor.t(item.price),
            f: item.id
          };
        }),
        g: order.items.length > 3
      }, order.items.length > 3 ? {
        h: common_vendor.t(order.items.length)
      } : {}) : order.type === "appointment" ? {
        j: $options.getImgUrl(order.doctorAvatar, "doctor"),
        k: common_vendor.t(order.doctorName),
        l: common_vendor.t(order.doctorTitle),
        m: common_vendor.t(order.departmentName),
        n: common_vendor.t(order.appointmentDate),
        o: common_vendor.t(order.appointmentTime)
      } : order.type === "consultation" ? {
        q: $options.getImgUrl(order.doctorAvatar, "doctor"),
        r: common_vendor.t(order.doctorName),
        s: common_vendor.t(order.doctorTitle),
        t: common_vendor.t(order.departmentName)
      } : {}, {
        i: order.type === "appointment",
        p: order.type === "consultation",
        v: common_vendor.t(order.actualAmount || order.payAmount),
        w: order.status === "delivered" || order.status === 3
      }, order.status === "delivered" || order.status === 3 ? {
        x: common_vendor.o(($event) => $options.confirmReceive(order), order.id)
      } : {}, {
        y: common_vendor.o(($event) => $options.viewOrderDetail(order), order.id),
        z: order.id,
        A: common_vendor.o(($event) => $options.viewOrderDetail(order), order.id)
      });
    })
  } : {
    e: common_assets._imports_0$6,
    f: common_vendor.o((...args) => $options.goShopping && $options.goShopping(...args))
  }, {
    c: $data.orderList.length > 0,
    g: $data.orderList.length > 0
  }, $data.orderList.length > 0 ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-2b66892e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/order-list/order-list.js.map
