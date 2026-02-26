package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.MedicineOrder;
import com.product.vo.MedicineOrderVO;
import com.product.dto.MedicineOrderCreateDTO;
import com.product.service.MedicineOrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 
 * @author  
 * @date 2025-09-03 16:46:15
 */
@RestController
@RequestMapping("/medicineOrder")
public class MedicineOrderController {

    @Autowired
    private MedicineOrderService medicineorderService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<MedicineOrder> getById(@PathVariable Long id) {
        MedicineOrder result = medicineorderService.getById(id);
        return Result.success(result);
    }
    
    /**
     * 根据ID查询详情（包含订单项目信息）
     */
    @GetMapping("/detail/{id}")
    public Result<MedicineOrderVO> getDetailById(@PathVariable Long id) {
        MedicineOrderVO result = medicineorderService.getVOById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<MedicineOrderVO>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) String receiverName,
                                                     @RequestParam(required = false) String receiverAddress,
                                                     @RequestParam(required = false) Integer status,
                                                     @RequestParam(required = false) Long userId) {
        PageResult<MedicineOrderVO> result = medicineorderService.getVOPage(page, size, receiverName, receiverAddress, status, userId);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<MedicineOrder>> getList() {
        List<MedicineOrder> result = medicineorderService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<MedicineOrder> add(@RequestBody MedicineOrder medicineorder) {
        MedicineOrder result = medicineorderService.add(medicineorder);
        return Result.success(result);
    }

    /**
     * 创建订单（包含订单明细）
     */
    @PostMapping("/create")
    public Result<MedicineOrder> createOrderWithItems(@RequestBody MedicineOrderCreateDTO createDTO) {
        MedicineOrder result = medicineorderService.createOrderWithItems(createDTO);
        return Result.success(result);
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody MedicineOrder medicineorder) {
        medicineorderService.update(medicineorder);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        medicineorderService.delete(id);
        return Result.success("删除成功");
    }

    /**
     * 发货 - 修改订单状态为已发货
     */
    @PostMapping("/ship/{id}")
    public Result<String> ship(@PathVariable Long id) {
        try {
            medicineorderService.ship(id);
            return Result.success("发货成功");
        } catch (Exception e) {
            return Result.error("发货失败: " + e.getMessage());
        }
    }

}
