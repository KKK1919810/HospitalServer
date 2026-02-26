package com.product.service;

import com.product.common.PageResult;
import com.product.entity.ShoppingCart;
import com.product.mapper.ShoppingCartMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 服务类
 * 
 * @author  
 * @date 2025-09-07 00:12:26
 */
@Service
public class ShoppingCartService {

    @Autowired
    private ShoppingCartMapper shoppingcartMapper;

    /**
     * 根据ID查询
     */
    public ShoppingCart getById(Long id) {
        return shoppingcartMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<ShoppingCart> getPage(Integer page, Integer size, Long userId) {
        Integer offset = (page - 1) * size;
        List<ShoppingCart> list;
        Integer total;
        
        if (userId != null) {
            list = shoppingcartMapper.selectByPageAndUserId(offset, size, userId);
            total = shoppingcartMapper.countByUserId(userId);
        } else {
            list = shoppingcartMapper.selectByPage(offset, size);
            total = shoppingcartMapper.countTotal();
        }
        
        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<ShoppingCart> getList() {
        return shoppingcartMapper.selectAll();
    }

    /**
     * 新增
     */
    public void add(ShoppingCart shoppingcart) {
        LocalDateTime now = LocalDateTime.now();
        shoppingcart.setCreateTime(now);
        shoppingcart.setUpdateTime(now);
        shoppingcartMapper.insert(shoppingcart);
    }

    /**
     * 更新
     */
    public void update(ShoppingCart shoppingcart) {
        shoppingcart.setUpdateTime(LocalDateTime.now());
        shoppingcartMapper.update(shoppingcart);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        shoppingcartMapper.deleteById(id);
    }

}
