package com.product.dto;

import com.product.entity.MedicineOrder;
import java.util.List;

/**
 * 药品订单创建DTO
 * 
 * @author  
 * @date 2025-01-07
 */
public class MedicineOrderCreateDTO {

    /**
     * 订单信息
     */
    private MedicineOrder order;

    /**
     * 订单明细列表
     */
    private List<MedicineOrderItemDTO> items;

    public MedicineOrderCreateDTO() {}

    public MedicineOrder getOrder() {
        return order;
    }

    public void setOrder(MedicineOrder order) {
        this.order = order;
    }

    public List<MedicineOrderItemDTO> getItems() {
        return items;
    }

    public void setItems(List<MedicineOrderItemDTO> items) {
        this.items = items;
    }

    /**
     * 订单明细DTO
     */
    public static class MedicineOrderItemDTO {
        private Long medicineId;
        private String medicineName;
        private String medicineCode;
        private String specification;
        private String unit;
        private Double price;
        private Integer quantity;
        private Double totalPrice;
        private Long cartItemId; // 购物车商品ID，用于订单创建后清理购物车

        public MedicineOrderItemDTO() {}

        public Long getMedicineId() {
            return medicineId;
        }

        public void setMedicineId(Long medicineId) {
            this.medicineId = medicineId;
        }

        public String getMedicineName() {
            return medicineName;
        }

        public void setMedicineName(String medicineName) {
            this.medicineName = medicineName;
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

        public Double getPrice() {
            return price;
        }

        public void setPrice(Double price) {
            this.price = price;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }

        public Double getTotalPrice() {
            return totalPrice;
        }

        public void setTotalPrice(Double totalPrice) {
            this.totalPrice = totalPrice;
        }

        public Long getCartItemId() {
            return cartItemId;
        }

        public void setCartItemId(Long cartItemId) {
            this.cartItemId = cartItemId;
        }
    }
}