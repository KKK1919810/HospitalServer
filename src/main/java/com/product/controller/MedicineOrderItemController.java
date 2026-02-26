package com.product.controller;

import com.product.entity.MedicineOrderItem;
import com.product.service.MedicineOrderItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 订单明细控制器
 * 
 * @author  
 * @date 2025-01-07
 */
@RestController
@RequestMapping("/medicineOrderItem")
@CrossOrigin
public class MedicineOrderItemController {

    @Autowired
    private MedicineOrderItemService medicineOrderItemService;

    /**
     * 根据订单ID查询明细列表
     */
    @GetMapping("/getByOrderId/{orderId}")
    public Map<String, Object> getByOrderId(@PathVariable Long orderId) {
        Map<String, Object> result = new HashMap<>();
        try {
            List<MedicineOrderItem> items = medicineOrderItemService.getByOrderId(orderId);
            result.put("code", 200);
            result.put("msg", "查询成功");
            result.put("data", items);
        } catch (Exception e) {
            result.put("code", 500);
            result.put("msg", "查询失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 根据ID查询
     */
    @GetMapping("/getById/{id}")
    public Map<String, Object> getById(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        try {
            MedicineOrderItem item = medicineOrderItemService.getById(id);
            result.put("code", 200);
            result.put("msg", "查询成功");
            result.put("data", item);
        } catch (Exception e) {
            result.put("code", 500);
            result.put("msg", "查询失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 查询所有
     */
    @GetMapping("/getAll")
    public Map<String, Object> getAll() {
        Map<String, Object> result = new HashMap<>();
        try {
            List<MedicineOrderItem> items = medicineOrderItemService.getAll();
            result.put("code", 200);
            result.put("msg", "查询成功");
            result.put("data", items);
        } catch (Exception e) {
            result.put("code", 500);
            result.put("msg", "查询失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 新增
     */
    @PostMapping("/add")
    public Map<String, Object> add(@RequestBody MedicineOrderItem medicineOrderItem) {
        Map<String, Object> result = new HashMap<>();
        try {
            Integer count = medicineOrderItemService.add(medicineOrderItem);
            if (count > 0) {
                result.put("code", 200);
                result.put("msg", "新增成功");
            } else {
                result.put("code", 500);
                result.put("msg", "新增失败");
            }
        } catch (Exception e) {
            result.put("code", 500);
            result.put("msg", "新增失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 更新
     */
    @PostMapping("/update")
    public Map<String, Object> update(@RequestBody MedicineOrderItem medicineOrderItem) {
        Map<String, Object> result = new HashMap<>();
        try {
            Integer count = medicineOrderItemService.update(medicineOrderItem);
            if (count > 0) {
                result.put("code", 200);
                result.put("msg", "更新成功");
            } else {
                result.put("code", 500);
                result.put("msg", "更新失败");
            }
        } catch (Exception e) {
            result.put("code", 500);
            result.put("msg", "更新失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 根据ID删除
     */
    @DeleteMapping("/deleteById/{id}")
    public Map<String, Object> deleteById(@PathVariable Long id) {
        Map<String, Object> result = new HashMap<>();
        try {
            Integer count = medicineOrderItemService.deleteById(id);
            if (count > 0) {
                result.put("code", 200);
                result.put("msg", "删除成功");
            } else {
                result.put("code", 500);
                result.put("msg", "删除失败");
            }
        } catch (Exception e) {
            result.put("code", 500);
            result.put("msg", "删除失败: " + e.getMessage());
        }
        return result;
    }
}