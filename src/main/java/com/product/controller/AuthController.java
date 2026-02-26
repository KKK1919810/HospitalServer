package com.product.controller;

import com.product.common.Result;
import com.product.dto.LoginRequest;
import com.product.dto.LoginResponse;
import com.product.dto.LogoutRequest;
import com.product.dto.RegisterRequest;
import com.product.entity.Doctors;
import com.product.service.AuthService;
import com.product.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@CrossOrigin
public class AuthController {
    
    @Autowired
    private AuthService authService;
    
    /**
     * 通用登录接口 - 支持管理员和医生登录
     */
    @PostMapping("/login")
    public Result<LoginResponse> login(@RequestBody LoginRequest request) {
        try {
            LoginResponse response;
            if ("doctor".equals(request.getUserType())) {
                response = authService.doctorLogin(request.getUsername(), request.getPassword());
            } else {
                response = authService.adminLogin(request.getUsername(), request.getPassword());
            }
            return Result.success(response);
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }
    
    /**
     * 管理员登录
     */
    @PostMapping("/admin/login")
    public Result<LoginResponse> adminLogin(@RequestBody LoginRequest request) {
        try {
            LoginResponse response = authService.adminLogin(request.getUsername(), request.getPassword());
            return Result.success(response);
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }
    
    // /**
    //  * 商家注册
    //  */
    // @PostMapping("/merchant/register")
    // public Result<String> merchantRegister(@RequestBody RegisterRequest request) {
    //     try {
    //         authService.merchantRegister(request);
    //         return Result.success("注册成功，请等待管理员审核");
    //     } catch (RuntimeException e) {
    //         return Result.error(e.getMessage());
    //     }
    // }
    
    /**
     * 获取用户信息
     */
    @GetMapping("/userInfo")
    public Result<LoginResponse> getUserInfo(@RequestParam String userType, @RequestParam Integer userId) {
        try {
            // 简化版本，直接返回基础信息
            LoginResponse response = new LoginResponse();
            response.setId(userId);
            response.setUserType(userType);
            return Result.success(response);
        } catch (Exception e) {
            return Result.error("获取用户信息失败");
        }
    }
    
    /**
     * 用户登出
     */
    @PostMapping("/logout")
    public Result<String> logout(@RequestHeader(value = "Authorization", required = false) String token,
                                @RequestBody(required = false) LogoutRequest request) {
        try {
            // 优先使用token中的用户信息
            if (token != null && !token.trim().isEmpty()) {
                // 移除Bearer前缀（如果存在）
                if (token.startsWith("Bearer ")) {
                    token = token.substring(7);
                }
                
                // 从token中获取用户ID
                Long userId = JwtUtil.getUserIdFromToken(token);
                
                // 根据用户ID查询医生信息
                Doctors doctor = authService.getDoctorById(userId);
                if (doctor != null) {
                    // 如果是医生，调用医生登出逻辑
                    authService.doctorLogout(doctor.getUsername());
                }
            } else if (request != null && "doctor".equals(request.getUserType())) {
                // 兼容旧的请求体方式
                authService.doctorLogout(request.getUsername());
            }
            
            return Result.success("登出成功");
        } catch (Exception e) {
            return Result.error("登出失败: " + e.getMessage());
        }
    }
}
