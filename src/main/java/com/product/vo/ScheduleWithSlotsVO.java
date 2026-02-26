package com.product.vo;

import java.util.List;

/**
 * 排班及时段信息VO
 */
public class ScheduleWithSlotsVO {
    private Long id;
    private Long doctorId;
    private String scheduleDate;
    private Integer timePeriod;
    private String startTime;
    private String endTime;
    private Integer totalSlots;
    private Integer availableSlots;
    private Integer slotDuration;
    private Integer status;
    private List<TimeSlotVO> timeSlots; // 详细时段列表

    public ScheduleWithSlotsVO() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public String getScheduleDate() {
        return scheduleDate;
    }

    public void setScheduleDate(String scheduleDate) {
        this.scheduleDate = scheduleDate;
    }

    public Integer getTimePeriod() {
        return timePeriod;
    }

    public void setTimePeriod(Integer timePeriod) {
        this.timePeriod = timePeriod;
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

    public Integer getTotalSlots() {
        return totalSlots;
    }

    public void setTotalSlots(Integer totalSlots) {
        this.totalSlots = totalSlots;
    }

    public Integer getAvailableSlots() {
        return availableSlots;
    }

    public void setAvailableSlots(Integer availableSlots) {
        this.availableSlots = availableSlots;
    }

    public Integer getSlotDuration() {
        return slotDuration;
    }

    public void setSlotDuration(Integer slotDuration) {
        this.slotDuration = slotDuration;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public List<TimeSlotVO> getTimeSlots() {
        return timeSlots;
    }

    public void setTimeSlots(List<TimeSlotVO> timeSlots) {
        this.timeSlots = timeSlots;
    }

    @Override
    public String toString() {
        return "ScheduleWithSlotsVO{" +
                "id=" + id +
                ", doctorId=" + doctorId +
                ", scheduleDate='" + scheduleDate + '\'' +
                ", timePeriod=" + timePeriod +
                ", startTime='" + startTime + '\'' +
                ", endTime='" + endTime + '\'' +
                ", totalSlots=" + totalSlots +
                ", availableSlots=" + availableSlots +
                ", slotDuration=" + slotDuration +
                ", status=" + status +
                ", timeSlots=" + timeSlots +
                '}';
    }
}