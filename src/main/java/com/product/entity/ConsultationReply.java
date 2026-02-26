package com.product.entity;

import java.time.LocalDateTime;

/**
 * 问诊回复实体类
 * 
 * @author  
 * @date 2025-01-17
 */
public class ConsultationReply {

    /**
     * 回复ID
     */
    private Long id;

    /**
     * 问诊ID
     */
    private Long consultationId;

    /**
     * 医生ID
     */
    private Long doctorId;

    /**
     * 回复内容
     */
    private String content;

    /**
     * 创建时间
     */
    private LocalDateTime createTime;

    /**
     * 医生姓名（关联查询字段）
     */
    private String doctorName;

    /**
     * 医生头像（关联查询字段）
     */
    private String doctorAvatar;



    // Getter and Setter methods
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getConsultationId() {
        return consultationId;
    }

    public void setConsultationId(Long consultationId) {
        this.consultationId = consultationId;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public LocalDateTime getCreateTime() {
        return createTime;
    }

    public void setCreateTime(LocalDateTime createTime) {
        this.createTime = createTime;
    }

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



    @Override
    public String toString() {
        return "ConsultationReply{" +
                "id=" + id +
                ", consultationId=" + consultationId +
                ", doctorId=" + doctorId +
                ", content='" + content + '\'' +
                ", createTime=" + createTime +
                '}';
    }
}