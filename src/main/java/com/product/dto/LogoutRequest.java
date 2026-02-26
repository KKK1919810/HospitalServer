package com.product.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * 登出请求DTO
 */
public class LogoutRequest {
    
    @NotBlank(message = "用户名不能为空")
    private String username;
    
    @NotBlank(message = "用户类型不能为空")
    private String userType; // admin, doctor
    
    public LogoutRequest() {}
    
    public LogoutRequest(String username, String userType) {
        this.username = username;
        this.userType = userType;
    }
    
    // Getter and Setter
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public String getUserType() {
        return userType;
    }
    
    public void setUserType(String userType) {
        this.userType = userType;
    }
}