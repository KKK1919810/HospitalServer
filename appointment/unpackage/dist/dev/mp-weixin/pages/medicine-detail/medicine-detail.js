"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      medicineId: "",
      medicineDetail: null,
      medicineImages: [],
      selectedSpecIndex: 0,
      quantity: 1,
      cartCount: 0,
      loading: false,
      userInfo: {}
    };
  },
  onLoad(options) {
    this.medicineId = options.id;
    this.userInfo = utils_utils.getUserInfo();
    this.loadMedicineDetail();
  },
  methods: {
    // 获取图片URL
    getImgUrl: utils_utils.getImgUrl,
    // 返回上一页
    goBack() {
      common_vendor.index.navigateBack();
    },
    // 加载药品详情
    async loadMedicineDetail() {
      this.loading = true;
      try {
        const res = await utils_api.medicineAPI.getById(this.medicineId);
        if (res.code === 200) {
          this.medicineDetail = res.data;
          this.setupMedicineImages();
        } else {
          utils_utils.showToast(res.message || "加载药品详情失败");
          this.generateMockDetail();
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/medicine-detail/medicine-detail.vue:222", "加载药品详情失败:", error);
        this.generateMockDetail();
      } finally {
        this.loading = false;
      }
    },
    // 生成模拟详情数据
    generateMockDetail() {
      this.medicineDetail = {
        id: this.medicineId,
        name: "999感冒灵颗粒",
        genericName: "三九感冒灵颗粒",
        specification: "10g*9袋",
        price: 15.8,
        originalPrice: 18,
        manufacturer: "华润三九医药股份有限公司",
        stock: 156,
        salesCount: 1256,
        isHot: true,
        needPrescription: false,
        image: "/static/medicine-placeholder.png",
        images: ["/static/medicine-placeholder.png", "/static/medicine-detail1.jpg", "/static/medicine-detail2.jpg"],
        ingredients: "三叉苦、金盏银盘、野菊花、岗梅、咖啡因、对乙酰氨基酚、马来酸氯苯那敏、薄荷脑",
        indications: "清热解毒，疏风解表。用于因风热感冒引起的头痛发热、咳嗽、口干、咽喉疼痛",
        dosage: "开水冲服，一次1袋，一日3次",
        sideEffects: "偶见皮疹、荨麻疹、药热及粒细胞减少。长期大量用药会导致肝肾功能异常",
        precautions: "1.忌烟、酒及辛辣、生冷、油腻食物。2.不宜在服药期间同时服用滋补性中药。3.风寒感冒者不适用",
        storage: "密封，置阴凉干燥处",
        shelfLife: "24个月",
        approvalNumber: "国药准字Z44023271",
        specifications: [
          { name: "10g*9袋", price: 15.8 },
          { name: "10g*12袋", price: 19.8 },
          { name: "10g*15袋", price: 24.8 }
        ]
      };
      this.setupMedicineImages();
    },
    // 设置药品图片
    setupMedicineImages() {
      this.medicineImages = utils_utils.getMedicineImages(this.medicineDetail.images || this.medicineDetail.image);
    },
    // // 加载购物车数量
    // async loadCartCount() {
    // 	try {
    // 		const res = await cartAPI.getCount(this.userInfo.id)
    // 		if (res.code === 200) {
    // 			this.cartCount = res.data || 0
    // 		} else {
    // 			// 从本地存储获取
    // 			const cartItems = uni.getStorageSync('cartItems') || []
    // 			this.cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
    // 		}
    // 	} catch (error) {
    // 		uni.__f__('error','at pages/medicine-detail/medicine-detail.vue:288','加载购物车数量失败:', error)
    // 		// 从本地存储获取
    // 		const cartItems = uni.getStorageSync('cartItems') || []
    // 		this.cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
    // 	}
    // },
    // 选择规格
    selectSpec(index) {
      this.selectedSpecIndex = index;
      if (this.medicineDetail.specifications && this.medicineDetail.specifications[index]) {
        this.medicineDetail.price = this.medicineDetail.specifications[index].price;
      }
    },
    // 增加数量
    increaseQuantity() {
      if (this.quantity < (this.medicineDetail.stock || 0)) {
        this.quantity += 1;
      }
    },
    // 减少数量
    decreaseQuantity() {
      if (this.quantity > 1) {
        this.quantity -= 1;
      }
    },
    // 验证数量
    validateQuantity() {
      const num = parseInt(this.quantity);
      if (isNaN(num) || num < 1) {
        this.quantity = 1;
      } else if (num > (this.medicineDetail.stock || 0)) {
        this.quantity = this.medicineDetail.stock || 1;
        utils_utils.showToast("超出库存数量");
      } else {
        this.quantity = num;
      }
    },
    // 获取折扣百分比
    getDiscountPercent() {
      if (!this.medicineDetail.originalPrice || this.medicineDetail.originalPrice <= this.medicineDetail.price) {
        return 0;
      }
      return Math.round(this.medicineDetail.price / this.medicineDetail.originalPrice * 10);
    },
    // 获取总价
    getTotalPrice() {
      return (this.medicineDetail.price * this.quantity).toFixed(2);
    },
    // 预览图片
    previewImage(imageUrl) {
      common_vendor.index.previewImage({
        current: imageUrl,
        urls: this.medicineImages
      });
    },
    // 分享药品
    shareMedicine() {
      common_vendor.index.share({
        provider: "weixin",
        scene: "WXSceneSession",
        type: 0,
        href: "",
        title: this.medicineDetail.name,
        summary: `${this.medicineDetail.name} - ¥${this.medicineDetail.price}`,
        imageUrl: this.medicineDetail.image,
        success: () => {
          utils_utils.showToast("分享成功");
        },
        fail: () => {
          utils_utils.showToast("分享失败");
        }
      });
    },
    // 跳转到购物车
    goToCart() {
      utils_utils.navigateTo("/pages/cart/cart");
    },
    // 添加到购物车
    async addToCart() {
      if (this.medicineDetail.stock <= 0) {
        utils_utils.showToast("商品已售罄");
        return;
      }
      try {
        const cartData = {
          userId: this.userInfo.id,
          medicineId: this.medicineDetail.id,
          quantity: this.quantity,
          price: this.medicineDetail.price
        };
        const res = await utils_api.cartAPI.create(cartData);
        if (res.code === 200) {
          utils_utils.showToast("已添加到购物车");
        } else {
          utils_utils.showToast(res.message || "添加失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/medicine-detail/medicine-detail.vue:403", "添加到购物车失败:", error);
        utils_utils.showToast("添加失败");
      }
    },
    // 立即购买
    buyNow() {
      if (this.medicineDetail.stock <= 0) {
        utils_utils.showToast("商品已售罄");
        return;
      }
      const orderData = {
        items: [{
          medicineId: this.medicineDetail.id,
          medicineName: this.medicineDetail.name,
          medicineImage: this.medicineImages,
          medicinePrice: this.medicineDetail.price,
          medicineSpec: this.medicineDetail.specifications ? this.medicineDetail.specifications[this.selectedSpecIndex].name : this.medicineDetail.specification,
          quantity: this.quantity
        }],
        totalAmount: this.getTotalPrice()
      };
      common_vendor.index.__f__("log", "at pages/medicine-detail/medicine-detail.vue:429", "详情立即购买", orderData);
      utils_utils.navigateTo(`/pages/order-confirm/order-confirm?orderData=${encodeURIComponent(JSON.stringify(orderData))}`);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : $data.medicineDetail ? common_vendor.e({
    c: common_vendor.f($data.medicineImages, (image, index, i0) => {
      return {
        a: $options.getImgUrl(image),
        b: common_vendor.o(($event) => $options.previewImage($options.getImgUrl(image)), index),
        c: index
      };
    }),
    d: $data.medicineDetail.isHot
  }, $data.medicineDetail.isHot ? {} : {}, {
    e: $data.medicineDetail.needPrescription
  }, $data.medicineDetail.needPrescription ? {} : {}, {
    f: common_vendor.t($data.medicineDetail.name),
    g: common_vendor.t($data.medicineDetail.specification),
    h: common_vendor.t($data.medicineDetail.price),
    i: $data.medicineDetail.originalPrice && $data.medicineDetail.originalPrice > $data.medicineDetail.price
  }, $data.medicineDetail.originalPrice && $data.medicineDetail.originalPrice > $data.medicineDetail.price ? {
    j: common_vendor.t($data.medicineDetail.originalPrice)
  } : {}, {
    k: $options.getDiscountPercent() > 0
  }, $options.getDiscountPercent() > 0 ? {
    l: common_vendor.t($options.getDiscountPercent())
  } : {}, {
    m: common_vendor.t($data.medicineDetail.salesCount || 0),
    n: common_vendor.t($data.medicineDetail.stock || 0),
    o: common_vendor.t($data.medicineDetail.manufacturer),
    p: $data.medicineDetail.specifications && $data.medicineDetail.specifications.length > 1
  }, $data.medicineDetail.specifications && $data.medicineDetail.specifications.length > 1 ? {
    q: common_vendor.f($data.medicineDetail.specifications, (spec, index, i0) => {
      return {
        a: common_vendor.t(spec.name),
        b: common_vendor.t(spec.price),
        c: index,
        d: $data.selectedSpecIndex === index ? 1 : "",
        e: common_vendor.o(($event) => $options.selectSpec(index), index)
      };
    })
  } : {}, {
    r: common_vendor.t($data.medicineDetail.stock || 0),
    s: $data.quantity <= 1,
    t: common_vendor.o((...args) => $options.decreaseQuantity && $options.decreaseQuantity(...args)),
    v: common_vendor.o((...args) => $options.validateQuantity && $options.validateQuantity(...args)),
    w: $data.quantity,
    x: common_vendor.o(($event) => $data.quantity = $event.detail.value),
    y: $data.quantity >= ($data.medicineDetail.stock || 0),
    z: common_vendor.o((...args) => $options.increaseQuantity && $options.increaseQuantity(...args)),
    A: common_vendor.t($data.medicineDetail.genericName || $data.medicineDetail.name),
    B: common_vendor.t($data.medicineDetail.indications || "详见说明书"),
    C: common_vendor.t($data.medicineDetail.usage || "详见说明书"),
    D: common_vendor.t($data.medicineDetail.sideEffects || "详见说明书"),
    E: common_vendor.t($data.medicineDetail.contraindication || "详见说明书")
  }) : {}, {
    b: $data.medicineDetail,
    F: $data.medicineDetail
  }, $data.medicineDetail ? {
    G: common_vendor.t($options.getTotalPrice()),
    H: common_vendor.o((...args) => $options.addToCart && $options.addToCart(...args)),
    I: common_vendor.o((...args) => $options.buyNow && $options.buyNow(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-692f2160"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/medicine-detail/medicine-detail.js.map
