package com.product.generator.dto;

import java.util.List;

/**
 * 代码生成器请求参数
 */
public class CodeGeneratorRequest {
    
    private String tableName;
    private String tableComment;
    private String className;
    private String packageName;
    private String moduleName;
    private String author;
    
    // 生成选项
    private boolean generateEntity = true;
    private boolean generateMapper = true;
    private boolean generateMapperXml = true;
    private boolean generateService = true;
    private boolean generateController = true;
    private boolean generateVue = true;
    
    // 字段选择配置
    private List<String> selectedSearchFields;
    private List<String> selectedDisplayFields;
    private List<String> selectedImageFields;
    private List<StatusMapping> statusMappings;
    
    public CodeGeneratorRequest() {}
    
    public String getTableName() {
        return tableName;
    }
    
    public void setTableName(String tableName) {
        this.tableName = tableName;
    }
    
    public String getTableComment() {
        return tableComment;
    }
    
    public void setTableComment(String tableComment) {
        this.tableComment = tableComment;
    }
    
    public String getClassName() {
        return className;
    }
    
    public void setClassName(String className) {
        this.className = className;
    }
    
    public String getPackageName() {
        return packageName;
    }
    
    public void setPackageName(String packageName) {
        this.packageName = packageName;
    }
    
    public String getModuleName() {
        return moduleName;
    }
    
    public void setModuleName(String moduleName) {
        this.moduleName = moduleName;
    }
    
    public String getAuthor() {
        return author;
    }
    
    public void setAuthor(String author) {
        this.author = author;
    }
    
    public boolean isGenerateEntity() {
        return generateEntity;
    }
    
    public void setGenerateEntity(boolean generateEntity) {
        this.generateEntity = generateEntity;
    }
    
    public boolean isGenerateMapper() {
        return generateMapper;
    }
    
    public void setGenerateMapper(boolean generateMapper) {
        this.generateMapper = generateMapper;
    }
    
    public boolean isGenerateMapperXml() {
        return generateMapperXml;
    }
    
    public void setGenerateMapperXml(boolean generateMapperXml) {
        this.generateMapperXml = generateMapperXml;
    }
    
    public boolean isGenerateService() {
        return generateService;
    }
    
    public void setGenerateService(boolean generateService) {
        this.generateService = generateService;
    }
    
    public boolean isGenerateController() {
        return generateController;
    }
    
    public void setGenerateController(boolean generateController) {
        this.generateController = generateController;
    }
    
    public boolean isGenerateVue() {
        return generateVue;
    }
    
    public void setGenerateVue(boolean generateVue) {
        this.generateVue = generateVue;
    }
    
    public List<String> getSelectedSearchFields() {
        return selectedSearchFields;
    }
    
    public void setSelectedSearchFields(List<String> selectedSearchFields) {
        this.selectedSearchFields = selectedSearchFields;
    }
    
    public List<String> getSelectedDisplayFields() {
        return selectedDisplayFields;
    }
    
    public void setSelectedDisplayFields(List<String> selectedDisplayFields) {
        this.selectedDisplayFields = selectedDisplayFields;
    }
    
    public List<String> getSelectedImageFields() {
        return selectedImageFields;
    }
    
    public void setSelectedImageFields(List<String> selectedImageFields) {
        this.selectedImageFields = selectedImageFields;
    }
    
    public List<StatusMapping> getStatusMappings() {
        return statusMappings;
    }
    
    public void setStatusMappings(List<StatusMapping> statusMappings) {
        this.statusMappings = statusMappings;
    }
}