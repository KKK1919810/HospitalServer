package com.product.service;

import com.product.entity.MedicineOrderItem;
import com.product.mapper.MedicineOrderItemMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 订单明细服务类
 * 
 * @author  
 * @date 2025-01-07
 */
@Service
public class MedicineOrderItemService {

    @Autowired
    private MedicineOrderItemMapper medicineOrderItemMapper;

    /**
     * 根据订单ID查询明细列表
     */
    public List<MedicineOrderItem> getByOrderId(Long orderId) {
        return medicineOrderItemMapper.selectByOrderId(orderId);
    }

    /**
     * 根据ID查询
     */
    public MedicineOrderItem getById(Long id) {
        return medicineOrderItemMapper.selectById(id);
    }

    /**
     * 查询所有
     */
    public List<MedicineOrderItem> getAll() {
        return medicineOrderItemMapper.selectAll();
    }

    /**
     * 新增
     */
    public Integer add(MedicineOrderItem medicineOrderItem) {
        return medicineOrderItemMapper.insert(medicineOrderItem);
    }

    /**
     * 更新
     */
    public Integer update(MedicineOrderItem medicineOrderItem) {
        return medicineOrderItemMapper.update(medicineOrderItem);
    }

    /**
     * 根据ID删除
     */
    public Integer deleteById(Long id) {
        return medicineOrderItemMapper.deleteById(id);
    }

    /**
     * 根据订单ID删除
     */
    public Integer deleteByOrderId(Long orderId) {
        return medicineOrderItemMapper.deleteByOrderId(orderId);
    }
}