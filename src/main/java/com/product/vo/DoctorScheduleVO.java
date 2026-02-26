package com.product.vo;

import com.product.entity.DoctorSchedule;
import java.math.BigDecimal;

/**
 * 医生排班VO类（包含医生姓名和科室名称）
 * 
 * @author CodeGenerator
 * @date 2025-09-03
 */
public class DoctorScheduleVO extends DoctorSchedule {

    /**
     * 医生姓名
     */
    private String doctorName;

    /**
     * 科室名称
     */
    private String departmentName;

    /**
     * 医生编码
     */
    private String code;

    /**
     * 医生职称
     */
    private String title;

    /**
     * 医生专长
     */
    private String specialty;

    /**
     * 医生头像
     */
    private String avatar;

    /**
     * 医生简介
     */
    private String introduction;

    /**
     * 诊疗费
     */
    private BigDecimal consultationFee;

    /**
     * 挂号费
     */
    private BigDecimal registrationFee;

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public String getDepartmentName() {
        return departmentName;
    }

    public void setDepartmentName(String departmentName) {
        this.departmentName = departmentName;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSpecialty() {
        return specialty;
    }

    public void setSpecialty(String specialty) {
        this.specialty = specialty;
    }

    public String getAvatar() {
        return avatar;
    }

    public void setAvatar(String avatar) {
        this.avatar = avatar;
    }

    public String getIntroduction() {
        return introduction;
    }

    public void setIntroduction(String introduction) {
        this.introduction = introduction;
    }

    public BigDecimal getConsultationFee() {
        return consultationFee;
    }

    public void setConsultationFee(BigDecimal consultationFee) {
        this.consultationFee = consultationFee;
    }

    public BigDecimal getRegistrationFee() {
        return registrationFee;
    }

    public void setRegistrationFee(BigDecimal registrationFee) {
        this.registrationFee = registrationFee;
    }
}