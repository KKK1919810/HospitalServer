"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      departmentId: "",
      departmentName: "",
      doctors: [],
      selectedTitle: "",
      doctorTitles: ["主任医师", "副主任医师", "主治医师", "住院医师"],
      loading: false
    };
  },
  computed: {
    filteredDoctors() {
      if (!this.selectedTitle) {
        return this.doctors;
      }
      return this.doctors.filter((doctor) => doctor.title === this.selectedTitle);
    }
  },
  onLoad(options) {
    this.departmentId = options.departmentId || "";
    this.departmentName = decodeURIComponent(options.departmentName || "");
    this.loadDoctors();
  },
  methods: {
    // 获取图片URL
    getImgUrl: utils_utils.getImgUrl,
    // 返回上一页
    goBack() {
      common_vendor.index.navigateBack();
    },
    // 加载医生列表
    async loadDoctors() {
      this.loading = true;
      try {
        const params = {
          page: 1,
          size: 50
        };
        let res;
        if (this.departmentId) {
          res = await utils_api.doctorAPI.getVOPageByDepartment(this.departmentId, params);
          common_vendor.index.__f__("log", "at pages/doctors/doctors.vue:163", "医生信息1", res);
        } else {
          res = await utils_api.doctorAPI.getVOPage(params);
          common_vendor.index.__f__("log", "at pages/doctors/doctors.vue:167", "医生信息2", res);
        }
        if (res.code === 200) {
          this.doctors = res.data.list;
        } else {
          utils_utils.showToast(res.message || "加载医生失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/doctors/doctors.vue:189", "加载医生失败:", error);
        utils_utils.showToast("网络错误，请稍后重试");
      } finally {
        this.loading = false;
      }
    },
    // 获取随机专长
    getRandomSpecialty(departmentName) {
      const specialties = {
        "内科": ["高血压", "糖尿病", "心脏病", "呼吸系统疾病"],
        "外科": ["普通外科", "骨科手术", "微创手术", "肿瘤切除"],
        "儿科": ["儿童感冒", "儿童发育", "疫苗接种", "儿童营养"],
        "妇科": ["妇科炎症", "不孕不育", "妇科肿瘤", "产前检查"],
        "骨科": ["骨折治疗", "关节疾病", "脊柱疾病", "运动损伤"],
        "眼科": ["近视治疗", "白内障", "青光眼", "眼底疾病"]
      };
      const deptSpecialties = specialties[departmentName] || ["常见疾病诊治"];
      return deptSpecialties[Math.floor(Math.random() * deptSpecialties.length)];
    },
    // 按职称筛选
    filterByTitle(title) {
      this.selectedTitle = title;
    },
    // 选择医生
    selectDoctor(doctor) {
      utils_utils.navigateTo(`/pages/doctor-detail/doctor-detail?doctorId=${doctor.id}`);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.selectedTitle === "" ? 1 : "",
    b: common_vendor.o(($event) => $options.filterByTitle("")),
    c: common_vendor.f($data.doctorTitles, (title, index, i0) => {
      return {
        a: common_vendor.t(title),
        b: index,
        c: $data.selectedTitle === title ? 1 : "",
        d: common_vendor.o(($event) => $options.filterByTitle(title), index)
      };
    }),
    d: $data.loading
  }, $data.loading ? {} : common_vendor.e({
    e: common_vendor.f($options.filteredDoctors, (doctor, index, i0) => {
      return common_vendor.e({
        a: $options.getImgUrl(doctor.avatar),
        b: common_vendor.t(doctor.status ? "在线" : "离线"),
        c: doctor.status ? 1 : "",
        d: common_vendor.t(doctor.name),
        e: common_vendor.t(doctor.title),
        f: common_vendor.t(doctor.departmentName),
        g: common_vendor.t(doctor.experience || 10),
        h: doctor.specialty
      }, doctor.specialty ? {
        i: common_vendor.t(doctor.specialty)
      } : {}, {
        j: common_vendor.t(doctor.rating || 98),
        k: common_vendor.t(doctor.consultationCount || 1200),
        l: common_vendor.t(doctor.registrationFee || 50),
        m: doctor.id,
        n: common_vendor.o(($event) => $options.selectDoctor(doctor), doctor.id)
      });
    }),
    f: $options.filteredDoctors.length === 0 && !$data.loading
  }, $options.filteredDoctors.length === 0 && !$data.loading ? {
    g: common_vendor.t($data.selectedTitle ? "该职称暂无医生" : "暂无医生信息"),
    h: common_vendor.o((...args) => $options.loadDoctors && $options.loadDoctors(...args))
  } : {}), {
    i: $options.filteredDoctors.length > 0
  }, $options.filteredDoctors.length > 0 ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-f89de156"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/doctors/doctors.js.map
