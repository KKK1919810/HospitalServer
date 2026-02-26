"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      searchKeyword: "",
      searchResults: [],
      searchLoading: false,
      cartCount: 0,
      cartItems: [],
      showCartDetail: false,
      categories: [],
      selectedCategoryId: null,
      selectedCategory: null,
      currentMedicines: [],
      medicineLoading: false,
      medicineNoMore: false,
      medicinePage: 1,
      medicinePageSize: 20,
      userInfo: {}
    };
  },
  computed: {
    totalPrice() {
      return this.cartItems.reduce((total, item) => {
        return total + item.price * item.quantity;
      }, 0);
    }
  },
  onLoad() {
    this.userInfo = utils_utils.getUserInfo();
    this.loadPageData();
    this.loadCartData();
  },
  onShow() {
    this.loadCartData();
  },
  methods: {
    // 获取图片URL
    getImgUrl: utils_utils.getImgUrl,
    // 获取药品图片数组
    getMedicineImages: utils_utils.getMedicineImages,
    // 加载页面数据
    async loadPageData() {
      await this.loadCategories();
      if (this.categories.length > 0) {
        this.selectCategory(this.categories[0]);
      }
    },
    // 加载购物车数据
    async loadCartData() {
      try {
        const res = await utils_api.cartAPI.getPage({
          userId: this.userInfo.id,
          page: 1,
          size: 100
        });
        common_vendor.index.__f__("log", "at pages/pharmacy/pharmacy.vue:293", "购物车", res);
        if (res.code === 200) {
          const cartItems = res.data.list || [];
          for (let item of cartItems) {
            try {
              const medicineRes = await utils_api.medicineAPI.getById(item.medicineId);
              if (medicineRes.code === 200) {
                const medicine = medicineRes.data;
                item.name = medicine.name;
                item.specification = medicine.specification;
                item.images = medicine.images;
                item.price = medicine.price;
                item.manufacturer = medicine.manufacturer;
              }
            } catch (medicineError) {
              common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:310", "获取药品详情失败:", medicineError);
            }
          }
          this.cartItems = cartItems;
          this.cartCount = this.cartItems.reduce((total, item) => total + item.quantity, 0);
        } else {
          this.cartItems = [];
          this.cartCount = 0;
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:321", "加载购物车数据失败:", error);
        this.cartItems = [];
        this.cartCount = 0;
      }
    },
    // 加载药品分类
    async loadCategories() {
      try {
        const res = await utils_api.medicineCategoryAPI.getList();
        if (res.code === 200) {
          this.categories = res.data || [];
        } else {
          this.generateMockCategories();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:339", "加载药品分类失败:", error);
        this.generateMockCategories();
      }
    },
    // 生成模拟分类数据
    generateMockCategories() {
      this.categories = [
        { id: 1, name: "感冒发烧", icon: "🤒" },
        { id: 2, name: "肠胃用药", icon: "💊" },
        { id: 3, name: "心脑血管", icon: "❤️" },
        { id: 4, name: "皮肤用药", icon: "🧴" },
        { id: 5, name: "维生素", icon: "🍊" },
        { id: 6, name: "妇科用药", icon: "🌸" },
        { id: 7, name: "儿童用药", icon: "👶" },
        { id: 8, name: "更多分类", icon: "📋" }
      ];
    },
    // 选择分类
    selectCategory(category) {
      this.selectedCategoryId = category.id;
      this.selectedCategory = category;
      this.medicinePage = 1;
      this.medicineNoMore = false;
      this.currentMedicines = [];
      this.loadMedicinesByCategory();
    },
    // 根据分类加载药品
    async loadMedicinesByCategory() {
      if (this.medicineLoading || this.medicineNoMore)
        return;
      this.medicineLoading = true;
      try {
        const res = await utils_api.medicineAPI.getPage({
          categoryId: this.selectedCategoryId,
          page: this.medicinePage,
          size: this.medicinePageSize
        });
        common_vendor.index.__f__("log", "at pages/pharmacy/pharmacy.vue:380", "药品信息", res);
        if (res.code === 200) {
          const medicines = res.data.list || [];
          if (this.medicinePage === 1) {
            this.currentMedicines = medicines;
          } else {
            this.currentMedicines.push(...medicines);
          }
          if (medicines.length < this.medicinePageSize) {
            this.medicineNoMore = true;
          }
        } else {
          this.generateMockMedicines();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:397", "加载药品失败:", error);
        this.generateMockMedicines();
      } finally {
        this.medicineLoading = false;
      }
    },
    // 加载更多药品
    loadMoreMedicines() {
      if (!this.medicineLoading && !this.medicineNoMore) {
        this.medicinePage++;
        this.loadMedicinesByCategory();
      }
    },
    // 生成模拟药品数据
    generateMockMedicines() {
      const mockMedicines = [
        { id: 1, name: "999感冒灵颗粒", specification: "10g*9袋", price: 15.8, originalPrice: 18, manufacturer: "华润三九", images: "/static/logo.png" },
        { id: 2, name: "阿莫西林胶囊", specification: "0.25g*24粒", price: 12.5, originalPrice: 15, manufacturer: "石药集团", images: "/static/logo.png" },
        { id: 3, name: "布洛芬缓释胶囊", specification: "0.3g*20粒", price: 22, originalPrice: null, manufacturer: "中美史克", images: "/static/logo.png" },
        { id: 4, name: "维生素C片", specification: "0.1g*100片", price: 8.9, originalPrice: 12, manufacturer: "哈药集团", images: "/static/logo.png" },
        { id: 5, name: "复方甘草片", specification: "50片", price: 6.8, originalPrice: null, manufacturer: "太极集团", images: "/static/logo.png" }
      ];
      if (this.medicinePage === 1) {
        this.currentMedicines = mockMedicines;
      } else {
        this.currentMedicines.push(...mockMedicines);
      }
      this.medicineNoMore = true;
    },
    // 获取购物车中药品的数量
    getCartQuantity(medicineId) {
      const item = this.cartItems.find((item2) => item2.medicineId === medicineId);
      return item ? item.quantity : 0;
    },
    // 添加到购物车
    async addToCart(medicine) {
      try {
        const existingItem = this.cartItems.find((item) => item.medicineId === medicine.id);
        if (existingItem) {
          await this.updateCartQuantity(existingItem, existingItem.quantity + 1);
        } else {
          const cartData = {
            userId: this.userInfo.id,
            medicineId: medicine.id,
            quantity: 1,
            price: medicine.price
          };
          const res = await utils_api.cartAPI.create(cartData);
          if (res.code === 200) {
            await this.loadCartData();
          } else {
            utils_utils.showToast(res.message || "添加失败");
          }
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:464", "添加到购物车失败:", error);
        utils_utils.showToast("添加失败");
      }
    },
    // 增加数量
    async increaseQuantity(medicine) {
      if (medicine.quantity !== void 0) {
        await this.updateCartQuantity(medicine, medicine.quantity + 1);
        return;
      }
      const item = this.cartItems.find((item2) => item2.medicineId === medicine.id);
      if (item) {
        await this.updateCartQuantity(item, item.quantity + 1);
      } else {
        await this.addToCart(medicine);
      }
    },
    // 减少数量
    async decreaseQuantity(medicine) {
      if (medicine.quantity !== void 0) {
        if (medicine.quantity > 1) {
          await this.updateCartQuantity(medicine, medicine.quantity - 1);
        } else {
          await this.removeFromCart(medicine);
        }
        return;
      }
      const item = this.cartItems.find((item2) => item2.medicineId === medicine.id);
      if (item) {
        if (item.quantity > 1) {
          await this.updateCartQuantity(item, item.quantity - 1);
        } else {
          await this.removeFromCart(item);
        }
      }
    },
    // 更新购物车数量
    async updateCartQuantity(item, newQuantity) {
      try {
        const res = await utils_api.cartAPI.update({
          id: item.id,
          userId: this.userInfo.id,
          medicineId: item.medicineId,
          quantity: newQuantity,
          price: item.price
        });
        if (res.code === 200) {
          await this.loadCartData();
        } else {
          utils_utils.showToast(res.message || "更新失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:527", "更新购物车失败:", error);
        utils_utils.showToast("更新失败");
      }
    },
    // 从购物车移除
    async removeFromCart(item) {
      try {
        const res = await utils_api.cartAPI.delete(item.id);
        if (res.code === 200) {
          await this.loadCartData();
        } else {
          utils_utils.showToast(res.message || "删除失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:544", "删除购物车项失败:", error);
        utils_utils.showToast("删除失败");
      }
    },
    // 切换购物车详情显示
    toggleCartDetail() {
      this.showCartDetail = !this.showCartDetail;
      if (this.showCartDetail) {
        this.loadCartData();
      }
    },
    // 清空购物车
    async clearCart() {
      try {
        for (const item of this.cartItems) {
          await utils_api.cartAPI.delete(item.id);
        }
        this.cartItems = [];
        this.cartCount = 0;
        this.showCartDetail = false;
        utils_utils.showToast("购物车已清空");
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:570", "清空购物车失败:", error);
        utils_utils.showToast("清空失败");
      }
    },
    // 去结算
    goToCheckout() {
      if (this.cartItems.length === 0) {
        utils_utils.showToast("购物车为空");
        return;
      }
      const orderData = {
        items: this.cartItems.map((item) => ({
          medicineId: item.medicineId || item.id,
          medicineName: item.medicineName || item.name,
          medicineSpec: item.medicineSpec || item.spec,
          medicinePrice: item.medicinePrice || item.price,
          medicineImage: item.medicineImage || item.images,
          quantity: item.quantity,
          cartItemId: item.id,
          // 添加购物车商品ID
          subtotal: (item.medicinePrice || item.price) * item.quantity
        })),
        totalAmount: this.totalPrice,
        fromCart: true
        // 标识订单来源于购物车
      };
      const orderDataStr = encodeURIComponent(JSON.stringify(orderData));
      utils_utils.navigateTo(`/pages/order-confirm/order-confirm?orderData=${orderDataStr}`);
    },
    // 去购物车页面
    goToCart() {
      utils_utils.navigateTo("/pages/cart/cart");
    },
    // 生成模拟热销药品
    generateMockHotMedicines() {
      const medicines = [
        { name: "999感冒灵颗粒", spec: "10g*9袋", price: 15.8, originalPrice: 18, sales: 1256 },
        { name: "阿莫西林胶囊", spec: "0.25g*24粒", price: 12.5, originalPrice: 15, sales: 987 },
        { name: "布洛芬缓释胶囊", spec: "0.3g*20粒", price: 22, originalPrice: null, sales: 756 },
        { name: "维生素C片", spec: "0.1g*100片", price: 8.9, originalPrice: 12, sales: 2134 },
        { name: "复方甘草片", spec: "50片", price: 6.8, originalPrice: null, sales: 543 }
      ];
      this.hotMedicines = medicines.map((medicine, index) => ({
        id: `hot_${index + 1}`,
        name: medicine.name,
        specification: medicine.spec,
        price: medicine.price,
        originalPrice: medicine.originalPrice,
        salesCount: medicine.sales,
        image: "/static/medicine-placeholder.png",
        manufacturer: "某某制药有限公司",
        categoryId: Math.floor(Math.random() * 7) + 1
      }));
    },
    // 加载推荐药品
    async loadRecommendedMedicines() {
      try {
        const res = await utils_api.medicineAPI.getRecommendedList({ page: 1, size: 6 });
        if (res.code === 200) {
          this.recommendedMedicines = res.data.list || [];
        } else {
          this.generateMockRecommendedMedicines();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:643", "加载推荐药品失败:", error);
        this.generateMockRecommendedMedicines();
      }
    },
    // 生成模拟推荐药品
    generateMockRecommendedMedicines() {
      const medicines = [
        { name: "板蓝根颗粒", spec: "10g*20袋", price: 18.5, originalPrice: 22 },
        { name: "健胃消食片", spec: "0.8g*24片", price: 16.8, originalPrice: null },
        { name: "复合维生素B片", spec: "100片", price: 25, originalPrice: 30 },
        { name: "氯雷他定片", spec: "10mg*10片", price: 19.9, originalPrice: null },
        { name: "蒙脱石散", spec: "3g*10袋", price: 21.5, originalPrice: 25 },
        { name: "开塞露", spec: "20ml*10支", price: 12.8, originalPrice: 15 }
      ];
      this.recommendedMedicines = medicines.map((medicine, index) => ({
        id: `recommended_${index + 1}`,
        name: medicine.name,
        specification: medicine.spec,
        price: medicine.price,
        originalPrice: medicine.originalPrice,
        image: "/static/medicine-placeholder.png",
        manufacturer: "某某制药有限公司",
        categoryId: Math.floor(Math.random() * 7) + 1
      }));
    },
    // 加载购物车数量
    async loadCartCount() {
      try {
        const res = await utils_api.cartAPI.getCount(this.userInfo.id);
        if (res.code === 200) {
          this.cartCount = res.data || 0;
        } else {
          const cartItems = common_vendor.index.getStorageSync("cartItems") || [];
          this.cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:685", "加载购物车数量失败:", error);
        const cartItems = common_vendor.index.getStorageSync("cartItems") || [];
        this.cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
      }
    },
    // 搜索输入防抖
    onSearchInput: utils_utils.debounce(function() {
      if (this.searchKeyword.trim()) {
        this.searchMedicines();
      } else {
        this.searchResults = [];
      }
    }, 500),
    // 搜索药品
    async searchMedicines() {
      if (!this.searchKeyword.trim()) {
        this.searchResults = [];
        return;
      }
      this.searchLoading = true;
      try {
        const res = await utils_api.medicineAPI.search({
          keyword: this.searchKeyword.trim(),
          page: 1,
          size: 20
        });
        if (res.code === 200) {
          this.searchResults = res.data.list || [];
        } else {
          this.generateMockSearchResults();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/pharmacy/pharmacy.vue:724", "搜索药品失败:", error);
        this.generateMockSearchResults();
      } finally {
        this.searchLoading = false;
      }
    },
    // 生成模拟搜索结果
    generateMockSearchResults() {
      const keyword = this.searchKeyword.toLowerCase();
      const allMedicines = [...this.hotMedicines, ...this.recommendedMedicines];
      this.searchResults = allMedicines.filter(
        (medicine) => medicine.name.toLowerCase().includes(keyword) || medicine.specification.toLowerCase().includes(keyword)
      );
      if (this.searchResults.length === 0) {
        this.searchResults = [];
      }
    },
    // 选择分类
    selectCategory(category) {
      this.selectedCategoryId = category.id;
      this.selectedCategory = category;
      this.currentMedicines = [];
      this.medicinePage = 1;
      this.medicineNoMore = false;
      this.loadMedicinesByCategory();
    },
    // 查看药品详情
    viewMedicineDetail(medicine) {
      utils_utils.navigateTo(`/pages/medicine-detail/medicine-detail?id=${medicine.id}`);
    },
    // 查看全部药品
    viewAllMedicines() {
      utils_utils.navigateTo("/pages/medicine/medicine");
    },
    // 跳转到购物车
    goToCart() {
      utils_utils.navigateTo("/pages/cart/cart");
    },
    // 轮播图点击
    onBannerClick(banner) {
      if (banner.link) {
        utils_utils.navigateTo(banner.link);
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o([($event) => $data.searchKeyword = $event.detail.value, (...args) => $options.onSearchInput && $options.onSearchInput(...args)]),
    b: common_vendor.o((...args) => $options.searchMedicines && $options.searchMedicines(...args)),
    c: $data.searchKeyword,
    d: $data.searchKeyword
  }, $data.searchKeyword ? {
    e: common_vendor.o((...args) => $options.searchMedicines && $options.searchMedicines(...args))
  } : {}, {
    f: !$data.searchKeyword
  }, !$data.searchKeyword ? common_vendor.e({
    g: common_vendor.f($data.categories, (category, k0, i0) => {
      return {
        a: common_vendor.t(category.name),
        b: $data.selectedCategoryId === category.id ? 1 : "",
        c: category.id,
        d: common_vendor.o(($event) => $options.selectCategory(category), category.id)
      };
    }),
    h: $data.selectedCategory
  }, $data.selectedCategory ? {
    i: common_vendor.t($data.selectedCategory.name)
  } : {}, {
    j: common_vendor.f($data.currentMedicines, (medicine, k0, i0) => {
      return common_vendor.e({
        a: $options.getImgUrl(medicine.images),
        b: common_vendor.t(medicine.name),
        c: common_vendor.t(medicine.specification),
        d: common_vendor.t(medicine.price),
        e: medicine.originalPrice && medicine.originalPrice > medicine.price
      }, medicine.originalPrice && medicine.originalPrice > medicine.price ? {
        f: common_vendor.t(medicine.originalPrice)
      } : {}, {
        g: $options.getCartQuantity(medicine.id) > 0
      }, $options.getCartQuantity(medicine.id) > 0 ? {
        h: common_vendor.o(($event) => $options.decreaseQuantity(medicine), medicine.id),
        i: common_vendor.t($options.getCartQuantity(medicine.id)),
        j: common_vendor.o(($event) => $options.increaseQuantity(medicine), medicine.id)
      } : {
        k: common_vendor.o(($event) => $options.addToCart(medicine), medicine.id)
      }, {
        l: medicine.id,
        m: common_vendor.o(($event) => $options.viewMedicineDetail(medicine), medicine.id)
      });
    }),
    k: $data.medicineLoading
  }, $data.medicineLoading ? {} : {}, {
    l: !$data.medicineLoading && $data.medicineNoMore
  }, !$data.medicineLoading && $data.medicineNoMore ? {} : {}, {
    m: common_vendor.o((...args) => $options.loadMoreMedicines && $options.loadMoreMedicines(...args))
  }) : {}, {
    n: !$data.searchKeyword
  }, !$data.searchKeyword ? common_vendor.e({
    o: $data.cartCount > 0
  }, $data.cartCount > 0 ? {
    p: common_vendor.t($data.cartCount)
  } : {}, {
    q: $data.cartItems.length === 0 ? 1 : "",
    r: common_vendor.t($options.totalPrice.toFixed(2)),
    s: common_vendor.o((...args) => $options.toggleCartDetail && $options.toggleCartDetail(...args)),
    t: $data.cartItems.length === 0 ? 1 : "",
    v: $data.cartItems.length === 0,
    w: common_vendor.o((...args) => $options.goToCheckout && $options.goToCheckout(...args))
  }) : {}, {
    x: $data.showCartDetail
  }, $data.showCartDetail ? common_vendor.e({
    y: common_vendor.o((...args) => $options.clearCart && $options.clearCart(...args)),
    z: $data.cartItems.length > 0
  }, $data.cartItems.length > 0 ? {
    A: common_vendor.f($data.cartItems, (item, k0, i0) => {
      return {
        a: $options.getImgUrl(item.images),
        b: common_vendor.t(item.name),
        c: common_vendor.t(item.specification),
        d: common_vendor.t(item.price),
        e: common_vendor.o(($event) => $options.decreaseQuantity(item), item.id),
        f: common_vendor.t(item.quantity),
        g: common_vendor.o(($event) => $options.increaseQuantity(item), item.id),
        h: item.id
      };
    })
  } : {}, {
    B: common_vendor.o(() => {
    }),
    C: common_vendor.o((...args) => $options.toggleCartDetail && $options.toggleCartDetail(...args))
  }) : {}, {
    D: $data.searchKeyword
  }, $data.searchKeyword ? common_vendor.e({
    E: common_vendor.t($data.searchResults.length),
    F: $data.searchLoading
  }, $data.searchLoading ? {} : common_vendor.e({
    G: common_vendor.f($data.searchResults, (medicine, index, i0) => {
      return common_vendor.e({
        a: $options.getImgUrl(medicine.image),
        b: common_vendor.t(medicine.name),
        c: common_vendor.t(medicine.specification),
        d: common_vendor.t(medicine.price),
        e: medicine.originalPrice && medicine.originalPrice > medicine.price
      }, medicine.originalPrice && medicine.originalPrice > medicine.price ? {
        f: common_vendor.t(medicine.originalPrice)
      } : {}, {
        g: $options.getCartQuantity(medicine.id) > 0
      }, $options.getCartQuantity(medicine.id) > 0 ? {
        h: common_vendor.o(($event) => $options.decreaseQuantity(medicine), medicine.id),
        i: common_vendor.t($options.getCartQuantity(medicine.id)),
        j: common_vendor.o(($event) => $options.increaseQuantity(medicine), medicine.id)
      } : {
        k: common_vendor.o(($event) => $options.addToCart(medicine), medicine.id)
      }, {
        l: medicine.id,
        m: common_vendor.o(($event) => $options.viewMedicineDetail(medicine), medicine.id)
      });
    }),
    H: $data.searchResults.length === 0 && !$data.searchLoading
  }, $data.searchResults.length === 0 && !$data.searchLoading ? {} : {})) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-9d207fff"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/pharmacy/pharmacy.js.map
