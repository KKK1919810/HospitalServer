"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      appointmentId: "",
      appointmentInfo: {},
      userInfo: {},
      loading: false
    };
  },
  onLoad(options) {
    this.appointmentId = options.appointmentId || options.id || "";
    this.userInfo = utils_utils.getUserInfo();
    this.loadAppointmentDetail();
  },
  methods: {
    // 返回上一页
    goBack() {
      common_vendor.index.navigateBack();
    },
    // 加载预约详情
    async loadAppointmentDetail() {
      this.loading = true;
      common_vendor.index.__f__("log", "at pages/appointment-detail/appointment-detail.vue:188", "appointmentId ", this.appointmentId);
      try {
        const res = await utils_api.appointmentAPI.getVOById(this.appointmentId);
        common_vendor.index.__f__("log", "at pages/appointment-detail/appointment-detail.vue:191", "预约详情 ", res);
        if (res.code === 200) {
          this.appointmentInfo = {
            ...res.data,
            // 添加一些模拟数据
            status: res.data.status || "confirmed",
            appointmentNumber: res.data.appointmentNumber || `A${Date.now().toString().slice(-6)}`,
            createTime: res.data.createTime || (/* @__PURE__ */ new Date()).toISOString(),
            patientName: res.data.patientName || this.userInfo.name,
            patientPhone: res.data.patientPhone || this.userInfo.phone,
            patientIdCard: res.data.patientIdCard || this.userInfo.idCard
          };
        } else {
          utils_utils.showToast(res.message || "加载预约详情失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/appointment-detail/appointment-detail.vue:207", "加载预约详情失败:", error);
        utils_utils.showToast("网络错误，请稍后重试");
        this.generateMockData();
      } finally {
        this.loading = false;
      }
    },
    // 生成模拟数据
    generateMockData() {
      const departments = ["内科", "外科", "儿科", "妇科", "骨科", "眼科"];
      const doctors = [
        { name: "张医生", title: "主任医师" },
        { name: "李医生", title: "副主任医师" },
        { name: "王医生", title: "主治医师" }
      ];
      const randomDoctor = doctors[Math.floor(Math.random() * doctors.length)];
      const tomorrow = /* @__PURE__ */ new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      this.appointmentInfo = {
        id: this.appointmentId || "123456",
        status: "confirmed",
        appointmentNumber: `A${Date.now().toString().slice(-6)}`,
        appointmentDate: tomorrow.toISOString().split("T")[0],
        startTime: "09:00",
        endTime: "09:30",
        departmentName: departments[Math.floor(Math.random() * departments.length)],
        doctorName: randomDoctor.name,
        doctorTitle: randomDoctor.title,
        registrationFee: [30, 50, 80, 120][Math.floor(Math.random() * 4)],
        createTime: (/* @__PURE__ */ new Date()).toISOString(),
        patientName: this.userInfo.name || "张三",
        patientPhone: this.userInfo.phone || "138****5678",
        patientIdCard: this.userInfo.idCard || "320***********1234",
        remark: ""
      };
    },
    // 获取状态图标
    getStatusIcon(status) {
      const iconMap = {
        1: "⏳",
        2: "✅",
        3: "❌"
      };
      return iconMap[status] || "❓";
    },
    // 获取状态样式类
    getStatusClass(status) {
      return `status-${status}`;
    },
    // 获取状态文本
    getStatusText(status) {
      const statusMap = {
        1: "待就诊，2",
        2: "已就诊，3",
        3: "已取消"
      };
      return statusMap[status] || "未知状态";
    },
    // 获取状态描述
    getStatusDescription(status) {
      const descriptionMap = {
        pending: "您的预约正在等待医院确认，请耐心等待",
        confirmed: "预约已确认，请按时到院就诊",
        completed: "就诊已完成，感谢您的信任",
        cancelled: "预约已取消，如有需要可重新预约"
      };
      return descriptionMap[status] || "";
    },
    // 格式化日期时间
    formatDateTime(dateTimeStr) {
      if (!dateTimeStr)
        return "";
      return utils_utils.formatDateTime(new Date(dateTimeStr));
    },
    // 是否可以取消
    canCancel(status) {
      return ["pending", "confirmed"].includes(status);
    },
    // 是否可以改约
    canReschedule(status) {
      return ["pending", "confirmed"].includes(status);
    },
    // 取消预约
    async cancelAppointment() {
      try {
        const confirmed = await utils_utils.showModal({
          title: "确认取消",
          content: "确定要取消这个预约吗？取消后将无法恢复。",
          confirmText: "确认取消",
          cancelText: "再想想"
        });
        if (!confirmed)
          return;
        common_vendor.index.showLoading({ title: "取消中..." });
        const res = await utils_api.appointmentAPI.cancel(this.appointmentId);
        common_vendor.index.hideLoading();
        if (res.code === 200) {
          utils_utils.showToast("取消成功");
          this.appointmentInfo.status = "cancelled";
        } else {
          utils_utils.showToast(res.message || "取消失败，请稍后重试");
        }
      } catch (error) {
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/appointment-detail/appointment-detail.vue:328", "取消预约失败:", error);
        utils_utils.showToast("网络错误，请稍后重试");
      }
    },
    // 改约时间
    rescheduleAppointment() {
      utils_utils.navigateTo(`/pages/doctor-detail/doctor-detail?id=${this.appointmentInfo.doctorId}&reschedule=true&appointmentId=${this.appointmentId}`);
    },
    // 查看病历
    viewMedicalRecord() {
      utils_utils.navigateTo(`/pages/medical-record/medical-record?appointmentId=${this.appointmentId}`);
    },
    // 开始问诊
    startConsultation() {
      utils_utils.navigateTo(`/pages/consultation/consultation?appointmentId=${this.appointmentId}&doctorId=${this.appointmentInfo.doctorId}`);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    b: common_vendor.t($options.getStatusIcon($data.appointmentInfo.status)),
    c: common_vendor.n($options.getStatusClass($data.appointmentInfo.status)),
    d: common_vendor.t($options.getStatusText($data.appointmentInfo.status)),
    e: common_vendor.t($data.appointmentInfo.appointmentNumber || "A" + $data.appointmentInfo.id),
    f: common_vendor.t($options.getStatusDescription($data.appointmentInfo.status)),
    g: common_vendor.t($data.appointmentInfo.appointmentDate),
    h: common_vendor.t($data.appointmentInfo.appointmentTime),
    i: common_vendor.t($data.appointmentInfo.departmentName),
    j: common_vendor.t($data.appointmentInfo.doctorName),
    k: common_vendor.t($data.appointmentInfo.doctorTitle),
    l: common_vendor.t($data.appointmentInfo.registrationFee),
    m: common_vendor.t($options.formatDateTime($data.appointmentInfo.createTime)),
    n: $data.appointmentInfo.remark
  }, $data.appointmentInfo.remark ? {
    o: common_vendor.t($data.appointmentInfo.remark)
  } : {}, {
    p: common_vendor.t($data.appointmentInfo.patientName || $data.userInfo.name),
    q: common_vendor.t($data.appointmentInfo.patientPhone || $data.userInfo.phone),
    r: common_vendor.t($data.appointmentInfo.patientIdCard || $data.userInfo.idCard || "未填写"),
    s: $options.canCancel($data.appointmentInfo.status)
  }, $options.canCancel($data.appointmentInfo.status) ? {
    t: common_vendor.o((...args) => $options.cancelAppointment && $options.cancelAppointment(...args))
  } : {}, {
    v: $options.canReschedule($data.appointmentInfo.status)
  }, $options.canReschedule($data.appointmentInfo.status) ? {
    w: common_vendor.o((...args) => $options.rescheduleAppointment && $options.rescheduleAppointment(...args))
  } : {}, {
    x: $data.appointmentInfo.status === "completed"
  }, $data.appointmentInfo.status === "completed" ? {
    y: common_vendor.o((...args) => $options.viewMedicalRecord && $options.viewMedicalRecord(...args))
  } : {}, {
    z: $data.appointmentInfo.status === "confirmed"
  }, $data.appointmentInfo.status === "confirmed" ? {
    A: common_vendor.o((...args) => $options.startConsultation && $options.startConsultation(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-722ac895"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/appointment-detail/appointment-detail.js.map
