package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.Appointment;
import com.product.vo.AppointmentVO;
import com.product.dto.AppointmentCreateDTO;
import com.product.service.AppointmentService;
import com.product.service.DoctorApiService;
import com.product.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalTime;
import java.util.List;

/**
 * 控制器
 * 
 */
@RestController
@RequestMapping("/appointment")
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;
    
    @Autowired
    private DoctorApiService doctorApiService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<Appointment> getById(@PathVariable Long id) {
        Appointment result = appointmentService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<Appointment>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) String patientName) {
        PageResult<Appointment> result = appointmentService.getPage(page, size, patientName);
        return Result.success(result);
    }

    /**
     * 分页查询预约信息（包含医生姓名和科室名称）
     */
    @GetMapping("/pageVO")
    public Result<PageResult<AppointmentVO>> getAppointmentVOPage(@RequestParam(defaultValue = "1") Integer page,
                                                                  @RequestParam(defaultValue = "10") Integer size,
                                                                  @RequestParam(required = false) String patientName,
                                                                  @RequestParam(required = false) String appointmentNo,
                                                                  @RequestParam(required = false) String patientPhone,
                                                                  @RequestParam(required = false) Long userId,
                                                                  @RequestParam(required = false) Integer status) {
        PageResult<AppointmentVO> result = appointmentService.getAppointmentVOPage(page, size, patientName, appointmentNo, patientPhone, userId, status);
        return Result.success(result);
    }

    /**
     * 根据ID查询预约详情（包含医生姓名和科室名称）
     */
    @GetMapping("/vo/{id}")
    public Result<AppointmentVO> getAppointmentVOById(@PathVariable Long id) {
        AppointmentVO result = appointmentService.getAppointmentVOById(id);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<Appointment>> getList() {
        List<Appointment> result = appointmentService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<Appointment> add(@RequestBody AppointmentCreateDTO dto) {
        System.out.println("jj dto userid = "+dto.getUserId());
        // 转换DTO为Appointment对象
        Appointment appointment = new Appointment();
        appointment.setDoctorId(dto.getDoctorId());
        appointment.setScheduleId(dto.getScheduleId());
        appointment.setSlotId(dto.getSlotId());
        appointment.setAppointmentDate(dto.getAppointmentDate());
        appointment.setRegistrationFee(dto.getRegistrationFee());
        appointment.setPatientName(dto.getPatientName());
        appointment.setPatientIdCard(dto.getPatientIdCard());
        appointment.setPatientPhone(dto.getPatientPhone());
        appointment.setUserId(dto.getUserId());
        appointment.setDepartmentId(dto.getDepartmentId());

        appointment.setStatus(1);
        appointment.setCreateTime(java.time.LocalDateTime.now());
        appointment.setUpdateTime(java.time.LocalDateTime.now());
        
        
        // 将startTime转换为appointmentTime
        if (dto.getStartTime() != null) {
            appointment.setAppointmentTime(LocalTime.parse(dto.getStartTime()));
        }
        
        appointmentService.add(appointment);
        return Result.success(appointment);
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody Appointment appointment) {
        appointmentService.update(appointment);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        appointmentService.delete(id);
        return Result.success("删除成功");
    }

    /**
     * 取消预约（将状态更新为3：已取消）
     */
    @PutMapping("/{id}/cancel")
    public Result<String> cancel(@PathVariable Long id) {
        appointmentService.cancel(id);
        return Result.success("取消成功");
    }

    /**
     * 获取医生预约列表（医生端专用）
     */
    @GetMapping("/doctor")
    public Result<PageResult<AppointmentVO>> getDoctorAppointments(@RequestHeader("Authorization") String token,
                                                                 @RequestParam(defaultValue = "1") Integer page,
                                                                 @RequestParam(defaultValue = "10") Integer size,
                                                                 @RequestParam(required = false) String appointmentDate,
                                                                 @RequestParam(required = false) String patientName,
                                                                 @RequestParam(required = false) Integer status) {
        Long doctorId = getDoctorIdFromToken(token);
        PageResult<AppointmentVO> result = doctorApiService.getDoctorAppointments(doctorId, page, size, appointmentDate, patientName, status);
        return Result.success(result);
    }

    /**
     * 根据ID获取医生预约详情（医生端专用）
     */
    @GetMapping("/doctor/{id}")
    public Result<AppointmentVO> getDoctorAppointmentById(@RequestHeader("Authorization") String token,
                                                         @PathVariable Long id) {
        Long doctorId = getDoctorIdFromToken(token);
        AppointmentVO appointment = doctorApiService.getAppointmentById(doctorId, id);
        return Result.success(appointment);
    }

    /**
     * 完成就诊（医生端专用）
     */
    @PostMapping("/doctor/{id}/complete")
    public Result<String> completeDoctorAppointment(@RequestHeader("Authorization") String token,
                                                   @PathVariable Long id) {
        Long doctorId = getDoctorIdFromToken(token);
        doctorApiService.completeAppointment(doctorId, id);
        return Result.success("就诊状态更新成功");
    }

    /**
     * 从token中获取医生ID
     */
    private Long getDoctorIdFromToken(String token) {
        // 移除Bearer前缀
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
        }
        return JwtUtil.getUserIdFromToken(token);
    }

}
