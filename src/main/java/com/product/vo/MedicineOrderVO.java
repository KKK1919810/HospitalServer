package com.product.vo;

import com.product.entity.MedicineOrder;
import com.product.entity.MedicineOrderItem;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * 药品订单VO类
 * 
 * @author  
 * @date 2025-01-07
 */
public class MedicineOrderVO {

    /**
     * 订单ID
     */
    private Long id;

    /**
     * 订单号
     */
    private String orderNo;

    /**
     * 用户ID
     */
    private Long userId;

    /**
     * 用户名称
     */
    private String userName;

    /**
     * 收货人姓名
     */
    private String receiverName;

    /**
     * 收货人电话
     */
    private String receiverPhone;

    /**
     * 收货地址
     */
    private String receiverAddress;

    /**
     * 订单总金额
     */
    private Double totalAmount;

    /**
     * 实付金额
     */
    private Double actualAmount;

    /**
     * 状态：1-待付款，2-待发货，3-待收货，4-已完成，5-已评价
     */
    private Integer status;

    /**
     * 状态文本
     */
    private String statusText;

    /**
     * 订单类型（固定为medicine）
     */
    private String type = "medicine";

    /**
     * 付款时间
     */
    private LocalDateTime paymentTime;

    /**
     * 发货时间
     */
    private LocalDateTime shippingTime;

    /**
     * 收货时间
     */
    private LocalDateTime deliveryTime;

    /**
     * 取消原因
     */
    private String cancelReason;

    /**
     * 备注
     */
    private String remark;

    /**
     * 创建时间
     */
    private LocalDateTime createTime;

    /**
     * 格式化的创建时间
     */
    private String createTimeFormatted;

    /**
     * 更新时间
     */
    private LocalDateTime updateTime;

    /**
     * 订单项目列表
     */
    private List<MedicineOrderItemVO> items;

    public MedicineOrderVO() {}

    public MedicineOrderVO(MedicineOrder order) {
        this.id = order.getId();
        this.orderNo = order.getOrderNo();
        this.userId = order.getUserId();
        this.userName = order.getUserName();
        this.receiverName = order.getReceiverName();
        this.receiverPhone = order.getReceiverPhone();
        this.receiverAddress = order.getReceiverAddress();
        this.totalAmount = order.getTotalAmount();
        this.actualAmount = order.getActualAmount();
        this.status = order.getStatus();
        this.statusText = getStatusText(order.getStatus());
        this.paymentTime = order.getPaymentTime();
        this.shippingTime = order.getShippingTime();
        this.deliveryTime = order.getDeliveryTime();
        this.cancelReason = order.getCancelReason();
        this.remark = order.getRemark();
        this.createTime = order.getCreateTime();
        this.updateTime = order.getUpdateTime();
        
        // 格式化创建时间
        if (this.createTime != null) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy/M/d下午H:mm:ss");
            this.createTimeFormatted = this.createTime.format(formatter);
        }
    }

    private String getStatusText(Integer status) {
        if (status == null) return "未知状态";
        switch (status) {
            case 1: return "待支付";
            case 2: return "待发货";
            case 3: return "待收货";
            case 4: return "已完成";
            case 5: return "已评价";
            default: return "未知状态";
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getOrderNo() {
        return orderNo;
    }

    public void setOrderNo(String orderNo) {
        this.orderNo = orderNo;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getReceiverName() {
        return receiverName;
    }

    public void setReceiverName(String receiverName) {
        this.receiverName = receiverName;
    }

    public String getReceiverPhone() {
        return receiverPhone;
    }

    public void setReceiverPhone(String receiverPhone) {
        this.receiverPhone = receiverPhone;
    }

    public String getReceiverAddress() {
        return receiverAddress;
    }

    public void setReceiverAddress(String receiverAddress) {
        this.receiverAddress = receiverAddress;
    }

    public Double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(Double totalAmount) {
        this.totalAmount = totalAmount;
    }

    public Double getActualAmount() {
        return actualAmount;
    }

    public void setActualAmount(Double actualAmount) {
        this.actualAmount = actualAmount;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
        this.statusText = getStatusText(status);
    }

    public String getStatusText() {
        return statusText;
    }

    public void setStatusText(String statusText) {
        this.statusText = statusText;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public LocalDateTime getPaymentTime() {
        return paymentTime;
    }

    public void setPaymentTime(LocalDateTime paymentTime) {
        this.paymentTime = paymentTime;
    }

    public LocalDateTime getShippingTime() {
        return shippingTime;
    }

    public void setShippingTime(LocalDateTime shippingTime) {
        this.shippingTime = shippingTime;
    }

    public LocalDateTime getDeliveryTime() {
        return deliveryTime;
    }

    public void setDeliveryTime(LocalDateTime deliveryTime) {
        this.deliveryTime = deliveryTime;
    }

    public String getCancelReason() {
        return cancelReason;
    }

    public void setCancelReason(String cancelReason) {
        this.cancelReason = cancelReason;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public LocalDateTime getCreateTime() {
        return createTime;
    }

    public void setCreateTime(LocalDateTime createTime) {
        this.createTime = createTime;
        // 重新格式化时间
        if (createTime != null) {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy/M/d下午H:mm:ss");
            this.createTimeFormatted = createTime.format(formatter);
        }
    }

    public String getCreateTimeFormatted() {
        return createTimeFormatted;
    }

    public void setCreateTimeFormatted(String createTimeFormatted) {
        this.createTimeFormatted = createTimeFormatted;
    }

    public LocalDateTime getUpdateTime() {
        return updateTime;
    }

    public void setUpdateTime(LocalDateTime updateTime) {
        this.updateTime = updateTime;
    }

    public List<MedicineOrderItemVO> getItems() {
        return items;
    }

    public void setItems(List<MedicineOrderItemVO> items) {
        this.items = items;
    }
}