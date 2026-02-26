package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.Department;
import com.product.service.DepartmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:09:14
 */
@RestController
@RequestMapping("/department")
public class DepartmentController {

    @Autowired
    private DepartmentService departmentService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<Department> getById(@PathVariable Long id) {
        Department result = departmentService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<Department>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) String name,
                                                     @RequestParam(required = false) String description) {
        PageResult<Department> result = departmentService.getPage(page, size, name, description);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<Department>> getList() {
        List<Department> result = departmentService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<String> add(@RequestBody Department department) {
        departmentService.add(department);
        return Result.success("新增成功");
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody Department department) {
        departmentService.update(department);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        departmentService.delete(id);
        return Result.success("删除成功");
    }

}
