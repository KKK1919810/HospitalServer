package com.product.mapper;

import com.product.entity.Article;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author  
 * @date 2025-09-30 11:16:12
 */
@Mapper
public interface ArticleMapper {

    /**
     * 根据ID查询
     */
    Article selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<Article> selectAll();

    /**
     * 分页查询
     */
    List<Article> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(Article article);

    /**
     * 更新
     */
    Integer update(Article article);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 分页查询（带搜索条件）
     */
    List<Article> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit,
                                          @Param("title") String title);

    /**
     * 根据标题搜索时统计总数
     */
    Integer countTotalWithSearch(@Param("title") String title);

    /**
     * 查询在线文章列表
     */
    List<Article> selectOnlineArticles();

    /**
     * 增加文章阅读次数
     */
    Integer increaseReadCount(@Param("id") Long id);

}
