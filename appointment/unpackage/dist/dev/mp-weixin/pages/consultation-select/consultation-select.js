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
      isFirstLoad: true
    };
  },
  computed: {
    // 筛选后的医生列表
    filteredDoctors() {
      if (this.selectedDepartment === null || this.selectedDepartment === void 0) {
        return this.doctors;
      }
      const selected = Number(this.selectedDepartment);
      return this.doctors.filter((d) => Number(d.departmentId) === selected);
    },
    // 在线医生数量
    onlineDoctorsCount() {
      return this.filteredDoctors.filter((doctor) => doctor.isOnline).length;
    },
    // 选中科室名称
    selectedDepartmentName() {
      if (!this.selectedDepartment) {
        return "全部科室";
      }
      const selected = Number(this.selectedDepartment);
      const dept = this.departments.find((d) => Number(d.id) === selected);
      return dept ? dept.name : "全部科室";
    }
  },
  onLoad() {
    this.isFirstLoad = true;
    this.initData();
  },
  onShow() {
    if (!this.isFirstLoad) {
      this.loadDoctors();
    }
    this.isFirstLoad = false;
  },
  methods: {
    // 获取医生头像
    getDoctorAvatar: utils_utils.getDoctorAvatar,
    // 初始化数据
    async initData() {
      await Promise.all([
        this.loadDepartments(),
        this.loadDoctors()
      ]);
    },
    // 返回上一页
    goBack() {
      common_vendor.index.navigateBack();
    },
    // 加载科室列表
    async loadDepartments() {
      try {
        const res = await utils_api.departmentAPI.getList();
        if (res.code === 200) {
          this.departments = [
            { id: null, name: "全部科室" },
            ...res.data
          ];
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/consultation-select/consultation-select.vue:206", "加载科室失败:", error);
      }
    },
    // 加载医生列表
    async loadDoctors() {
      try {
        const res = await utils_api.doctorAPI.getVOPage({ page: 1, size: 50 });
        common_vendor.index.__f__("log", "at pages/consultation-select/consultation-select.vue:214", "加载医生列表", res);
        if (res.code === 200) {
          this.doctors = res.data.list.map((doctor) => ({
            ...doctor,
            isOnline: doctor.status === 1
            // 使用数据库中的status字段判断在线状态
          }));
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/consultation-select/consultation-select.vue:222", "加载医生列表失败:", error);
      }
    },
    // 选择科室
    selectDepartment(departmentId) {
      this.selectedDepartment = departmentId;
    },
    // 查看医生详情
    viewDoctorDetail(doctorId) {
      utils_utils.navigateTo(`/pages/doctor-detail/doctor-detail?doctorId=${doctorId}`);
    },
    // 开始问诊
    async startConsultation(doctor) {
      if (!doctor.isOnline) {
        utils_utils.showToast("医生当前离线，无法进行问诊");
        return;
      }
      try {
        const confirmed = await utils_utils.showModal({
          title: "开始问诊",
          content: `确认与${doctor.name}医生开始在线问诊？
问诊费用：¥${doctor.consultationFee || 50}`,
          confirmText: "开始问诊",
          cancelText: "取消"
        });
        if (!confirmed)
          return;
        const consultationInfo = await this.showConsultationInputDialog();
        if (!consultationInfo)
          return;
        const consultationData = {
          doctorId: doctor.id,
          consultationFee: doctor.consultationFee || 50,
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
          utils_utils.showToast("创建问诊失败，请稍后重试");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/consultation-select/consultation-select.vue:280", "开始问诊失败:", error);
        utils_utils.showToast("开始问诊失败，请稍后重试");
      }
    },
    // 显示问诊信息输入对话框
    showConsultationInputDialog() {
      return new Promise((resolve) => {
        common_vendor.index.navigateTo({
          url: "/pages/consultation-input/consultation-input",
          events: {
            // 接收从输入页面返回的数据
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
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.f($data.departments, (dept, index, i0) => {
      return {
        a: common_vendor.t(dept.name),
        b: Number($data.selectedDepartment) === Number(dept.id) ? 1 : "",
        c: dept.id,
        d: common_vendor.o(($event) => $options.selectDepartment(dept.id), dept.id)
      };
    }),
    b: $options.selectedDepartmentName
  }, $options.selectedDepartmentName ? {
    c: common_vendor.t($options.selectedDepartmentName),
    d: common_vendor.t($options.onlineDoctorsCount)
  } : {}, {
    e: $options.filteredDoctors.length > 0
  }, $options.filteredDoctors.length > 0 ? {
    f: common_vendor.f($options.filteredDoctors, (doctor, index, i0) => {
      return {
        a: $options.getDoctorAvatar(doctor.avatar),
        b: common_vendor.t(doctor.isOnline ? "在线" : "离线"),
        c: doctor.isOnline ? 1 : "",
        d: common_vendor.t(doctor.name),
        e: common_vendor.t(doctor.title),
        f: common_vendor.t(doctor.departmentName),
        g: common_vendor.t(doctor.consultationFee || 50),
        h: common_vendor.t(doctor.specialty || "擅长常见疾病诊疗"),
        i: common_vendor.t(doctor.isOnline ? "立即问诊" : "医生离线"),
        j: !doctor.isOnline ? 1 : "",
        k: common_vendor.o(($event) => $options.startConsultation(doctor), doctor.id),
        l: doctor.id,
        m: common_vendor.o(($event) => $options.viewDoctorDetail(doctor.id), doctor.id)
      };
    })
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-57d819ce"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/consultation-select/consultation-select.js.map
