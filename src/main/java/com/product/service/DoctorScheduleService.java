package com.product.service;

import com.product.common.PageResult;
import com.product.entity.DoctorSchedule;
import com.product.vo.DoctorScheduleVO;
import com.product.mapper.DoctorScheduleMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 服务类
 * 
 * @author  
 * @date 2025-09-03 16:44:03
 */
@Service
public class DoctorScheduleService {

    @Autowired
    private DoctorScheduleMapper doctorscheduleMapper;

    /**
     * 根据ID查询
     */
    public DoctorSchedule getById(Long id) {
        return doctorscheduleMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<DoctorSchedule> getPage(Integer page, Integer size) {
        Integer offset = (page - 1) * size;
        List<DoctorSchedule> list = doctorscheduleMapper.selectByPage(offset, size);
        Integer total = doctorscheduleMapper.countTotal();
        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<DoctorSchedule> getList() {
        return doctorscheduleMapper.selectAll();
    }

    /**
     * 新增
     */
    public void add(DoctorSchedule doctorschedule) {
        doctorscheduleMapper.insert(doctorschedule);
    }

    /**
     * 更新
     */
    public void update(DoctorSchedule doctorschedule) {
        doctorscheduleMapper.update(doctorschedule);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        doctorscheduleMapper.deleteById(id);
    }

    /**
     * 分页查询排班VO（包含医生姓名和科室名称）
     */
    public PageResult<DoctorScheduleVO> getDoctorScheduleVOPage(Integer page, Integer size, String doctorName, String departmentName, String scheduleDate) {
        Integer offset = (page - 1) * size;
        List<DoctorScheduleVO> list = doctorscheduleMapper.selectDoctorScheduleVOByPage(offset, size, doctorName, departmentName, scheduleDate);
        Integer total = doctorscheduleMapper.countDoctorScheduleVOTotal(doctorName, departmentName, scheduleDate);
        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 根据ID查询排班VO（包含医生姓名和科室名称）
     */
    public DoctorScheduleVO getDoctorScheduleVOById(Long id) {
        return doctorscheduleMapper.selectDoctorScheduleVOById(id);
    }

    /**
     * 查询所有排班VO（包含医生姓名和科室名称）
     */
    public List<DoctorScheduleVO> getAllDoctorScheduleVO() {
        return doctorscheduleMapper.selectAllDoctorScheduleVO();
    }

    /**
     * 根据科室ID查询医生列表
     */
    public List<DoctorScheduleVO> getDoctorsByDepartmentId(Long departmentId) {
        return doctorscheduleMapper.selectDoctorsByDepartmentId(departmentId);
    }

    /**
     * 根据医生ID和日期查询排班
     */
    public List<DoctorScheduleVO> getByDoctorAndDate(Long doctorId, String date) {
        return doctorscheduleMapper.selectDoctorScheduleVOByDoctorId(0, 100, doctorId, date, null, 1);
    }

}
