"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const common_assets = require("../../common/assets.js");
const navbar = () => "../../components/common/navbar.js";
const _sfc_main = {
  components: {
    navbar
  },
  data() {
    return {
      searchKeyword: "",
      selectedTags: [],
      medicineList: [],
      recommendMedicines: [],
      loading: false,
      hasMore: true,
      page: 1,
      pageSize: 10,
      totalCount: 0,
      filterTags: [
        { label: "处方药", value: "prescription" },
        { label: "非处方药", value: "otc" },
        { label: "中成药", value: "chinese" },
        { label: "西药", value: "western" },
        { label: "外用药", value: "external" }
      ],
      medicineCategories: [
        { name: "感冒发热", icon: "🤒", value: "cold" },
        { name: "消化系统", icon: "🍽️", value: "digestive" },
        { name: "心血管", icon: "❤️", value: "cardiovascular" },
        { name: "呼吸系统", icon: "🫁", value: "respiratory" },
        { name: "皮肤用药", icon: "🧴", value: "dermatology" },
        { name: "妇科用药", icon: "👩", value: "gynecology" },
        { name: "儿科用药", icon: "👶", value: "pediatrics" },
        { name: "维生素", icon: "💊", value: "vitamin" }
      ]
    };
  },
  onLoad(options) {
    if (options.keyword) {
      this.searchKeyword = options.keyword;
      this.searchMedicine();
    } else {
      this.loadRecommendMedicines();
    }
  },
  onReachBottom() {
    if (this.hasMore && !this.loading && this.medicineList.length > 0) {
      this.loadMore();
    }
  },
  methods: {
    getImgUrl: utils_utils.getImgUrl,
    goBack() {
      common_vendor.index.navigateBack();
    },
    onSearchInput: utils_utils.debounce(function() {
      if (this.searchKeyword.trim()) {
        this.searchMedicine();
      } else {
        this.medicineList = [];
        this.loadRecommendMedicines();
      }
    }, 500),
    toggleTag(tagValue) {
      const index = this.selectedTags.indexOf(tagValue);
      if (index > -1) {
        this.selectedTags.splice(index, 1);
      } else {
        this.selectedTags.push(tagValue);
      }
      if (this.searchKeyword.trim() || this.selectedTags.length > 0) {
        this.searchMedicine();
      }
    },
    selectCategory(category) {
      this.searchKeyword = "";
      this.selectedTags = [];
      this.searchMedicineByCategory(category.value);
    },
    async searchMedicine(isLoadMore = false) {
      if (this.loading)
        return;
      this.loading = true;
      try {
        const params = {
          keyword: this.searchKeyword.trim(),
          tags: this.selectedTags,
          page: isLoadMore ? this.page : 1,
          pageSize: this.pageSize
        };
        const result = await utils_api.medicineAPI.search(params);
        if (result.code === 200) {
          const newList = result.data.list || [];
          if (isLoadMore) {
            this.medicineList = [...this.medicineList, ...newList];
          } else {
            this.medicineList = newList;
            this.page = 1;
          }
          this.totalCount = result.data.total || 0;
          this.hasMore = newList.length === this.pageSize;
          if (isLoadMore) {
            this.page++;
          }
        } else {
          utils_utils.showToast(result.message || "搜索失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/medicine/medicine.vue:255", "搜索药品失败:", error);
        utils_utils.showToast("搜索失败，请重试");
      } finally {
        this.loading = false;
      }
    },
    async searchMedicineByCategory(category) {
      this.loading = true;
      try {
        const result = await utils_api.medicineAPI.getByCategory(category);
        if (result.code === 200) {
          this.medicineList = result.data.list || [];
          this.totalCount = result.data.total || 0;
          this.hasMore = false;
        } else {
          utils_utils.showToast(result.message || "加载失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/medicine/medicine.vue:276", "加载分类药品失败:", error);
        utils_utils.showToast("加载失败，请重试");
      } finally {
        this.loading = false;
      }
    },
    async loadRecommendMedicines() {
      try {
        const result = await utils_api.medicineAPI.getRecommend();
        if (result.code === 200) {
          this.recommendMedicines = result.data.list || [];
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/medicine/medicine.vue:291", "加载推荐药品失败:", error);
      }
    },
    loadMore() {
      this.searchMedicine(true);
    },
    viewMedicineDetail(medicine) {
      common_vendor.index.navigateTo({
        url: `/pages/medicine-detail/medicine-detail?id=${medicine.id}`
      });
    },
    consultMedicine(medicine) {
      common_vendor.index.navigateTo({
        url: `/pages/consultation/consultation?medicineId=${medicine.id}&medicineName=${medicine.name}`
      });
    }
  }
};
if (!Array) {
  const _component_navbar = common_vendor.resolveComponent("navbar");
  _component_navbar();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o($options.goBack),
    b: common_vendor.p({
      title: "药品查询",
      ["show-back"]: true
    }),
    c: common_vendor.o([($event) => $data.searchKeyword = $event.detail.value, (...args) => $options.onSearchInput && $options.onSearchInput(...args)]),
    d: common_vendor.o((...args) => $options.searchMedicine && $options.searchMedicine(...args)),
    e: $data.searchKeyword,
    f: common_vendor.o((...args) => $options.searchMedicine && $options.searchMedicine(...args)),
    g: common_vendor.f($data.filterTags, (tag, index, i0) => {
      return {
        a: common_vendor.t(tag.label),
        b: index,
        c: $data.selectedTags.includes(tag.value) ? 1 : "",
        d: common_vendor.o(($event) => $options.toggleTag(tag.value), index)
      };
    }),
    h: !$data.searchKeyword && $data.medicineList.length === 0
  }, !$data.searchKeyword && $data.medicineList.length === 0 ? {
    i: common_vendor.f($data.medicineCategories, (category, index, i0) => {
      return {
        a: common_vendor.t(category.icon),
        b: common_vendor.t(category.name),
        c: index,
        d: common_vendor.o(($event) => $options.selectCategory(category), index)
      };
    })
  } : {}, {
    j: $data.medicineList.length > 0
  }, $data.medicineList.length > 0 ? {
    k: common_vendor.t($data.totalCount),
    l: common_vendor.f($data.medicineList, (medicine, k0, i0) => {
      return common_vendor.e({
        a: $options.getImgUrl(medicine.image, "/static/default-medicine.png"),
        b: common_vendor.t(medicine.name),
        c: common_vendor.t(medicine.specification),
        d: common_vendor.t(medicine.manufacturer),
        e: medicine.isPrescription
      }, medicine.isPrescription ? {} : {}, {
        f: common_vendor.t(medicine.categoryName),
        g: common_vendor.t(medicine.price),
        h: common_vendor.t(medicine.unit),
        i: common_vendor.o(($event) => $options.viewMedicineDetail(medicine), medicine.id),
        j: medicine.isPrescription
      }, medicine.isPrescription ? {
        k: common_vendor.o(($event) => $options.consultMedicine(medicine), medicine.id)
      } : {}, {
        l: medicine.id,
        m: common_vendor.o(($event) => $options.viewMedicineDetail(medicine), medicine.id)
      });
    })
  } : {}, {
    m: !$data.searchKeyword && $data.medicineList.length === 0
  }, !$data.searchKeyword && $data.medicineList.length === 0 ? {
    n: common_vendor.f($data.recommendMedicines, (medicine, k0, i0) => {
      return {
        a: $options.getImgUrl(medicine.image, "/static/default-medicine.png"),
        b: common_vendor.t(medicine.name),
        c: common_vendor.t(medicine.price),
        d: medicine.id,
        e: common_vendor.o(($event) => $options.viewMedicineDetail(medicine), medicine.id)
      };
    })
  } : {}, {
    o: $data.searchKeyword && $data.medicineList.length === 0 && !$data.loading
  }, $data.searchKeyword && $data.medicineList.length === 0 && !$data.loading ? {
    p: common_assets._imports_0$4
  } : {}, {
    q: $data.hasMore && $data.medicineList.length > 0
  }, $data.hasMore && $data.medicineList.length > 0 ? common_vendor.e({
    r: !$data.loading
  }, !$data.loading ? {} : {}) : {}, {
    s: $data.loading && $data.medicineList.length === 0
  }, $data.loading && $data.medicineList.length === 0 ? {} : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-47346f61"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/medicine/medicine.js.map
