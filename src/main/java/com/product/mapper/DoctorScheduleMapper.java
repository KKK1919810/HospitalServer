package com.product.mapper;

import com.product.entity.DoctorSchedule;
import com.product.vo.DoctorScheduleVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author  
 * @date 2025-09-03 16:44:03
 */
@Mapper
public interface DoctorScheduleMapper {

    /**
     * 根据ID查询
     */
    DoctorSchedule selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<DoctorSchedule> selectAll();

    /**
     * 分页查询
     */
    List<DoctorSchedule> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(DoctorSchedule doctorschedule);

    /**
     * 更新
     */
    Integer update(DoctorSchedule doctorschedule);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 分页查询（带搜索条件）
     */
    List<DoctorSchedule> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch();

    /**
     * 分页查询排班VO（包含医生姓名和科室名称）
     */
    List<DoctorScheduleVO> selectDoctorScheduleVOByPage(@Param("offset") Integer offset, 
                                                        @Param("limit") Integer limit,
                                                        @Param("doctorName") String doctorName,
                                                        @Param("departmentName") String departmentName,
                                                        @Param("scheduleDate") String scheduleDate);

    /**
     * 统计排班VO总数
     */
    Integer countDoctorScheduleVOTotal(@Param("doctorName") String doctorName,
                                       @Param("departmentName") String departmentName,
                                       @Param("scheduleDate") String scheduleDate);

    /**
     * 根据ID查询排班VO（包含医生姓名和科室名称）
     */
    DoctorScheduleVO selectDoctorScheduleVOById(@Param("id") Long id);

    /**
     * 查询所有排班VO（包含医生姓名和科室名称）
     */
    List<DoctorScheduleVO> selectAllDoctorScheduleVO();

    /**
     * 根据科室ID查询医生列表
     */
    List<DoctorScheduleVO> selectDoctorsByDepartmentId(@Param("departmentId") Long departmentId);

    /**
     * 根据医生ID分页查询排班VO
     */
    List<DoctorScheduleVO> selectDoctorScheduleVOByDoctorId(@Param("offset") Integer offset,
                                                            @Param("size") Integer size,
                                                            @Param("doctorId") Long doctorId,
                                                            @Param("scheduleDate") String scheduleDate,
                                                            @Param("timePeriod") Integer timePeriod,
                                                            @Param("status") Integer status);

    /**
     * 根据医生ID统计排班总数
     */
    Integer countDoctorScheduleByDoctorId(@Param("doctorId") Long doctorId,
                                          @Param("scheduleDate") String scheduleDate,
                                          @Param("timePeriod") Integer timePeriod,
                                          @Param("status") Integer status);

    /**
     * 根据医生ID和日期查询排班信息
     */
    List<DoctorSchedule> selectByDoctorAndDate(@Param("doctorId") Long doctorId, @Param("scheduleDate") String scheduleDate);

    /**
     * 减少可用号源数
     */
    Integer decreaseAvailableSlots(@Param("scheduleId") Long scheduleId);

    /**
     * 增加可用号源数（取消预约时）
     */
    Integer increaseAvailableSlots(@Param("scheduleId") Long scheduleId);

}
