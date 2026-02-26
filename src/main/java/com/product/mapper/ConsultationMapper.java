package com.product.mapper;

import com.product.entity.Consultation;
import com.product.vo.ConsultationVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author  
 * @date 2025-09-03 16:40:53
 */
@Mapper
public interface ConsultationMapper {

    /**
     * 根据ID查询
     */
    Consultation selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<Consultation> selectAll();

    /**
     * 分页查询
     */
    List<Consultation> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(Consultation consultation);

    /**
     * 更新
     */
    Integer update(Consultation consultation);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 分页查询（带搜索条件）
     */
    List<Consultation> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit,
                                          @Param("patientName") String patientName,
                                          @Param("title") String title,
                                          @Param("description") String description);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch(@Param("patientName") String patientName,
                                 @Param("title") String title,
                                 @Param("description") String description);

    /**
     * 分页查询问诊VO（包含医生姓名）
     */
    List<ConsultationVO> selectConsultationVOByPage(@Param("offset") Integer offset, 
                                                     @Param("limit") Integer limit,
                                                     @Param("consultationNo") String consultationNo,
                                                     @Param("patientName") String patientName);

    /**
     * 统计问诊VO总数
     */
    Integer countConsultationVOTotal(@Param("consultationNo") String consultationNo,
                                      @Param("patientName") String patientName);

    /**
     * 根据ID查询问诊VO（包含医生姓名）
     */
    ConsultationVO selectConsultationVOById(@Param("id") Long id);

    /**
     * 查询所有问诊VO（包含医生姓名）
     */
    List<ConsultationVO> selectAllConsultationVO();

    /**
     * 根据医生ID分页查询问诊VO
     */
    List<ConsultationVO> selectConsultationVOByDoctorId(@Param("offset") Integer offset,
                                                        @Param("size") Integer size,
                                                        @Param("doctorId") Long doctorId,
                                                        @Param("consultationNo") String consultationNo,
                                                        @Param("patientName") String patientName,
                                                        @Param("status") Integer status);

    /**
     * 根据医生ID统计问诊总数
     */
    Integer countConsultationByDoctorId(@Param("doctorId") Long doctorId,
                                        @Param("consultationNo") String consultationNo,
                                        @Param("patientName") String patientName,
                                        @Param("status") Integer status);

    /**
     * 根据用户ID分页查询问诊VO
     */
    List<ConsultationVO> selectConsultationVOByUserId(@Param("offset") Integer offset,
                                                      @Param("size") Integer size,
                                                      @Param("userId") Long userId,
                                                      @Param("consultationNo") String consultationNo,
                                                      @Param("patientName") String patientName,
                                                      @Param("status") Integer status);

    /**
     * 根据用户ID统计问诊总数
     */
    Integer countConsultationByUserId(@Param("userId") Long userId,
                                      @Param("consultationNo") String consultationNo,
                                      @Param("patientName") String patientName,
                                      @Param("status") Integer status);

}
