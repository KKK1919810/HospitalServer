package com.product.mapper;

import com.product.entity.Appointment;
import com.product.vo.AppointmentVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author  
 * @date 2025-09-03 16:38:26
 */
@Mapper
public interface AppointmentMapper {

    /**
     * 根据ID查询
     */
    Appointment selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<Appointment> selectAll();

    /**
     * 分页查询
     */
    List<Appointment> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(Appointment appointment);

    /**
     * 更新
     */
    Integer update(Appointment appointment);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 取消预约：更新状态为3
     */
    Integer cancelById(@Param("id") Long id);

    /**
     * 分页查询（带搜索条件）
     */
    List<Appointment> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit,
                                          @Param("patientName") String patientName);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch(@Param("patientName") String patientName);

    /**
     * 分页查询预约信息（包含医生姓名和科室名称）
     */
    List<AppointmentVO> selectAppointmentVOByPage(@Param("offset") Integer offset, 
                                                  @Param("size") Integer size,
                                                  @Param("patientName") String patientName,
                                                  @Param("appointmentNo") String appointmentNo,
                                                  @Param("patientPhone") String patientPhone,
                                                  @Param("status") Integer status);

    /**
     * 统计预约信息总数（带搜索条件）
     */
    Integer countAppointmentVOTotal(@Param("patientName") String patientName,
                                    @Param("appointmentNo") String appointmentNo,
                                    @Param("patientPhone") String patientPhone,
                                    @Param("status") Integer status);

    /**
     * 根据ID查询预约详情（包含医生姓名和科室名称）
     */
    AppointmentVO selectAppointmentVOById(@Param("id") Long id);

    /**
     * 根据医生ID分页查询预约VO
     */
    List<AppointmentVO> selectAppointmentVOByDoctorId(@Param("offset") Integer offset,
                                                      @Param("size") Integer size,
                                                      @Param("doctorId") Long doctorId,
                                                      @Param("appointmentDate") String appointmentDate,
                                                      @Param("patientName") String patientName,
                                                      @Param("status") Integer status);

    /**
     * 根据医生ID统计预约总数
     */
    Integer countAppointmentByDoctorId(@Param("doctorId") Long doctorId,
                                       @Param("appointmentDate") String appointmentDate,
                                       @Param("patientName") String patientName,
                                       @Param("status") Integer status);

    /**
     * 根据排班ID查询预约信息
     */
    List<Appointment> selectByScheduleId(@Param("scheduleId") Long scheduleId);

    /**
     * 根据排班ID和时段ID统计预约数量
     */
    Integer countByScheduleIdAndSlotId(@Param("scheduleId") Long scheduleId, @Param("slotId") Integer slotId);

}
