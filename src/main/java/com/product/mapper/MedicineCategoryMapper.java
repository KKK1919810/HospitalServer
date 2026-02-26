package com.product.mapper;

import com.product.entity.MedicineCategory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:15:52
 */
@Mapper
public interface MedicineCategoryMapper {

    /**
     * 根据ID查询
     */
    MedicineCategory selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<MedicineCategory> selectAll();

    /**
     * 分页查询
     */
    List<MedicineCategory> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(MedicineCategory medicinecategory);

    /**
     * 更新
     */
    Integer update(MedicineCategory medicinecategory);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 分页查询（带搜索条件）
     */
    List<MedicineCategory> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit,
                                          @Param("name") String name);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch(@Param("name") String name);

}
