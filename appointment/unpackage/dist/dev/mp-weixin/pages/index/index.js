"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      banners: [
        { image: "/static/banner1.jpg" },
        { image: "/static/banner2.jpg" },
        { image: "/static/banner3.jpg" }
      ],
      hotDepartments: [
        { id: 1, name: "内科", icon: "🫀" },
        { id: 2, name: "外科", icon: "🔪" },
        { id: 3, name: "儿科", icon: "👶" },
        { id: 4, name: "妇科", icon: "👩" },
        { id: 5, name: "骨科", icon: "🦴" },
        { id: 6, name: "眼科", icon: "👁️" }
      ],
      recommendDoctors: [],
      healthNews: []
    };
  },
  onLoad() {
    common_vendor.index.__f__("log", "at pages/index/index.vue:127", "页面加载，开始获取推荐医生和健康资讯");
    this.loadRecommendDoctors();
    this.loadHealthNews();
  },
  onShow() {
    common_vendor.index.__f__("log", "at pages/index/index.vue:133", "页面显示，刷新健康资讯数据");
    this.loadHealthNews();
  },
  methods: {
    // 获取图片URL
    getImgUrl: utils_utils.getImgUrl,
    // 加载推荐医生
    async loadRecommendDoctors() {
      try {
        const res = await utils_api.doctorAPI.getVOPage({ page: 1, size: 6 });
        if (res.code === 200) {
          this.recommendDoctors = res.data.list || [];
          common_vendor.index.__f__("log", "at pages/index/index.vue:148", "推荐医生数据:", this.recommendDoctors);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/index/index.vue:151", "加载推荐医生失败:", error);
      }
    },
    // 导航到预约挂号
    navigateToAppointment() {
      if (!utils_utils.userManager.isLoggedIn()) {
        this.navigateToLogin();
        return;
      }
      utils_utils.navigateTo("/pages/departments/departments");
    },
    // 导航到在线问诊
    navigateToConsultation() {
      utils_utils.navigateTo("/pages/doctors/doctors");
    },
    // 导航到在线购药
    navigateToMedicine() {
      utils_utils.switchTab("/pages/pharmacy/pharmacy");
    },
    // 导航到个人中心
    navigateToProfile() {
      utils_utils.switchTab("/pages/profile/profile");
    },
    // 导航到科室列表
    navigateToDepartments() {
      utils_utils.navigateTo("/pages/departments/departments");
    },
    // 导航到医生列表
    navigateToDoctors(departmentId) {
      const url = departmentId ? `/pages/doctors/doctors?departmentId=${departmentId}` : "/pages/doctors/doctors";
      utils_utils.navigateTo(url);
    },
    // 导航到医生详情
    navigateToDoctorDetail(doctorId) {
      common_vendor.index.__f__("log", "at pages/index/index.vue:193", "点击医生卡片，医生ID:", doctorId);
      if (!doctorId) {
        common_vendor.index.__f__("error", "at pages/index/index.vue:195", "医生ID为空，无法跳转");
        common_vendor.index.showToast({
          title: "医生信息错误",
          icon: "none"
        });
        return;
      }
      utils_utils.navigateTo(`/pages/doctor-detail/doctor-detail?doctorId=${doctorId}`);
    },
    // 导航到登录页面
    navigateToLogin() {
      utils_utils.navigateTo("/pages/login/login");
    },
    // 加载健康资讯
    async loadHealthNews() {
      try {
        const res = await utils_api.articleAPI.getOnlineArticles({ page: 1, size: 10 });
        common_vendor.index.__f__("log", "at pages/index/index.vue:214", "健康咨询", res);
        if (res.code === 200) {
          this.healthNews = res.data.list || [];
          common_vendor.index.__f__("log", "at pages/index/index.vue:217", "健康资讯数据:", this.healthNews);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/index/index.vue:220", "加载健康资讯失败:", error);
        this.healthNews = [
          {
            id: 1,
            title: "春季养生小贴士",
            content: "春季是养生的好时节，注意饮食调理和运动锻炼...",
            createTime: "2024-03-15"
          },
          {
            id: 2,
            title: "预防感冒的有效方法",
            content: "感冒是常见疾病，做好预防工作很重要...",
            createTime: "2024-03-14"
          }
        ];
      }
    },
    // 导航到文章详情
    navigateToArticleDetail(article) {
      common_vendor.index.__f__("log", "at pages/index/index.vue:241", "点击文章，文章ID:", article.id);
      if (!article.id) {
        common_vendor.index.__f__("error", "at pages/index/index.vue:243", "文章ID为空，无法跳转");
        common_vendor.index.showToast({
          title: "文章信息错误",
          icon: "none"
        });
        return;
      }
      utils_api.articleAPI.increaseReadCount(article.id).catch((err) => {
        common_vendor.index.__f__("error", "at pages/index/index.vue:252", "增加阅读次数失败:", err);
      });
      utils_utils.navigateTo(`/pages/article-detail/article-detail?articleId=${article.id}`);
    },
    // 导航到接口测试页面
    navigateToTest() {
      utils_utils.navigateTo("/pages/test/test");
    },
    // 格式化时间显示
    formatTime(timeStr) {
      if (!timeStr)
        return "";
      if (timeStr.includes("T")) {
        const date = new Date(timeStr);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const hours = String(date.getHours()).padStart(2, "0");
        const minutes = String(date.getMinutes()).padStart(2, "0");
        return `${year}-${month}-${day} ${hours}:${minutes}`;
      }
      return timeStr;
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_vendor.f($data.banners, (item, index, i0) => {
      return {
        a: item.image,
        b: index
      };
    }),
    b: common_vendor.o((...args) => $options.navigateToAppointment && $options.navigateToAppointment(...args)),
    c: common_vendor.o((...args) => $options.navigateToConsultation && $options.navigateToConsultation(...args)),
    d: common_vendor.o((...args) => $options.navigateToMedicine && $options.navigateToMedicine(...args)),
    e: common_vendor.o((...args) => $options.navigateToProfile && $options.navigateToProfile(...args)),
    f: common_vendor.o(($event) => $options.navigateToDoctors()),
    g: common_vendor.f($data.recommendDoctors, (doctor, index, i0) => {
      return {
        a: $options.getImgUrl(doctor.avatar, "doctor"),
        b: common_vendor.t(doctor.name),
        c: common_vendor.t(doctor.title),
        d: common_vendor.t(doctor.departmentName),
        e: index,
        f: common_vendor.o(($event) => $options.navigateToDoctorDetail(doctor.id), index)
      };
    }),
    h: common_vendor.f($data.healthNews, (article, index, i0) => {
      return common_vendor.e({
        a: $options.getImgUrl(article.image, "article"),
        b: common_vendor.t(article.title),
        c: common_vendor.t(article.content || article.summary),
        d: article.author
      }, article.author ? {
        e: common_vendor.t(article.author)
      } : {}, {
        f: common_vendor.t($options.formatTime(article.createTime || article.time)),
        g: article.readCount
      }, article.readCount ? {
        h: common_vendor.t(article.readCount)
      } : {}, {
        i: index,
        j: common_vendor.o(($event) => $options.navigateToArticleDetail(article), index)
      });
    })
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-1cf27b2a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
