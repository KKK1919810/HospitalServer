package com.product.service;

import com.product.common.PageResult;
import com.product.entity.Medicine;
import com.product.vo.MedicineVO;
import com.product.mapper.MedicineMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 服务类
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:21:50
 */
@Service
public class MedicineService {

    @Autowired
    private MedicineMapper medicineMapper;

    /**
     * 根据ID查询
     */
    public Medicine getById(Long id) {
        return medicineMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<Medicine> getPage(Integer page, Integer size, String name, String description) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件
        boolean hasSearchCondition = (name != null && !name.trim().isEmpty()) || (description != null && !description.trim().isEmpty());

        List<Medicine> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询
            list = medicineMapper.selectByPageWithSearch(offset, size, name, description);
            total = medicineMapper.countTotalWithSearch(name, description);
        } else {
            // 使用普通分页查询
            list = medicineMapper.selectByPage(offset, size);
            total = medicineMapper.countTotal();
        }

        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<Medicine> getList() {
        return medicineMapper.selectAll();
    }

    /**
     * 新增
     */
    public void add(Medicine medicine) {
        medicineMapper.insert(medicine);
    }

    /**
     * 更新
     */
    public void update(Medicine medicine) {
        medicineMapper.update(medicine);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        medicineMapper.deleteById(id);
    }

    /**
     * 分页查询药品VO（包含分类名称）
     */
    public PageResult<MedicineVO> getMedicineVOPage(Integer page, Integer size, String name, String code, Long categoryId) {
        Integer offset = (page - 1) * size;
        List<MedicineVO> list = medicineMapper.selectMedicineVOByPage(offset, size, name, code, categoryId);
        Integer total = medicineMapper.countMedicineVOTotal(name, code, categoryId);
        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 根据ID查询药品VO（包含分类名称）
     */
    public MedicineVO getMedicineVOById(Long id) {
        return medicineMapper.selectMedicineVOById(id);
    }

    /**
     * 查询所有药品VO（包含分类名称）
     */
    public List<MedicineVO> getAllMedicineVO() {
        return medicineMapper.selectAllMedicineVO();
    }

}
