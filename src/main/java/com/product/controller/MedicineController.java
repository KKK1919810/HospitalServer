package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.Medicine;
import com.product.vo.MedicineVO;
import com.product.service.MedicineService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:21:50
 */
@RestController
@RequestMapping("/medicine")
public class MedicineController {

    @Autowired
    private MedicineService medicineService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<Medicine> getById(@PathVariable Long id) {
        Medicine result = medicineService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询（包含分类名称）
     */
    @GetMapping("/page")
    public Result<PageResult<MedicineVO>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) String name,
                                                     @RequestParam(required = false) String code,
                                                     @RequestParam(required = false) Long categoryId) {
        PageResult<MedicineVO> result = medicineService.getMedicineVOPage(page, size, name, code, categoryId);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<Medicine>> getList() {
        List<Medicine> result = medicineService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<String> add(@RequestBody Medicine medicine) {
        medicineService.add(medicine);
        return Result.success("新增成功");
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody Medicine medicine) {
        medicineService.update(medicine);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        medicineService.delete(id);
        return Result.success("删除成功");
    }

}
