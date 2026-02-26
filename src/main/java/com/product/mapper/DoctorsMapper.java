package com.product.mapper;

import com.product.entity.Doctors;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:00:40
 */
@Mapper
public interface DoctorsMapper {

    /**
     * 根据ID查询
     */
    Doctors selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<Doctors> selectAll();

    /**
     * 分页查询
     */
    List<Doctors> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(Doctors doctors);

    /**
     * 更新
     */
    Integer update(Doctors doctors);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 根据用户名查询
     */
    Doctors selectByUsername(@Param("username") String username);

    /**
     * 分页查询（带搜索条件）
     */
    List<Doctors> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit,
                                          @Param("username") String username,
                                          @Param("realName") String realName,
                                          @Param("email") String email);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch(@Param("username") String username,
                                 @Param("realName") String realName,
                                 @Param("email") String email);

}
