"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const navbar = () => "../../components/common/navbar.js";
const _sfc_main = {
  components: {
    navbar
  },
  data() {
    return {
      doctorId: "",
      doctorInfo: null,
      dateList: [],
      selectedDate: "",
      selectedTime: "",
      selectedScheduleId: null,
      selectedSlotId: null,
      timePeriods: [],
      patientInfo: {
        name: "",
        phone: "",
        idCard: "",
        symptoms: ""
      },
      submitting: false
    };
  },
  onLoad(options) {
    if (options.doctorId) {
      this.doctorId = options.doctorId;
      this.loadDoctorInfo();
      this.initDateList();
      this.initTimeSlots();
    }
  },
  methods: {
    goBack() {
      common_vendor.index.navigateBack();
    },
    async loadDoctorInfo() {
      try {
        const result = await utils_api.doctorAPI.getDetail(this.doctorId);
        if (result.code === 200) {
          this.doctorInfo = result.data;
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/appointment/appointment.vue:146", "加载医生信息失败:", error);
        utils_utils.showToast("加载医生信息失败");
      }
    },
    initDateList() {
      this.dateList = utils_utils.getFutureDates(7);
      this.selectedDate = this.dateList[0].date;
    },
    initTimeSlots() {
      const slots = utils_utils.generateTimeSlots();
      const morningSlots = slots.filter((slot) => slot.period === "上午");
      const afternoonSlots = slots.filter((slot) => slot.period === "下午");
      this.timePeriods = [
        {
          name: "上午",
          slots: morningSlots
        },
        {
          name: "下午",
          slots: afternoonSlots
        }
      ];
    },
    selectDate(date) {
      this.selectedDate = date;
      this.selectedTime = "";
    },
    selectTime(slot) {
      if (!slot.available)
        return;
      this.selectedTime = slot.time;
      this.selectedScheduleId = 1;
      this.selectedSlotId = 1;
    },
    validateForm() {
      if (!this.selectedDate) {
        utils_utils.showToast("请选择预约日期");
        return false;
      }
      if (!this.selectedTime) {
        utils_utils.showToast("请选择预约时间");
        return false;
      }
      if (!this.patientInfo.name.trim()) {
        utils_utils.showToast("请输入患者姓名");
        return false;
      }
      if (!this.patientInfo.phone.trim()) {
        utils_utils.showToast("请输入手机号");
        return false;
      }
      if (!utils_utils.validatePhone(this.patientInfo.phone)) {
        utils_utils.showToast("手机号格式不正确");
        return false;
      }
      if (!this.patientInfo.idCard.trim()) {
        utils_utils.showToast("请输入身份证号");
        return false;
      }
      if (!utils_utils.validateIdCard(this.patientInfo.idCard)) {
        utils_utils.showToast("身份证号格式不正确");
        return false;
      }
      return true;
    },
    async confirmAppointment() {
      if (!this.validateForm())
        return;
      const userInfo = utils_utils.userManager.getUserInfo();
      if (!userInfo || !userInfo.id) {
        utils_utils.showToast("请先登录");
        common_vendor.index.navigateTo({ url: "/pages/login/login" });
        return;
      }
      this.submitting = true;
      try {
        const appointmentData = {
          userId: userInfo.id,
          doctorId: this.doctorId,
          departmentId: this.doctorInfo.departmentId,
          scheduleId: this.selectedScheduleId,
          slotId: this.selectedSlotId,
          appointmentDate: this.selectedDate,
          startTime: this.selectedTime,
          patientName: this.patientInfo.name,
          patientPhone: this.patientInfo.phone,
          patientIdCard: this.patientInfo.idCard,
          registrationFee: this.doctorInfo.registrationFee
        };
        const result = await utils_api.appointmentAPI.create(appointmentData);
        if (result.code === 200) {
          utils_utils.showModal("预约成功", "您的预约已提交成功，请按时就诊").then(() => {
            common_vendor.index.navigateBack();
          });
        } else {
          utils_utils.showToast(result.message || "预约失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/appointment/appointment.vue:266", "预约失败:", error);
        utils_utils.showToast("预约失败，请重试");
      } finally {
        this.submitting = false;
      }
    }
  }
};
if (!Array) {
  const _component_navbar = common_vendor.resolveComponent("navbar");
  _component_navbar();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  var _a;
  return common_vendor.e({
    a: common_vendor.o($options.goBack),
    b: common_vendor.p({
      title: "预约挂号",
      ["show-back"]: true
    }),
    c: $data.doctorInfo
  }, $data.doctorInfo ? {
    d: $data.doctorInfo.avatar || "/static/default-avatar.png",
    e: common_vendor.t($data.doctorInfo.name),
    f: common_vendor.t($data.doctorInfo.title),
    g: common_vendor.t($data.doctorInfo.departmentName),
    h: common_vendor.t($data.doctorInfo.registrationFee)
  } : {}, {
    i: common_vendor.f($data.dateList, (date, index, i0) => {
      return {
        a: common_vendor.t(date.display),
        b: common_vendor.t(date.weekday),
        c: index,
        d: $data.selectedDate === date.date ? 1 : "",
        e: common_vendor.o(($event) => $options.selectDate(date.date), index)
      };
    }),
    j: common_vendor.f($data.timePeriods, (period, k0, i0) => {
      return {
        a: common_vendor.t(period.name),
        b: common_vendor.f(period.slots, (slot, k1, i1) => {
          return {
            a: common_vendor.t(slot.time),
            b: slot.time,
            c: $data.selectedTime === slot.time ? 1 : "",
            d: !slot.available ? 1 : "",
            e: common_vendor.o(($event) => $options.selectTime(slot), slot.time)
          };
        }),
        c: period.name
      };
    }),
    k: $data.patientInfo.name,
    l: common_vendor.o(($event) => $data.patientInfo.name = $event.detail.value),
    m: $data.patientInfo.phone,
    n: common_vendor.o(($event) => $data.patientInfo.phone = $event.detail.value),
    o: $data.patientInfo.idCard,
    p: common_vendor.o(($event) => $data.patientInfo.idCard = $event.detail.value),
    q: $data.patientInfo.symptoms,
    r: common_vendor.o(($event) => $data.patientInfo.symptoms = $event.detail.value),
    s: common_vendor.t(((_a = $data.doctorInfo) == null ? void 0 : _a.registrationFee) || 0),
    t: common_vendor.o((...args) => $options.confirmAppointment && $options.confirmAppointment(...args)),
    v: $data.submitting
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-ef2dfbea"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/appointment/appointment.js.map
