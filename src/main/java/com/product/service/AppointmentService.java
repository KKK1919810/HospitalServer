package com.product.service;

import com.product.common.PageResult;
import com.product.entity.Appointment;
import com.product.entity.DoctorSchedule;
import com.product.vo.AppointmentVO;
import com.product.mapper.AppointmentMapper;
import com.product.mapper.DoctorScheduleMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * 服务类
 * 
 * @author  
 * @date 2025-09-03 16:38:26
 */
@Service
public class AppointmentService {

    @Autowired
    private AppointmentMapper appointmentMapper;
    
    @Autowired
    private DoctorScheduleMapper scheduleMapper;
    
    @Autowired
    private ScheduleService scheduleService;

    /**
     * 根据ID查询
     */
    public Appointment getById(Long id) {
        return appointmentMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<Appointment> getPage(Integer page, Integer size, String patientName) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件
        boolean hasSearchCondition = (patientName != null && !patientName.trim().isEmpty());

        List<Appointment> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询
            list = appointmentMapper.selectByPageWithSearch(offset, size, patientName);
            total = appointmentMapper.countTotalWithSearch(patientName);
        } else {
            // 使用普通分页查询
            list = appointmentMapper.selectByPage(offset, size);
            total = appointmentMapper.countTotal();
        }

        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<Appointment> getList() {
        return appointmentMapper.selectAll();
    }

    /**
     * 新增预约（带验证）
     */
    @Transactional
    public void add(Appointment appointment) {
        // 0. 生成预约单号
        if (appointment.getAppointmentNo() == null || appointment.getAppointmentNo().isEmpty()) {
            String appointmentNo = generateAppointmentNo();
            appointment.setAppointmentNo(appointmentNo);
        }
        
        // 设置创建时间和更新时间
        LocalDateTime now = LocalDateTime.now();
        appointment.setCreateTime(now);
        appointment.setUpdateTime(now);
        
        // 设置默认状态（1-已预约）
        if (appointment.getStatus() == null) {
            appointment.setStatus(1);
        }
        
        // 1. 验证排班是否存在
        DoctorSchedule schedule = scheduleMapper.selectById(appointment.getScheduleId());
        if (schedule == null) {
            throw new RuntimeException("排班信息不存在");
        }
        
        // 2. 验证时段是否有效
        if (appointment.getSlotId() != null && appointment.getAppointmentTime() != null) {
            LocalTime appointmentTime = appointment.getAppointmentTime();
            if (!scheduleService.isValidSlot(schedule, appointment.getSlotId().intValue(), appointmentTime)) {
                throw new RuntimeException("无效的预约时段");
            }
        }
        
        // 3. 验证时段是否已被预约
        if (appointment.getSlotId() != null) {
            if (scheduleService.isSlotBooked(appointment.getScheduleId(), appointment.getSlotId().intValue())) {
                throw new RuntimeException("该时段已被预约");
            }
        }
        
        // 4. 验证可用号源数
        if (schedule.getAvailableSlots() <= 0) {
            throw new RuntimeException("该排班已无可用号源");
        }
        
        // 5. 创建预约记录
        appointmentMapper.insert(appointment);
        
        // 6. 更新排班可用号源数
        scheduleMapper.decreaseAvailableSlots(appointment.getScheduleId());
        
        System.out.println("预约创建成功: scheduleId=" + appointment.getScheduleId() + 
                          ", slotId=" + appointment.getSlotId() + 
                          ", time=" + appointment.getAppointmentTime());
    }
    
    /**
     * 生成预约单号
     */
    private String generateAppointmentNo() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String random = String.valueOf((int)(Math.random() * 1000));
        return "YY" + timestamp + String.format("%03d", Integer.parseInt(random));
     }

    /**
     * 更新
     */
    public void update(Appointment appointment) {
        appointmentMapper.update(appointment);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        appointmentMapper.deleteById(id);
    }

    /**
     * 取消预约：状态更新为3
     */
    @Transactional
    public void cancel(Long id) {
        // 简单保护：确保记录存在
        Appointment appointment = appointmentMapper.selectById(id);
        if (appointment == null) {
            throw new RuntimeException("预约记录不存在");
        }
        appointmentMapper.cancelById(id);

        // 取消预约后恢复对应排班的可用号源数
        if (appointment.getScheduleId() != null) {
            scheduleMapper.increaseAvailableSlots(appointment.getScheduleId());
        }
    }

    /**
     * 分页查询预约信息（包含医生姓名和科室名称）
     */
    public PageResult<AppointmentVO> getAppointmentVOPage(Integer page, Integer size, String patientName, String appointmentNo, String patientPhone, Long userId, Integer status) {
        int offset = (page - 1) * size;
        List<AppointmentVO> list = appointmentMapper.selectAppointmentVOByPage(offset, size, patientName, appointmentNo, patientPhone, status);
        Integer total = appointmentMapper.countAppointmentVOTotal(patientName, appointmentNo, patientPhone, status);
        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 根据ID查询预约详情（包含医生姓名和科室名称）
     */
    public AppointmentVO getAppointmentVOById(Long id) {
        return appointmentMapper.selectAppointmentVOById(id);
    }

}
