package com.product.controller;

import com.product.common.Result;
import com.product.service.ScheduleService;
import com.product.vo.ScheduleWithSlotsVO;
import com.product.vo.TimeSlotVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 排班时段管理控制器
 */
@RestController
@RequestMapping("/schedule")
public class ScheduleController {
    
    @Autowired
    private ScheduleService scheduleService;
    
    /**
     * 获取指定排班的详细时段信息
     */
    @GetMapping("/slots/{scheduleId}")
    public Result<List<TimeSlotVO>> getTimeSlots(@PathVariable Long scheduleId) {
        try {
            List<TimeSlotVO> slots = scheduleService.getDetailedTimeSlots(scheduleId);
            return Result.success(slots);
        } catch (Exception e) {
            return Result.error("获取时段信息失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取医生指定日期的所有排班时段
     */
    @GetMapping("/doctor/{doctorId}/date/{date}")
    public Result<List<ScheduleWithSlotsVO>> getDoctorScheduleWithSlots(
            @PathVariable Long doctorId, 
            @PathVariable String date) {
        try {
            List<ScheduleWithSlotsVO> schedules = scheduleService.getDoctorScheduleWithSlots(doctorId, date);
            return Result.success(schedules);
        } catch (Exception e) {
            return Result.error("获取医生排班信息失败: " + e.getMessage());
        }
    }
}