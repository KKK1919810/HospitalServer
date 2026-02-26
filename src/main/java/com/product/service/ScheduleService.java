package com.product.service;

import com.product.entity.Appointment;
import com.product.entity.DoctorSchedule;
import com.product.mapper.AppointmentMapper;
import com.product.mapper.DoctorScheduleMapper;
import com.product.vo.ScheduleWithSlotsVO;
import com.product.vo.TimeSlotVO;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * 排班时段管理服务
 */
@Service
public class ScheduleService {
    
    @Autowired
    private DoctorScheduleMapper scheduleMapper;
    
    @Autowired
    private AppointmentMapper appointmentMapper;
    
    /**
     * 获取排班的详细时段信息
     */
    public List<TimeSlotVO> getDetailedTimeSlots(Long scheduleId) {
        // 1. 获取排班信息
        DoctorSchedule schedule = scheduleMapper.selectById(scheduleId);
        if (schedule == null) {
            throw new RuntimeException("排班信息不存在");
        }
        
        // 2. 生成所有时段
        List<TimeSlotVO> allSlots = generateAllTimeSlots(schedule);
        
        // 3. 查询已预约的时段（排除已取消的预约）
        List<Appointment> appointments = appointmentMapper.selectByScheduleId(scheduleId);
        Map<Integer, Appointment> bookedSlots = appointments.stream()
            .filter(appt -> appt.getStatus() == null || appt.getStatus() != 3)
            .collect(Collectors.toMap(
                appointment -> appointment.getSlotId().intValue(),
                Function.identity(),
                (existing, replacement) -> existing // 如果有重复的slotId，保留第一个
            ));
        
        // 4. 设置时段状态
        for (TimeSlotVO slot : allSlots) {
            if (bookedSlots.containsKey(slot.getSlotId())) {
                slot.setStatus("booked");
                slot.setAppointmentInfo(bookedSlots.get(slot.getSlotId()));
            } else {
                slot.setStatus("available");
            }
        }
        
        return allSlots;
    }
    
    /**
     * 根据排班信息生成所有时段
     */
    private List<TimeSlotVO> generateAllTimeSlots(DoctorSchedule schedule) {
        List<TimeSlotVO> slots = new ArrayList<>();
        
        LocalTime startTime = schedule.getStartTime();
        LocalTime endTime = schedule.getEndTime();
        int slotDuration = schedule.getSlotDuration();
        
        int slotId = 1;
        LocalTime currentTime = startTime;
        
        while (currentTime.isBefore(endTime)) {
            LocalTime slotEndTime = currentTime.plusMinutes(slotDuration);
            if (slotEndTime.isAfter(endTime)) {
                break;
            }
            
            TimeSlotVO slot = new TimeSlotVO();
            slot.setSlotId(slotId);
            slot.setStartTime(currentTime.toString());
            slot.setEndTime(slotEndTime.toString());
            slot.setScheduleId(schedule.getId());
            slot.setStatus("available"); // 默认可用，后续会更新
            
            slots.add(slot);
            
            currentTime = slotEndTime;
            slotId++;
        }
        
        return slots;
    }
    
    /**
     * 获取医生指定日期的排班及时段信息
     */
    public List<ScheduleWithSlotsVO> getDoctorScheduleWithSlots(Long doctorId, String date) {
        // 1. 获取医生当日排班
        List<DoctorSchedule> schedules = scheduleMapper.selectByDoctorAndDate(doctorId, date);
        
        List<ScheduleWithSlotsVO> result = new ArrayList<>();
        
        for (DoctorSchedule schedule : schedules) {
            ScheduleWithSlotsVO scheduleVO = new ScheduleWithSlotsVO();
            BeanUtils.copyProperties(schedule, scheduleVO);
            
            // 转换日期格式
            if (schedule.getScheduleDate() != null) {
                scheduleVO.setScheduleDate(schedule.getScheduleDate().toString());
            }
            
            // 转换时间格式
            if (schedule.getStartTime() != null) {
                scheduleVO.setStartTime(schedule.getStartTime().toString());
            }
            if (schedule.getEndTime() != null) {
                scheduleVO.setEndTime(schedule.getEndTime().toString());
            }
            
            // 获取该排班的详细时段信息
            List<TimeSlotVO> slots = getDetailedTimeSlots(schedule.getId());
            scheduleVO.setTimeSlots(slots);
            
            result.add(scheduleVO);
        }
        
        return result;
    }
    
    /**
     * 验证时段是否有效
     */
    public boolean isValidSlot(DoctorSchedule schedule, Integer slotId, LocalTime appointmentTime) {
        // 根据slot_duration计算该slotId对应的时间是否与appointmentTime匹配
        LocalTime startTime = schedule.getStartTime();
        LocalTime expectedTime = startTime.plusMinutes((slotId - 1) * schedule.getSlotDuration());
        
        return expectedTime.equals(appointmentTime);
    }
    
    /**
     * 检查时段是否已被预约
     */
    public boolean isSlotBooked(Long scheduleId, Integer slotId) {
        Integer count = appointmentMapper.countByScheduleIdAndSlotId(scheduleId, slotId);
        return count != null && count > 0;
    }
}