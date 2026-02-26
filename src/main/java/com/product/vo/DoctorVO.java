package com.product.vo;

import com.product.entity.Doctor;

/**
 * 医生VO类（包含科室名称）
 * 
 * @author CodeGenerator
 * @date 2025-09-03
 */
public class DoctorVO extends Doctor {

    /**
     * 科室名称
     */
    private String departmentName;

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }

}