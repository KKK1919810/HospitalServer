package com.product.service;

import com.product.common.PageResult;
import com.product.entity.Article;
import com.product.mapper.ArticleMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 服务类
 * 
 * @author  
 * @date 2025-09-30 11:16:12
 */
@Service
public class ArticleService {

    @Autowired
    private ArticleMapper articleMapper;

    /**
     * 根据ID查询
     */
    public Article getById(Long id) {
        return articleMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<Article> getPage(Integer page, Integer size, String title) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件
        boolean hasSearchCondition = (title != null && !title.trim().isEmpty());

        List<Article> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询
            list = articleMapper.selectByPageWithSearch(offset, size, title);
            total = articleMapper.countTotalWithSearch(title);
        } else {
            // 使用普通分页查询
            list = articleMapper.selectByPage(offset, size);
            total = articleMapper.countTotal();
        }

        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<Article> getList() {
        return articleMapper.selectAll();
    }

    /**
     * 新增
     */
    public void add(Article article) {
        articleMapper.insert(article);
    }

    /**
     * 更新
     */
    public void update(Article article) {
        articleMapper.update(article);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        articleMapper.deleteById(id);
    }

    /**
     * 获取在线文章列表（分页）
     */
    public PageResult<Article> getOnlineArticles(Integer page, Integer size) {
        Integer offset = (page - 1) * size;
        List<Article> allOnlineArticles = articleMapper.selectOnlineArticles();
        
        // 手动分页
        int total = allOnlineArticles.size();
        int startIndex = Math.min(offset, total);
        int endIndex = Math.min(offset + size, total);
        
        List<Article> pageArticles = allOnlineArticles.subList(startIndex, endIndex);
        
        return new PageResult<>(pageArticles, (long) total, page, size);
    }

    /**
     * 增加文章阅读次数
     */
    public void increaseReadCount(Long id) {
        articleMapper.increaseReadCount(id);
    }

}
