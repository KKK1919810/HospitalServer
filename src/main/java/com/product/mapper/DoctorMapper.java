package com.product.mapper;

import com.product.entity.Doctor;
import com.product.vo.DoctorVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * Mapper接口
 * 
 * @author CodeGenerator
 * @date 2025-09-03 16:05:01
 */
@Mapper
public interface DoctorMapper {

    /**
     * 根据ID查询
     */
    Doctor selectById(@Param("id") Long id);

    /**
     * 根据编号查询
     */
    Doctor selectByCode(@Param("code") String code);

    /**
     * 查询所有
     */
    List<Doctor> selectAll();

    /**
     * 分页查询
     */
    List<Doctor> selectByPage(@Param("offset") Integer offset, @Param("limit") Integer limit);

    /**
     * 统计总数
     */
    Integer countTotal();

    /**
     * 插入
     */
    Integer insert(Doctor doctor);

    /**
     * 更新
     */
    Integer update(Doctor doctor);

    /**
     * 根据ID删除
     */
    Integer deleteById(@Param("id") Long id);

    /**
     * 分页查询（带搜索条件）
     */
    List<Doctor> selectByPageWithSearch(@Param("offset") Integer offset, 
                                          @Param("limit") Integer limit,
                                          @Param("name") String name,
                                          @Param("title") String title);

    /**
     * 统计总数（带搜索条件）
     */
    Integer countTotalWithSearch(@Param("name") String name,
                                 @Param("title") String title);

    /**
     * 分页查询医生VO（包含科室名称）
     */
    List<DoctorVO> selectDoctorVOByPage(@Param("offset") Integer offset,
                                        @Param("limit") Integer limit,
                                        @Param("name") String name,
                                        @Param("title") String title);

    /**
     * 统计医生VO总数
     */
    Integer countDoctorVOTotal(@Param("name") String name,
                               @Param("title") String title);

    /**
     * 根据ID查询医生VO（包含科室名称）
     */
    DoctorVO selectDoctorVOById(@Param("id") Long id);

    /**
     * 查询所有医生VO（包含科室名称）
     */
    List<DoctorVO> selectAllDoctorVO();

    /**
     * 根据科室ID分页查询医生VO（包含科室名称）
     */
    List<DoctorVO> selectDoctorVOByDepartmentId(@Param("offset") Integer offset,
                                                @Param("limit") Integer limit,
                                                @Param("departmentId") Long departmentId,
                                                @Param("name") String name,
                                                @Param("title") String title);

    /**
     * 统计指定科室医生VO总数
     */
    Integer countDoctorVOByDepartmentId(@Param("departmentId") Long departmentId,
                                        @Param("name") String name,
                                        @Param("title") String title);

}
