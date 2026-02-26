package com.product.service;

import com.product.dto.LoginResponse;
import com.product.dto.RegisterRequest;
import com.product.entity.Admin;
import com.product.entity.Doctor;
import com.product.entity.Doctors;
import com.product.mapper.AdminMapper;
import com.product.mapper.DoctorMapper;
import com.product.mapper.DoctorsMapper;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

/**
 * 认证服务类 - 简化版本
 */
@Service
public class AuthService {
    
    @Autowired
    private AdminMapper adminMapper;
    
    @Autowired
    private DoctorsMapper doctorsMapper;

    @Autowired
    private DoctorMapper doctorMapper;
    
    @Autowired
    private DoctorService doctorService;
    
    
    /**
     * 管理员登录
     */
    public LoginResponse adminLogin(String username, String password) {
        Admin admin = adminMapper.selectByUsername(username);
        if (admin == null) {
            throw new RuntimeException("管理员不存在");
        }
        if (!password.equals(admin.getPassword())) {
            throw new RuntimeException("密码错误");
        }
        if (admin.getStatus() == 0) {
            throw new RuntimeException("账号已被禁用");
        }
        
        return new LoginResponse(
            admin.getId().intValue(),
            admin.getUsername(),
            admin.getRealName(),
            "admin",
            admin.getAvatar(),
            admin.getPermissions()
        );
    }
    
    /**
     * 医生登录
     */
    public LoginResponse doctorLogin(String username, String password) {
        Doctors doctor = doctorsMapper.selectByUsername(username);
        if (doctor == null) {
            throw new RuntimeException("医生不存在");
        }
        if (!password.equals(doctor.getPassword())) {
            throw new RuntimeException("密码错误");
        }
        
        // 登录成功，更新doctor表中对应医生的状态为在线(1)
        if (doctor.getCode() != null) {
            doctorService.updateStatusByCode(doctor.getCode(), 1);
        }
        
        return new LoginResponse(
            doctor.getId().intValue(),
            doctor.getUsername(),
            doctor.getRealName(),
            "doctor",
            doctor.getAvatar(),
            "doctor"
        );
    }

    /**
     * 医生登出
     */
    public void doctorLogout(String username) {
        // 根据用户名查询医生信息
        Doctors doctor = doctorsMapper.selectByUsername(username);
        if (doctor != null && doctor.getCode() != null) {
            // 登出成功，更新doctor表中对应医生的状态为离线(0)
            doctorService.updateStatusByCode(doctor.getCode(), 0);
        }
    }
    
    /**
     * 根据用户ID查询医生信息
     */
    public Doctors getDoctorById(Long userId) {
        return doctorsMapper.selectById(userId);
    }

}
