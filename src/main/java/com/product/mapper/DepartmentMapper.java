package com.product.mapper;

import com.product.entity.Department;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:09:14
 */
@Mapper
public interface DepartmentMapper {

    /**
     * 根据ID查询
     */
    Department selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<Department> selectAll();

    /**
     * 分页查询
     */
    List<Department> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(Department department);

    /**
     * 更新
     */
    Integer update(Department department);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 分页查询（带搜索条件）
     */
    List<Department> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit,
                                          @Param("name") String name,
                                          @Param("description") String description);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch(@Param("name") String name,
                                 @Param("description") String description);

}
