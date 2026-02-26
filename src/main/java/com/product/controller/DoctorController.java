package com.product.controller;

import com.product.common.Result;
import com.product.common.PageResult;
import com.product.entity.Doctor;
import com.product.service.DoctorService;
import com.product.vo.DoctorVO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 控制器
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:05:01
 */
@RestController
@RequestMapping("/doctor")
public class DoctorController {

    @Autowired
    private DoctorService doctorService;

    /**
     * 根据ID查询
     */
    @GetMapping("/{id}")
    public Result<Doctor> getById(@PathVariable Long id) {
        Doctor result = doctorService.getById(id);
        return Result.success(result);
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public Result<PageResult<Doctor>> getPage(@RequestParam(defaultValue = "1") Integer page,
                                                     @RequestParam(defaultValue = "10") Integer size,
                                                     @RequestParam(required = false) String name,
                                                     @RequestParam(required = false) String title) {
        PageResult<Doctor> result = doctorService.getPage(page, size, name, title);
        return Result.success(result);
    }

    /**
     * 查询所有
     */
    @GetMapping("/list")
    public Result<List<Doctor>> getList() {
        List<Doctor> result = doctorService.getList();
        return Result.success(result);
    }

    /**
     * 新增
     */
    @PostMapping
    public Result<String> add(@RequestBody Doctor doctor) {
        doctorService.add(doctor);
        return Result.success("新增成功");
    }

    /**
     * 更新
     */
    @PutMapping
    public Result<String> update(@RequestBody Doctor doctor) {
        doctorService.update(doctor);
        return Result.success("更新成功");
    }

    /**
     * 删除
     */
    @DeleteMapping("/{id}")
    public Result<String> delete(@PathVariable Long id) {
        doctorService.delete(id);
        return Result.success("删除成功");
    }

    /**
     * 分页查询医生VO（包含科室名称）
     */
    @GetMapping("/vo/page")
    public Result<PageResult<DoctorVO>> getDoctorVOPage(@RequestParam(defaultValue = "1") Integer page,
                                                        @RequestParam(defaultValue = "10") Integer size,
                                                        @RequestParam(required = false) String name,
                                                        @RequestParam(required = false) String title) {
        PageResult<DoctorVO> result = doctorService.getDoctorVOPage(page, size, name, title);
        return Result.success(result);
    }

    /**
     * 根据ID查询医生VO（包含科室名称）
     */
    @GetMapping("/vo/{id}")
    public Result<DoctorVO> getDoctorVOById(@PathVariable Long id) {
        DoctorVO result = doctorService.getDoctorVOById(id);
        return Result.success(result);
    }

    /**
     * 查询所有医生VO（包含科室名称）
     */
    @GetMapping("/vo/list")
    public Result<List<DoctorVO>> getAllDoctorVO() {
        List<DoctorVO> result = doctorService.getAllDoctorVO();
        return Result.success(result);
    }

    /**
     * 根据科室ID分页查询医生VO（包含科室名称）
     */
    @GetMapping("/vo/page/department/{departmentId}")
    public Result<PageResult<DoctorVO>> getDoctorVOPageByDepartmentId(@PathVariable Long departmentId,
                                                                      @RequestParam(defaultValue = "1") Integer page,
                                                                      @RequestParam(defaultValue = "10") Integer size,
                                                                      @RequestParam(required = false) String name,
                                                                      @RequestParam(required = false) String title) {
        PageResult<DoctorVO> result = doctorService.getDoctorVOPageByDepartmentId(departmentId, page, size, name, title);
        return Result.success(result);
    }

}
