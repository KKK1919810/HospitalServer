package com.product.service;

import com.product.common.PageResult;
import com.product.entity.Department;
import com.product.mapper.DepartmentMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 服务类
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:09:14
 */
@Service
public class DepartmentService {

    @Autowired
    private DepartmentMapper departmentMapper;

    /**
     * 根据ID查询
     */
    public Department getById(Long id) {
        return departmentMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<Department> getPage(Integer page, Integer size, String name, String description) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件
        boolean hasSearchCondition = (name != null && !name.trim().isEmpty()) || (description != null && !description.trim().isEmpty());

        List<Department> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询
            list = departmentMapper.selectByPageWithSearch(offset, size, name, description);
            total = departmentMapper.countTotalWithSearch(name, description);
        } else {
            // 使用普通分页查询
            list = departmentMapper.selectByPage(offset, size);
            total = departmentMapper.countTotal();
        }

        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<Department> getList() {
        return departmentMapper.selectAll();
    }

    /**
     * 新增
     */
    public void add(Department department) {
        departmentMapper.insert(department);
    }

    /**
     * 更新
     */
    public void update(Department department) {
        departmentMapper.update(department);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        departmentMapper.deleteById(id);
    }

}
