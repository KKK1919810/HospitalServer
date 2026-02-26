"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      consultationId: "",
      consultationDetail: null,
      messages: [],
      loading: false,
      userInfo: {}
    };
  },
  onLoad(options) {
    this.consultationId = options.id;
    this.userInfo = utils_utils.getUserInfo();
    this.loadConsultationDetail();
  },
  methods: {
    // 返回上一页
    goBack() {
      utils_utils.navigateBack();
    },
    // 加载问诊详情
    async loadConsultationDetail() {
      this.loading = true;
      try {
        const res = await utils_api.consultationAPI.getById(this.consultationId);
        if (res.code === 200) {
          this.consultationDetail = res.data;
          this.loadMessages();
        } else {
          utils_utils.showToast(res.message || "加载问诊详情失败");
          this.generateMockDetail();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/consultation-detail/consultation-detail.vue:279", "加载问诊详情失败:", error);
        this.generateMockDetail();
      } finally {
        this.loading = false;
      }
    },
    // 加载消息记录
    async loadMessages() {
      try {
        const res = await utils_api.consultationAPI.getMessages(this.consultationId);
        if (res.code === 200) {
          this.messages = res.data || [];
        } else {
          this.generateMockMessages();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/consultation-detail/consultation-detail.vue:299", "加载消息记录失败:", error);
        this.generateMockMessages();
      }
    },
    // 生成模拟详情
    generateMockDetail() {
      const startTime = /* @__PURE__ */ new Date();
      startTime.setHours(startTime.getHours() - 2);
      const endTime = /* @__PURE__ */ new Date();
      endTime.setHours(endTime.getHours() - 1);
      this.consultationDetail = {
        id: this.consultationId,
        consultationNumber: `C${Date.now().toString().slice(-8)}`,
        status: "completed",
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration: 60,
        doctorName: "张医生",
        doctorTitle: "主任医师",
        departmentName: "内科",
        doctorAvatar: "/static/doctor-avatar.png",
        experience: 15,
        rating: 98,
        patientName: this.userInfo.name || "患者",
        patientGender: "M",
        patientAge: 28,
        patientPhone: "138****8888",
        chiefComplaint: "头痛，持续3天，伴有恶心呕吐，疼痛程度逐渐加重，影响正常工作和休息。",
        symptoms: ["头痛", "恶心", "呕吐", "乏力"],
        diagnosis: "偏头痛",
        suggestion: "建议规律作息，避免熬夜，减少压力，可适当服用止痛药物。如症状持续或加重，建议到医院进一步检查。",
        followUpAdvice: "一周后复诊，如有异常及时就医",
        consultationFee: 50,
        prescriptionFee: 0
      };
      this.generateMockMessages();
    },
    // 生成模拟消息
    generateMockMessages() {
      const baseTime = new Date(this.consultationDetail.startTime);
      this.messages = [
        {
          id: "msg_1",
          senderType: "patient",
          messageType: "text",
          content: "医生您好，我最近几天一直头痛，想咨询一下",
          sendTime: new Date(baseTime.getTime() + 1e3).toISOString()
        },
        {
          id: "msg_2",
          senderType: "doctor",
          messageType: "text",
          content: "您好，请详细描述一下头痛的具体情况，比如疼痛的位置、性质、持续时间等",
          sendTime: new Date(baseTime.getTime() + 6e4).toISOString()
        },
        {
          id: "msg_3",
          senderType: "patient",
          messageType: "text",
          content: "主要是太阳穴两侧疼痛，跳痛的感觉，已经持续3天了，还伴有恶心想吐",
          sendTime: new Date(baseTime.getTime() + 12e4).toISOString()
        },
        {
          id: "msg_4",
          senderType: "doctor",
          messageType: "text",
          content: "根据您的描述，这很可能是偏头痛。请问您最近是否有熬夜、压力大或者饮食不规律的情况？",
          sendTime: new Date(baseTime.getTime() + 18e4).toISOString()
        },
        {
          id: "msg_5",
          senderType: "patient",
          messageType: "text",
          content: "是的，最近工作比较忙，经常加班到很晚，睡眠不太好",
          sendTime: new Date(baseTime.getTime() + 24e4).toISOString()
        },
        {
          id: "msg_6",
          senderType: "doctor",
          messageType: "text",
          content: "建议您规律作息，避免熬夜，减少工作压力。可以适当服用一些止痛药物缓解症状。如果症状持续或加重，建议到医院进一步检查。",
          sendTime: new Date(baseTime.getTime() + 3e5).toISOString()
        }
      ];
    },
    // 获取状态样式类
    getStatusClass(status) {
      return `status-${status}`;
    },
    // 获取状态文本
    getStatusText(status) {
      const statusMap = {
        waiting: "等待中",
        ongoing: "进行中",
        completed: "已完成",
        cancelled: "已取消"
      };
      return statusMap[status] || "未知";
    },
    // 格式化日期时间
    formatDateTime(dateStr) {
      if (!dateStr)
        return "";
      return utils_utils.formatDateTime(new Date(dateStr));
    },
    // 格式化消息时间
    formatMessageTime(dateStr) {
      if (!dateStr)
        return "";
      return utils_utils.formatDateTime(new Date(dateStr));
    },
    // 计算总费用
    getTotalFee() {
      const consultationFee = this.consultationDetail.consultationFee || 0;
      const prescriptionFee = this.consultationDetail.prescriptionFee || 0;
      return consultationFee + prescriptionFee;
    },
    // 预览图片
    previewImage(imageUrl) {
      common_vendor.index.previewImage({
        current: imageUrl,
        urls: [imageUrl]
      });
    },
    // 查看处方
    viewPrescription(prescriptionId) {
      utils_utils.navigateTo(`/pages/prescription/prescription?id=${prescriptionId}`);
    },
    // 下载报告
    downloadReport() {
      utils_utils.showToast("报告下载功能开发中");
    },
    // 再次问诊
    consultAgain() {
      utils_utils.navigateTo(`/pages/doctor-detail/doctor-detail?id=${this.consultationDetail.doctorId}`);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    b: $data.loading
  }, $data.loading ? {} : $data.consultationDetail ? common_vendor.e({
    d: common_vendor.t($options.getStatusText($data.consultationDetail.status)),
    e: common_vendor.n($options.getStatusClass($data.consultationDetail.status)),
    f: common_vendor.t($data.consultationDetail.consultationNumber),
    g: common_vendor.t($options.formatDateTime($data.consultationDetail.startTime)),
    h: $data.consultationDetail.endTime
  }, $data.consultationDetail.endTime ? {
    i: common_vendor.t($options.formatDateTime($data.consultationDetail.endTime))
  } : {}, {
    j: $data.consultationDetail.duration
  }, $data.consultationDetail.duration ? {
    k: common_vendor.t($data.consultationDetail.duration)
  } : {}, {
    l: $data.consultationDetail.doctorAvatar || "/static/doctor-avatar.png",
    m: common_vendor.t($data.consultationDetail.doctorName),
    n: common_vendor.t($data.consultationDetail.doctorTitle),
    o: common_vendor.t($data.consultationDetail.departmentName),
    p: common_vendor.t($data.consultationDetail.experience || 10),
    q: common_vendor.t($data.consultationDetail.rating || 98),
    r: common_vendor.t($data.consultationDetail.patientName),
    s: common_vendor.t($data.consultationDetail.patientGender === "M" ? "男" : "女"),
    t: common_vendor.t($data.consultationDetail.patientAge),
    v: $data.consultationDetail.patientPhone
  }, $data.consultationDetail.patientPhone ? {
    w: common_vendor.t($data.consultationDetail.patientPhone)
  } : {}, {
    x: common_vendor.t($data.consultationDetail.chiefComplaint),
    y: $data.consultationDetail.symptoms && $data.consultationDetail.symptoms.length > 0
  }, $data.consultationDetail.symptoms && $data.consultationDetail.symptoms.length > 0 ? {
    z: common_vendor.f($data.consultationDetail.symptoms, (symptom, index, i0) => {
      return {
        a: common_vendor.t(symptom),
        b: index
      };
    })
  } : {}, {
    A: common_vendor.t($data.messages.length),
    B: common_vendor.f($data.messages, (message, index, i0) => {
      return common_vendor.e({
        a: message.senderType === "doctor" ? $data.consultationDetail.doctorAvatar || "/static/doctor-avatar.png" : "/static/patient-avatar.png",
        b: common_vendor.t(message.senderType === "doctor" ? $data.consultationDetail.doctorName : $data.consultationDetail.patientName),
        c: common_vendor.t($options.formatMessageTime(message.sendTime)),
        d: message.messageType === "text"
      }, message.messageType === "text" ? {
        e: common_vendor.t(message.content)
      } : message.messageType === "image" ? {
        g: message.imageUrl,
        h: common_vendor.o(($event) => $options.previewImage(message.imageUrl), message.id)
      } : message.messageType === "prescription" ? {
        j: common_vendor.o(($event) => $options.viewPrescription(message.prescriptionId), message.id)
      } : {}, {
        f: message.messageType === "image",
        i: message.messageType === "prescription",
        k: message.senderType === "patient" ? 1 : "",
        l: message.id,
        m: message.senderType === "patient" ? 1 : ""
      });
    }),
    C: $data.consultationDetail.diagnosis
  }, $data.consultationDetail.diagnosis ? common_vendor.e({
    D: common_vendor.t($data.consultationDetail.diagnosis),
    E: $data.consultationDetail.suggestion
  }, $data.consultationDetail.suggestion ? {
    F: common_vendor.t($data.consultationDetail.suggestion)
  } : {}, {
    G: $data.consultationDetail.followUpAdvice
  }, $data.consultationDetail.followUpAdvice ? {
    H: common_vendor.t($data.consultationDetail.followUpAdvice)
  } : {}) : {}, {
    I: common_vendor.t($data.consultationDetail.consultationFee || 50),
    J: $data.consultationDetail.prescriptionFee
  }, $data.consultationDetail.prescriptionFee ? {
    K: common_vendor.t($data.consultationDetail.prescriptionFee)
  } : {}, {
    L: common_vendor.t($options.getTotalFee())
  }) : {}, {
    c: $data.consultationDetail,
    M: $data.consultationDetail && $data.consultationDetail.status === "completed"
  }, $data.consultationDetail && $data.consultationDetail.status === "completed" ? {
    N: common_vendor.o((...args) => $options.downloadReport && $options.downloadReport(...args)),
    O: common_vendor.o((...args) => $options.consultAgain && $options.consultAgain(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-8dfb6c57"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/consultation-detail/consultation-detail.js.map
