"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      doctorId: "",
      doctorInfo: {},
      dateList: [],
      selectedDate: "",
      scheduleList: [],
      selectedSlot: null,
      loading: false
    };
  },
  computed: {
    // 上午时间段
    morningSlots() {
      return this.scheduleList.filter((slot) => {
        const hour = parseInt(slot.startTime.split(":")[0]);
        return hour < 12;
      });
    },
    // 下午时间段
    afternoonSlots() {
      return this.scheduleList.filter((slot) => {
        const hour = parseInt(slot.startTime.split(":")[0]);
        return hour >= 14;
      });
    }
  },
  onLoad(options) {
    this.doctorId = options.doctorId;
    this.initData();
  },
  methods: {
    // 获取图片URL
    getImgUrl: utils_utils.getImgUrl,
    // 获取医生头像
    getDoctorAvatar: utils_utils.getDoctorAvatar,
    // 初始化数据
    async initData() {
      var _a;
      await this.loadDoctorInfo();
      this.generateDateList();
      this.selectedDate = ((_a = this.dateList[0]) == null ? void 0 : _a.value) || "";
      if (this.selectedDate) {
        await this.loadSchedule();
      }
    },
    // 返回上一页
    goBack() {
      utils_utils.navigateBack();
    },
    // 加载医生信息
    async loadDoctorInfo() {
      if (!this.doctorId) {
        common_vendor.index.__f__("error", "at pages/doctor-detail/doctor-detail.vue:216", "医生ID为空");
        utils_utils.showToast("医生ID参数错误");
        return;
      }
      try {
        common_vendor.index.__f__("log", "at pages/doctor-detail/doctor-detail.vue:222", "正在加载医生信息，ID:", this.doctorId);
        const res = await utils_api.doctorAPI.getVOById(this.doctorId);
        if (res.code === 200) {
          this.doctorInfo = {
            ...res.data,
            experience: Math.floor(Math.random() * 20) + 5
          };
          common_vendor.index.__f__("log", "at pages/doctor-detail/doctor-detail.vue:230", "医生信息加载成功:", this.doctorInfo);
        } else {
          utils_utils.showToast(res.message || "加载医生信息失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/doctor-detail/doctor-detail.vue:235", "加载医生信息失败:", error);
        utils_utils.showToast("网络错误，请稍后重试");
      }
    },
    // 生成日期列表（未来7天）
    generateDateList() {
      const dates = [];
      const today = /* @__PURE__ */ new Date();
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const weekDays = ["日", "一", "二", "三", "四", "五", "六"];
        dates.push({
          value: utils_utils.formatDate(date, "YYYY-MM-DD"),
          week: i === 0 ? "今天" : `周${weekDays[date.getDay()]}`,
          day: date.getDate(),
          month: `${date.getMonth() + 1}月`
        });
      }
      this.dateList = dates;
    },
    // 选择日期
    async selectDate(date) {
      this.selectedDate = date;
      this.selectedSlot = null;
      await this.loadSchedule();
    },
    // 加载排班信息
    async loadSchedule() {
      try {
        const res = await utils_api.scheduleAPI.getByDoctorAndDate(this.doctorId, this.selectedDate);
        common_vendor.index.__f__("log", "at pages/doctor-detail/doctor-detail.vue:273", "排班数据", res);
        if (res.code === 200 && res.data && res.data.length > 0) {
          this.scheduleList = await this.processScheduleData(res.data);
        } else {
          this.scheduleList = [];
          common_vendor.index.__f__("log", "at pages/doctor-detail/doctor-detail.vue:280", "该日期暂无排班数据");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/doctor-detail/doctor-detail.vue:283", "加载排班失败:", error);
        this.scheduleList = [];
      }
    },
    // 处理后端返回的排班数据，根据slot_duration生成具体时间段
    async processScheduleData(scheduleData) {
      const slots = [];
      for (const schedule of scheduleData) {
        try {
          const timeSlotsRes = await utils_api.scheduleAPI.getTimeSlots(schedule.id);
          common_vendor.index.__f__("log", "at pages/doctor-detail/doctor-detail.vue:299", "timeSlotsRes = ", timeSlotsRes);
          if (timeSlotsRes.code === 200 && timeSlotsRes.data) {
            timeSlotsRes.data.forEach((slot, index) => {
              slots.push({
                id: `schedule_${schedule.id}_slot_${index}`,
                startTime: slot.startTime,
                endTime: slot.endTime,
                status: slot.status,
                doctorId: this.doctorId,
                date: this.selectedDate,
                scheduleId: schedule.id,
                slotId: slot.slotId,
                slotDuration: schedule.slotDuration
              });
            });
          } else {
          }
        } catch (error) {
          common_vendor.index.__f__("error", "at pages/doctor-detail/doctor-detail.vue:321", "获取时段详情失败:", error);
        }
      }
      common_vendor.index.__f__("log", "at pages/doctor-detail/doctor-detail.vue:328", `最终生成${slots.length}个可预约时间段`);
      return slots;
    },
    // 降级处理：生成基于排班信息的时段
    generateFallbackSlots(schedule) {
      const { startTime, endTime, slotDuration, totalSlots, availableSlots } = schedule;
      const slots = [];
      const timeSlots = this.generateTimeSlots(startTime, endTime, slotDuration || 15);
      timeSlots.forEach((timeSlot, slotIndex) => {
        let status = "available";
        if (availableSlots === 0) {
          status = "booked";
        } else if (slotIndex >= availableSlots) {
          status = Math.random() > 0.5 ? "booked" : "available";
        }
        slots.push({
          id: `fallback_${schedule.id}_slot_${slotIndex}`,
          startTime: timeSlot.startTime,
          endTime: timeSlot.endTime,
          status,
          doctorId: this.doctorId,
          date: this.selectedDate,
          scheduleId: schedule.id,
          slotDuration
        });
      });
      return slots;
    },
    // 生成模拟排班数据
    generateMockSchedule() {
      const slots = [];
      const slotDuration = 15;
      const morningSlots = this.generateTimeSlots("08:00", "12:00", slotDuration);
      const afternoonSlots = this.generateTimeSlots("14:00", "18:00", slotDuration);
      const allSlots = [...morningSlots, ...afternoonSlots];
      const statuses = ["available", "booked", "unavailable"];
      allSlots.forEach((slot, index) => {
        const status = statuses[Math.floor(Math.random() * 3)];
        const finalStatus = Math.random() > 0.4 ? "available" : status;
        slots.push({
          id: `slot_${index}`,
          startTime: slot.startTime,
          endTime: slot.endTime,
          status: finalStatus,
          doctorId: this.doctorId,
          date: this.selectedDate
        });
      });
      this.scheduleList = slots;
    },
    // 根据开始时间、结束时间和时间间隔生成时间段
    generateTimeSlots(startTime, endTime, slotDuration) {
      const slots = [];
      const [startHour, startMinute] = startTime.split(":").map(Number);
      const [endHour, endMinute] = endTime.split(":").map(Number);
      let currentHour = startHour;
      let currentMinute = startMinute;
      const endTotalMinutes = endHour * 60 + endMinute;
      while (currentHour * 60 + currentMinute < endTotalMinutes) {
        const slotStartTime = `${String(currentHour).padStart(2, "0")}:${String(currentMinute).padStart(2, "0")}`;
        let nextMinute = currentMinute + slotDuration;
        let nextHour = currentHour;
        if (nextMinute >= 60) {
          nextHour += Math.floor(nextMinute / 60);
          nextMinute = nextMinute % 60;
        }
        if (nextHour * 60 + nextMinute > endTotalMinutes) {
          break;
        }
        const slotEndTime = `${String(nextHour).padStart(2, "0")}:${String(nextMinute).padStart(2, "0")}`;
        slots.push({
          startTime: slotStartTime,
          endTime: slotEndTime
        });
        currentHour = nextHour;
        currentMinute = nextMinute;
      }
      return slots;
    },
    // 选择时间段
    selectSlot(slot) {
      if (slot.status !== "available") {
        utils_utils.showToast("该时间段不可预约");
        return;
      }
      this.selectedSlot = slot.id;
    },
    // 获取时间段状态文本
    getSlotStatusText(status) {
      const statusMap = {
        available: "可约",
        booked: "已约",
        unavailable: "停诊"
      };
      return statusMap[status] || "未知";
    },
    // 获取预约按钮文本
    getAppointmentButtonText() {
      if (!this.selectedSlot) {
        return "请选择时间段";
      }
      return "立即预约";
    },
    // 预约挂号
    async makeAppointment() {
      if (!this.selectedSlot) {
        return;
      }
      const selectedSlotInfo = this.scheduleList.find((slot) => slot.id === this.selectedSlot);
      if (!selectedSlotInfo) {
        utils_utils.showToast("请选择有效的时间段");
        return;
      }
      try {
        const confirmed = await utils_utils.showModal({
          title: "确认预约",
          content: `确认预约${this.doctorInfo.name}医生
时间：${this.selectedDate} ${selectedSlotInfo.startTime}-${selectedSlotInfo.endTime}
费用：¥${this.doctorInfo.registrationFee}`,
          confirmText: "确认预约",
          cancelText: "取消"
        });
        common_vendor.index.__f__("log", "at pages/doctor-detail/doctor-detail.vue:484", "jj confirmed =", confirmed);
        if (!confirmed)
          return;
        common_vendor.index.showLoading({ title: "预约中..." });
        const userInfo = utils_utils.userManager.getUserInfo();
        common_vendor.index.__f__("log", "at pages/doctor-detail/doctor-detail.vue:489", "jj userInfo", userInfo);
        const appointmentData = {
          doctorId: this.doctorId,
          scheduleId: selectedSlotInfo.scheduleId,
          slotId: selectedSlotInfo.slotId || 1,
          appointmentDate: this.selectedDate,
          startTime: selectedSlotInfo.startTime,
          endTime: selectedSlotInfo.endTime,
          registrationFee: this.doctorInfo.registrationFee,
          userId: userInfo.id,
          patientName: userInfo.realName,
          patientIdCard: userInfo.idCard,
          patientPhone: userInfo.phone,
          departmentId: this.doctorInfo.departmentId
        };
        common_vendor.index.__f__("log", "at pages/doctor-detail/doctor-detail.vue:506", "jj appointmentData", appointmentData);
        const res = await utils_api.appointmentAPI.create(appointmentData);
        common_vendor.index.__f__("log", "at pages/doctor-detail/doctor-detail.vue:508", "预约结果", res);
        common_vendor.index.hideLoading();
        if (res.code === 200) {
          utils_utils.showToast("预约成功！");
          setTimeout(() => {
            utils_utils.navigateTo(`/pages/appointment-detail/appointment-detail?appointmentId=${res.data.id}`);
          }, 1500);
        } else {
          utils_utils.showToast(res.message || "预约失败，请稍后重试");
        }
      } catch (error) {
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/doctor-detail/doctor-detail.vue:524", "预约失败:", error);
        utils_utils.showToast("网络错误，请稍后重试");
      }
    },
    // 开始在线问诊（参考 consultation-select 实现）
    async startConsultation() {
      if (Number(this.doctorInfo.status) !== 1) {
        utils_utils.showToast("医生当前离线，无法进行问诊");
        return;
      }
      try {
        const confirmed = await utils_utils.showModal({
          title: "开始问诊",
          content: `确认与${this.doctorInfo.name}医生开始在线问诊？
问诊费用：¥${this.doctorInfo.consultationFee || 50}`,
          confirmText: "开始问诊",
          cancelText: "取消"
        });
        if (!confirmed)
          return;
        const consultationInfo = await this.showConsultationInputDialog();
        if (!consultationInfo)
          return;
        const consultationData = {
          doctorId: Number(this.doctorId),
          consultationFee: this.doctorInfo.consultationFee || 50,
          title: consultationInfo.title,
          description: consultationInfo.description,
          patientName: consultationInfo.patientName || "匿名患者",
          patientGender: consultationInfo.patientGender === "男" ? 1 : consultationInfo.patientGender === "女" ? 2 : null,
          patientAge: consultationInfo.patientAge,
          images: consultationInfo.images && consultationInfo.images.length > 0 ? JSON.stringify(consultationInfo.images) : null
        };
        const createRes = await utils_api.consultationAPI.create(consultationData);
        if (createRes.code === 200) {
          utils_utils.navigateTo(`/pages/consultation/consultation?consultationId=${createRes.data}`);
        } else {
          utils_utils.showToast(createRes.message || "创建问诊失败，请稍后重试");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/doctor-detail/doctor-detail.vue:576", "开始问诊失败:", error);
        utils_utils.showToast("开始问诊失败，请稍后重试");
      }
    },
    // 问诊信息输入对话框（使用页面事件返回数据）
    showConsultationInputDialog() {
      return new Promise((resolve) => {
        common_vendor.index.navigateTo({
          url: "/pages/consultation-input/consultation-input",
          events: {
            consultationInputComplete: (data) => {
              if (data && data.title && data.description && data.patientName) {
                resolve({
                  title: data.title,
                  description: data.description,
                  patientName: data.patientName,
                  patientGender: data.patientGender,
                  patientAge: data.patientAge,
                  images: data.images || []
                });
              } else {
                resolve(null);
              }
            }
          }
        });
      });
    },
    // 获取默认简介
    getDefaultIntroduction() {
      return `${this.doctorInfo.name}医生，${this.doctorInfo.title}，从事临床工作${this.doctorInfo.experience || 10}年，具有丰富的临床经验和扎实的理论基础。擅长${this.doctorInfo.specialty || "常见疾病的诊断和治疗"}，对患者耐心细致，深受患者信赖。`;
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $options.getDoctorAvatar($data.doctorInfo.avatar),
    b: common_vendor.t($data.doctorInfo.name),
    c: common_vendor.t($data.doctorInfo.title),
    d: common_vendor.t($data.doctorInfo.departmentName),
    e: common_vendor.t($data.doctorInfo.registrationFee),
    f: common_vendor.t($data.doctorInfo.specialty || "常见疾病的诊断和治疗，具有丰富的临床经验"),
    g: common_vendor.t($data.doctorInfo.introduction || $options.getDefaultIntroduction()),
    h: common_vendor.f($data.dateList, (date, index, i0) => {
      return {
        a: common_vendor.t(date.week),
        b: common_vendor.t(date.day),
        c: common_vendor.t(date.month),
        d: index,
        e: $data.selectedDate === date.value ? 1 : "",
        f: common_vendor.o(($event) => $options.selectDate(date.value), index)
      };
    }),
    i: $options.morningSlots.length > 0
  }, $options.morningSlots.length > 0 ? {
    j: common_vendor.f($options.morningSlots, (slot, index, i0) => {
      return {
        a: common_vendor.t(slot.startTime),
        b: common_vendor.t(slot.endTime),
        c: common_vendor.t($options.getSlotStatusText(slot.status)),
        d: index,
        e: $data.selectedSlot === slot.id ? 1 : "",
        f: slot.status !== "available" ? 1 : "",
        g: common_vendor.o(($event) => $options.selectSlot(slot), index)
      };
    })
  } : {}, {
    k: $options.afternoonSlots.length > 0
  }, $options.afternoonSlots.length > 0 ? {
    l: common_vendor.f($options.afternoonSlots, (slot, index, i0) => {
      return {
        a: common_vendor.t(slot.startTime),
        b: common_vendor.t(slot.endTime),
        c: common_vendor.t($options.getSlotStatusText(slot.status)),
        d: index,
        e: $data.selectedSlot === slot.id ? 1 : "",
        f: slot.status !== "available" ? 1 : "",
        g: common_vendor.o(($event) => $options.selectSlot(slot), index)
      };
    })
  } : {}, {
    m: $options.morningSlots.length === 0 && $options.afternoonSlots.length === 0
  }, $options.morningSlots.length === 0 && $options.afternoonSlots.length === 0 ? {} : {}, {
    n: common_vendor.t(Number($data.doctorInfo.status) === 1 ? "立即问诊" : "医生离线"),
    o: Number($data.doctorInfo.status) !== 1 ? 1 : "",
    p: common_vendor.o((...args) => $options.startConsultation && $options.startConsultation(...args)),
    q: common_vendor.t($options.getAppointmentButtonText()),
    r: !$data.selectedSlot ? 1 : "",
    s: common_vendor.o((...args) => $options.makeAppointment && $options.makeAppointment(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-5d935a6e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/doctor-detail/doctor-detail.js.map
