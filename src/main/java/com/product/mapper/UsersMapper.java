package com.product.mapper;

import com.product.entity.Users;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author CodeGenerator
 * @date 2025-09-03 15:48:49
 */
@Mapper
public interface UsersMapper {

    /**
     * 根据ID查询
     */
    Users selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<Users> selectAll();

    /**
     * 分页查询
     */
    List<Users> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(Users users);

    /**
     * 更新
     */
    Integer update(Users users);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 根据用户名查询
     */
    Users selectByUsername(@Param("username") String username);

    /**
     * 根据手机号查询
     */
    Users selectByPhone(@Param("phone") String phone);

    /**
     * 分页查询（带搜索条件）
     */
    List<Users> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit,
                                          @Param("username") String username,
                                          @Param("realName") String realName);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch(@Param("username") String username,
                                 @Param("realName") String realName);

}
