"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      cartItems: [],
      recommendedMedicines: [],
      isEditMode: false,
      loading: false,
      userInfo: {}
    };
  },
  computed: {
    // 是否全选
    isAllSelected() {
      return this.cartItems.length > 0 && this.cartItems.every((item) => item.selected);
    }
  },
  onLoad() {
    this.userInfo = utils_utils.getUserInfo();
    this.loadCartItems();
    this.loadRecommendedMedicines();
  },
  onShow() {
    this.loadCartItems();
  },
  methods: {
    getImgUrl: utils_utils.getImgUrl,
    // 返回上一页
    goBack() {
      common_vendor.index.navigateBack();
    },
    // 切换编辑模式
    toggleEditMode() {
      this.isEditMode = !this.isEditMode;
      if (!this.isEditMode) {
        this.cartItems.forEach((item) => {
          item.selected = false;
        });
      }
    },
    // 加载购物车商品
    async loadCartItems() {
      this.loading = true;
      try {
        const res = await utils_api.cartAPI.getList(this.userInfo.id);
        if (res.code === 200) {
          this.cartItems = (res.data || []).map((item) => ({
            ...item,
            selected: false
          }));
        } else {
          this.loadLocalCartItems();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/cart/cart.vue:214", "加载购物车失败:", error);
        this.loadLocalCartItems();
      } finally {
        this.loading = false;
      }
    },
    // 从本地存储加载购物车
    loadLocalCartItems() {
      const localItems = common_vendor.index.getStorageSync("cartItems") || [];
      this.cartItems = localItems.map((item, index) => ({
        id: item.id || `local_${index}`,
        medicineId: item.medicineId,
        medicineName: item.medicineName,
        medicineImage: item.medicineImage,
        medicinePrice: item.medicinePrice,
        medicineSpec: item.medicineSpec,
        quantity: item.quantity,
        originalPrice: item.originalPrice,
        stock: item.stock || 999,
        selected: false,
        addTime: item.addTime
      }));
    },
    // 加载推荐商品
    async loadRecommendedMedicines() {
      try {
        const res = await utils_api.medicineAPI.getRecommended({ size: 6 });
        if (res.code === 200) {
          this.recommendedMedicines = res.data || [];
        } else {
          this.generateMockRecommended();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/cart/cart.vue:251", "加载推荐商品失败:", error);
        this.generateMockRecommended();
      }
    },
    // 生成模拟推荐商品
    generateMockRecommended() {
      const medicines = [
        { name: "维生素C片", price: 8.9 },
        { name: "板蓝根颗粒", price: 18.5 },
        { name: "布洛芬缓释胶囊", price: 22 },
        { name: "阿莫西林胶囊", price: 12.5 },
        { name: "复方甘草片", price: 6.8 },
        { name: "蒙脱石散", price: 21.5 }
      ];
      this.recommendedMedicines = medicines.map((medicine, index) => ({
        id: `recommend_${index + 1}`,
        name: medicine.name,
        price: medicine.price,
        image: "/static/medicine-placeholder.png"
      }));
    },
    // 切换商品选中状态
    toggleItemSelect(index) {
      this.cartItems[index].selected = !this.cartItems[index].selected;
    },
    // 切换全选状态
    toggleSelectAll() {
      const shouldSelectAll = !this.isAllSelected;
      this.cartItems.forEach((item) => {
        item.selected = shouldSelectAll;
      });
    },
    // 增加商品数量
    async increaseQuantity(index) {
      const item = this.cartItems[index];
      if (item.quantity >= (item.stock || 999)) {
        utils_utils.showToast("超出库存数量");
        return;
      }
      item.quantity += 1;
      await this.updateCartItem(index);
    },
    // 减少商品数量
    async decreaseQuantity(index) {
      const item = this.cartItems[index];
      if (item.quantity <= 1) {
        return;
      }
      item.quantity -= 1;
      await this.updateCartItem(index);
    },
    // 更新购物车商品
    async updateCartItem(index) {
      const item = this.cartItems[index];
      try {
        const res = await utils_api.cartAPI.update(item.id, {
          quantity: item.quantity
        });
        if (res.code !== 200) {
          this.updateLocalCartItem(index);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/cart/cart.vue:325", "更新购物车商品失败:", error);
        this.updateLocalCartItem(index);
      }
    },
    // 更新本地购物车商品
    updateLocalCartItem(index) {
      const cartItems = common_vendor.index.getStorageSync("cartItems") || [];
      if (cartItems[index]) {
        cartItems[index].quantity = this.cartItems[index].quantity;
        common_vendor.index.setStorageSync("cartItems", cartItems);
      }
    },
    // 移除商品
    async removeItem(index) {
      const result = await utils_utils.showModal("确认删除");
      if (!result.confirm)
        return;
      const item = this.cartItems[index];
      try {
        const res = await utils_api.cartAPI.remove(item.id);
        if (res.code === 200) {
          this.cartItems.splice(index, 1);
          utils_utils.showToast("删除成功");
        } else {
          this.removeLocalCartItem(index);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/cart/cart.vue:358", "删除购物车商品失败:", error);
        this.removeLocalCartItem(index);
      }
    },
    // 从本地存储删除商品
    removeLocalCartItem(index) {
      const cartItems = common_vendor.index.getStorageSync("cartItems") || [];
      cartItems.splice(index, 1);
      common_vendor.index.setStorageSync("cartItems", cartItems);
      this.cartItems.splice(index, 1);
      utils_utils.showToast("删除成功");
    },
    // 获取选中商品数量
    getSelectedCount() {
      return this.cartItems.filter((item) => item.selected).length;
    },
    // 获取总价
    getTotalPrice() {
      return this.cartItems.filter((item) => item.selected).reduce((total, item) => total + item.medicinePrice * item.quantity, 0).toFixed(2);
    },
    // 查看药品详情
    viewMedicineDetail(item) {
      utils_utils.navigateTo(`/pages/medicine-detail/medicine-detail?id=${item.medicineId}`);
    },
    // 查看推荐药品
    viewRecommendedMedicine(medicine) {
      utils_utils.navigateTo(`/pages/medicine-detail/medicine-detail?id=${medicine.id}`);
    },
    // 添加推荐商品到购物车
    async addRecommendedToCart(medicine) {
      try {
        const res = await utils_api.cartAPI.add({
          patientId: this.userInfo.id,
          medicineId: medicine.id,
          quantity: 1
        });
        if (res.code === 200) {
          utils_utils.showToast("已添加到购物车");
          this.loadCartItems();
        } else {
          this.addRecommendedToLocalCart(medicine);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/cart/cart.vue:413", "添加到购物车失败:", error);
        this.addRecommendedToLocalCart(medicine);
      }
    },
    // 添加推荐商品到本地购物车
    addRecommendedToLocalCart(medicine) {
      const cartItems = common_vendor.index.getStorageSync("cartItems") || [];
      const existingItem = cartItems.find((item) => item.medicineId === medicine.id);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cartItems.push({
          medicineId: medicine.id,
          medicineName: medicine.name,
          medicineImage: medicine.image,
          medicinePrice: medicine.price,
          medicineSpec: "默认规格",
          quantity: 1,
          addTime: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
      common_vendor.index.setStorageSync("cartItems", cartItems);
      this.loadCartItems();
      utils_utils.showToast("已添加到购物车");
    },
    // 收藏选中商品
    async collectSelected() {
      const selectedItems = this.cartItems.filter((item) => item.selected);
      if (selectedItems.length === 0)
        return;
      const result = await utils_utils.showModal("收藏商品", `确定要收藏${selectedItems.length}个商品吗？`);
      if (!result.confirm)
        return;
      utils_utils.showToast("收藏成功");
      this.isEditMode = false;
      this.cartItems.forEach((item) => {
        item.selected = false;
      });
    },
    // 删除选中商品
    async deleteSelected() {
      const selectedItems = this.cartItems.filter((item) => item.selected);
      if (selectedItems.length === 0)
        return;
      const result = await utils_utils.showModal("删除商品", `确定要删除${selectedItems.length}个商品吗？`);
      if (!result.confirm)
        return;
      try {
        const deletePromises = selectedItems.map((item) => utils_api.cartAPI.remove(item.id));
        await Promise.all(deletePromises);
        this.cartItems = this.cartItems.filter((item) => !item.selected);
        utils_utils.showToast("删除成功");
        this.isEditMode = false;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/cart/cart.vue:477", "批量删除失败:", error);
        this.deleteSelectedFromLocal();
      }
    },
    // 从本地存储删除选中商品
    deleteSelectedFromLocal() {
      const cartItems = common_vendor.index.getStorageSync("cartItems") || [];
      const selectedIds = this.cartItems.filter((item) => item.selected).map((item) => item.medicineId);
      const filteredItems = cartItems.filter((item) => !selectedIds.includes(item.medicineId));
      common_vendor.index.setStorageSync("cartItems", filteredItems);
      this.cartItems = this.cartItems.filter((item) => !item.selected);
      utils_utils.showToast("删除成功");
      this.isEditMode = false;
    },
    // 去购物
    goShopping() {
      utils_utils.navigateTo("/pages/pharmacy/pharmacy");
    },
    // 结算
    checkout() {
      const selectedItems = this.cartItems.filter((item) => item.selected);
      if (selectedItems.length === 0) {
        utils_utils.showToast("请选择要结算的商品");
        return;
      }
      const orderData = {
        items: selectedItems.map((item) => ({
          medicineId: item.medicineId,
          medicineName: item.medicineName,
          medicineImage: item.medicineImage,
          medicinePrice: item.medicinePrice,
          medicineSpec: item.medicineSpec,
          quantity: item.quantity,
          cartItemId: item.id
          // 添加购物车商品ID
        })),
        totalAmount: this.getTotalPrice(),
        fromCart: true
        // 标识订单来源于购物车
      };
      utils_utils.navigateTo(`/pages/order-confirm/order-confirm?orderData=${encodeURIComponent(JSON.stringify(orderData))}`);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    b: common_vendor.t($data.isEditMode ? "完成" : "编辑"),
    c: common_vendor.o((...args) => $options.toggleEditMode && $options.toggleEditMode(...args)),
    d: $data.loading
  }, $data.loading ? {} : common_vendor.e({
    e: $data.cartItems.length > 0
  }, $data.cartItems.length > 0 ? {
    f: common_vendor.f($data.cartItems, (item, index, i0) => {
      return common_vendor.e({
        a: item.selected
      }, item.selected ? {} : {}, {
        b: item.selected ? 1 : "",
        c: common_vendor.o(($event) => $options.toggleItemSelect(index), item.id || index),
        d: $options.getImgUrl(item.medicineImage, "/static/medicine-placeholder.png"),
        e: common_vendor.o(($event) => $options.viewMedicineDetail(item), item.id || index),
        f: common_vendor.t(item.medicineName),
        g: common_vendor.t(item.medicineSpec),
        h: common_vendor.t(item.medicinePrice),
        i: item.originalPrice && item.originalPrice > item.medicinePrice
      }, item.originalPrice && item.originalPrice > item.medicinePrice ? {
        j: common_vendor.t(item.originalPrice)
      } : {}, {
        k: common_vendor.o(($event) => $options.viewMedicineDetail(item), item.id || index)
      }, $data.isEditMode ? {
        l: common_vendor.o(($event) => $options.removeItem(index), item.id || index)
      } : {}, !$data.isEditMode ? {
        m: item.quantity <= 1,
        n: common_vendor.o(($event) => $options.decreaseQuantity(index), item.id || index),
        o: common_vendor.t(item.quantity),
        p: item.quantity >= (item.stock || 999),
        q: common_vendor.o(($event) => $options.increaseQuantity(index), item.id || index)
      } : {}, {
        r: item.id || index
      });
    }),
    g: $data.isEditMode,
    h: !$data.isEditMode
  } : {
    i: common_vendor.o((...args) => $options.goShopping && $options.goShopping(...args))
  }, {
    j: $data.cartItems.length > 0 && $data.recommendedMedicines.length > 0
  }, $data.cartItems.length > 0 && $data.recommendedMedicines.length > 0 ? {
    k: common_vendor.f($data.recommendedMedicines, (item, index, i0) => {
      return {
        a: $options.getImgUrl(item.image, "/static/medicine-placeholder.png"),
        b: common_vendor.t(item.name),
        c: common_vendor.t(item.price),
        d: common_vendor.o(($event) => $options.addRecommendedToCart(item), item.id),
        e: item.id,
        f: common_vendor.o(($event) => $options.viewRecommendedMedicine(item), item.id)
      };
    })
  } : {}), {
    l: $data.cartItems.length > 0 && !$data.isEditMode
  }, $data.cartItems.length > 0 && !$data.isEditMode ? common_vendor.e({
    m: $options.isAllSelected
  }, $options.isAllSelected ? {} : {}, {
    n: $options.isAllSelected ? 1 : "",
    o: common_vendor.o((...args) => $options.toggleSelectAll && $options.toggleSelectAll(...args)),
    p: common_vendor.t($options.getTotalPrice()),
    q: common_vendor.t($options.getSelectedCount()),
    r: common_vendor.t($options.getSelectedCount()),
    s: $options.getSelectedCount() === 0,
    t: common_vendor.o((...args) => $options.checkout && $options.checkout(...args))
  }) : {}, {
    v: $data.cartItems.length > 0 && $data.isEditMode
  }, $data.cartItems.length > 0 && $data.isEditMode ? common_vendor.e({
    w: $options.isAllSelected
  }, $options.isAllSelected ? {} : {}, {
    x: $options.isAllSelected ? 1 : "",
    y: common_vendor.o((...args) => $options.toggleSelectAll && $options.toggleSelectAll(...args)),
    z: $options.getSelectedCount() === 0,
    A: common_vendor.o((...args) => $options.collectSelected && $options.collectSelected(...args)),
    B: $options.getSelectedCount() === 0,
    C: common_vendor.o((...args) => $options.deleteSelected && $options.deleteSelected(...args))
  }) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c91e7611"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/cart/cart.js.map
