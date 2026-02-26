"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const common_assets = require("../../common/assets.js");
const navbar = () => "../../components/common/navbar.js";
const _sfc_main = {
  components: {
    navbar
  },
  data() {
    return {
      currentStatus: 0,
      // 0-全部, 1-待支付, 2-已支付, 3-已完成, 4-已取消, 5-已退款
      statusTabs: [
        { label: "全部", value: 0 },
        { label: "待支付", value: 1 },
        { label: "已支付", value: 2 },
        { label: "已完成", value: 3 },
        { label: "已取消", value: 4 }
      ],
      orderList: [],
      loading: false,
      hasMore: true,
      page: 1,
      pageSize: 10
    };
  },
  onLoad(options) {
    if (options.status) {
      this.currentStatus = parseInt(options.status);
    }
    this.loadOrderList();
  },
  onReachBottom() {
    if (this.hasMore && !this.loading) {
      this.loadMore();
    }
  },
  onPullDownRefresh() {
    this.refreshList();
  },
  onShow() {
    this.refreshList();
  },
  methods: {
    getImgUrl: utils_utils.getImgUrl,
    goBack() {
      common_vendor.index.navigateBack();
    },
    switchStatus(status) {
      this.currentStatus = status;
      this.refreshList();
    },
    async loadOrderList(isLoadMore = false) {
      if (this.loading)
        return;
      this.loading = true;
      try {
        const params = {
          page: isLoadMore ? this.page : 1,
          pageSize: this.pageSize,
          status: this.currentStatus === 0 ? void 0 : this.currentStatus
        };
        const result = await utils_api.orderAPI.getList(params);
        if (result.code === 200) {
          const newList = result.data.list || [];
          if (isLoadMore) {
            this.orderList = [...this.orderList, ...newList];
          } else {
            this.orderList = newList;
            this.page = 1;
          }
          this.hasMore = newList.length === this.pageSize;
          if (isLoadMore) {
            this.page++;
          }
        } else {
          utils_utils.showToast(result.message || "加载失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order/order.vue:244", "加载订单列表失败:", error);
        utils_utils.showToast("加载失败，请重试");
      } finally {
        this.loading = false;
        common_vendor.index.stopPullDownRefresh();
      }
    },
    loadMore() {
      this.loadOrderList(true);
    },
    refreshList() {
      this.page = 1;
      this.hasMore = true;
      this.loadOrderList();
    },
    viewOrderDetail(order) {
      common_vendor.index.navigateTo({
        url: `/pages/order-detail/order-detail?id=${order.id}`
      });
    },
    async cancelOrder(order) {
      const result = await utils_utils.showModal("确认取消");
      if (!result.confirm)
        return;
      try {
        const cancelResult = await utils_api.orderAPI.cancel(order.id);
        if (cancelResult.code === 200) {
          utils_utils.showToast("取消成功");
          this.refreshList();
        } else {
          utils_utils.showToast(cancelResult.message || "取消失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order/order.vue:282", "取消订单失败:", error);
        utils_utils.showToast("取消失败，请重试");
      }
    },
    async payOrder(order) {
      try {
        const result = await utils_api.paymentAPI.createPayment({
          orderId: order.id,
          amount: order.totalAmount
        });
        if (result.code === 200) {
          common_vendor.index.navigateTo({
            url: `/pages/payment/payment?orderId=${order.id}&paymentId=${result.data.paymentId}`
          });
        } else {
          utils_utils.showToast(result.message || "支付失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order/order.vue:303", "创建支付失败:", error);
        utils_utils.showToast("支付失败，请重试");
      }
    },
    contactService(order) {
      common_vendor.index.navigateTo({
        url: `/pages/customer-service/customer-service?orderId=${order.id}`
      });
    },
    evaluateOrder(order) {
      let url = "";
      if (order.type === "appointment") {
        url = `/pages/evaluation/evaluation?appointmentId=${order.relatedId}&doctorId=${order.doctorId}`;
      } else if (order.type === "consultation") {
        url = `/pages/evaluation/evaluation?consultationId=${order.relatedId}&doctorId=${order.doctorId}`;
      }
      if (url) {
        common_vendor.index.navigateTo({ url });
      }
    },
    async deleteOrder(order) {
      const result = await utils_utils.showModal("确认删除");
      if (!result.confirm)
        return;
      try {
        const deleteResult = await utils_api.orderAPI.delete(order.id);
        if (deleteResult.code === 200) {
          utils_utils.showToast("删除成功");
          this.refreshList();
        } else {
          utils_utils.showToast(deleteResult.message || "删除失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order/order.vue:341", "删除订单失败:", error);
        utils_utils.showToast("删除失败，请重试");
      }
    },
    goToHome() {
      common_vendor.index.switchTab({
        url: "/pages/index/index"
      });
    },
    getStatusText(status, type) {
      return utils_utils.getStatusText(status, type);
    },
    getStatusClass(status) {
      const classMap = {
        1: "status-pending",
        2: "status-paid",
        3: "status-completed",
        4: "status-cancelled",
        5: "status-refunded"
      };
      return classMap[status] || "status-unknown";
    },
    getTypeText(type) {
      const typeMap = {
        "appointment": "预约挂号",
        "consultation": "在线问诊",
        "medicine": "药品订单"
      };
      return typeMap[type] || "未知类型";
    },
    getTypeClass(type) {
      const classMap = {
        "appointment": "type-appointment",
        "consultation": "type-consultation",
        "medicine": "type-medicine"
      };
      return classMap[type] || "type-unknown";
    },
    formatDateTime(dateTime) {
      return utils_utils.formatDateTime(dateTime);
    }
  }
};
if (!Array) {
  const _component_navbar = common_vendor.resolveComponent("navbar");
  _component_navbar();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o($options.goBack),
    b: common_vendor.p({
      title: "我的订单",
      ["show-back"]: true
    }),
    c: common_vendor.f($data.statusTabs, (tab, index, i0) => {
      return {
        a: common_vendor.t(tab.label),
        b: index,
        c: $data.currentStatus === tab.value ? 1 : "",
        d: common_vendor.o(($event) => $options.switchStatus(tab.value), index)
      };
    }),
    d: $data.orderList.length > 0
  }, $data.orderList.length > 0 ? {
    e: common_vendor.f($data.orderList, (order, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(order.orderNumber),
        b: common_vendor.t($options.formatDateTime(order.createTime)),
        c: common_vendor.t($options.getStatusText(order.status, "order")),
        d: common_vendor.n($options.getStatusClass(order.status)),
        e: common_vendor.t($options.getTypeText(order.type)),
        f: common_vendor.n($options.getTypeClass(order.type)),
        g: order.type === "appointment"
      }, order.type === "appointment" ? {
        h: order.doctorAvatar || "/static/default-avatar.png",
        i: common_vendor.t(order.doctorName),
        j: common_vendor.t(order.doctorTitle),
        k: common_vendor.t(order.departmentName),
        l: common_vendor.t(order.appointmentDate),
        m: common_vendor.t(order.appointmentTime),
        n: common_vendor.t(order.patientName)
      } : order.type === "consultation" ? {
        p: order.doctorAvatar || "/static/default-avatar.png",
        q: common_vendor.t(order.doctorName),
        r: common_vendor.t(order.doctorTitle),
        s: common_vendor.t(order.departmentName),
        t: common_vendor.t(order.consultationType),
        v: common_vendor.t(order.patientName)
      } : order.type === "medicine" ? {
        x: common_vendor.f(order.medicines, (medicine, index, i1) => {
          return {
            a: $options.getImgUrl(medicine.image, "/static/default-medicine.png"),
            b: common_vendor.t(medicine.name),
            c: common_vendor.t(medicine.specification),
            d: common_vendor.t(medicine.quantity),
            e: common_vendor.t(medicine.price),
            f: index
          };
        })
      } : {}, {
        o: order.type === "consultation",
        w: order.type === "medicine",
        y: common_vendor.t(order.totalAmount),
        z: common_vendor.o(($event) => $options.viewOrderDetail(order), order.id),
        A: order.status === 1
      }, order.status === 1 ? {
        B: common_vendor.o(($event) => $options.cancelOrder(order), order.id),
        C: common_vendor.o(($event) => $options.payOrder(order), order.id)
      } : order.status === 2 ? {
        E: common_vendor.o(($event) => $options.contactService(order), order.id)
      } : order.status === 3 && !order.isEvaluated ? {
        G: common_vendor.o(($event) => $options.evaluateOrder(order), order.id)
      } : order.status === 4 || order.status === 5 ? {
        I: common_vendor.o(($event) => $options.deleteOrder(order), order.id)
      } : {}, {
        D: order.status === 2,
        F: order.status === 3 && !order.isEvaluated,
        H: order.status === 4 || order.status === 5,
        J: order.id,
        K: common_vendor.o(($event) => $options.viewOrderDetail(order), order.id)
      });
    })
  } : {
    f: common_assets._imports_0$5,
    g: common_vendor.o((...args) => $options.goToHome && $options.goToHome(...args))
  }, {
    h: $data.hasMore && $data.orderList.length > 0
  }, $data.hasMore && $data.orderList.length > 0 ? common_vendor.e({
    i: !$data.loading
  }, !$data.loading ? {} : {}) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-93207a4f"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/order/order.js.map
