package com.product.service;

import com.product.common.PageResult;
import com.product.entity.MedicineOrder;
import com.product.entity.MedicineOrderItem;
import com.product.mapper.MedicineOrderMapper;
import com.product.mapper.MedicineOrderItemMapper;
import com.product.vo.MedicineOrderVO;
import com.product.vo.MedicineOrderItemVO;
import com.product.dto.MedicineOrderCreateDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 服务类
 * 
 * @author  
 * @date 2025-09-03 16:46:15
 */
@Service
public class MedicineOrderService {

    @Autowired
    private MedicineOrderMapper medicineorderMapper;
    
    @Autowired
    private MedicineOrderItemMapper medicineOrderItemMapper;
    
    @Autowired
    private ShoppingCartService shoppingCartService;

    /**
     * 根据ID查询
     */
    public MedicineOrder getById(Long id) {
        return medicineorderMapper.selectById(id);
    }
    
    /**
     * 根据ID查询VO（包含订单项目信息）
     */
    public MedicineOrderVO getVOById(Long id) {
        MedicineOrder order = medicineorderMapper.selectById(id);
        if (order == null) {
            return null;
        }
        
        MedicineOrderVO vo = new MedicineOrderVO(order);
        // 查询订单项目（包含药品图片信息）
        List<MedicineOrderItemVO> itemVOs = medicineOrderItemMapper.selectVOByOrderId(order.getId());
        vo.setItems(itemVOs);
        return vo;
    }

    /**
     * 分页查询
     */
    public PageResult<MedicineOrder> getPage(Integer page, Integer size, String receiverName, String receiverAddress, Integer status, Long userId) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件（除了userId）
        boolean hasSearchCondition = (receiverName != null && !receiverName.trim().isEmpty()) || (receiverAddress != null && !receiverAddress.trim().isEmpty()) || (status != null);

        List<MedicineOrder> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询（包含userId过滤）
            list = medicineorderMapper.selectByPageWithSearch(offset, size, receiverName, receiverAddress, status, userId);
            total = medicineorderMapper.countTotalWithSearch(receiverName, receiverAddress, status, userId);
        } else if (userId != null) {
            // 只按用户ID过滤
            list = medicineorderMapper.selectByPageWithUserId(offset, size, userId);
            total = medicineorderMapper.countTotalWithUserId(userId);
        } else {
            // 使用普通分页查询
            list = medicineorderMapper.selectByPage(offset, size);
            total = medicineorderMapper.countTotal();
        }

        return new PageResult<>(list, total.longValue(), page, size);
    }
    
    /**
     * 分页查询VO（包含订单项目信息）
     */
    public PageResult<MedicineOrderVO> getVOPage(Integer page, Integer size, String receiverName, String receiverAddress, Integer status, Long userId) {
        Integer offset = (page - 1) * size;
        // 检查是否有搜索条件（除了userId）
        boolean hasSearchCondition = (receiverName != null && !receiverName.trim().isEmpty()) || 
                                    (receiverAddress != null && !receiverAddress.trim().isEmpty()) ||
                                    (status != null);

        List<MedicineOrder> list;
        Integer total;

        if (hasSearchCondition) {
            // 使用带搜索条件的查询（包含userId过滤）
            list = medicineorderMapper.selectByPageWithSearch(offset, size, receiverName, receiverAddress, status, userId);
            total = medicineorderMapper.countTotalWithSearch(receiverName, receiverAddress, status, userId);
        } else if (userId != null) {
            // 只按用户ID过滤
            list = medicineorderMapper.selectByPageWithUserId(offset, size, userId);
            total = medicineorderMapper.countTotalWithUserId(userId);
        } else {
            // 使用普通分页查询
            list = medicineorderMapper.selectByPage(offset, size);
            total = medicineorderMapper.countTotal();
        }

        // 转换为VO对象并填充订单项目信息
        List<MedicineOrderVO> voList = list.stream().map(order -> {
            MedicineOrderVO vo = new MedicineOrderVO(order);
            // 查询订单项目（包含药品图片信息）
            List<MedicineOrderItemVO> itemVOs = medicineOrderItemMapper.selectVOByOrderId(order.getId());
            vo.setItems(itemVOs);
            return vo;
        }).collect(Collectors.toList());

        return new PageResult<>(voList, total.longValue(), page, size);
    }

    /**
     * 查询所有
     */
    public List<MedicineOrder> getList() {
        return medicineorderMapper.selectAll();
    }

    /**
     * 新增
     */
    public MedicineOrder add(MedicineOrder medicineorder) {
        // 设置默认用户ID（如果为空）
        if (medicineorder.getUserId() == null) {
            medicineorder.setUserId(1L); // 临时设置默认用户ID
        }
        medicineorderMapper.insert(medicineorder);
        return medicineorder;
    }

    /**
     * 创建订单（包含订单明细）
     */
    @Transactional
    public MedicineOrder createOrderWithItems(MedicineOrderCreateDTO createDTO) {
        // 1. 插入订单主表
        MedicineOrder order = createDTO.getOrder();
        order.setCreateTime(LocalDateTime.now());
        order.setPaymentTime(LocalDateTime.now());
        order.setUpdateTime(LocalDateTime.now());
        medicineorderMapper.insert(order);
        
        // 2. 插入订单明细
        if (createDTO.getItems() != null && !createDTO.getItems().isEmpty()) {
            for (MedicineOrderCreateDTO.MedicineOrderItemDTO itemDTO : createDTO.getItems()) {
                MedicineOrderItem item = new MedicineOrderItem();
                item.setOrderId(order.getId());
                item.setMedicineId(itemDTO.getMedicineId());
                item.setMedicineName(itemDTO.getMedicineName());
                item.setMedicineCode(itemDTO.getMedicineCode());
                item.setSpecification(itemDTO.getSpecification());
                item.setUnit(itemDTO.getUnit());
                item.setPrice(BigDecimal.valueOf(itemDTO.getPrice()));
                item.setQuantity(itemDTO.getQuantity());
                item.setTotalPrice(BigDecimal.valueOf(itemDTO.getTotalPrice()));
                item.setCreateTime(LocalDateTime.now());
                
                medicineOrderItemMapper.insert(item);
            }
        }
        
        // 3. 清理购物车中对应的商品
        if (createDTO.getItems() != null && !createDTO.getItems().isEmpty()) {
            for (MedicineOrderCreateDTO.MedicineOrderItemDTO itemDTO : createDTO.getItems()) {
                if (itemDTO.getCartItemId() != null) {
                    try {
                        shoppingCartService.delete(itemDTO.getCartItemId());
                    } catch (Exception e) {
                        // 购物车清理失败不影响订单创建，只记录日志
                        System.err.println("清理购物车商品失败，购物车ID: " + itemDTO.getCartItemId() + ", 错误: " + e.getMessage());
                    }
                }
            }
        }
        
        return order;
    }

    /**
     * 更新
     */
    public Integer update(MedicineOrder medicineorder) {
        // 先查询现有记录
        MedicineOrder existingOrder = medicineorderMapper.selectById(medicineorder.getId());
        if (existingOrder == null) {
            throw new RuntimeException("订单不存在");
        }
        
        // 只更新非null字段
        if (medicineorder.getStatus() != null) {
            existingOrder.setStatus(medicineorder.getStatus());
        }
        if (medicineorder.getOrderNo() != null) {
            existingOrder.setOrderNo(medicineorder.getOrderNo());
        }
        if (medicineorder.getReceiverName() != null) {
            existingOrder.setReceiverName(medicineorder.getReceiverName());
        }
        if (medicineorder.getReceiverPhone() != null) {
            existingOrder.setReceiverPhone(medicineorder.getReceiverPhone());
        }
        if (medicineorder.getReceiverAddress() != null) {
            existingOrder.setReceiverAddress(medicineorder.getReceiverAddress());
        }
        if (medicineorder.getTotalAmount() != null) {
            existingOrder.setTotalAmount(medicineorder.getTotalAmount());
        }
        if (medicineorder.getActualAmount() != null) {
            existingOrder.setActualAmount(medicineorder.getActualAmount());
        }
        if (medicineorder.getPaymentTime() != null) {
            existingOrder.setPaymentTime(medicineorder.getPaymentTime());
        }
        if (medicineorder.getShippingTime() != null) {
            existingOrder.setShippingTime(medicineorder.getShippingTime());
        }
        if (medicineorder.getDeliveryTime() != null) {
            existingOrder.setDeliveryTime(medicineorder.getDeliveryTime());
        }
        if (medicineorder.getCancelReason() != null) {
            existingOrder.setCancelReason(medicineorder.getCancelReason());
        }
        if (medicineorder.getRemark() != null) {
            existingOrder.setRemark(medicineorder.getRemark());
        }
        
        // 设置更新时间
        existingOrder.setUpdateTime(java.time.LocalDateTime.now());
        
        return medicineorderMapper.update(existingOrder);
    }

    /**
     * 删除
     */
    public void delete(Long id) {
        medicineorderMapper.deleteById(id);
    }

    /**
     * 发货 - 修改订单状态为已发货
     */
    public void ship(Long id) {
        MedicineOrder order = medicineorderMapper.selectById(id);
        if (order == null) {
            throw new RuntimeException("订单不存在");
        }
        if (order.getStatus() != 2) {
            throw new RuntimeException("只有待发货状态的订单才能发货");
        }
        order.setStatus(3);
        medicineorderMapper.update(order);
    }

}
