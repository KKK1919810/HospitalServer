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
      // 0-全部, 1-待就诊, 2-已就诊, 
      statusTabs: [
        { label: "全部", value: 0 },
        { label: "待就诊", value: 1 },
        { label: "已就诊", value: 2 }
      ],
      appointmentList: [],
      loading: false,
      hasMore: true,
      page: 1,
      pageSize: 10
    };
  },
  onLoad() {
    this.loadAppointmentList();
  },
  onReachBottom() {
    if (this.hasMore && !this.loading) {
      this.loadMore();
    }
  },
  onPullDownRefresh() {
    this.refreshList();
  },
  methods: {
    goBack() {
      common_vendor.index.navigateBack();
    },
    switchStatus(status) {
      this.currentStatus = status;
      this.refreshList();
    },
    async loadAppointmentList(isLoadMore = false) {
      if (this.loading)
        return;
      this.loading = true;
      try {
        const userInfo = utils_utils.userManager.getUserInfo();
        if (!userInfo || !userInfo.id) {
          utils_utils.showToast("请先登录");
          common_vendor.index.navigateTo({ url: "/pages/login/login" });
          return;
        }
        const params = {
          page: isLoadMore ? this.page : 1,
          pageSize: this.pageSize,
          userId: userInfo.id
          // 添加用户ID过滤
        };
        if (this.currentStatus !== 0) {
          params.status = this.currentStatus;
        }
        const result = await utils_api.appointmentAPI.getPageVO(params);
        common_vendor.index.__f__("log", "at pages/appointment-list/appointment-list.vue:158", "获取预约列表结果:", result);
        if (result.code === 200) {
          const newList = result.data.list || [];
          if (isLoadMore) {
            this.appointmentList = [...this.appointmentList, ...newList];
          } else {
            this.appointmentList = newList;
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
        common_vendor.index.__f__("error", "at pages/appointment-list/appointment-list.vue:178", "加载预约列表失败:", error);
        utils_utils.showToast("加载失败，请重试");
      } finally {
        this.loading = false;
        common_vendor.index.stopPullDownRefresh();
      }
    },
    loadMore() {
      this.loadAppointmentList(true);
    },
    refreshList() {
      this.page = 1;
      this.hasMore = true;
      this.loadAppointmentList();
    },
    viewDetail(appointment) {
      common_vendor.index.navigateTo({
        url: `/pages/appointment-detail/appointment-detail?appointmentId=${appointment.id}`
      });
    },
    async cancelAppointment(appointment) {
      common_vendor.index.__f__("log", "at pages/appointment-list/appointment-list.vue:203", "开始取消预约");
      const res = await new Promise((resolve) => {
        common_vendor.index.showModal({
          title: "确认取消",
          content: "确定要取消这个预约吗？",
          success: (result) => {
            common_vendor.index.__f__("log", "at pages/appointment-list/appointment-list.vue:210", "uni.showModal success:", result);
            resolve(result);
          },
          fail: (error) => {
            common_vendor.index.__f__("log", "at pages/appointment-list/appointment-list.vue:214", "uni.showModal fail:", error);
            resolve({ confirm: false });
          }
        });
      });
      common_vendor.index.__f__("log", "at pages/appointment-list/appointment-list.vue:220", "最终结果:", res);
      if (!res.confirm) {
        common_vendor.index.__f__("log", "at pages/appointment-list/appointment-list.vue:222", "用户取消了操作");
        return;
      }
      try {
        const cancelResult = await utils_api.appointmentAPI.cancel(appointment.id);
        if (cancelResult.code === 200) {
          utils_utils.showToast("取消成功");
          this.refreshList();
        } else {
          utils_utils.showToast(cancelResult.message || "取消失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/appointment-list/appointment-list.vue:236", "取消预约失败:", error);
        utils_utils.showToast("取消失败，请重试");
      }
    },
    rescheduleAppointment(appointment) {
      common_vendor.index.navigateTo({
        url: `/pages/appointment/appointment?doctorId=${appointment.doctorId}&reschedule=true&appointmentId=${appointment.id}`
      });
    },
    goToAppointment() {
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
        2: "status-completed",
        3: "status-cancelled",
        4: "status-refunded"
      };
      return classMap[status] || "status-unknown";
    },
    getDoctorAvatar(avatarPath) {
      return utils_utils.getDoctorAvatar(avatarPath);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.f($data.statusTabs, (tab, index, i0) => {
      return {
        a: common_vendor.t(tab.label),
        b: index,
        c: $data.currentStatus === tab.value ? 1 : "",
        d: common_vendor.o(($event) => $options.switchStatus(tab.value), index)
      };
    }),
    b: $data.appointmentList.length > 0
  }, $data.appointmentList.length > 0 ? {
    c: common_vendor.f($data.appointmentList, (appointment, k0, i0) => {
      return common_vendor.e({
        a: $options.getDoctorAvatar(appointment.doctorAvatar),
        b: common_vendor.t(appointment.doctorName),
        c: common_vendor.t(appointment.doctorTitle),
        d: common_vendor.t(appointment.departmentName),
        e: common_vendor.t($options.getStatusText(appointment.status, "appointment")),
        f: common_vendor.n($options.getStatusClass(appointment.status)),
        g: common_vendor.t(appointment.appointmentDate),
        h: common_vendor.t(appointment.appointmentTime),
        i: common_vendor.t(appointment.patientName),
        j: common_vendor.t(appointment.registrationFee),
        k: appointment.symptoms
      }, appointment.symptoms ? {
        l: common_vendor.t(appointment.symptoms)
      } : {}, {
        m: common_vendor.o(($event) => $options.viewDetail(appointment), appointment.id),
        n: appointment.status === 1
      }, appointment.status === 1 ? {
        o: common_vendor.o(($event) => $options.cancelAppointment(appointment), appointment.id)
      } : {}, {
        p: appointment.id
      });
    })
  } : {
    d: common_assets._imports_0$1
  }, {
    e: $data.hasMore && $data.appointmentList.length > 0
  }, $data.hasMore && $data.appointmentList.length > 0 ? common_vendor.e({
    f: !$data.loading
  }, !$data.loading ? {} : {}) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-6a68608d"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/appointment-list/appointment-list.js.map
