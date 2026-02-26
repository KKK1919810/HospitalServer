package com.product.vo;

import com.product.entity.MedicineOrderItem;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 药品订单项目VO类
 * 
 * @author  
 * @date 2025-01-07
 */
public class MedicineOrderItemVO {

    /**
     * 明细ID
     */
    private Long id;

    /**
     * 订单ID
     */
    private Long orderId;

    /**
     * 药品ID
     */
    private Long medicineId;

    /**
     * 药品名称
     */
    private String name;

    /**
     * 药品编码
     */
    private String medicineCode;

    /**
     * 规格
     */
    private String specification;

    /**
     * 单位
     */
    private String unit;

    /**
     * 单价
     */
    private BigDecimal price;

    /**
     * 数量
     */
    private Integer quantity;

    /**
     * 小计
     */
    private BigDecimal totalPrice;

    /**
     * 药品图片
     */
    private String image;

    /**
     * 创建时间
     */
    private LocalDateTime createTime;

    public MedicineOrderItemVO() {}

    public MedicineOrderItemVO(MedicineOrderItem item) {
        this.id = item.getId();
        this.orderId = item.getOrderId();
        this.medicineId = item.getMedicineId();
        this.name = item.getMedicineName();
        this.medicineCode = item.getMedicineCode();
        this.specification = item.getSpecification();
        this.unit = item.getUnit();
        this.price = item.getPrice();
        this.quantity = item.getQuantity();
        this.totalPrice = item.getTotalPrice();
        this.createTime = item.getCreateTime();
        // 图片信息现在通过数据库查询获取
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public Long getMedicineId() {
        return medicineId;
    }

    public void setMedicineId(Long medicineId) {
        this.medicineId = medicineId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getMedicineCode() {
        return medicineCode;
    }

    public void setMedicineCode(String medicineCode) {
        this.medicineCode = medicineCode;
    }

    public String getSpecification() {
        return specification;
    }

    public void setSpecification(String specification) {
        this.specification = specification;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getTotalPrice() {
        return totalPrice;
    }

    public void setTotalPrice(BigDecimal totalPrice) {
        this.totalPrice = totalPrice;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public LocalDateTime getCreateTime() {
        return createTime;
    }

    public void setCreateTime(LocalDateTime createTime) {
        this.createTime = createTime;
    }
}