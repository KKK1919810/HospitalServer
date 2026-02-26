package com.product.vo;

import com.product.entity.Consultation;

/**
 * 问诊VO类（包含医生信息）
 * 
 * @author CodeGenerator
 * @date 2025-09-03
 */
public class ConsultationVO extends Consultation {

    /**
     * 医生姓名
     */
    private String doctorName;

    /**
     * 医生头像
     */
    private String doctorAvatar;

    /**
     * 医生职称
     */
    private String doctorTitle;

    /**
     * 科室名称
     */
    private String departmentName;

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public String getDoctorAvatar() {
        return doctorAvatar;
    }

    public void setDoctorAvatar(String doctorAvatar) {
        this.doctorAvatar = doctorAvatar;
    }

    public String getDoctorTitle() {
        return doctorTitle;
    }

    public void setDoctorTitle(String doctorTitle) {
        this.doctorTitle = doctorTitle;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }
}