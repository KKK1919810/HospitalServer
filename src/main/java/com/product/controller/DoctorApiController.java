package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.Doctors;
import com.product.service.DoctorApiService;
import com.product.vo.AppointmentVO;
import com.product.vo.ConsultationVO;
import com.product.vo.DoctorScheduleVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 医生专用API控制器
 * 
 * @author  
 * @date 2025-01-17
 */
@RestController
@RequestMapping("/doctor")
public class DoctorApiController {

    @Autowired
    private DoctorApiService doctorApiService;

    /**
     * 获取医生个人信息
     */
    @GetMapping("/profile")
    public Result<Doctors> getProfile(@RequestHeader("Authorization") String token) {
        Long doctorId = getDoctorIdFromToken(token);
        Doctors doctor = doctorApiService.getDoctorProfile(doctorId);
        return Result.success(doctor);
    }

    /**
     * 更新医生个人信息
     */
    @PutMapping("/profile")
    public Result<String> updateProfile(@RequestHeader("Authorization") String token,
                                        @RequestBody Doctors updateData) {
        Long doctorId = getDoctorIdFromToken(token);
        doctorApiService.updateProfile(doctorId, updateData);
        return Result.success("个人信息更新成功");
    }

    /**
     * 修改密码
     */
    @PostMapping("/profile/password")
    public Result<String> updatePassword(@RequestHeader("Authorization") String token,
                                        @RequestBody Map<String, String> request) {
        Long doctorId = getDoctorIdFromToken(token);
        String oldPassword = request.get("oldPassword");
        String newPassword = request.get("newPassword");
        
        doctorApiService.updatePassword(doctorId, oldPassword, newPassword);
        return Result.success("密码修改成功");
    }

    /**
     * 获取医生排班列表
     */
    @GetMapping("/schedules")
    public Result<PageResult<DoctorScheduleVO>> getSchedules(@RequestHeader("Authorization") String token,
                                                           @RequestParam(defaultValue = "1") Integer page,
                                                           @RequestParam(defaultValue = "10") Integer size,
                                                           @RequestParam(required = false) String scheduleDate,
                                                           @RequestParam(required = false) Integer timePeriod,
                                                           @RequestParam(required = false) Integer status) {
        Long doctorId = getDoctorIdFromToken(token);
        PageResult<DoctorScheduleVO> result = doctorApiService.getDoctorSchedules(doctorId, page, size, scheduleDate, timePeriod, status);
        return Result.success(result);
    }

    /**
     * 获取医生预约列表
     */
    @GetMapping("/appointments")
    public Result<PageResult<AppointmentVO>> getAppointments(@RequestHeader("Authorization") String token,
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
     * 根据ID获取预约详情
     */
    @GetMapping("/appointments/{id}")
    public Result<AppointmentVO> getAppointmentById(@RequestHeader("Authorization") String token,
                                                   @PathVariable Long id) {
        Long doctorId = getDoctorIdFromToken(token);
        AppointmentVO appointment = doctorApiService.getAppointmentById(doctorId, id);
        return Result.success(appointment);
    }

    /**
     * 完成就诊（修改预约状态为已就诊）
     */
    @PostMapping("/appointments/{id}/complete")
    public Result<String> completeAppointment(@RequestHeader("Authorization") String token,
                                             @PathVariable Long id) {
        Long doctorId = getDoctorIdFromToken(token);
        doctorApiService.completeAppointment(doctorId, id);
        return Result.success("就诊状态更新成功");
    }

    /**
     * 获取医生问诊列表
     */
    @GetMapping("/consultations")
    public Result<PageResult<ConsultationVO>> getConsultations(@RequestHeader("Authorization") String token,
                                                             @RequestParam(defaultValue = "1") Integer page,
                                                             @RequestParam(defaultValue = "10") Integer size,
                                                             @RequestParam(required = false) String consultationNo,
                                                             @RequestParam(required = false) String patientName,
                                                             @RequestParam(required = false) Integer status) {
        Long doctorId = getDoctorIdFromToken(token);
        PageResult<ConsultationVO> result = doctorApiService.getDoctorConsultations(doctorId, page, size, consultationNo, patientName, status);
        return Result.success(result);
    }

    /**
     * 根据ID获取问诊详情
     */
    @GetMapping("/consultations/{id}")
    public Result<ConsultationVO> getConsultationById(@RequestHeader("Authorization") String token,
                                                     @PathVariable Long id) {
        Long doctorId = getDoctorIdFromToken(token);
        ConsultationVO consultation = doctorApiService.getConsultationById(doctorId, id);
        return Result.success(consultation);
    }

    /**
     * 回复问诊
     */
    @PostMapping("/consultations/{id}/reply")
    public Result<String> replyConsultation(@RequestHeader("Authorization") String token,
                                           @PathVariable Long id,
                                           @RequestBody Map<String, String> request) {
        Long doctorId = getDoctorIdFromToken(token);
        String content = request.get("content");
        
        doctorApiService.replyConsultation(doctorId, id, content);
        return Result.success("回复成功");
    }

    /**
     * 从token中获取医生ID
     */
    private Long getDoctorIdFromToken(String token) {
        // 移除Bearer前缀（如果存在）
        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }
        
        // 解析token格式：user_token_{userId}
        if (token.startsWith("user_token_")) {
            String userIdStr = token.substring(11); // 移除"user_token_"前缀
            try {
                return Long.parseLong(userIdStr);
            } catch (NumberFormatException e) {
                throw new RuntimeException("无效的token格式");
            }
        }
        
        throw new RuntimeException("无效的token");
    }
}