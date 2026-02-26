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
      // 0-全部, 1-待回复, 2-已回复, 3-已关闭
      statusTabs: [
        { label: "全部", value: 0 },
        { label: "待回复", value: 1 },
        { label: "已回复", value: 2 }
      ],
      consultationList: [],
      loading: false,
      hasMore: true,
      page: 1,
      pageSize: 10
    };
  },
  onLoad() {
    this.loadConsultationList();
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
    goBack() {
      common_vendor.index.navigateBack();
    },
    switchStatus(status) {
      this.currentStatus = status;
      this.refreshList();
    },
    async loadConsultationList(isLoadMore = false) {
      if (this.loading)
        return;
      this.loading = true;
      try {
        const params = {
          page: isLoadMore ? this.page : 1,
          pageSize: this.pageSize
        };
        if (this.currentStatus !== 0) {
          params.status = this.currentStatus;
        }
        const result = await utils_api.consultationAPI.getByPatient(params);
        common_vendor.index.__f__("log", "at pages/consultation-list/consultation-list.vue:175", "问诊记录", result);
        if (result.code === 200) {
          const newList = result.data.list || [];
          if (isLoadMore) {
            this.consultationList = [...this.consultationList, ...newList];
          } else {
            this.consultationList = newList;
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
        common_vendor.index.__f__("error", "at pages/consultation-list/consultation-list.vue:195", "加载问诊列表失败:", error);
        utils_utils.showToast("加载失败，请重试");
      } finally {
        this.loading = false;
        common_vendor.index.stopPullDownRefresh();
      }
    },
    loadMore() {
      this.loadConsultationList(true);
    },
    refreshList() {
      this.page = 1;
      this.hasMore = true;
      this.loadConsultationList();
    },
    viewDetail(consultation) {
      common_vendor.index.navigateTo({
        url: `/pages/consultation/consultation?id=${consultation.id}`
      });
    },
    continueConsultation(consultation) {
      common_vendor.index.navigateTo({
        url: `/pages/consultation/consultation?id=${consultation.id}`
      });
    },
    evaluateConsultation(consultation) {
      common_vendor.index.navigateTo({
        url: `/pages/evaluation/evaluation?consultationId=${consultation.id}&doctorId=${consultation.doctorId}`
      });
    },
    goToConsultation() {
      common_vendor.index.switchTab({
        url: "/pages/index/index"
      });
    },
    getStatusText(status, type) {
      return utils_utils.getStatusText(status, type);
    },
    getStatusClass(status) {
      const classMap = {
        1: "status-ongoing",
        2: "status-completed",
        3: "status-cancelled"
      };
      return classMap[status] || "status-unknown";
    },
    formatDateTime(dateTime) {
      return utils_utils.formatDateTime(dateTime);
    },
    getImgUrl(imagePath, defaultImage) {
      const result = utils_utils.getImgUrl(imagePath, defaultImage);
      common_vendor.index.__f__("log", "at pages/consultation-list/consultation-list.vue:256", "图片路径处理:", imagePath, "->", result);
      return result;
    },
    onImageLoad(e) {
      common_vendor.index.__f__("log", "at pages/consultation-list/consultation-list.vue:261", "图片加载成功:", e);
    },
    onImageError(e) {
      common_vendor.index.__f__("error", "at pages/consultation-list/consultation-list.vue:265", "图片加载失败:", e);
      common_vendor.index.__f__("error", "at pages/consultation-list/consultation-list.vue:266", "图片src:", e.target.src);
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
    b: $data.consultationList.length > 0
  }, $data.consultationList.length > 0 ? {
    c: common_vendor.f($data.consultationList, (consultation, k0, i0) => {
      return common_vendor.e({
        a: $options.getImgUrl(consultation.doctorAvatar, "/static/default-avatar.png"),
        b: common_vendor.o((...args) => $options.onImageError && $options.onImageError(...args), consultation.id),
        c: common_vendor.o((...args) => $options.onImageLoad && $options.onImageLoad(...args), consultation.id),
        d: common_vendor.t(consultation.doctorName),
        e: common_vendor.t(consultation.doctorTitle),
        f: common_vendor.t(consultation.departmentName),
        g: common_vendor.t($options.getStatusText(consultation.status, "consultation")),
        h: common_vendor.n($options.getStatusClass(consultation.status)),
        i: consultation.title
      }, consultation.title ? {
        j: common_vendor.t(consultation.title)
      } : {}, {
        k: common_vendor.t($options.formatDateTime(consultation.createTime)),
        l: consultation.consultationTime
      }, consultation.consultationTime ? {
        m: common_vendor.t($options.formatDateTime(consultation.consultationTime))
      } : {}, {
        n: common_vendor.t(consultation.patientName),
        o: common_vendor.t(consultation.consultationFee),
        p: consultation.symptoms
      }, consultation.symptoms ? {
        q: common_vendor.t(consultation.symptoms)
      } : {}, {
        r: consultation.lastMessage
      }, consultation.lastMessage ? {
        s: common_vendor.t(consultation.lastMessage.senderType === "doctor" ? "医生" : "患者"),
        t: common_vendor.t($options.formatDateTime(consultation.lastMessage.createTime)),
        v: common_vendor.t(consultation.lastMessage.content)
      } : {}, {
        w: common_vendor.o(($event) => $options.viewDetail(consultation), consultation.id),
        x: consultation.id,
        y: common_vendor.o(($event) => $options.viewDetail(consultation), consultation.id)
      });
    })
  } : {
    d: common_assets._imports_0$2,
    e: common_vendor.o((...args) => $options.goToConsultation && $options.goToConsultation(...args))
  }, {
    f: $data.hasMore && $data.consultationList.length > 0
  }, $data.hasMore && $data.consultationList.length > 0 ? common_vendor.e({
    g: !$data.loading
  }, !$data.loading ? {} : {}) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-41b7a1cf"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/consultation-list/consultation-list.js.map
