"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      consultationId: "",
      consultationInfo: {},
      replies: [],
      replyContent: "",
      selectedImages: [],
      userRole: "patient",
      // patient 或 doctor
      userInfo: {}
    };
  },
  computed: {
    // 解析images JSON字符串为数组
    parsedImages() {
      if (!this.consultationInfo.images) {
        return [];
      }
      if (Array.isArray(this.consultationInfo.images)) {
        return this.consultationInfo.images;
      }
      try {
        const parsed = JSON.parse(this.consultationInfo.images);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        common_vendor.index.__f__("error", "at pages/consultation/consultation.vue:171", "解析images JSON失败:", e);
        return [];
      }
    }
  },
  onLoad(options) {
    this.consultationId = options.consultationId || options.id || "";
    this.userInfo = utils_utils.getUserInfo();
    this.userRole = this.userInfo.role || "patient";
    if (!this.consultationId) {
      utils_utils.showToast("问诊ID不存在");
      setTimeout(() => {
        utils_utils.navigateBack();
      }, 1500);
      return;
    }
    this.loadConsultationInfo();
    this.loadReplies();
  },
  onPullDownRefresh() {
    this.refreshConsultation();
    common_vendor.index.stopPullDownRefresh();
  },
  methods: {
    // 返回上一页
    goBack() {
      utils_utils.navigateBack();
    },
    // 加载问诊信息
    async loadConsultationInfo() {
      try {
        const res = await utils_api.consultationAPI.getVOById(this.consultationId);
        common_vendor.index.__f__("log", "at pages/consultation/consultation.vue:212", "问诊信息", res);
        if (res.code === 200) {
          this.consultationInfo = res.data;
          if (!this.consultationInfo.images) {
            this.consultationInfo.images = [];
          }
        } else {
          utils_utils.showToast("加载问诊信息失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/consultation/consultation.vue:223", "加载问诊信息失败:", error);
        utils_utils.showToast("网络错误，请重试");
      }
    },
    // 加载回复列表
    async loadReplies() {
      try {
        const res = await utils_api.messageAPI.getList({
          consultationId: this.consultationId,
          page: 1,
          size: 50
        });
        common_vendor.index.__f__("log", "at pages/consultation/consultation.vue:237", "问诊回复", res);
        if (res.code === 200) {
          this.replies = res.data.records || res.data.list || [];
          common_vendor.index.__f__("log", "at pages/consultation/consultation.vue:242", "回复列表:", this.replies);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/consultation/consultation.vue:245", "加载回复失败:", error);
      }
    },
    // 刷新问诊与回复
    async refreshConsultation() {
      try {
        common_vendor.index.showLoading({ title: "刷新中..." });
        await Promise.all([
          this.loadConsultationInfo(),
          this.loadReplies()
        ]);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/consultation/consultation.vue:258", "刷新失败:", error);
        utils_utils.showToast("刷新失败，请稍后重试");
      } finally {
        common_vendor.index.hideLoading();
      }
    },
    // 发送回复
    async sendReply() {
      if (!this.replyContent.trim()) {
        utils_utils.showToast("请输入回复内容");
        return;
      }
      try {
        const replyData = {
          consultationId: this.consultationId,
          content: this.replyContent.trim(),
          messageType: "text",
          images: this.selectedImages
        };
        const res = await utils_api.messageAPI.send(replyData);
        if (res.code === 200) {
          utils_utils.showToast("回复成功");
          this.replyContent = "";
          this.selectedImages = [];
          this.loadReplies();
        } else {
          utils_utils.showToast("回复失败，请重试");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/consultation/consultation.vue:290", "发送回复失败:", error);
        utils_utils.showToast("网络错误，请重试");
      }
    },
    // 选择图片
    chooseImages() {
      common_vendor.index.chooseImage({
        count: 9,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          this.selectedImages = [...this.selectedImages, ...res.tempFilePaths];
        }
      });
    },
    // 移除图片
    removeImage(index) {
      this.selectedImages.splice(index, 1);
    },
    // 预览图片
    previewImage(images, index) {
      common_vendor.index.previewImage({
        current: images[index],
        urls: images
      });
    },
    // 解析回复中的images JSON字符串
    parseReplyImages(images) {
      if (!images) {
        return [];
      }
      if (Array.isArray(images)) {
        return images;
      }
      try {
        const parsed = JSON.parse(images);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        common_vendor.index.__f__("error", "at pages/consultation/consultation.vue:336", "解析回复images JSON失败:", e);
        return [];
      }
    },
    // 结束问诊
    async endConsultation() {
      const result = await utils_utils.showModal("确认结束问诊");
      if (result) {
        try {
          const res = await utils_api.consultationAPI.updateStatus(this.consultationId, 2);
          if (res.code === 200) {
            utils_utils.showToast("问诊已结束");
            this.loadConsultationInfo();
          } else {
            utils_utils.showToast("操作失败，请重试");
          }
        } catch (error) {
          common_vendor.index.__f__("error", "at pages/consultation/consultation.vue:354", "结束问诊失败:", error);
          utils_utils.showToast("网络错误，请重试");
        }
      }
    },
    // 支付问诊
    async payConsultation() {
      common_vendor.index.navigateTo({
        url: `/pages/payment/payment?type=consultation&id=${this.consultationId}&amount=${this.consultationInfo.consultationFee}`
      });
    },
    // 获取医生头像
    getDoctorAvatar() {
      return "/static/default-avatar.png";
    },
    // 格式化时间
    formatTime(timeStr) {
      return utils_utils.formatTime(timeStr);
    },
    // 获取状态文本
    getStatusText(status) {
      const statusMap = {
        0: "待支付",
        1: "进行中",
        2: "已完成",
        3: "已取消"
      };
      return statusMap[status] || "未知";
    },
    // 获取性别文本
    getGenderText(gender) {
      return utils_utils.getGenderText(gender);
    },
    // 获取图片URL
    getImgUrl(imagePath, defaultImage = "") {
      const result = utils_utils.getImgUrl(imagePath, defaultImage);
      common_vendor.index.__f__("log", "at pages/consultation/consultation.vue:397", "医生头像路径处理:", imagePath, "->", result);
      return result;
    },
    // 图片加载成功
    onImageLoad(e) {
      common_vendor.index.__f__("log", "at pages/consultation/consultation.vue:403", "图片加载成功:", e.target.src);
    },
    // 图片加载失败
    onImageError(e) {
      common_vendor.index.__f__("error", "at pages/consultation/consultation.vue:408", "图片加载失败:", e.target.src);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  var _a;
  return common_vendor.e({
    a: $data.consultationInfo
  }, $data.consultationInfo ? common_vendor.e({
    b: $options.getImgUrl($data.consultationInfo.patientAvatar || $data.userInfo.avatar, "/static/images/default-avatar.png"),
    c: common_vendor.t($data.consultationInfo.patientName),
    d: common_vendor.t($options.getGenderText($data.consultationInfo.patientGender)),
    e: common_vendor.t($data.consultationInfo.patientAge),
    f: common_vendor.t($options.formatTime($data.consultationInfo.createTime)),
    g: common_vendor.t($data.consultationInfo.title),
    h: common_vendor.t($data.consultationInfo.description),
    i: $options.parsedImages && $options.parsedImages.length > 0
  }, $options.parsedImages && $options.parsedImages.length > 0 ? {
    j: common_vendor.f($options.parsedImages, (img, index, i0) => {
      return {
        a: index,
        b: $options.getImgUrl(img),
        c: common_vendor.o(($event) => $options.previewImage($options.parsedImages, index), index)
      };
    })
  } : {}, {
    k: common_vendor.t($data.consultationInfo.consultationFee),
    l: common_vendor.t($options.getStatusText($data.consultationInfo.status))
  }) : {}, {
    m: $data.replies.length > 0
  }, $data.replies.length > 0 ? {
    n: common_vendor.t($data.replies.length)
  } : {}, {
    o: common_vendor.o((...args) => $options.refreshConsultation && $options.refreshConsultation(...args)),
    p: common_vendor.f($data.replies, (reply, k0, i0) => {
      return common_vendor.e({
        a: $options.getImgUrl(reply.doctorAvatar, $options.getDoctorAvatar()),
        b: common_vendor.o((...args) => $options.onImageError && $options.onImageError(...args), reply.id),
        c: common_vendor.o((...args) => $options.onImageLoad && $options.onImageLoad(...args), reply.id),
        d: common_vendor.t(reply.doctorName),
        e: common_vendor.t($options.formatTime(reply.createTime)),
        f: common_vendor.t(reply.content),
        g: $options.parseReplyImages(reply.images).length > 0
      }, $options.parseReplyImages(reply.images).length > 0 ? {
        h: common_vendor.f($options.parseReplyImages(reply.images), (img, index, i1) => {
          return {
            a: index,
            b: $options.getImgUrl(img),
            c: common_vendor.o(($event) => $options.previewImage($options.parseReplyImages(reply.images), index), index)
          };
        })
      } : {}, {
        i: reply.id
      });
    }),
    q: $data.replies.length === 0
  }, $data.replies.length === 0 ? {} : {}, {
    r: $data.userRole === "doctor" && $data.consultationInfo && $data.consultationInfo.status === 1
  }, $data.userRole === "doctor" && $data.consultationInfo && $data.consultationInfo.status === 1 ? common_vendor.e({
    s: $data.replyContent,
    t: common_vendor.o(($event) => $data.replyContent = $event.detail.value),
    v: common_vendor.o((...args) => $options.chooseImages && $options.chooseImages(...args)),
    w: common_vendor.o((...args) => $options.sendReply && $options.sendReply(...args)),
    x: $data.selectedImages.length > 0
  }, $data.selectedImages.length > 0 ? {
    y: common_vendor.f($data.selectedImages, (img, index, i0) => {
      return {
        a: img,
        b: common_vendor.o(($event) => $options.removeImage(index), index),
        c: index
      };
    })
  } : {}) : {}, {
    z: $data.userRole === "patient"
  }, $data.userRole === "patient" ? {
    A: common_vendor.t((_a = $data.consultationInfo) == null ? void 0 : _a.doctorName)
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-a569b470"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/consultation/consultation.js.map
