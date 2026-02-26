"use strict";
const common_vendor = require("../../common/vendor.js");
const BASE_URL = "http://localhost:8080";
const _sfc_main = {
  data() {
    return {
      patientName: "",
      patientGender: "",
      patientAge: "",
      title: "",
      description: "",
      images: [],
      doctorInfo: null
    };
  },
  computed: {
    canSubmit() {
      return this.patientName.trim().length > 0 && this.patientGender && this.patientAge && this.title.trim().length > 0 && this.description.trim().length > 0;
    },
    // 获取所有图片的总数
    totalImages() {
      return this.images.length;
    }
  },
  methods: {
    // 返回上一页
    goBack() {
      common_vendor.index.navigateBack();
    },
    // 选择图片
    chooseImage() {
      const maxCount = 9 - this.images.length;
      if (maxCount <= 0) {
        common_vendor.index.showToast({
          title: "最多只能上传9张图片",
          icon: "none"
        });
        return;
      }
      common_vendor.index.chooseImage({
        count: maxCount,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          this.images = [...this.images, ...res.tempFilePaths];
        }
      });
    },
    // 删除图片
    removeImage(imageIndex) {
      this.images.splice(imageIndex, 1);
    },
    // 确认提交
    async confirmInput() {
      if (!this.canSubmit) {
        common_vendor.index.showToast({
          title: "请填写完整的问诊信息",
          icon: "none"
        });
        return;
      }
      common_vendor.index.showLoading({
        title: "提交中..."
      });
      try {
        const uploadedImages = [];
        for (const imagePath of this.images) {
          const uploadResult = await this.uploadImage(imagePath);
          if (uploadResult) {
            uploadedImages.push(uploadResult);
          }
        }
        const eventChannel = this.getOpenerEventChannel();
        eventChannel.emit("consultationInputComplete", {
          patientName: this.patientName.trim(),
          patientGender: this.patientGender,
          patientAge: parseInt(this.patientAge),
          title: this.title.trim(),
          description: this.description.trim(),
          images: uploadedImages,
          doctorInfo: this.doctorInfo
        });
        common_vendor.index.hideLoading();
        common_vendor.index.navigateBack();
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/consultation-input/consultation-input.vue:243", "错误", error);
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({
          title: "提交失败，请重试",
          icon: "none"
        });
      }
    },
    // 上传图片
    uploadImage(filePath) {
      return new Promise((resolve, reject) => {
        common_vendor.index.uploadFile({
          url: BASE_URL + "/api/upload",
          filePath,
          name: "file",
          header: {
            "Authorization": common_vendor.index.getStorageSync("token") || ""
          },
          success: (res) => {
            common_vendor.index.__f__("log", "at pages/consultation-input/consultation-input.vue:263", "上传响应:", res);
            common_vendor.index.__f__("log", "at pages/consultation-input/consultation-input.vue:264", "响应状态码:", res.statusCode);
            common_vendor.index.__f__("log", "at pages/consultation-input/consultation-input.vue:265", "响应数据:", res.data);
            common_vendor.index.__f__("log", "at pages/consultation-input/consultation-input.vue:266", "响应数据类型:", typeof res.data);
            try {
              if (res.statusCode !== 200) {
                common_vendor.index.showToast({
                  title: `服务器错误: ${res.statusCode}`,
                  icon: "none"
                });
                reject(new Error(`HTTP ${res.statusCode}`));
                return;
              }
              let data;
              if (typeof res.data === "string") {
                data = JSON.parse(res.data);
              } else {
                data = res.data;
              }
              common_vendor.index.__f__("log", "at pages/consultation-input/consultation-input.vue:287", "解析后的数据:", data);
              if (data.code === 200) {
                common_vendor.index.__f__("log", "at pages/consultation-input/consultation-input.vue:290", "上传成功，URL:", data.data);
                resolve(data.data);
              } else {
                const errorMsg = data.message || "上传失败";
                common_vendor.index.__f__("error", "at pages/consultation-input/consultation-input.vue:294", "服务器返回错误:", errorMsg);
                common_vendor.index.showToast({
                  title: errorMsg,
                  icon: "none"
                });
                reject(new Error(errorMsg));
              }
            } catch (e) {
              common_vendor.index.__f__("error", "at pages/consultation-input/consultation-input.vue:302", "响应解析错误:", e);
              common_vendor.index.__f__("error", "at pages/consultation-input/consultation-input.vue:303", "原始响应数据:", res.data);
              common_vendor.index.showToast({
                title: "响应解析失败: " + e.message,
                icon: "none"
              });
              reject(new Error("响应解析失败: " + e.message));
            }
          },
          fail: (err) => {
            common_vendor.index.__f__("error", "at pages/consultation-input/consultation-input.vue:312", "上传失败:", err);
            common_vendor.index.showToast({
              title: "上传失败: " + (err.errMsg || "未知错误"),
              icon: "none"
            });
            reject(err);
          }
        });
      });
    }
  },
  onLoad(options) {
    if (options.doctorInfo) {
      this.doctorInfo = JSON.parse(decodeURIComponent(options.doctorInfo));
    }
    this.eventChannel = this.getOpenerEventChannel();
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    b: $data.patientName,
    c: common_vendor.o(($event) => $data.patientName = $event.detail.value),
    d: $data.patientGender === "男" ? 1 : "",
    e: common_vendor.o(($event) => $data.patientGender = "男"),
    f: $data.patientGender === "女" ? 1 : "",
    g: common_vendor.o(($event) => $data.patientGender = "女"),
    h: $data.patientAge,
    i: common_vendor.o(($event) => $data.patientAge = $event.detail.value),
    j: $data.title,
    k: common_vendor.o(($event) => $data.title = $event.detail.value),
    l: common_vendor.t($data.title.length),
    m: $data.description,
    n: common_vendor.o(($event) => $data.description = $event.detail.value),
    o: common_vendor.t($data.description.length),
    p: common_vendor.f($data.images, (image, imageIndex, i0) => {
      return {
        a: image,
        b: common_vendor.o(($event) => $options.removeImage(imageIndex), imageIndex),
        c: imageIndex
      };
    }),
    q: $data.images.length < 9
  }, $data.images.length < 9 ? {
    r: common_vendor.o((...args) => $options.chooseImage && $options.chooseImage(...args))
  } : {}, {
    s: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    t: !$options.canSubmit ? 1 : "",
    v: common_vendor.o((...args) => $options.confirmInput && $options.confirmInput(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-869cfa3b"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/consultation-input/consultation-input.js.map
