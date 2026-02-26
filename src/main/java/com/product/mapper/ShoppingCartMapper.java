package com.product.mapper;

import com.product.entity.ShoppingCart;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author  
 * @date 2025-09-07 00:12:26
 */
@Mapper
public interface ShoppingCartMapper {

    /**
     * 根据ID查询
     */
    ShoppingCart selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<ShoppingCart> selectAll();

    /**
     * 分页查询
     */
    List<ShoppingCart> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 按用户ID分页查询
     */
    List<ShoppingCart> selectByPageAndUserId(@Param("offset") Integer offset, 
                                              @Param("limit") Integer limit, 
                                              @Param("userId") Long userId);

    /**
     * 按用户ID统计总数
     */
    Integer countByUserId(@Param("userId") Long userId);

    /**
     * 插入
     */
    Integer insert(ShoppingCart shoppingcart);

    /**
     * 更新
     */
    Integer update(ShoppingCart shoppingcart);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 分页查询（带搜索条件）
     */
    List<ShoppingCart> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch();

}
