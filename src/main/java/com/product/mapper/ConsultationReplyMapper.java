package com.product.mapper;

import com.product.entity.ConsultationReply;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 问诊回复Mapper接口
 * 
 * @author  
 * @date 2025-01-17
 */
@Mapper
public interface ConsultationReplyMapper {

    /**
     * 根据ID查询
     */
    ConsultationReply selectById(@Param("id") Long id);

    /**
     * 查询所有
     */
    List<ConsultationReply> selectAll();

    /**
     * 分页查询
     */
    List<ConsultationReply> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(ConsultationReply consultationReply);

    /**
     * 更新
     */
    Integer update(ConsultationReply consultationReply);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 根据问诊ID查询回复列表
     */
    List<ConsultationReply> selectByConsultationId(@Param("consultationId") Long consultationId);

    /**
     * 根据医生ID查询回复列表
     */
    List<ConsultationReply> selectByDoctorId(@Param("doctorId") Long doctorId);
}