package com.product.service;

import com.product.common.PageResult;
import com.product.entity.Consultation;
import com.product.vo.ConsultationVO;
import com.product.mapper.ConsultationMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * 服务类
 * 
 * @author  
 * @date 2025-09-03 16:40:53
 */
@Service
public class ConsultationService {

    @Autowired
    private ConsultationMapper consultationMapper;

    /**
     * 根据ID查询
     */
    public Consultation getById(Long id) {
        return consultationMapper.selectById(id);
    }

    /**
     * 分页查询
     */
    public PageResult<Consultation> getPage(Integer page, Integer size, String patientName, String title, String description) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件
        boolean hasSearchCondition = (patientName != null && !patientName.trim().isEmpty()) || (title != null && !title.trim().isEmpty()) || (description != null && !description.trim().isEmpty());

        List<Consultation> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询
            list = consultationMapper.selectByPageWithSearch(offset, size, patientName, title, description);
            total = consultationMapper.countTotalWithSearch(patientName, title, description);
        } else {
            // 使用普通分页查询
            list = consultationMapper.selectByPage(offset, size);
            total = consultationMapper.countTotal();
        }

        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<Consultation> getList() {
        return consultationMapper.selectAll();
    }

    /**
     * 新增
     */
    @Transactional
    public Long add(Consultation consultation) {
        // 生成问诊单号
        if (consultation.getConsultationNo() == null || consultation.getConsultationNo().isEmpty()) {
            String consultationNo = generateConsultationNo();
            consultation.setConsultationNo(consultationNo);
        }
        
        // 设置创建时间和更新时间
        LocalDateTime now = LocalDateTime.now();
        consultation.setCreateTime(now);
        consultation.setUpdateTime(now);
        
        // 设置默认状态（1-待回复）
        if (consultation.getStatus() == null) {
            consultation.setStatus(1);
        }
        
        consultationMapper.insert(consultation);
        return consultation.getId();
    }
    
    /**
     * 生成问诊单号
     */
    private String generateConsultationNo() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String random = String.valueOf((int)(Math.random() * 1000));
        return "CON" + timestamp + String.format("%03d", Integer.parseInt(random));
    }

    /**
     * 更新
     */
    public void update(Consultation consultation) {
        consultationMapper.update(consultation);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        consultationMapper.deleteById(id);
    }

    /**
     * 分页查询问诊VO（包含医生姓名）
     */
    public PageResult<ConsultationVO> getConsultationVOPage(Integer page, Integer size, String consultationNo, String patientName) {
        Integer offset = (page - 1) * size;
        List<ConsultationVO> list = consultationMapper.selectConsultationVOByPage(offset, size, consultationNo, patientName);
        Integer total = consultationMapper.countConsultationVOTotal(consultationNo, patientName);
        return new PageResult<>(list, total.longValue(), page, size);
    }

    /**
     * 根据ID查询问诊VO（包含医生姓名）
     */
    public ConsultationVO getConsultationVOById(Long id) {
        return consultationMapper.selectConsultationVOById(id);
    }

    /**
     * 查询所有问诊VO（包含医生姓名）
     */
    public List<ConsultationVO> getConsultationVOList() {
        return consultationMapper.selectAllConsultationVO();
    }

    /**
     * 根据用户ID分页查询问诊VO（包含医生姓名）
     */
    public PageResult<ConsultationVO> getConsultationVOByUserId(Long userId, Integer page, Integer size, String consultationNo, String patientName, Integer status) {
        Integer offset = (page - 1) * size;
        List<ConsultationVO> list = consultationMapper.selectConsultationVOByUserId(offset, size, userId, consultationNo, patientName, status);
        Integer total = consultationMapper.countConsultationByUserId(userId, consultationNo, patientName, status);
        return new PageResult<>(list, total.longValue(), page, size);
    }

}
