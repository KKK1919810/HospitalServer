package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.Doctors;
import com.product.service.DoctorsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:00:40
 */
@RestController
@RequestMapping("/doctors")
public class DoctorsController {

    @Autowired
    private DoctorsService doctorsService;
    
    /**
     * 修改密码请求体
     */
    public static class ChangePasswordRequest {
        private Long doctorId; // 可选：若未提供则需从上层传入或通过拦截器解析
        private String oldPassword;
        private String newPassword;

        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
        public String getOldPassword() { return oldPassword; }
        public void setOldPassword(String oldPassword) { this.oldPassword = oldPassword; }
        public String getNewPassword() { return newPassword; }
        public void setNewPassword(String newPassword) { this.newPassword = newPassword; }
    }

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<Doctors> getById(@PathVariable Long id) {
        Doctors result = doctorsService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<Doctors>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) String username,
                                                     @RequestParam(required = false) String realName,
                                                     @RequestParam(required = false) String email) {
        PageResult<Doctors> result = doctorsService.getPage(page, size, username, realName, email);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<Doctors>> getList() {
        List<Doctors> result = doctorsService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<String> add(@RequestBody Doctors doctors) {
        doctorsService.add(doctors);
        return Result.success("新增成功");
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody Doctors doctors) {
        doctorsService.update(doctors);
        return Result.success("更新成功");
    }

    /**
     * 修改医生密码
     * 对应前端 DoctorProfile.vue 中的 changeDoctorPassword 调用
     */
    @PostMapping("/changePassword")
    public Result<String> changePassword(@RequestHeader(value = "Authorization", required = false) String token,
                                         @RequestBody ChangePasswordRequest request) {
        if (request == null || request.getNewPassword() == null || request.getOldPassword() == null) {
            return Result.error("参数不完整");
        }

        // 获取医生信息
        Doctors doctor = null;
        if (request.getDoctorId() != null) {
            doctor = doctorsService.getById(request.getDoctorId());
        } else if (token != null && !token.isEmpty()) {
            Long doctorId = getDoctorIdFromToken(token);
            doctor = doctorsService.getById(doctorId);
        }

        if (doctor == null) {
            return Result.error("医生不存在或未指定医生ID");
        }

        // 校验旧密码
        if (doctor.getPassword() == null || !doctor.getPassword().equals(request.getOldPassword())) {
            return Result.error("当前密码不正确");
        }

        // 更新为新密码
        doctor.setPassword(request.getNewPassword());
        doctorsService.update(doctor);

        return Result.success("密码修改成功");
    }

    /**
     * 从token中获取医生ID（与 DoctorApiController 保持一致）
     */
    private Long getDoctorIdFromToken(String token) {
        if (token == null) {
            throw new RuntimeException("token未提供");
        }
        if (token.startsWith("Bearer ")) {
            token = token.substring(7);
        }
        if (token.startsWith("user_token_")) {
            String userIdStr = token.substring(11);
            try {
                return Long.parseLong(userIdStr);
            } catch (NumberFormatException e) {
                throw new RuntimeException("无效的token格式");
            }
        }
        throw new RuntimeException("无效的token");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        doctorsService.delete(id);
        return Result.success("删除成功");
    }

}
