package com.product.generator.dto;

/**
 * 状态映射配置
 */
public class StatusMapping {
    
    private String fieldName;  // 字段名
    private String mappingConfig;  // 映射配置，格式：1-待支付,2-已支付,3-已取票
    
    public StatusMapping() {}
    
    public StatusMapping(String fieldName, String mappingConfig) {
        this.fieldName = fieldName;
        this.mappingConfig = mappingConfig;
    }
    
    public String getFieldName() {
        return fieldName;
    }
    
    public void setFieldName(String fieldName) {
        this.fieldName = fieldName;
    }
    
    public String getMappingConfig() {
        return mappingConfig;
    }
    
    public void setMappingConfig(String mappingConfig) {
        this.mappingConfig = mappingConfig;
    }
    
    @Override
    public String toString() {
        return "StatusMapping{" +
                "fieldName='" + fieldName + '\'' +
                ", mappingConfig='" + mappingConfig + '\'' +
                '}';
    }
}