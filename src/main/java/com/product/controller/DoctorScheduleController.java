package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.DoctorSchedule;
import com.product.vo.DoctorScheduleVO;
import com.product.service.DoctorScheduleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 
 * @author  
 * @date 2025-09-03 16:44:03
 */
@RestController
@RequestMapping("/doctorSchedule")
public class DoctorScheduleController {

    @Autowired
    private DoctorScheduleService doctorscheduleService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<DoctorSchedule> getById(@PathVariable Long id) {
        DoctorSchedule result = doctorscheduleService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<DoctorSchedule>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size) {
        PageResult<DoctorSchedule> result = doctorscheduleService.getPage(page, size);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<DoctorSchedule>> getList() {
        List<DoctorSchedule> result = doctorscheduleService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<String> add(@RequestBody DoctorSchedule doctorschedule) {
        doctorscheduleService.add(doctorschedule);
        return Result.success("新增成功");
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody DoctorSchedule doctorschedule) {
        doctorscheduleService.update(doctorschedule);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        doctorscheduleService.delete(id);
        return Result.success("删除成功");
    }

    /**
     * 分页查询排班VO（包含医生姓名和科室名称）
     */
    @GetMapping("/vo/page")
    public Result<PageResult<DoctorScheduleVO>> getDoctorScheduleVOPage(@RequestParam(defaultValue = "1") Integer page,
                                                                        @RequestParam(defaultValue = "10") Integer size,
                                                                        @RequestParam(required = false) String doctorName,
                                                                        @RequestParam(required = false) String departmentName,
                                                                        @RequestParam(required = false) String scheduleDate) {
        PageResult<DoctorScheduleVO> result = doctorscheduleService.getDoctorScheduleVOPage(page, size, doctorName, departmentName, scheduleDate);
        return Result.success(result);
    }

    /**
     * 根据ID查询排班VO（包含医生姓名和科室名称）
     */
    @GetMapping("/vo/{id}")
    public Result<DoctorScheduleVO> getDoctorScheduleVOById(@PathVariable Long id) {
        DoctorScheduleVO result = doctorscheduleService.getDoctorScheduleVOById(id);
        return Result.success(result);
    }

    /**
     * 查询所有排班VO（包含医生姓名和科室名称）
     */
    @GetMapping("/vo/list")
    public Result<List<DoctorScheduleVO>> getAllDoctorScheduleVO() {
        List<DoctorScheduleVO> result = doctorscheduleService.getAllDoctorScheduleVO();
        return Result.success(result);
    }

    /**
     * 根据科室ID查询医生列表
     */
    @GetMapping("/doctors/{departmentId}")
    public Result<List<DoctorScheduleVO>> getDoctorsByDepartmentId(@PathVariable Long departmentId) {
        List<DoctorScheduleVO> result = doctorscheduleService.getDoctorsByDepartmentId(departmentId);
        return Result.success(result);
    }

    /**
     * 根据医生ID和日期查询排班
     */
    @GetMapping("/doctor/{doctorId}/date/{date}")
    public Result<List<DoctorScheduleVO>> getByDoctorAndDate(@PathVariable Long doctorId, @PathVariable String date) {
        List<DoctorScheduleVO> result = doctorscheduleService.getByDoctorAndDate(doctorId, date);
        return Result.success(result);
    }

}
