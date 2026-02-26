package com.product.service;

import com.product.common.PageResult;
import com.product.entity.MedicineCategory;
import com.product.mapper.MedicineCategoryMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 服务类
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:15:52
 */
@Service
public class MedicineCategoryService {

    @Autowired
    private MedicineCategoryMapper medicinecategoryMapper;

    /**
     * 根据ID查询
     */
    public MedicineCategory getById(Long id) {
        return medicinecategoryMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<MedicineCategory> getPage(Integer page, Integer size, String name) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件
        boolean hasSearchCondition = (name != null && !name.trim().isEmpty());

        List<MedicineCategory> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询
            list = medicinecategoryMapper.selectByPageWithSearch(offset, size, name);
            total = medicinecategoryMapper.countTotalWithSearch(name);
        } else {
            // 使用普通分页查询
            list = medicinecategoryMapper.selectByPage(offset, size);
            total = medicinecategoryMapper.countTotal();
        }

        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<MedicineCategory> getList() {
        return medicinecategoryMapper.selectAll();
    }

    /**
     * 新增
     */
    public void add(MedicineCategory medicinecategory) {
        medicinecategoryMapper.insert(medicinecategory);
    }

    /**
     * 更新
     */
    public void update(MedicineCategory medicinecategory) {
        medicinecategoryMapper.update(medicinecategory);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        medicinecategoryMapper.deleteById(id);
    }

}
