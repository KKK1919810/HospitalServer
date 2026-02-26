"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const utils_utils = require("../../utils/utils.js");
const _sfc_main = {
  data() {
    return {
      articleId: null,
      article: null,
      loading: true
    };
  },
  onLoad(options) {
    common_vendor.index.__f__("log", "at pages/article-detail/article-detail.vue:55", "文章详情页面加载，参数:", options);
    if (options.articleId) {
      this.articleId = options.articleId;
      this.loadArticle();
    } else {
      common_vendor.index.__f__("error", "at pages/article-detail/article-detail.vue:60", "缺少文章ID参数");
      common_vendor.index.showToast({
        title: "参数错误",
        icon: "none"
      });
    }
  },
  methods: {
    // 获取图片URL
    getImgUrl: utils_utils.getImgUrl,
    // 加载文章详情
    async loadArticle() {
      if (!this.articleId)
        return;
      this.loading = true;
      try {
        const res = await utils_api.articleAPI.getById(this.articleId);
        common_vendor.index.__f__("log", "at pages/article-detail/article-detail.vue:79", "文章详情数据:", res);
        if (res.code === 200) {
          this.article = res.data;
          common_vendor.index.setNavigationBarTitle({
            title: this.article.title || "文章详情"
          });
        } else {
          throw new Error(res.message || "获取文章详情失败");
        }
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/article-detail/article-detail.vue:90", "加载文章详情失败:", error);
        common_vendor.index.showToast({
          title: "加载失败",
          icon: "none"
        });
      } finally {
        this.loading = false;
      }
    },
    // 格式化时间
    formatTime(time) {
      if (!time)
        return "";
      const date = new Date(time);
      return date.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      });
    },
    // 返回上一页
    goBack() {
      common_vendor.index.navigateBack();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.article
  }, $data.article ? common_vendor.e({
    b: common_vendor.t($data.article.title),
    c: $data.article.author
  }, $data.article.author ? {
    d: common_vendor.t($data.article.author)
  } : {}, {
    e: common_vendor.t($options.formatTime($data.article.createTime)),
    f: common_vendor.t($data.article.readCount),
    g: $data.article.image
  }, $data.article.image ? {
    h: $options.getImgUrl($data.article.image, "article")
  } : {}, {
    i: common_vendor.t($data.article.content)
  }) : $data.loading ? {} : {
    k: common_vendor.o((...args) => $options.loadArticle && $options.loadArticle(...args))
  }, {
    j: $data.loading
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-01e2d816"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/article-detail/article-detail.js.map
