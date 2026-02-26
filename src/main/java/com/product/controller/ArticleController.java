package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.Article;
import com.product.service.ArticleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 

 * @date 2025-09-30 11:16:12
 */
@RestController
@RequestMapping("/article")
public class ArticleController {

    @Autowired
    private ArticleService articleService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<Article> getById(@PathVariable Long id) {
        Article result = articleService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<Article>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) String title) {
        PageResult<Article> result = articleService.getPage(page, size, title);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<Article>> getList() {
        List<Article> result = articleService.getList();
        return Result.success(result);
    }

    /**
     * 获取在线文章列表（分页）
     */
    @GetMapping("/online")
    public Result<PageResult<Article>> getOnlineArticles(@RequestParam(defaultValue = "1") Integer page,
                                                        @RequestParam(defaultValue = "10") Integer size) {
        PageResult<Article> result = articleService.getOnlineArticles(page, size);
        return Result.success(result);
    }

    /**
     * 增加文章阅读次数
     */
    @PostMapping("/{id}/read")
    public Result<String> increaseReadCount(@PathVariable Long id) {
        articleService.increaseReadCount(id);
        return Result.success("阅读次数增加成功");
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<String> add(@RequestBody Article article) {
        articleService.add(article);
        return Result.success("新增成功");
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody Article article) {
        articleService.update(article);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        articleService.delete(id);
        return Result.success("删除成功");
    }

}
