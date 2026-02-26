package com.product.mapper;

import com.product.entity.MedicineOrder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author  
 * @date 2025-09-03 16:46:15
 */
@Mapper
public interface MedicineOrderMapper {

    /**
     * 根据ID查询
     */
    MedicineOrder selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<MedicineOrder> selectAll();

    /**
     * 分页查询
     */
    List<MedicineOrder> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 分页查询（按用户ID）
     */
    List<MedicineOrder> selectByPageWithUserId(@Param("offset") Integer offset, 
                                              @Param("limit") Integer limit,
                                              @Param("userId") Long userId);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 统计总数（按用户ID）
     */
    Integer countTotalWithUserId(@Param("userId") Long userId);

    /**
     * 插入
     */
    Integer insert(MedicineOrder medicineorder);

    /**
     * 更新
     */
    Integer update(MedicineOrder medicineorder);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 分页查询（带搜索条件）
     */
    List<MedicineOrder> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit,
                                          @Param("receiverName") String receiverName,
                                          @Param("receiverAddress") String receiverAddress,
                                          @Param("status") Integer status,
                                          @Param("userId") Long userId);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch(@Param("receiverName") String receiverName,
                                 @Param("receiverAddress") String receiverAddress,
                                 @Param("status") Integer status,
                                 @Param("userId") Long userId);

}
