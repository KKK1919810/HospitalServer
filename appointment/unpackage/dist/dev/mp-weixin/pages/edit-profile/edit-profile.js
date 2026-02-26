"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      userInfo: {
        avatar: "",
        realName: "",
        phone: "",
        idCard: "",
        gender: 0
        // 0-未知，1-男，2-女
      }
    };
  },
  onLoad() {
    this.loadUserInfo();
  },
  methods: {
    getImgUrl: utils_utils.getImgUrl,
    async loadUserInfo() {
      try {
        const localUserInfo = utils_utils.userManager.getUserInfo();
        if (!localUserInfo || !localUserInfo.id) {
          throw new Error("本地用户信息不完整");
        }
        const result = await utils_api.userAPI.getById(localUserInfo.id);
        common_vendor.index.__f__("log", "at pages/edit-profile/edit-profile.vue:90", "编辑个人信息", result);
        if (result && result.data) {
          this.userInfo = result.data;
          utils_utils.userManager.setUserInfo(result.data);
        } else {
          const userInfo = utils_utils.userManager.getUserInfo();
          if (userInfo) {
            this.userInfo = {
              avatar: userInfo.avatar || "",
              realName: userInfo.realName || "",
              phone: userInfo.phone || "",
              idCard: userInfo.idCard || "",
              gender: userInfo.gender || 0
            };
          }
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/edit-profile/edit-profile.vue:118", "获取用户信息失败:", error);
        const userInfo = utils_utils.userManager.getUserInfo();
        if (userInfo) {
          this.userInfo = {
            id: userInfo.id || 0,
            avatar: userInfo.avatar || "",
            realName: userInfo.realName || "",
            phone: userInfo.phone || "",
            idCard: userInfo.idCard || "",
            gender: userInfo.gender || 0,
            status: userInfo.status || 1,
            username: userInfo.username || ""
          };
        }
        utils_utils.showToast("获取用户信息失败，已加载本地数据");
      }
    },
    goBack() {
      utils_utils.navigateBack();
    },
    changeAvatar() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: (res) => {
          const tempFilePath = res.tempFilePaths[0];
          this.uploadAvatar(tempFilePath);
        },
        fail: (error) => {
          common_vendor.index.__f__("error", "at pages/edit-profile/edit-profile.vue:151", "选择图片失败:", error);
          utils_utils.showToast("选择图片失败");
        }
      });
    },
    async uploadAvatar(filePath) {
      try {
        utils_utils.showToast("正在上传头像...");
        this.userInfo.avatar = filePath;
        utils_utils.showToast("头像上传成功");
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/edit-profile/edit-profile.vue:170", "上传头像失败:", error);
        utils_utils.showToast("头像上传失败，请重试");
      }
    },
    selectGender(gender) {
      this.userInfo.gender = gender;
    },
    // 判断性别是否被选中
    isGenderSelected(genderValue) {
      return this.userInfo.gender === genderValue;
    },
    validateUserInfo() {
      if (!this.userInfo.realName.trim()) {
        utils_utils.showToast("请输入真实姓名");
        return false;
      }
      if (!this.userInfo.idCard.trim()) {
        utils_utils.showToast("请输入身份证号");
        return false;
      }
      const idCardReg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
      if (!idCardReg.test(this.userInfo.idCard)) {
        utils_utils.showToast("身份证号格式不正确");
        return false;
      }
      if (!this.userInfo.gender) {
        utils_utils.showToast("请选择性别");
        return false;
      }
      return true;
    },
    async saveProfile() {
      if (!this.validateUserInfo()) {
        return;
      }
      try {
        const localUserInfo = utils_utils.userManager.getUserInfo();
        if (!localUserInfo || !localUserInfo.id) {
          utils_utils.showToast("用户信息不完整，请重新登录");
          return;
        }
        const result = await utils_api.userAPI.update(this.userInfo);
        if (result && result.code === 200) {
          utils_utils.userManager.setUserInfo(this.userInfo);
          utils_utils.showToast("保存成功");
          setTimeout(() => {
            utils_utils.navigateBack();
          }, 1e3);
        } else {
          utils_utils.showToast(result.message || "保存失败，请重试");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/edit-profile/edit-profile.vue:248", "保存用户信息失败:", error);
        utils_utils.showToast("保存失败，请重试");
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $options.getImgUrl($data.userInfo.avatar, "user") || "/static/default-avatar.png",
    b: common_vendor.o((...args) => $options.changeAvatar && $options.changeAvatar(...args)),
    c: $data.userInfo.realName,
    d: common_vendor.o(($event) => $data.userInfo.realName = $event.detail.value),
    e: common_vendor.t($data.userInfo.phone || "未设置"),
    f: $data.userInfo.idCard,
    g: common_vendor.o(($event) => $data.userInfo.idCard = $event.detail.value),
    h: $options.isGenderSelected(1) ? 1 : "",
    i: common_vendor.o(($event) => $options.selectGender(1)),
    j: $options.isGenderSelected(2) ? 1 : "",
    k: common_vendor.o(($event) => $options.selectGender(2)),
    l: common_vendor.o((...args) => $options.saveProfile && $options.saveProfile(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c0f45e44"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/edit-profile/edit-profile.js.map
