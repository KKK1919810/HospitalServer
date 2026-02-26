"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  name: "Navbar",
  props: {
    // 标题
    title: {
      type: String,
      default: ""
    },
    // 是否显示返回按钮
    showBack: {
      type: Boolean,
      default: true
    },
    // 返回按钮文字
    backText: {
      type: String,
      default: ""
    },
    // 右侧文字
    rightText: {
      type: String,
      default: ""
    },
    // 右侧图标
    rightIcon: {
      type: String,
      default: ""
    },
    // 背景颜色
    backgroundColor: {
      type: String,
      default: "#ffffff"
    },
    // 文字颜色
    textColor: {
      type: String,
      default: "#333333"
    },
    // 图标颜色
    iconColor: {
      type: String,
      default: "#333333"
    },
    // 是否透明
    transparent: {
      type: Boolean,
      default: false
    },
    // 是否固定定位
    fixed: {
      type: Boolean,
      default: true
    },
    // 是否显示搜索栏
    showSearch: {
      type: Boolean,
      default: false
    },
    // 搜索占位符
    searchPlaceholder: {
      type: String,
      default: "请输入搜索内容"
    },
    // 搜索值
    searchValue: {
      type: String,
      default: ""
    },
    // 是否显示边框
    border: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      statusBarHeight: 0
    };
  },
  computed: {
    navbarStyle() {
      return {
        backgroundColor: this.transparent ? "transparent" : this.backgroundColor,
        borderBottom: this.border && !this.transparent ? "1rpx solid #f0f0f0" : "none"
      };
    }
  },
  mounted() {
    this.getSystemInfo();
  },
  methods: {
    // 获取系统信息
    getSystemInfo() {
      const systemInfo = common_vendor.index.getSystemInfoSync();
      this.statusBarHeight = systemInfo.statusBarHeight || 0;
    },
    // 左侧点击事件
    handleLeftClick() {
      if (this.showBack) {
        common_vendor.index.navigateBack();
      }
      this.$emit("leftClick");
    },
    // 右侧点击事件
    handleRightClick() {
      this.$emit("rightClick");
    },
    // 搜索输入事件
    handleSearchInput(e) {
      this.$emit("searchInput", e.detail.value);
    },
    // 搜索确认事件
    handleSearchConfirm(e) {
      this.$emit("searchConfirm", e.detail.value);
    },
    // 清除搜索
    clearSearch() {
      this.$emit("searchInput", "");
    }
  }
};
if (!Array) {
  const _component_uni_icons = common_vendor.resolveComponent("uni-icons");
  _component_uni_icons();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.statusBarHeight + "px",
    b: $props.showBack
  }, $props.showBack ? common_vendor.e({
    c: common_vendor.p({
      type: "left",
      size: "20",
      color: $props.iconColor
    }),
    d: $props.backText
  }, $props.backText ? {
    e: common_vendor.t($props.backText),
    f: $props.textColor
  } : {}) : {}, {
    g: common_vendor.o((...args) => $options.handleLeftClick && $options.handleLeftClick(...args)),
    h: common_vendor.t($props.title),
    i: $props.textColor,
    j: $props.rightText
  }, $props.rightText ? {
    k: common_vendor.t($props.rightText),
    l: $props.textColor
  } : {}, {
    m: $props.rightIcon
  }, $props.rightIcon ? {
    n: common_vendor.p({
      type: $props.rightIcon,
      size: "20",
      color: $props.iconColor
    })
  } : {}, {
    o: common_vendor.o((...args) => $options.handleRightClick && $options.handleRightClick(...args)),
    p: $props.showSearch
  }, $props.showSearch ? common_vendor.e({
    q: common_vendor.p({
      type: "search",
      size: "16",
      color: "#999"
    }),
    r: $props.searchPlaceholder,
    s: $props.searchValue,
    t: common_vendor.o((...args) => $options.handleSearchInput && $options.handleSearchInput(...args)),
    v: common_vendor.o((...args) => $options.handleSearchConfirm && $options.handleSearchConfirm(...args)),
    w: $props.searchValue
  }, $props.searchValue ? {
    x: common_vendor.p({
      type: "clear",
      size: "14",
      color: "#999"
    }),
    y: common_vendor.o((...args) => $options.clearSearch && $options.clearSearch(...args))
  } : {}) : {}, {
    z: $props.transparent ? 1 : "",
    A: $props.fixed ? 1 : "",
    B: common_vendor.s($options.navbarStyle)
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c4248742"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/common/navbar.js.map
