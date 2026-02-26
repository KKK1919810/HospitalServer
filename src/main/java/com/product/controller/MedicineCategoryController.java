package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.MedicineCategory;
import com.product.service.MedicineCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:15:52
 */
@RestController
@RequestMapping("/medicineCategory")
public class MedicineCategoryController {

    @Autowired
    private MedicineCategoryService medicinecategoryService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<MedicineCategory> getById(@PathVariable Long id) {
        MedicineCategory result = medicinecategoryService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<MedicineCategory>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) String name) {
        PageResult<MedicineCategory> result = medicinecategoryService.getPage(page, size, name);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<MedicineCategory>> getList() {
        List<MedicineCategory> result = medicinecategoryService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<String> add(@RequestBody MedicineCategory medicinecategory) {
        medicinecategoryService.add(medicinecategory);
        return Result.success("新增成功");
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody MedicineCategory medicinecategory) {
        medicinecategoryService.update(medicinecategory);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        medicinecategoryService.delete(id);
        return Result.success("删除成功");
    }

}
