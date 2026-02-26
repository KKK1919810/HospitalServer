package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.ShoppingCart;
import com.product.service.ShoppingCartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 
 * @author  
 * @date 2025-09-07 00:12:26
 */
@RestController
@RequestMapping("/shoppingCart")
public class ShoppingCartController {

    @Autowired
    private ShoppingCartService shoppingcartService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<ShoppingCart> getById(@PathVariable Long id) {
        ShoppingCart result = shoppingcartService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<ShoppingCart>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) Long userId) {
        PageResult<ShoppingCart> result = shoppingcartService.getPage(page, size, userId);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<ShoppingCart>> getList() {
        List<ShoppingCart> result = shoppingcartService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<String> add(@RequestBody ShoppingCart shoppingcart) {
        shoppingcartService.add(shoppingcart);
        return Result.success("新增成功");
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody ShoppingCart shoppingcart) {
        shoppingcartService.update(shoppingcart);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        shoppingcartService.delete(id);
        return Result.success("删除成功");
    }

}
