package com.product.mapper;

import com.product.entity.MedicineOrderItem;
import com.product.vo.MedicineOrderItemVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 订单明细Mapper接口
 * 
 * @author  
 * @date 2025-01-07
 */
@Mapper
public interface MedicineOrderItemMapper {

    /**
     * 根据订单ID查询明细列表
     */
    List<MedicineOrderItem> selectByOrderId(@Param("orderId") Long orderId);

    /**
     * 根据订单ID查询订单项VO（包含药品图片）
     */
    List<MedicineOrderItemVO> selectVOByOrderId(@Param("orderId") Long orderId);

    /**
     * 根据ID查询
     */
    MedicineOrderItem selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<MedicineOrderItem> selectAll();

    /**
     * 插入
     */
    Integer insert(MedicineOrderItem medicineOrderItem);

    /**
     * 更新
     */
    Integer update(MedicineOrderItem medicineOrderItem);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 根据订单ID删除
     */
    Integer deleteByOrderId(@Param("orderId") Long orderId);
}