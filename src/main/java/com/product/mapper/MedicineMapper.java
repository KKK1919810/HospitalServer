package com.product.mapper;

import com.product.entity.Medicine;
import com.product.vo.MedicineVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:21:50
 */
@Mapper
public interface MedicineMapper {

    /**
     * 根据ID查询
     */
    Medicine selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<Medicine> selectAll();

    /**
     * 分页查询
     */
    List<Medicine> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(Medicine medicine);

    /**
     * 更新
     */
    Integer update(Medicine medicine);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 分页查询药品VO（包含分类名称）
     */
    List<MedicineVO> selectMedicineVOByPage(@Param("offset") Integer offset, @Param("limit") Integer limit, @Param("name") String name, @Param("code") String code, @Param("categoryId") Long categoryId);

    /**
     * 统计药品VO总数
     */
    Integer countMedicineVOTotal(@Param("name") String name, @Param("code") String code, @Param("categoryId") Long categoryId);

    /**
     * 根据ID查询药品VO（包含分类名称）
     */
    MedicineVO selectMedicineVOById(@Param("id") Long id);

    /**
     * 查询所有药品VO（包含分类名称）
     */
    List<MedicineVO> selectAllMedicineVO();

    /**
     * 分页查询（带搜索条件）
     */
    List<Medicine> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit,
                                          @Param("name") String name,
                                          @Param("description") String description);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch(@Param("name") String name,
                                 @Param("description") String description);

}
