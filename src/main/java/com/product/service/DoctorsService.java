package com.product.service;

import com.product.common.PageResult;
import com.product.entity.Doctors;
import com.product.mapper.DoctorsMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 服务类
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:00:40
 */
@Service
public class DoctorsService {

    @Autowired
    private DoctorsMapper doctorsMapper;

    /**
     * 根据ID查询
     */
    public Doctors getById(Long id) {
        return doctorsMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<Doctors> getPage(Integer page, Integer size, String username, String realName, String email) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件
        boolean hasSearchCondition = (username != null && !username.trim().isEmpty()) || (realName != null && !realName.trim().isEmpty()) || (email != null && !email.trim().isEmpty());

        List<Doctors> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询
            list = doctorsMapper.selectByPageWithSearch(offset, size, username, realName, email);
            total = doctorsMapper.countTotalWithSearch(username, realName, email);
        } else {
            // 使用普通分页查询
            list = doctorsMapper.selectByPage(offset, size);
            total = doctorsMapper.countTotal();
        }

        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<Doctors> getList() {
        return doctorsMapper.selectAll();
    }

    /**
     * 新增
     */
    public void add(Doctors doctors) {
        doctorsMapper.insert(doctors);
    }

    /**
     * 更新
     */
    public void update(Doctors doctors) {
        doctorsMapper.update(doctors);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        doctorsMapper.deleteById(id);
    }

}
