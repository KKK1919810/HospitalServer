"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      departments: [],
      doctors: [],
      selectedDepartment: null,
      loading: false,
      doctorLoading: false
    };
  },
  onLoad() {
    this.loadDepartments();
  },
  methods: {
    // 返回上一页
    goBack() {
      common_vendor.index.navigateBack();
    },
    // 加载科室列表
    async loadDepartments() {
      this.loading = true;
      try {
        const res = await utils_api.departmentAPI.getList();
        if (res.code === 200) {
          this.departments = res.data || [];
        } else {
          utils_utils.showToast(res.message || "加载科室失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/departments/departments.vue:152", "加载科室失败:", error);
        utils_utils.showToast("网络错误，请稍后重试");
      } finally {
        this.loading = false;
      }
    },
    // 选择科室
    async selectDepartment(department) {
      this.selectedDepartment = department;
      this.doctors = [];
      await this.loadDoctors(department.id);
    },
    // 加载医生列表
    async loadDoctors(departmentId) {
      this.doctorLoading = true;
      try {
        const params = {
          page: 1,
          size: 50
        };
        const res = await utils_api.doctorAPI.getVOPageByDepartment(departmentId, params);
        common_vendor.index.__f__("log", "at pages/departments/departments.vue:176", "医生信息123", res);
        if (res.code === 200) {
          this.doctors = res.data.list || [];
        } else {
          utils_utils.showToast(res.message || "加载医生失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/departments/departments.vue:183", "加载医生失败:", error);
        utils_utils.showToast("网络错误，请稍后重试");
      } finally {
        this.doctorLoading = false;
      }
    },
    // 选择医生
    selectDoctor(doctor) {
      common_vendor.index.__f__("log", "at pages/departments/departments.vue:192", "选择医生:", doctor);
      common_vendor.index.__f__("log", "at pages/departments/departments.vue:193", "医生ID:", doctor.id);
      if (!doctor.id) {
        utils_utils.showToast("医生信息错误");
        return;
      }
      utils_utils.navigateTo(`/pages/doctor-detail/doctor-detail?doctorId=${doctor.id}`);
    },
    // 获取医生头像URL
    getDoctorAvatar(avatarPath) {
      return utils_utils.getDoctorAvatar(avatarPath);
    },
    // 统一获取医生姓名，优先显示可用字段
    getDoctorName(doctor) {
      if (!doctor)
        return "未知姓名";
      return doctor.doctorName || doctor.name || doctor.realName || doctor.username || "未知姓名";
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : common_vendor.e({
    b: common_vendor.f($data.departments, (dept, index, i0) => {
      return {
        a: common_vendor.t(dept.name),
        b: dept.id,
        c: $data.selectedDepartment && $data.selectedDepartment.id === dept.id ? 1 : "",
        d: common_vendor.o(($event) => $options.selectDepartment(dept), dept.id)
      };
    }),
    c: $data.departments.length === 0
  }, $data.departments.length === 0 ? {
    d: common_vendor.o((...args) => $options.loadDepartments && $options.loadDepartments(...args))
  } : {}), {
    e: !$data.selectedDepartment
  }, !$data.selectedDepartment ? {} : common_vendor.e({
    f: common_vendor.t($data.selectedDepartment.name),
    g: $data.doctors.length > 0
  }, $data.doctors.length > 0 ? {
    h: common_vendor.t($data.doctors.length)
  } : {}, {
    i: $data.doctorLoading
  }, $data.doctorLoading ? {} : common_vendor.e({
    j: common_vendor.f($data.doctors, (doctor, index, i0) => {
      return common_vendor.e({
        a: $options.getDoctorAvatar(doctor.avatar),
        b: common_vendor.t($options.getDoctorName(doctor)),
        c: common_vendor.t(doctor.title),
        d: doctor.specialty
      }, doctor.specialty ? {
        e: common_vendor.t(doctor.specialty)
      } : {}, {
        f: doctor.tags
      }, doctor.tags ? {
        g: common_vendor.f(doctor.tags, (tag, tagIndex, i1) => {
          return {
            a: common_vendor.t(tag),
            b: tagIndex
          };
        })
      } : {}, {
        h: doctor.id,
        i: common_vendor.o(($event) => $options.selectDoctor(doctor), doctor.id)
      });
    }),
    k: $data.doctors.length === 0
  }, $data.doctors.length === 0 ? {} : {})));
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c9004729"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/departments/departments.js.map
