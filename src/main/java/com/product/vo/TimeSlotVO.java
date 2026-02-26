package com.product.vo;

import com.product.entity.Appointment;

/**
 * 时段信息VO
 */
public class TimeSlotVO {
    private Integer slotId;           // 时段ID
    private Long scheduleId;          // 排班ID
    private String startTime;         // 开始时间
    private String endTime;           // 结束时间
    private String status;            // 状态：available-可约, booked-已约
    private Appointment appointmentInfo; // 预约信息（已约时）

    public TimeSlotVO() {}

    public TimeSlotVO(Integer slotId, Long scheduleId, String startTime, String endTime, String status) {
        this.slotId = slotId;
        this.scheduleId = scheduleId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.status = status;
    }

    public Integer getSlotId() {
        return slotId;
    }

    public void setSlotId(Integer slotId) {
        this.slotId = slotId;
    }

    public Long getScheduleId() {
        return scheduleId;
    }

    public void setScheduleId(Long scheduleId) {
        this.scheduleId = scheduleId;
    }

    public String getStartTime() {
        return startTime;
    }

    public void setStartTime(String startTime) {
        this.startTime = startTime;
    }

    public String getEndTime() {
        return endTime;
    }

    public void setEndTime(String endTime) {
        this.endTime = endTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Appointment getAppointmentInfo() {
        return appointmentInfo;
    }

    public void setAppointmentInfo(Appointment appointmentInfo) {
        this.appointmentInfo = appointmentInfo;
    }

    @Override
    public String toString() {
        return "TimeSlotVO{" +
                "slotId=" + slotId +
                ", scheduleId=" + scheduleId +
                ", startTime='" + startTime + '\'' +
                ", endTime='" + endTime + '\'' +
                ", status='" + status + '\'' +
                ", appointmentInfo=" + appointmentInfo +
                '}';
    }
}