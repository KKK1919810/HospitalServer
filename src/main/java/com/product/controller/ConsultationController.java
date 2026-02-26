package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.Consultation;
import com.product.vo.ConsultationVO;
import com.product.service.ConsultationService;
import com.product.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 

 * @date 2025-09-03 16:40:53
 */
@RestController
@RequestMapping("/consultation")
public class ConsultationController {

    @Autowired
    private ConsultationService consultationService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<Consultation> getById(@PathVariable Long id) {
        Consultation result = consultationService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<Consultation>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) String patientName,
                                                     @RequestParam(required = false) String title,
                                                     @RequestParam(required = false) String description) {
        PageResult<Consultation> result = consultationService.getPage(page, size, patientName, title, description);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<Consultation>> getList() {
        List<Consultation> result = consultationService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<Long> add(@RequestHeader("Authorization") String token,
                              @RequestBody Consultation consultation) {
        // 从token中获取用户ID
        Long userId = getUserIdFromToken(token);
        consultation.setUserId(userId);
        
        // 确保patientName不为空
        if (consultation.getPatientName() == null || consultation.getPatientName().trim().isEmpty()) {
            consultation.setPatientName("匿名患者");
        }
        
        Long consultationId = consultationService.add(consultation);
        return Result.success(consultationId);
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody Consultation consultation) {
        consultationService.update(consultation);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        consultationService.delete(id);
        return Result.success("删除成功");
    }

    /**
     * 分页查询问诊VO（包含医生姓名）
     */
    @GetMapping("/vo/page")
    public Result<PageResult<ConsultationVO>> getConsultationVOPage(@RequestParam(defaultValue = "1") Integer page,
                                                                    @RequestParam(defaultValue = "10") Integer size,
                                                                    @RequestParam(required = false) String consultationNo,
                                                                    @RequestParam(required = false) String patientName) {
        PageResult<ConsultationVO> result = consultationService.getConsultationVOPage(page, size, consultationNo, patientName);
        return Result.success(result);
    }

    /**
     * 根据ID查询问诊VO（包含医生姓名）
     */
    @GetMapping("/vo/{id}")
    public Result<ConsultationVO> getConsultationVOById(@PathVariable Long id) {
        ConsultationVO result = consultationService.getConsultationVOById(id);
        return Result.success(result);
    }

    /**
     * 查询所有问诊VO（包含医生姓名）
     */
    @GetMapping("/vo/list")
    public Result<List<ConsultationVO>> getConsultationVOList() {
        List<ConsultationVO> result = consultationService.getConsultationVOList();
        return Result.success(result);
    }

    /**
     * 根据用户ID分页查询问诊VO（患者端专用）
     */
    @GetMapping("/patient/page")
    public Result<PageResult<ConsultationVO>> getConsultationVOByPatient(@RequestHeader("Authorization") String token,
                                                                         @RequestParam(defaultValue = "1") Integer page,
                                                                         @RequestParam(defaultValue = "10") Integer size,
                                                                         @RequestParam(required = false) String consultationNo,
                                                                         @RequestParam(required = false) String patientName,
                                                                         @RequestParam(required = false) Integer status) {
        Long userId = getUserIdFromToken(token);
        PageResult<ConsultationVO> result = consultationService.getConsultationVOByUserId(userId, page, size, consultationNo, patientName, status);
        return Result.success(result);
    }

    /**
     * 从token中获取用户ID
     */
    private Long getUserIdFromToken(String token) {
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
        }
        return JwtUtil.getUserIdFromToken(token);
    }

}
