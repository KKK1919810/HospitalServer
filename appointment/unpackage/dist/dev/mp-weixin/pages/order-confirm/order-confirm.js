"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      orderData: {
        items: [],
        totalAmount: 0
      },
      isEditingAddress: false,
      addressForm: {
        receiverName: "张三",
        receiverPhone: "138****8888",
        province: "广东省",
        city: "深圳市",
        district: "南山区",
        detailAddress: "科技园南区深南大道10000号"
      },
      selectedDeliveryIndex: 0,
      selectedPaymentIndex: 0,
      selectedCoupon: null,
      orderRemark: "",
      submitting: false,
      userInfo: {},
      deliveryOptions: [
        {
          name: "标准配送",
          price: 0,
          description: "3-5个工作日送达，满99元免运费"
        },
        {
          name: "快速配送",
          price: 10,
          description: "1-2个工作日送达"
        },
        {
          name: "当日达",
          price: 20,
          description: "当日18:00前送达（限部分地区）"
        }
      ],
      paymentOptions: [
        {
          name: "微信支付",
          icon: "💳",
          description: "推荐使用",
          type: "wechat"
        },
        {
          name: "支付宝",
          icon: "💰",
          description: "安全便捷",
          type: "alipay"
        },
        {
          name: "银行卡支付",
          icon: "🏦",
          description: "支持各大银行",
          type: "bank"
        }
      ]
    };
  },
  onLoad(options) {
    this.userInfo = utils_utils.getUserInfo();
    if (options.orderData) {
      try {
        this.orderData = JSON.parse(decodeURIComponent(options.orderData));
        common_vendor.index.__f__("log", "at pages/order-confirm/order-confirm.vue:240", "订单信息", this.orderData);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-confirm/order-confirm.vue:242", "解析订单数据失败:", error);
        utils_utils.showToast("订单数据错误");
        common_vendor.index.navigateBack();
        return;
      }
    }
  },
  methods: {
    // 获取图片URL
    getImgUrl: utils_utils.getImgUrl,
    // 返回上一页
    goBack() {
      common_vendor.index.navigateBack();
    },
    // 切换地址编辑状态
    toggleAddressEdit() {
      if (this.isEditingAddress) {
        if (!this.validateAddress()) {
          return;
        }
      }
      this.isEditingAddress = !this.isEditingAddress;
    },
    // 验证地址信息
    validateAddress() {
      if (!this.addressForm.receiverName.trim()) {
        utils_utils.showToast("请输入收货人姓名");
        return false;
      }
      if (!this.addressForm.receiverPhone.trim()) {
        utils_utils.showToast("请输入手机号码");
        return false;
      }
      if (!/^1[3-9]\d{9}$/.test(this.addressForm.receiverPhone.replace(/\*/g, "8"))) {
        utils_utils.showToast("请输入正确的手机号码");
        return false;
      }
      if (!this.addressForm.province.trim() || !this.addressForm.city.trim() || !this.addressForm.district.trim()) {
        utils_utils.showToast("请完善省市区信息");
        return false;
      }
      if (!this.addressForm.detailAddress.trim()) {
        utils_utils.showToast("请输入详细地址");
        return false;
      }
      return true;
    },
    // 获取完整地址
    getFullAddress() {
      return `${this.addressForm.province}${this.addressForm.city}${this.addressForm.district}${this.addressForm.detailAddress}`;
    },
    // 选择配送方式
    selectDelivery(index) {
      this.selectedDeliveryIndex = index;
    },
    // 选择支付方式
    selectPayment(index) {
      this.selectedPaymentIndex = index;
    },
    // 选择优惠券
    selectCoupon() {
      utils_utils.navigateTo("/pages/coupon-list/coupon-list?from=order");
    },
    // 获取商品总价
    getGoodsTotal() {
      return this.orderData.items.reduce((total, item) => {
        return total + item.medicinePrice * item.quantity;
      }, 0).toFixed(2);
    },
    // 获取配送费
    getDeliveryFee() {
      const option = this.deliveryOptions[this.selectedDeliveryIndex];
      if (!option)
        return 0;
      if (option.name === "标准配送" && parseFloat(this.getGoodsTotal()) >= 99) {
        return 0;
      }
      return option.price;
    },
    // 获取最终总价
    getFinalTotal() {
      let total = parseFloat(this.getGoodsTotal()) + this.getDeliveryFee();
      if (this.selectedCoupon) {
        total -= this.selectedCoupon.discount;
      }
      return Math.max(0, total).toFixed(2);
    },
    // 是否可以提交订单
    canSubmit() {
      return !this.submitting && this.addressForm.receiverName.trim() && this.addressForm.receiverPhone.trim() && this.addressForm.province.trim() && this.addressForm.city.trim() && this.addressForm.district.trim() && this.addressForm.detailAddress.trim() && this.orderData.items.length > 0;
    },
    // 提交订单
    async submitOrder() {
      if (this.submitting)
        return;
      if (!this.validateAddress()) {
        return;
      }
      if (!this.orderData.items || this.orderData.items.length === 0) {
        utils_utils.showToast("订单商品不能为空");
        return;
      }
      this.submitting = true;
      try {
        const orderCreateData = {
          order: {
            userId: this.userInfo.id,
            orderNo: `ORD${Date.now()}`,
            receiverName: this.addressForm.receiverName,
            receiverPhone: this.addressForm.receiverPhone,
            receiverAddress: this.getFullAddress(),
            totalAmount: parseFloat(this.getFinalTotal()),
            actualAmount: parseFloat(this.getFinalTotal()),
            status: 2,
            // 已付款
            remark: this.orderRemark
          },
          items: this.orderData.items.map((item) => ({
            medicineId: item.medicineId,
            medicineName: item.medicineName,
            medicineCode: item.medicineCode || "",
            specification: item.medicineSpec || "",
            unit: item.unit || "盒",
            price: parseFloat(item.medicinePrice),
            quantity: item.quantity,
            totalPrice: parseFloat(item.medicinePrice) * item.quantity,
            cartItemId: item.cartItemId
            // 添加购物车商品ID
          }))
        };
        common_vendor.index.__f__("log", "at pages/order-confirm/order-confirm.vue:403", "创建订单信息", orderCreateData);
        const res = await utils_api.orderAPI.create(orderCreateData);
        if (res.code === 200) {
          utils_utils.showToast("订单创建并支付成功！");
          setTimeout(() => {
            utils_utils.navigateTo(`/pages/payment-result/payment-result?orderId=${res.data.id}&amount=${this.getFinalTotal()}&status=success&paymentType=${this.paymentOptions[this.selectedPaymentIndex].type}`);
          }, 1500);
        } else {
          this.createLocalOrder(orderCreateData.order);
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-confirm/order-confirm.vue:418", "创建订单失败:", error);
        this.createLocalOrder({
          userId: this.userInfo.id,
          orderNo: `ORD${Date.now()}`,
          receiverName: this.addressForm.receiverName,
          receiverPhone: this.addressForm.receiverPhone,
          receiverAddress: this.getFullAddress(),
          totalAmount: parseFloat(this.getFinalTotal()),
          actualAmount: parseFloat(this.getFinalTotal()),
          status: 1,
          remark: this.orderRemark
        });
      } finally {
        this.submitting = false;
      }
    },
    // 删除购物车中对应的商品
    async removeCartItems() {
      try {
        const cartItemIds = this.orderData.items.filter((item) => item.cartItemId).map((item) => item.cartItemId);
        if (cartItemIds.length === 0) {
          return;
        }
        const deletePromises = cartItemIds.map((id) => utils_api.cartAPI.delete(id));
        await Promise.all(deletePromises);
        common_vendor.index.__f__("log", "at pages/order-confirm/order-confirm.vue:452", "购物车商品删除成功");
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/order-confirm/order-confirm.vue:454", "删除购物车商品失败:", error);
      }
    },
    // 创建本地订单
    createLocalOrder(orderParams) {
      const orderId = `local_${Date.now()}`;
      const order = {
        ...orderParams,
        orderId,
        orderNo: `ORD${Date.now()}`,
        status: "pending",
        createTime: (/* @__PURE__ */ new Date()).toISOString()
      };
      const orders = common_vendor.index.getStorageSync("orders") || [];
      orders.unshift(order);
      common_vendor.index.setStorageSync("orders", orders);
      this.clearCartItems();
      utils_utils.showToast("订单创建并支付成功！");
      setTimeout(() => {
        utils_utils.navigateTo(`/pages/payment-result/payment-result?orderId=${orderId}&amount=${this.getFinalTotal()}&status=success&paymentType=${this.paymentOptions[this.selectedPaymentIndex].type}`);
      }, 1500);
    },
    // 清空购物车中已购买的商品
    clearCartItems() {
      const cartItems = common_vendor.index.getStorageSync("cartItems") || [];
      const purchasedIds = this.orderData.items.map((item) => item.medicineId);
      const remainingItems = cartItems.filter((item) => !purchasedIds.includes(item.medicineId));
      common_vendor.index.setStorageSync("cartItems", remainingItems);
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($data.isEditingAddress ? "完成" : "编辑"),
    b: common_vendor.o((...args) => $options.toggleAddressEdit && $options.toggleAddressEdit(...args)),
    c: $data.isEditingAddress
  }, $data.isEditingAddress ? {
    d: $data.addressForm.receiverName,
    e: common_vendor.o(($event) => $data.addressForm.receiverName = $event.detail.value),
    f: $data.addressForm.receiverPhone,
    g: common_vendor.o(($event) => $data.addressForm.receiverPhone = $event.detail.value),
    h: $data.addressForm.province,
    i: common_vendor.o(($event) => $data.addressForm.province = $event.detail.value),
    j: $data.addressForm.city,
    k: common_vendor.o(($event) => $data.addressForm.city = $event.detail.value),
    l: $data.addressForm.district,
    m: common_vendor.o(($event) => $data.addressForm.district = $event.detail.value),
    n: $data.addressForm.detailAddress,
    o: common_vendor.o(($event) => $data.addressForm.detailAddress = $event.detail.value)
  } : {
    p: common_vendor.t($data.addressForm.receiverName),
    q: common_vendor.t($data.addressForm.receiverPhone),
    r: common_vendor.t($options.getFullAddress())
  }, {
    s: common_vendor.t($data.orderData.items.length),
    t: common_vendor.f($data.orderData.items, (item, index, i0) => {
      return {
        a: $options.getImgUrl(item.medicineImage),
        b: common_vendor.t(item.medicineName),
        c: common_vendor.t(item.medicineSpec),
        d: common_vendor.t(item.medicinePrice),
        e: common_vendor.t(item.quantity),
        f: index
      };
    }),
    v: common_vendor.f($data.paymentOptions, (option, index, i0) => {
      return common_vendor.e({
        a: $data.selectedPaymentIndex === index
      }, $data.selectedPaymentIndex === index ? {} : {}, {
        b: common_vendor.t(option.icon),
        c: common_vendor.t(option.name),
        d: common_vendor.t(option.description),
        e: index,
        f: $data.selectedPaymentIndex === index ? 1 : "",
        g: common_vendor.o(($event) => $options.selectPayment(index), index)
      });
    }),
    w: common_vendor.t($options.getGoodsTotal()),
    x: common_vendor.t($options.getDeliveryFee() > 0 ? `¥${$options.getDeliveryFee()}` : "免费"),
    y: $data.selectedCoupon
  }, $data.selectedCoupon ? {
    z: common_vendor.t($data.selectedCoupon.discount)
  } : {}, {
    A: common_vendor.t($options.getFinalTotal()),
    B: common_vendor.t($options.getFinalTotal()),
    C: common_vendor.t($data.submitting ? "提交中..." : "提交订单"),
    D: !$options.canSubmit(),
    E: common_vendor.o((...args) => $options.submitOrder && $options.submitOrder(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-e7689724"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/order-confirm/order-confirm.js.map
