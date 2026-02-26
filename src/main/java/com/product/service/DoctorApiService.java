package com.product.service;

import com.product.common.PageResult;
import com.product.entity.Appointment;
import com.product.entity.Consultation;
import com.product.entity.ConsultationReply;
import com.product.entity.Doctors;
import com.product.mapper.AppointmentMapper;
import com.product.mapper.ConsultationMapper;
import com.product.mapper.ConsultationReplyMapper;
import com.product.mapper.DoctorScheduleMapper;
import com.product.mapper.DoctorsMapper;
import com.product.vo.AppointmentVO;
import com.product.vo.ConsultationVO;
import com.product.vo.DoctorScheduleVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 医生专用服务类
 * 
 * @author  
 * @date 2025-01-17
 */
@Service
public class DoctorApiService {

    @Autowired
    private DoctorsMapper doctorsMapper;
    
    @Autowired
    private DoctorScheduleMapper doctorScheduleMapper;
    
    @Autowired
    private AppointmentMapper appointmentMapper;
    
    @Autowired
    private ConsultationMapper consultationMapper;
    
    @Autowired
    private ConsultationReplyMapper consultationReplyMapper;

    /**
     * 获取医生个人信息
     */
    public Doctors getDoctorProfile(Long doctorId) {
        Doctors doctor = doctorsMapper.selectById(doctorId);
        if (doctor == null) {
            throw new RuntimeException("医生不存在");
        }
        // 不返回密码
        doctor.setPassword(null);
        return doctor;
    }

    /**
     * 更新医生个人信息（不允许修改密码）
     */
    @Transactional
    public void updateProfile(Long doctorId, Doctors updateData) {
        Doctors doctor = doctorsMapper.selectById(doctorId);
        if (doctor == null) {
            throw new RuntimeException("医生不存在");
        }

        // 允许更新的字段
        if (updateData.getRealName() != null) {
            doctor.setRealName(updateData.getRealName().trim());
        }
        if (updateData.getUsername() != null) {
            doctor.setUsername(updateData.getUsername().trim());
        }
        if (updateData.getPhone() != null) {
            doctor.setPhone(updateData.getPhone().trim());
        }
        if (updateData.getEmail() != null) {
            doctor.setEmail(updateData.getEmail().trim());
        }
        if (updateData.getAvatar() != null) {
            doctor.setAvatar(updateData.getAvatar().trim());
        }

        // 不允许通过此接口修改密码
        // 设置更新时间
        doctor.setUpdateTime(LocalDateTime.now());
        doctorsMapper.update(doctor);
    }

    /**
     * 修改密码
     */
    @Transactional
    public void updatePassword(Long doctorId, String oldPassword, String newPassword) {
        Doctors doctor = doctorsMapper.selectById(doctorId);
        if (doctor == null) {
            throw new RuntimeException("医生不存在");
        }
        
        if (!oldPassword.equals(doctor.getPassword())) {
            throw new RuntimeException("原密码错误");
        }
        
        if (newPassword == null || newPassword.trim().length() < 6) {
            throw new RuntimeException("新密码长度不能少于6位");
        }
        
        doctor.setPassword(newPassword);
        doctorsMapper.update(doctor);
    }

    /**
     * 获取医生排班列表
     */
    public PageResult<DoctorScheduleVO> getDoctorSchedules(Long doctorId, Integer page, Integer size, String scheduleDate, Integer timePeriod, Integer status) {
        Integer offset = (page - 1) * size;
        List<DoctorScheduleVO> list = doctorScheduleMapper.selectDoctorScheduleVOByDoctorId(offset, size, doctorId, scheduleDate, timePeriod, status);
        Integer total = doctorScheduleMapper.countDoctorScheduleByDoctorId(doctorId, scheduleDate, timePeriod, status);
        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 获取医生预约列表
     */
    public PageResult<AppointmentVO> getDoctorAppointments(Long doctorId, Integer page, Integer size, 
                                                          String appointmentDate, String patientName, Integer status) {
        Integer offset = (page - 1) * size;
        List<AppointmentVO> list = appointmentMapper.selectAppointmentVOByDoctorId(offset, size, doctorId, appointmentDate, patientName, status);
        Integer total = appointmentMapper.countAppointmentByDoctorId(doctorId, appointmentDate, patientName, status);
        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 根据ID获取预约详情
     */
    public AppointmentVO getAppointmentById(Long doctorId, Long appointmentId) {
        AppointmentVO appointment = appointmentMapper.selectAppointmentVOById(appointmentId);
        if (appointment == null) {
            throw new RuntimeException("预约记录不存在");
        }
        
        // 验证预约是否属于当前医生
        if (!doctorId.equals(appointment.getDoctorId())) {
            throw new RuntimeException("无权限查看此预约记录");
        }
        
        return appointment;
    }

    /**
     * 完成就诊（修改预约状态为已就诊）
     */
    @Transactional
    public void completeAppointment(Long doctorId, Long appointmentId) {
        Appointment appointment = appointmentMapper.selectById(appointmentId);
        if (appointment == null) {
            throw new RuntimeException("预约记录不存在");
        }
        
        // 验证预约是否属于当前医生
        if (!doctorId.equals(appointment.getDoctorId())) {
            throw new RuntimeException("无权限操作此预约记录");
        }
        
        // 只有待就诊状态才能修改为已就诊
        if (appointment.getStatus() != 1) {
            throw new RuntimeException("只有待就诊状态的预约才能修改为已就诊");
        }
        
        appointment.setStatus(2); // 2表示已就诊
        appointmentMapper.update(appointment);
    }

    /**
     * 获取医生问诊列表
     */
    public PageResult<ConsultationVO> getDoctorConsultations(Long doctorId, Integer page, Integer size,
                                                            String consultationNo, String patientName, Integer status) {
        Integer offset = (page - 1) * size;
        List<ConsultationVO> list = consultationMapper.selectConsultationVOByDoctorId(offset, size, doctorId, consultationNo, patientName, status);
        Integer total = consultationMapper.countConsultationByDoctorId(doctorId, consultationNo, patientName, status);
        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 根据ID获取问诊详情
     */
    public ConsultationVO getConsultationById(Long doctorId, Long consultationId) {
        ConsultationVO consultation = consultationMapper.selectConsultationVOById(consultationId);
        if (consultation == null) {
            throw new RuntimeException("问诊记录不存在");
        }
        
        // 验证问诊是否属于当前医生
        if (!doctorId.equals(consultation.getDoctorId())) {
            throw new RuntimeException("无权限查看此问诊记录");
        }
        
        return consultation;
    }

    /**
     * 回复问诊
     */
    @Transactional
    public void replyConsultation(Long doctorId, Long consultationId, String content) {
        if (content == null || content.trim().isEmpty()) {
            throw new RuntimeException("回复内容不能为空");
        }
        
        Consultation consultation = consultationMapper.selectById(consultationId);
        if (consultation == null) {
            throw new RuntimeException("问诊记录不存在");
        }
        
        // 验证问诊是否属于当前医生
        if (!doctorId.equals(consultation.getDoctorId())) {
            throw new RuntimeException("无权限回复此问诊");
        }
        
        // 只有待回复状态才能回复
        if (consultation.getStatus() != 1) {
            throw new RuntimeException("只有待回复状态的问诊才能回复");
        }
        
        // 创建回复记录
        ConsultationReply reply = new ConsultationReply();
        reply.setConsultationId(consultationId);
        reply.setDoctorId(doctorId);
        reply.setContent(content.trim());
        reply.setCreateTime(LocalDateTime.now());
        consultationReplyMapper.insert(reply);
        
        // 更新问诊状态为已回复
        consultation.setStatus(2); // 2表示已回复
        consultation.setReplyTime(LocalDateTime.now());
        consultationMapper.update(consultation);
    }
}