package com.product.service;

import com.product.common.PageResult;
import com.product.entity.Doctor;
import com.product.mapper.DoctorMapper;
import com.product.vo.DoctorVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 服务类
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:05:01
 */
@Service
public class DoctorService {

    @Autowired
    private DoctorMapper doctorMapper;

    /**
     * 根据ID查询
     */
    public Doctor getById(Long id) {
        return doctorMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<Doctor> getPage(Integer page, Integer size, String name, String title) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件
        boolean hasSearchCondition = (name != null && !name.trim().isEmpty()) || (title != null && !title.trim().isEmpty());

        List<Doctor> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询
            list = doctorMapper.selectByPageWithSearch(offset, size, name, title);
            total = doctorMapper.countTotalWithSearch(name, title);
        } else {
            // 使用普通分页查询
            list = doctorMapper.selectByPage(offset, size);
            total = doctorMapper.countTotal();
        }

        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<Doctor> getList() {
        return doctorMapper.selectAll();
    }

    /**
     * 新增
     */
    public void add(Doctor doctor) {
        doctorMapper.insert(doctor);
    }

    /**
     * 更新
     */
    public void update(Doctor doctor) {
        doctorMapper.update(doctor);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        doctorMapper.deleteById(id);
    }

    /**
     * 根据医生编号更新状态
     */
    public boolean updateStatusByCode(String code, Integer status) {
        System.out.println("jj code = "+code+ "; status = "+status);
        Doctor doctor = doctorMapper.selectByCode(code);
        if (doctor != null) {
            doctor.setStatus(status);
            return doctorMapper.update(doctor) > 0;
        }
        return false;
    }

    /**
     * 分页查询医生VO（包含科室名称）
     */
    public PageResult<DoctorVO> getDoctorVOPage(Integer pageNum, Integer pageSize, String name, String title) {
        Integer offset = (pageNum - 1) * pageSize;
        List<DoctorVO> list = doctorMapper.selectDoctorVOByPage(offset, pageSize, name, title);
        Integer total = doctorMapper.countDoctorVOTotal(name, title);
        return new PageResult<>(list, total.longValue(), pageNum, pageSize);
    }

    /**
     * 根据ID查询医生VO（包含科室名称）
     */
    public DoctorVO getDoctorVOById(Long id) {
        return doctorMapper.selectDoctorVOById(id);
    }

    /**
     * 查询所有医生VO（包含科室名称）
     */
    public List<DoctorVO> getAllDoctorVO() {
        return doctorMapper.selectAllDoctorVO();
    }

    /**
     * 根据科室ID分页查询医生VO（包含科室名称）
     */
    public PageResult<DoctorVO> getDoctorVOPageByDepartmentId(Long departmentId, Integer pageNum, Integer pageSize, String name, String title) {
        Integer offset = (pageNum - 1) * pageSize;
        List<DoctorVO> list = doctorMapper.selectDoctorVOByDepartmentId(offset, pageSize, departmentId, name, title);
        Integer total = doctorMapper.countDoctorVOByDepartmentId(departmentId, name, title);
        return new PageResult<>(list, total.longValue(), pageNum, pageSize);
    }

}
