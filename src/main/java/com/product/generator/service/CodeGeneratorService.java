package com.product.generator.service;

import com.product.generator.dto.CodeGeneratorRequest;
import com.product.generator.dto.TableInfo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.*;
import java.util.*;
import java.util.stream.Collectors;
import java.io.*;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

/**
 * 代码生成器服务
 */
@Service
public class CodeGeneratorService {
    
    @Autowired
    private DataSource dataSource;
    
    private static final String BASE_PACKAGE = "com.product";
    private static final String AUTHOR = " ";
    
    /**
     * 获取数据库表信息
     */
    public List<TableInfo> getTableList() throws SQLException {
        List<TableInfo> tables = new ArrayList<>();
        
        try (Connection conn = dataSource.getConnection()) {
            DatabaseMetaData metaData = conn.getMetaData();
            String catalog = conn.getCatalog();
            
            try (ResultSet rs = metaData.getTables(catalog, null, "%", new String[]{"TABLE"})) {
                while (rs.next()) {
                    TableInfo table = new TableInfo();
                    table.setTableName(rs.getString("TABLE_NAME"));
                    table.setTableComment(rs.getString("REMARKS"));
                    
                    // 获取列信息
                    table.setColumns(getColumnInfo(metaData, catalog, table.getTableName()));
                    tables.add(table);
                }
            }
        }
        
        return tables;
    }
    
    /**
     * 获取表的列信息
     */
    private List<TableInfo.ColumnInfo> getColumnInfo(DatabaseMetaData metaData, String catalog, String tableName) throws SQLException {
        List<TableInfo.ColumnInfo> columns = new ArrayList<>();
        
        try (ResultSet rs = metaData.getColumns(catalog, null, tableName, "%")) {
            while (rs.next()) {
                TableInfo.ColumnInfo column = new TableInfo.ColumnInfo();
                column.setColumnName(rs.getString("COLUMN_NAME"));
                column.setDataType(rs.getString("TYPE_NAME"));
                column.setColumnSize(rs.getInt("COLUMN_SIZE"));
                column.setNullable(rs.getInt("NULLABLE") == DatabaseMetaData.columnNullable);
                column.setColumnComment(rs.getString("REMARKS"));
                column.setDefaultValue(rs.getString("COLUMN_DEF"));
                
                // 检查是否为主键
                column.setPrimaryKey(isPrimaryKey(metaData, catalog, tableName, column.getColumnName()));
                
                columns.add(column);
            }
        }
        
        return columns;
    }
    
    /**
     * 检查是否为主键
     */
    private boolean isPrimaryKey(DatabaseMetaData metaData, String catalog, String tableName, String columnName) throws SQLException {
        try (ResultSet rs = metaData.getPrimaryKeys(catalog, null, tableName)) {
            while (rs.next()) {
                if (columnName.equals(rs.getString("COLUMN_NAME"))) {
                    return true;
                }
            }
        }
        return false;
    }
    
    /**
     * 生成代码
     */
    public void generateCode(CodeGeneratorRequest request) throws Exception {
        TableInfo table = getTableInfo(request.getTableName());
        if (table == null) {
            throw new RuntimeException("表不存在: " + request.getTableName());
        }
        
        String className = toCamelCase(table.getTableName(), true);
        String packageName = BASE_PACKAGE;
        
        // 生成Entity
        if (request.isGenerateEntity()) {
            generateEntity(table, className, packageName);
        }
        
        // 生成Mapper接口
        if (request.isGenerateMapper()) {
            generateMapper(table, className, packageName);
        }
        
        // 生成Mapper XML
        if (request.isGenerateMapperXml()) {
            generateMapperXml(table, className, packageName);
        }
        
        // 生成Controller
        if (request.isGenerateController()) {
            generateController(table, className, packageName);
        }
        
        // 生成Service
        if (request.isGenerateService()) {
            generateService(table, className, packageName);
        }
        
        // 生成前端页面
        if (request.isGenerateVue()) {
            generateVuePage(table, className, request.getSelectedSearchFields(), request.getSelectedDisplayFields(), request.getSelectedImageFields(), request.getStatusMappings());
            generateApiFile(table, className);
        }
    }
    
    /**
     * 获取单个表信息
     */
    public TableInfo getTableInfo(String tableName) throws SQLException {
        try (Connection conn = dataSource.getConnection()) {
            DatabaseMetaData metaData = conn.getMetaData();
            String catalog = conn.getCatalog();
            
            try (ResultSet rs = metaData.getTables(catalog, null, tableName, new String[]{"TABLE"})) {
                if (rs.next()) {
                    TableInfo table = new TableInfo();
                    table.setTableName(rs.getString("TABLE_NAME"));
                    table.setTableComment(rs.getString("REMARKS"));
                    table.setColumns(getColumnInfo(metaData, catalog, tableName));
                    return table;
                }
            }
        }
        return null;
    }
    
    /**
     * 转换为驼峰命名
     */
    private String toCamelCase(String str, boolean firstUpper) {
        if (str == null || str.isEmpty()) {
            return str;
        }
        
        StringBuilder result = new StringBuilder();
        boolean nextUpper = firstUpper;
        
        for (char c : str.toCharArray()) {
            if (c == '_') {
                nextUpper = true;
            } else {
                if (nextUpper) {
                    result.append(Character.toUpperCase(c));
                    nextUpper = false;
                } else {
                    result.append(Character.toLowerCase(c));
                }
            }
        }
        
        return result.toString();
    }
    
    /**
     * 数据库类型转Java类型
     */
    private String getJavaType(String dbType) {
        dbType = dbType.toUpperCase();
        switch (dbType) {
            case "INT":
            case "INTEGER":
            case "TINYINT":
            case "SMALLINT":
            case "MEDIUMINT":
                return "Integer";
            case "BIGINT":
                return "Long";
            case "FLOAT":
                return "Float";
            case "DOUBLE":
            case "DECIMAL":
            case "NUMERIC":
                return "Double";
            case "CHAR":
            case "VARCHAR":
            case "TEXT":
            case "LONGTEXT":
            case "MEDIUMTEXT":
            case "TINYTEXT":
                return "String";
            case "DATE":
                return "LocalDate";
            case "TIME":
                return "LocalTime";
            case "DATETIME":
            case "TIMESTAMP":
                return "LocalDateTime";
            case "BOOLEAN":
            case "BIT":
                return "Boolean";
            default:
                return "String";
        }
    }
    
    /**
     * 获取需要导入的包
     */
    private Set<String> getImports(TableInfo table) {
        Set<String> imports = new HashSet<>();
        
        for (TableInfo.ColumnInfo column : table.getColumns()) {
            String javaType = getJavaType(column.getDataType());
            switch (javaType) {
                case "LocalDate":
                    imports.add("java.time.LocalDate");
                    break;
                case "LocalTime":
                    imports.add("java.time.LocalTime");
                    break;
                case "LocalDateTime":
                    imports.add("java.time.LocalDateTime");
                    break;
            }
        }
        
        return imports;
    }
    
    /**
     * 生成Entity类
     */
    private void generateEntity(TableInfo table, String className, String packageName) throws IOException {
        StringBuilder content = new StringBuilder();
        
        // 包声明
        content.append("package ").append(packageName).append(".entity;\n\n");
        
        // 导入包
        Set<String> imports = getImports(table);
        for (String importStr : imports) {
            content.append("import ").append(importStr).append(";\n");
        }
        if (!imports.isEmpty()) {
            content.append("\n");
        }
        
        // 类注释
        content.append("/**\n");
        content.append(" * ").append(table.getTableComment() != null ? table.getTableComment() : className).append("实体类\n");
        content.append(" * \n");
        content.append(" * @author ").append(AUTHOR).append("\n");
        content.append(" * @date ").append(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))).append("\n");
        content.append(" */\n");
        
        // 类声明
        content.append("public class ").append(className).append(" {\n\n");
        
        // 字段声明
        for (TableInfo.ColumnInfo column : table.getColumns()) {
            if (column.getColumnComment() != null && !column.getColumnComment().isEmpty()) {
                content.append("    /**\n");
                content.append("     * ").append(column.getColumnComment()).append("\n");
                content.append("     */\n");
            }
            content.append("    private ").append(column.getJavaType()).append(" ").append(column.getJavaFieldName()).append(";\n\n");
        }
        
        // 无参构造函数
        content.append("    public ").append(className).append("() {}\n\n");
        
        // Getter和Setter方法
        for (TableInfo.ColumnInfo column : table.getColumns()) {
            String fieldName = column.getJavaFieldName();
            String methodName = fieldName.substring(0, 1).toUpperCase() + fieldName.substring(1);
            String javaType = column.getJavaType();
            
            // Getter方法
            content.append("    public ").append(javaType).append(" get").append(methodName).append("() {\n");
            content.append("        return ").append(fieldName).append(";\n");
            content.append("    }\n\n");
            
            // Setter方法
            content.append("    public void set").append(methodName).append("(").append(javaType).append(" ").append(fieldName).append(") {\n");
            content.append("        this.").append(fieldName).append(" = ").append(fieldName).append(";\n");
            content.append("    }\n\n");
        }
        
        content.append("}\n");
        
        // 写入文件
        String filePath = "src/main/java/" + packageName.replace(".", "/") + "/entity/" + className + ".java";
        writeToFile(filePath, content.toString());
    }
    
    /**
     * 生成Mapper接口
     */
    private void generateMapper(TableInfo table, String className, String packageName) throws IOException {
        StringBuilder content = new StringBuilder();
        
        // 包声明
        content.append("package ").append(packageName).append(".mapper;\n\n");
        
        // 导入包
        content.append("import ").append(packageName).append(".entity.").append(className).append(";\n");
        content.append("import org.apache.ibatis.annotations.Mapper;\n");
        content.append("import org.apache.ibatis.annotations.Param;\n\n");
        content.append("import java.util.List;\n\n");
        
        // 类注释
        content.append("/**\n");
        content.append(" * ").append(table.getTableComment() != null ? table.getTableComment() : className).append("Mapper接口\n");
        content.append(" * \n");
        content.append(" * @author ").append(AUTHOR).append("\n");
        content.append(" * @date ").append(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))).append("\n");
        content.append(" */\n");
        
        // 接口声明
        content.append("@Mapper\n");
        content.append("public interface ").append(className).append("Mapper {\n\n");
        
        // 获取主键字段
        TableInfo.ColumnInfo primaryKey = table.getColumns().stream()
                .filter(TableInfo.ColumnInfo::isPrimaryKey)
                .findFirst().orElse(null);
        
        if (primaryKey != null) {
            String pkType = primaryKey.getJavaType();
            String pkField = primaryKey.getJavaFieldName();
            
            // 根据ID查询
            content.append("    /**\n");
            content.append("     * 根据ID查询").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
            content.append("     */\n");
            content.append("    ").append(className).append(" selectById(@Param(\"id\") ").append(pkType).append(" id);\n\n");
        }
        
        // 查询所有
        content.append("    /**\n");
        content.append("     * 查询所有").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    List<").append(className).append("> selectAll();\n\n");
        
        // 分页查询
        content.append("    /**\n");
        content.append("     * 分页查询").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    List<").append(className).append("> selectByPage(@Param(\"offset\") Integer offset, @Param(\"limit\") Integer limit);\n\n");
        
        // 统计总数
        content.append("    /**\n");
        content.append("     * 统计总数\n");
        content.append("     */\n");
        content.append("    Integer countTotal();\n\n");
        
        // 插入
        content.append("    /**\n");
        content.append("     * 插入").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    Integer insert(").append(className).append(" ").append(toCamelCase(className, false)).append(");\n\n");
        
        // 更新
        content.append("    /**\n");
        content.append("     * 更新").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    Integer update(").append(className).append(" ").append(toCamelCase(className, false)).append(");\n\n");
        
        if (primaryKey != null) {
            String pkType = primaryKey.getJavaType();
            
            // 根据ID删除
            content.append("    /**\n");
            content.append("     * 根据ID删除").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
            content.append("     */\n");
            content.append("    Integer deleteById(@Param(\"id\") ").append(pkType).append(" id);\n\n");
        }
        
        // 检查是否有username字段，如果有则添加根据用户名查询的方法
        boolean hasUsername = table.getColumns().stream()
                .anyMatch(col -> "username".equals(col.getColumnName()));
        if (hasUsername) {
            content.append("    /**\n");
            content.append("     * 根据用户名查询\n");
            content.append("     */\n");
            content.append("    ").append(className).append(" selectByUsername(@Param(\"username\") String username);\n\n");
        }
        
        // 添加带搜索条件的分页查询方法
        content.append("    /**\n");
        content.append("     * 分页查询（带搜索条件）\n");
        content.append("     */\n");
        content.append("    List<").append(className).append("> selectByPageWithSearch(@Param(\"offset\") Integer offset, \n");
        content.append("                                          @Param(\"limit\") Integer limit");
        
        // 为搜索字段添加参数
        List<TableInfo.ColumnInfo> searchFields = getSearchFields(table);
        for (TableInfo.ColumnInfo field : searchFields) {
            content.append(",\n                                          @Param(\"").append(field.getJavaFieldName()).append("\") String ").append(field.getJavaFieldName());
        }
        content.append(");\n\n");
        
        // 添加带搜索条件的统计方法
        content.append("    /**\n");
        content.append("     * 统计总数（带搜索条件）\n");
        content.append("     */\n");
        content.append("    Integer countTotalWithSearch(");
        for (int i = 0; i < searchFields.size(); i++) {
            if (i > 0) content.append(",\n                                 ");
            TableInfo.ColumnInfo field = searchFields.get(i);
            content.append("@Param(\"").append(field.getJavaFieldName()).append("\") String ").append(field.getJavaFieldName());
        }
        content.append(");\n\n");
        
        content.append("}\n");
        
        // 写入文件
        String filePath = "src/main/java/" + packageName.replace(".", "/") + "/mapper/" + className + "Mapper.java";
        writeToFile(filePath, content.toString());
    }
    
    /**
     * 生成Mapper XML
     */
    private void generateMapperXml(TableInfo table, String className, String packageName) throws IOException {
        StringBuilder content = new StringBuilder();
        
        // XML声明
        content.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        content.append("<!DOCTYPE mapper PUBLIC \"-//mybatis.org//DTD Mapper 3.0//EN\" \"http://mybatis.org/dtd/mybatis-3-mapper.dtd\">\n");
        content.append("<mapper namespace=\"").append(packageName).append(".mapper.").append(className).append("Mapper\">\n\n");
        
        // ResultMap
        content.append("    <resultMap id=\"BaseResultMap\" type=\"").append(packageName).append(".entity.").append(className).append("\">\n");
        for (TableInfo.ColumnInfo column : table.getColumns()) {
            if (column.isPrimaryKey()) {
                content.append("        <id column=\"").append(column.getColumnName()).append("\" property=\"").append(column.getJavaFieldName()).append("\" jdbcType=\"").append(column.getJdbcType()).append("\"/>\n");
            } else {
                content.append("        <result column=\"").append(column.getColumnName()).append("\" property=\"").append(column.getJavaFieldName()).append("\" jdbcType=\"").append(column.getJdbcType()).append("\"/>\n");
            }
        }
        content.append("    </resultMap>\n\n");
        
        // Base_Column_List
        content.append("    <sql id=\"Base_Column_List\">\n");
        content.append("        ");
        for (int i = 0; i < table.getColumns().size(); i++) {
            if (i > 0) content.append(", ");
            content.append(table.getColumns().get(i).getColumnName());
        }
        content.append("\n    </sql>\n\n");
        
        // 获取主键字段
        TableInfo.ColumnInfo primaryKey = table.getColumns().stream()
                .filter(TableInfo.ColumnInfo::isPrimaryKey)
                .findFirst().orElse(null);
        
        if (primaryKey != null) {
            // selectById
            content.append("    <select id=\"selectById\" parameterType=\"").append(primaryKey.getJavaType().toLowerCase()).append("\" resultMap=\"BaseResultMap\">\n");
            content.append("        SELECT <include refid=\"Base_Column_List\"/>\n");
            content.append("        FROM ").append(table.getTableName()).append("\n");
            content.append("        WHERE ").append(primaryKey.getColumnName()).append(" = #{id}\n");
            content.append("    </select>\n\n");
        }
        
        // selectAll
        content.append("    <select id=\"selectAll\" resultMap=\"BaseResultMap\">\n");
        content.append("        SELECT <include refid=\"Base_Column_List\"/>\n");
        content.append("        FROM ").append(table.getTableName()).append("\n");
        if (primaryKey != null) {
            content.append("        ORDER BY ").append(primaryKey.getColumnName()).append(" DESC\n");
        }
        content.append("    </select>\n\n");
        
        // selectByPage
        content.append("    <select id=\"selectByPage\" resultMap=\"BaseResultMap\">\n");
        content.append("        SELECT <include refid=\"Base_Column_List\"/>\n");
        content.append("        FROM ").append(table.getTableName()).append("\n");
        if (primaryKey != null) {
            content.append("        ORDER BY ").append(primaryKey.getColumnName()).append(" DESC\n");
        }
        content.append("        LIMIT #{offset}, #{limit}\n");
        content.append("    </select>\n\n");
        
        // countTotal
        content.append("    <select id=\"countTotal\" resultType=\"integer\">\n");
        content.append("        SELECT COUNT(*)\n");
        content.append("        FROM ").append(table.getTableName()).append("\n");
        content.append("    </select>\n\n");
        
        // insert
        content.append("    <insert id=\"insert\" parameterType=\"").append(packageName).append(".entity.").append(className).append("\">\n");
        if (primaryKey != null && "Integer".equals(primaryKey.getJavaType())) {
            content.append("        <selectKey keyProperty=\"").append(primaryKey.getJavaFieldName()).append("\" order=\"AFTER\" resultType=\"java.lang.Integer\">\n");
            content.append("            SELECT LAST_INSERT_ID()\n");
            content.append("        </selectKey>\n");
        }
        content.append("        INSERT INTO ").append(table.getTableName()).append("\n");
        content.append("        (");
        
        // 插入字段（排除自增主键）
        List<TableInfo.ColumnInfo> insertColumns = table.getColumns().stream()
                .filter(col -> !col.isPrimaryKey() || !"Integer".equals(col.getJavaType()))
                .toList();
        
        for (int i = 0; i < insertColumns.size(); i++) {
            if (i > 0) content.append(", ");
            content.append(insertColumns.get(i).getColumnName());
        }
        content.append(")\n        VALUES (");
        
        for (int i = 0; i < insertColumns.size(); i++) {
            if (i > 0) content.append(", ");
            content.append("#{").append(insertColumns.get(i).getJavaFieldName()).append(",jdbcType=").append(insertColumns.get(i).getJdbcType()).append("}");
        }
        content.append(")\n    </insert>\n\n");
        
        // update
        content.append("    <update id=\"update\" parameterType=\"").append(packageName).append(".entity.").append(className).append("\">\n");
        content.append("        UPDATE ").append(table.getTableName()).append("\n");
        content.append("        SET\n");
        
        List<TableInfo.ColumnInfo> updateColumns = table.getColumns().stream()
                .filter(col -> !col.isPrimaryKey())
                .toList();
        
        for (int i = 0; i < updateColumns.size(); i++) {
            TableInfo.ColumnInfo column = updateColumns.get(i);
            content.append("            ").append(column.getColumnName()).append(" = #{").append(column.getJavaFieldName()).append(",jdbcType=").append(column.getJdbcType()).append("}");
            if (i < updateColumns.size() - 1) content.append(",");
            content.append("\n");
        }
        
        if (primaryKey != null) {
            content.append("        WHERE ").append(primaryKey.getColumnName()).append(" = #{").append(primaryKey.getJavaFieldName()).append("}\n");
        }
        content.append("    </update>\n\n");
        
        if (primaryKey != null) {
            // deleteById
            content.append("    <delete id=\"deleteById\" parameterType=\"").append(primaryKey.getJavaType().toLowerCase()).append("\">\n");
            content.append("        DELETE FROM ").append(table.getTableName()).append("\n");
            content.append("        WHERE ").append(primaryKey.getColumnName()).append(" = #{id}\n");
            content.append("    </delete>\n\n");
        }
        
        // 检查是否有username字段，如果有则添加根据用户名查询的SQL
        boolean hasUsername = table.getColumns().stream()
                .anyMatch(col -> "username".equals(col.getColumnName()));
        if (hasUsername) {
            content.append("    <select id=\"selectByUsername\" parameterType=\"string\" resultMap=\"BaseResultMap\">\n");
            content.append("        SELECT <include refid=\"Base_Column_List\"/>\n");
            content.append("        FROM ").append(table.getTableName()).append("\n");
            content.append("        WHERE username = #{username}\n");
            content.append("    </select>\n\n");
        }
        
        // 添加带搜索条件的分页查询SQL
        List<TableInfo.ColumnInfo> searchFields = getSearchFields(table);
        if (!searchFields.isEmpty()) {
            content.append("    <select id=\"selectByPageWithSearch\" resultMap=\"BaseResultMap\">\n");
            content.append("        SELECT <include refid=\"Base_Column_List\"/>\n");
            content.append("        FROM ").append(table.getTableName()).append("\n");
            content.append("        <where>\n");
            for (TableInfo.ColumnInfo field : searchFields) {
                content.append("            <if test=\"").append(field.getJavaFieldName()).append(" != null and ").append(field.getJavaFieldName()).append(" != ''\">\n");
                content.append("                AND ").append(field.getColumnName()).append(" LIKE CONCAT('%', #{").append(field.getJavaFieldName()).append("}, '%')\n");
                content.append("            </if>\n");
            }
            content.append("        </where>\n");
            if (primaryKey != null) {
                content.append("        ORDER BY ").append(primaryKey.getColumnName()).append(" DESC\n");
            }
            content.append("        LIMIT #{offset}, #{limit}\n");
            content.append("    </select>\n\n");
            
            // 添加带搜索条件的统计SQL
            content.append("    <select id=\"countTotalWithSearch\" resultType=\"integer\">\n");
            content.append("        SELECT COUNT(*)\n");
            content.append("        FROM ").append(table.getTableName()).append("\n");
            content.append("        <where>\n");
            for (TableInfo.ColumnInfo field : searchFields) {
                content.append("            <if test=\"").append(field.getJavaFieldName()).append(" != null and ").append(field.getJavaFieldName()).append(" != ''\">\n");
                content.append("                AND ").append(field.getColumnName()).append(" LIKE CONCAT('%', #{").append(field.getJavaFieldName()).append("}, '%')\n");
                content.append("            </if>\n");
            }
            content.append("        </where>\n");
            content.append("    </select>\n\n");
        }
        
        content.append("</mapper>\n");
        
        // 写入文件
        String filePath = "src/main/resources/mapper/" + className + "Mapper.xml";
        writeToFile(filePath, content.toString());
    }
    
    /**
     * 生成Controller
     */
    private void generateController(TableInfo table, String className, String packageName) throws IOException {
        StringBuilder content = new StringBuilder();
        
        // 包声明
        content.append("package ").append(packageName).append(".controller;\n\n");
        
        // 导入包
        content.append("import ").append(packageName).append(".common.Result;\n");
        content.append("import ").append(packageName).append(".common.PageResult;\n");
        content.append("import ").append(packageName).append(".entity.").append(className).append(";\n");
        content.append("import ").append(packageName).append(".service.").append(className).append("Service;\n");
        content.append("import org.springframework.beans.factory.annotation.Autowired;\n");
        content.append("import org.springframework.web.bind.annotation.*;\n\n");
        content.append("import java.util.List;\n\n");
        
        // 类注释
        content.append("/**\n");
        content.append(" * ").append(table.getTableComment() != null ? table.getTableComment() : className).append("控制器\n");
        content.append(" * \n");
        content.append(" * @author ").append(AUTHOR).append("\n");
        content.append(" * @date ").append(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))).append("\n");
        content.append(" */\n");
        
        // 类声明
        content.append("@RestController\n");
        content.append("@RequestMapping(\"/").append(toCamelCase(table.getTableName(), false)).append("\")\n");
        content.append("public class ").append(className).append("Controller {\n\n");
        
        // 注入Service
        content.append("    @Autowired\n");
        content.append("    private ").append(className).append("Service ").append(toCamelCase(className, false)).append("Service;\n\n");
        
        // 获取主键字段
        TableInfo.ColumnInfo primaryKey = table.getColumns().stream()
                .filter(TableInfo.ColumnInfo::isPrimaryKey)
                .findFirst().orElse(null);
        
        if (primaryKey != null) {
            String pkType = primaryKey.getJavaType();
            
            // 根据ID查询
            content.append("    /**\n");
            content.append("     * 根据ID查询").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
            content.append("     */\n");
            content.append("    @GetMapping(\"/{id}\")\n");
            content.append("    public Result<").append(className).append("> getById(@PathVariable ").append(pkType).append(" id) {\n");
            content.append("        ").append(className).append(" result = ").append(toCamelCase(className, false)).append("Service.getById(id);\n");
            content.append("        return Result.success(result);\n");
            content.append("    }\n\n");
        }
        
        // 分页查询（带搜索条件）
        content.append("    /**\n");
        content.append("     * 分页查询").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    @GetMapping(\"/page\")\n");
        content.append("    public Result<PageResult<").append(className).append(">> getPage(@RequestParam(defaultValue = \"1\") Integer page,\n");
        content.append("                                                     @RequestParam(defaultValue = \"10\") Integer size");
        
        // 为搜索字段添加请求参数
        List<TableInfo.ColumnInfo> searchFields = getSearchFields(table);
        for (TableInfo.ColumnInfo field : searchFields) {
            content.append(",\n                                                     @RequestParam(required = false) String ").append(field.getJavaFieldName());
        }
        content.append(") {\n");
        
        content.append("        PageResult<").append(className).append("> result = ").append(toCamelCase(className, false)).append("Service.getPage(page, size");
        for (TableInfo.ColumnInfo field : searchFields) {
            content.append(", ").append(field.getJavaFieldName());
        }
        content.append(");\n");
        content.append("        return Result.success(result);\n");
        content.append("    }\n\n");
        
        // 查询所有
        content.append("    /**\n");
        content.append("     * 查询所有").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    @GetMapping(\"/list\")\n");
        content.append("    public Result<List<").append(className).append(">> getList() {\n");
        content.append("        List<").append(className).append("> result = ").append(toCamelCase(className, false)).append("Service.getList();\n");
        content.append("        return Result.success(result);\n");
        content.append("    }\n\n");
        
        // 新增
        content.append("    /**\n");
        content.append("     * 新增").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    @PostMapping\n");
        content.append("    public Result<String> add(@RequestBody ").append(className).append(" ").append(toCamelCase(className, false)).append(") {\n");
        content.append("        ").append(toCamelCase(className, false)).append("Service.add(").append(toCamelCase(className, false)).append(");\n");
        content.append("        return Result.success(\"新增成功\");\n");
        content.append("    }\n\n");
        
        // 更新
        content.append("    /**\n");
        content.append("     * 更新").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    @PutMapping\n");
        content.append("    public Result<String> update(@RequestBody ").append(className).append(" ").append(toCamelCase(className, false)).append(") {\n");
        content.append("        ").append(toCamelCase(className, false)).append("Service.update(").append(toCamelCase(className, false)).append(");\n");
        content.append("        return Result.success(\"更新成功\");\n");
        content.append("    }\n\n");
        
        if (primaryKey != null) {
            String pkType = primaryKey.getJavaType();
            
            // 删除
            content.append("    /**\n");
            content.append("     * 删除").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
            content.append("     */\n");
            content.append("    @DeleteMapping(\"/{id}\")\n");
            content.append("    public Result<String> delete(@PathVariable ").append(pkType).append(" id) {\n");
            content.append("        ").append(toCamelCase(className, false)).append("Service.delete(id);\n");
            content.append("        return Result.success(\"删除成功\");\n");
            content.append("    }\n\n");
        }
        
        content.append("}\n");
        
        // 写入文件
        String filePath = "src/main/java/" + packageName.replace(".", "/") + "/controller/" + className + "Controller.java";
        writeToFile(filePath, content.toString());
    }
    
    /**
     * 生成Service
     */
    private void generateService(TableInfo table, String className, String packageName) throws IOException {
        StringBuilder content = new StringBuilder();
        
        // 包声明
        content.append("package ").append(packageName).append(".service;\n\n");
        
        // 导入包
        content.append("import ").append(packageName).append(".common.PageResult;\n");
        content.append("import ").append(packageName).append(".entity.").append(className).append(";\n");
        content.append("import ").append(packageName).append(".mapper.").append(className).append("Mapper;\n");
        content.append("import org.springframework.beans.factory.annotation.Autowired;\n");
        content.append("import org.springframework.stereotype.Service;\n\n");
        content.append("import java.util.List;\n\n");
        
        // 类注释
        content.append("/**\n");
        content.append(" * ").append(table.getTableComment() != null ? table.getTableComment() : className).append("服务类\n");
        content.append(" * \n");
        content.append(" * @author ").append(AUTHOR).append("\n");
        content.append(" * @date ").append(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))).append("\n");
        content.append(" */\n");
        
        // 类声明
        content.append("@Service\n");
        content.append("public class ").append(className).append("Service {\n\n");
        
        // 注入Mapper
        content.append("    @Autowired\n");
        content.append("    private ").append(className).append("Mapper ").append(toCamelCase(className, false)).append("Mapper;\n\n");
        
        // 获取主键字段
        TableInfo.ColumnInfo primaryKey = table.getColumns().stream()
                .filter(TableInfo.ColumnInfo::isPrimaryKey)
                .findFirst().orElse(null);
        
        if (primaryKey != null) {
            String pkType = primaryKey.getJavaType();
            
            // 根据ID查询
            content.append("    /**\n");
            content.append("     * 根据ID查询").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
            content.append("     */\n");
            content.append("    public ").append(className).append(" getById(").append(pkType).append(" id) {\n");
            content.append("        return ").append(toCamelCase(className, false)).append("Mapper.selectById(id);\n");
            content.append("    }\n\n");
        }
        
        // 分页查询（带搜索条件）
        content.append("    /**\n");
        content.append("     * 分页查询").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    public PageResult<").append(className).append("> getPage(Integer page, Integer size");
        
        // 为搜索字段添加参数
        List<TableInfo.ColumnInfo> searchFields = getSearchFields(table);
        for (TableInfo.ColumnInfo field : searchFields) {
            content.append(", String ").append(field.getJavaFieldName());
        }
        content.append(") {\n");
        
        content.append("        Integer offset = (page - 1) * size;\n");
        
        // 判断是否有搜索条件
        if (!searchFields.isEmpty()) {
            content.append("        // 检查是否有搜索条件\n");
            content.append("        boolean hasSearchCondition = ");
            for (int i = 0; i < searchFields.size(); i++) {
                if (i > 0) content.append(" || ");
                TableInfo.ColumnInfo field = searchFields.get(i);
                content.append("(").append(field.getJavaFieldName()).append(" != null && !").append(field.getJavaFieldName()).append(".trim().isEmpty())");
            }
            content.append(";\n\n");
            
            content.append("        List<").append(className).append("> list;\n");
            content.append("        Integer total;\n\n");
            
            content.append("        if (hasSearchCondition) {\n");
            content.append("            // 使用带搜索条件的查询\n");
            content.append("            list = ").append(toCamelCase(className, false)).append("Mapper.selectByPageWithSearch(offset, size");
            for (TableInfo.ColumnInfo field : searchFields) {
                content.append(", ").append(field.getJavaFieldName());
            }
            content.append(");\n");
            
            content.append("            total = ").append(toCamelCase(className, false)).append("Mapper.countTotalWithSearch(");
            for (int i = 0; i < searchFields.size(); i++) {
                if (i > 0) content.append(", ");
                content.append(searchFields.get(i).getJavaFieldName());
            }
            content.append(");\n");
            content.append("        } else {\n");
            content.append("            // 使用普通分页查询\n");
            content.append("            list = ").append(toCamelCase(className, false)).append("Mapper.selectByPage(offset, size);\n");
            content.append("            total = ").append(toCamelCase(className, false)).append("Mapper.countTotal();\n");
            content.append("        }\n\n");
        } else {
            content.append("        List<").append(className).append("> list = ").append(toCamelCase(className, false)).append("Mapper.selectByPage(offset, size);\n");
            content.append("        Integer total = ").append(toCamelCase(className, false)).append("Mapper.countTotal();\n");
        }
        
        content.append("        return new PageResult<>(list, total.longValue(), page, size);\n");
        content.append("    }\n\n");
        
        // 查询所有
        content.append("    /**\n");
        content.append("     * 查询所有").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    public List<").append(className).append("> getList() {\n");
        content.append("        return ").append(toCamelCase(className, false)).append("Mapper.selectAll();\n");
        content.append("    }\n\n");
        
        // 新增
        content.append("    /**\n");
        content.append("     * 新增").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    public void add(").append(className).append(" ").append(toCamelCase(className, false)).append(") {\n");
        content.append("        ").append(toCamelCase(className, false)).append("Mapper.insert(").append(toCamelCase(className, false)).append(");\n");
        content.append("    }\n\n");
        
        // 更新
        content.append("    /**\n");
        content.append("     * 更新").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
        content.append("     */\n");
        content.append("    public void update(").append(className).append(" ").append(toCamelCase(className, false)).append(") {\n");
        content.append("        ").append(toCamelCase(className, false)).append("Mapper.update(").append(toCamelCase(className, false)).append(");\n");
        content.append("    }\n\n");
        
        if (primaryKey != null) {
            String pkType = primaryKey.getJavaType();
            
            // 删除
            content.append("    /**\n");
            content.append("     * 删除").append(table.getTableComment() != null ? table.getTableComment() : "").append("\n");
            content.append("     */\n");
            content.append("    public void delete(").append(pkType).append(" id) {\n");
            content.append("        ").append(toCamelCase(className, false)).append("Mapper.deleteById(id);\n");
            content.append("    }\n\n");
        }
        
        content.append("}\n");
        
        // 写入文件
        String filePath = "src/main/java/" + packageName.replace(".", "/") + "/service/" + className + "Service.java";
        writeToFile(filePath, content.toString());
    }
    
    /**
     * 生成Vue页面
     */
    private void generateVuePage(TableInfo table, String className, List<String> selectedSearchFields, List<String> selectedDisplayFields, List<String> selectedImageFields, List<com.product.generator.dto.StatusMapping> statusMappings) throws IOException {
        StringBuilder content = new StringBuilder();
        String lowerClassName = toCamelCase(table.getTableName(), false);
        String tableName = table.getTableName();
        String tableComment = table.getTableComment() != null ? table.getTableComment() : className;
        
        // 获取主键字段
        TableInfo.ColumnInfo primaryKey = table.getColumns().stream()
                .filter(TableInfo.ColumnInfo::isPrimaryKey)
                .findFirst().orElse(null);
        
        // Vue模板
        content.append("<template>\n");
        content.append("  <div class=\"").append(lowerClassName).append("-management\">\n");
        content.append("    <el-card class=\"box-card\">\n");
        content.append("      <template #header>\n");
        content.append("        <div class=\"card-header\">\n");
        content.append("          <span>").append(tableComment).append("管理</span>\n");
        content.append("          <el-button type=\"primary\" @click=\"openAddDialog\">新增</el-button>\n");
        content.append("        </div>\n");
        content.append("      </template>\n\n");
        
        // 根据配置决定是否显示搜索表单和字段
        
        // 搜索表单 - 只显示选择的字段
        if (selectedSearchFields != null && !selectedSearchFields.isEmpty()) {
            content.append("      <!-- 搜索表单 -->\n");
            content.append("      <el-form :model=\"searchForm\" :inline=\"true\" class=\"search-form\">\n");
            for (TableInfo.ColumnInfo column : table.getColumns()) {
                if (!column.isPrimaryKey() && selectedSearchFields.contains(column.getJavaFieldName())) {
                    String label = column.getColumnComment() != null ? column.getColumnComment() : column.getJavaFieldName();
                    content.append("        <el-form-item label=\"").append(label).append(":\">\n");
                    content.append("          <el-input v-model=\"searchForm.").append(column.getJavaFieldName())
                            .append("\" placeholder=\"请输入").append(label).append("\" />\n");
                    content.append("        </el-form-item>\n");
                }
            }
            content.append("        <el-form-item>\n");
            content.append("          <el-button type=\"primary\" @click=\"search\">搜索</el-button>\n");
            content.append("          <el-button @click=\"resetSearch\">重置</el-button>\n");
            content.append("        </el-form-item>\n");
            content.append("      </el-form>\n\n");
        }
        
        // 数据表格
        content.append("      <!-- 数据表格 -->\n");
        content.append("      <el-table :data=\"tableData\" v-loading=\"loading\" style=\"width: 100%\">\n");
        
        // 表格列 - 只显示选择的字段
        List<String> displayFields = selectedDisplayFields != null && !selectedDisplayFields.isEmpty() 
                ? selectedDisplayFields 
                : table.getColumns().stream().map(TableInfo.ColumnInfo::getJavaFieldName).collect(java.util.stream.Collectors.toList());
        
        for (TableInfo.ColumnInfo column : table.getColumns()) {
            if (displayFields.contains(column.getJavaFieldName())) {
                String label = column.getColumnComment() != null ? column.getColumnComment() : column.getJavaFieldName();
                
                // 检查是否为图片字段
                if (selectedImageFields != null && selectedImageFields.contains(column.getJavaFieldName())) {
                    content.append("        <el-table-column label=\"").append(label).append("\" width=\"120\">\n");
                    content.append("          <template #default=\"scope\">\n");
                    content.append("            <el-image v-if=\"scope.row.").append(column.getJavaFieldName()).append("\" :src=\"scope.row.").append(column.getJavaFieldName()).append("\" style=\"width: 80px; height: 80px\" fit=\"cover\" />\n");
                    content.append("            <span v-else>暂无图片</span>\n");
                    content.append("          </template>\n");
                    content.append("        </el-table-column>\n");
                } else {
                    // 检查是否有状态映射配置
                    com.product.generator.dto.StatusMapping statusMapping = null;
                    if (statusMappings != null) {
                        statusMapping = statusMappings.stream()
                                .filter(mapping -> column.getJavaFieldName().equals(mapping.getFieldName()))
                                .findFirst().orElse(null);
                    }
                    
                    if (statusMapping != null) {
                        // 生成状态映射的表格列
                        content.append("        <el-table-column label=\"").append(label).append("\">\n");
                        content.append("          <template #default=\"scope\">\n");
                        content.append("            <span>{{ getStatusText(scope.row.").append(column.getJavaFieldName()).append(", '").append(statusMapping.getMappingConfig()).append("') }}</span>\n");
                        content.append("          </template>\n");
                        content.append("        </el-table-column>\n");
                    } else if ("Date".equals(column.getJavaType()) || "LocalDateTime".equals(column.getJavaType())) {
                        // 生成时间格式化的表格列
                        content.append("        <el-table-column label=\"").append(label).append("\">\n");
                        content.append("          <template #default=\"scope\">\n");
                        content.append("            <span>{{ formatDateTime(scope.row.").append(column.getJavaFieldName()).append(") }}</span>\n");
                        content.append("          </template>\n");
                        content.append("        </el-table-column>\n");
                    } else {
                        content.append("        <el-table-column prop=\"").append(column.getJavaFieldName())
                                .append("\" label=\"").append(label).append("\" />\n");
                    }
                }
            }
        }
        
        // 操作列
        content.append("        <el-table-column label=\"操作\" width=\"200\">\n");
        content.append("          <template #default=\"scope\">\n");
        content.append("            <el-button type=\"primary\" size=\"small\" @click=\"openEditDialog(scope.row)\">编辑</el-button>\n");
        content.append("            <el-button type=\"danger\" size=\"small\" @click=\"deleteRecord(scope.row)\">删除</el-button>\n");
        content.append("          </template>\n");
        content.append("        </el-table-column>\n");
        content.append("      </el-table>\n\n");
        
        // 分页
        content.append("      <!-- 分页 -->\n");
        content.append("      <el-pagination\n");
        content.append("        v-model:current-page=\"pagination.currentPage\"\n");
        content.append("        v-model:page-size=\"pagination.pageSize\"\n");
        content.append("        :page-sizes=\"[10, 20, 50, 100]\"\n");
        content.append("        :total=\"pagination.total\"\n");
        content.append("        layout=\"total, sizes, prev, pager, next, jumper\"\n");
        content.append("        @size-change=\"handleSizeChange\"\n");
        content.append("        @current-change=\"handleCurrentChange\"\n");
        content.append("        style=\"margin-top: 20px; text-align: right\"\n");
        content.append("      />\n");
        content.append("    </el-card>\n\n");
        
        // 新增/编辑对话框
        content.append("    <!-- 新增/编辑对话框 -->\n");
        content.append("    <el-dialog v-model=\"dialogVisible\" :title=\"dialogTitle\" width=\"600px\">\n");
        content.append("      <el-form :model=\"form\" :rules=\"rules\" ref=\"formRef\" label-width=\"120px\">\n");
        
        // 表单字段
        for (TableInfo.ColumnInfo column : table.getColumns()) {
            if (column.isPrimaryKey()) continue; // 跳过主键字段
            
            String label = column.getColumnComment() != null ? column.getColumnComment() : column.getJavaFieldName();
            content.append("        <el-form-item label=\"").append(label).append(":\" prop=\"").append(column.getJavaFieldName()).append("\">\n");
            
            // 检查是否为图片字段
            if (selectedImageFields != null && selectedImageFields.contains(column.getJavaFieldName())) {
                content.append("          <div class=\"image-upload-container\">\n");
                content.append("            <!-- 已上传的图片 -->\n");
                content.append("            <div v-if=\"form.").append(column.getJavaFieldName()).append("\" class=\"uploaded-image\">\n");
                content.append("              <img :src=\"form.").append(column.getJavaFieldName()).append("\" class=\"uploaded-preview\" />\n");
                content.append("              <div class=\"image-overlay\">\n");
                content.append("                <el-icon class=\"overlay-icon view-icon\"><ZoomIn /></el-icon>\n");
                content.append("                <el-icon class=\"overlay-icon delete-icon\" @click=\"form.").append(column.getJavaFieldName()).append(" = ''\"><Delete /></el-icon>\n");
                content.append("              </div>\n");
                content.append("            </div>\n");
                content.append("            \n");
                content.append("            <!-- 上传区域 -->\n");
                content.append("            <el-upload\n");
                content.append("              class=\"image-uploader\"\n");
                content.append("              action=\"/upload\"\n");
                content.append("              :show-file-list=\"false\"\n");
                content.append("              :on-success=\"(response) => handleUploadSuccess(response, '").append(column.getJavaFieldName()).append("')\"\n");
                content.append("              :before-upload=\"beforeUpload\"\n");
                content.append("            >\n");
                content.append("              <div class=\"upload-area\">\n");
                content.append("                <el-icon class=\"upload-icon\"><Plus /></el-icon>\n");
                content.append("                <div class=\"upload-text\">支持jpg、png格式，建议尺寸300x400，不超过2MB</div>\n");
                content.append("              </div>\n");
                content.append("            </el-upload>\n");
                content.append("          </div>\n");
            } else {
                // 检查是否有状态映射配置
                com.product.generator.dto.StatusMapping statusMapping = null;
                if (statusMappings != null) {
                    statusMapping = statusMappings.stream()
                            .filter(mapping -> column.getJavaFieldName().equals(mapping.getFieldName()))
                            .findFirst().orElse(null);
                }
                
                if (statusMapping != null) {
                    // 生成下拉选择框
                    content.append("          <el-select v-model=\"form.").append(column.getJavaFieldName()).append("\" placeholder=\"请选择").append(label).append("\" style=\"width: 100%\">\n");
                    
                    // 解析状态映射配置
                    String[] mappings = statusMapping.getMappingConfig().split(",");
                    for (String mapping : mappings) {
                        String[] parts = mapping.split("-");
                        if (parts.length == 2) {
                            String value = parts[0].trim();
                            String text = parts[1].trim();
                            content.append("            <el-option label=\"").append(text).append("\" :value=\"").append(value).append("\" />\n");
                        }
                    }
                    
                    content.append("          </el-select>\n");
                } else if ("String".equals(column.getJavaType())) {
                    content.append("          <el-input v-model=\"form.").append(column.getJavaFieldName()).append("\" placeholder=\"请输入").append(label).append("\" />\n");
                } else if ("Integer".equals(column.getJavaType()) || "Long".equals(column.getJavaType())) {
                    content.append("          <el-input-number v-model=\"form.").append(column.getJavaFieldName()).append("\" placeholder=\"请输入").append(label).append("\" />\n");
                } else if ("Date".equals(column.getJavaType()) || "LocalDateTime".equals(column.getJavaType())) {
                    content.append("          <el-date-picker v-model=\"form.").append(column.getJavaFieldName()).append("\" type=\"datetime\" placeholder=\"请选择").append(label).append("\" />\n");
                } else {
                    content.append("          <el-input v-model=\"form.").append(column.getJavaFieldName()).append("\" placeholder=\"请输入").append(label).append("\" />\n");
                }
            }
            
            content.append("        </el-form-item>\n");
        }
        
        content.append("      </el-form>\n");
        content.append("      <template #footer>\n");
        content.append("        <span class=\"dialog-footer\">\n");
        content.append("          <el-button @click=\"dialogVisible = false\">取消</el-button>\n");
        content.append("          <el-button type=\"primary\" @click=\"submitForm\">确定</el-button>\n");
        content.append("        </span>\n");
        content.append("      </template>\n");
        content.append("    </el-dialog>\n");
        content.append("  </div>\n");
        content.append("</template>\n\n");
        
        // Script部分
        content.append("<script setup>\n");
        content.append("import { ref, onMounted, reactive } from 'vue'\n");
        content.append("import { ElMessage, ElMessageBox } from 'element-plus'\n");
        content.append("import { Plus, Delete, ZoomIn } from '@element-plus/icons-vue'\n");
        content.append("import { get").append(className).append("List, add").append(className).append(", update").append(className).append(", delete").append(className).append(" } from '@/api/").append(lowerClassName).append("'\n\n");
        
        // 响应式数据
        content.append("// 响应式数据\n");
        content.append("const loading = ref(false)\n");
        content.append("const tableData = ref([])\n");
        content.append("const dialogVisible = ref(false)\n");
        content.append("const dialogTitle = ref('')\n");
        content.append("const isEdit = ref(false)\n");
        content.append("const formRef = ref()\n\n");
        
        // 移除字段选择相关数据，因为现在由代码生成器配置
        
        // 搜索表单 - 只包含选择的字段
        content.append("// 搜索表单\n");
        content.append("const searchForm = reactive({\n");
        if (selectedSearchFields != null && !selectedSearchFields.isEmpty()) {
            for (TableInfo.ColumnInfo column : table.getColumns()) {
                if (!column.isPrimaryKey() && selectedSearchFields.contains(column.getJavaFieldName())) {
                    String defaultValue = "";
                    if ("Integer".equals(column.getJavaType()) || "Long".equals(column.getJavaType())) {
                        defaultValue = "null";
                    } else if ("Date".equals(column.getJavaType()) || "LocalDateTime".equals(column.getJavaType())) {
                        defaultValue = "null";
                    } else {
                        defaultValue = "''";
                    }
                    content.append("  ").append(column.getJavaFieldName()).append(": ").append(defaultValue).append(",\n");
                }
            }
        }
        content.append("})\n\n");
        
        // 表单数据
        content.append("// 表单数据\n");
        content.append("const form = reactive({\n");
        for (TableInfo.ColumnInfo column : table.getColumns()) {
            String defaultValue = "";
            if ("Integer".equals(column.getJavaType()) || "Long".equals(column.getJavaType())) {
                defaultValue = "0";
            } else if ("Date".equals(column.getJavaType()) || "LocalDateTime".equals(column.getJavaType())) {
                defaultValue = "null";
            } else {
                defaultValue = "''";
            }
            content.append("  ").append(column.getJavaFieldName()).append(": ").append(defaultValue).append(",\n");
        }
        content.append("})\n\n");
        
        // 分页数据
        content.append("// 分页数据\n");
        content.append("const pagination = reactive({\n");
        content.append("  currentPage: 1,\n");
        content.append("  pageSize: 10,\n");
        content.append("  total: 0\n");
        content.append("})\n\n");
        
        // 表单验证规则
        content.append("// 表单验证规则\n");
        content.append("const rules = reactive({\n");
        for (TableInfo.ColumnInfo column : table.getColumns()) {
            if (column.isPrimaryKey() || column.isNullable()) continue;
            String label = column.getColumnComment() != null ? column.getColumnComment() : column.getJavaFieldName();
            content.append("  ").append(column.getJavaFieldName()).append(": [{ required: true, message: '请输入").append(label).append("', trigger: 'blur' }],\n");
        }
        content.append("})\n\n");
        
        // 方法实现
        content.append("// 获取数据列表\n");
        content.append("const getList = async () => {\n");
        content.append("  loading.value = true\n");
        content.append("  try {\n");
        content.append("    const response = await get").append(className).append("List({\n");
        content.append("      page: pagination.currentPage,\n");
        content.append("      size: pagination.pageSize,\n");
        content.append("      ...searchForm\n");
        content.append("    })\n");
        content.append("    if (response.code === 200) {\n");
        content.append("      tableData.value = response.data.list\n");
        content.append("      pagination.total = response.data.total\n");
        content.append("    }\n");
        content.append("  } catch (error) {\n");
        content.append("    ElMessage.error('获取数据失败')\n");
        content.append("  } finally {\n");
        content.append("    loading.value = false\n");
        content.append("  }\n");
        content.append("}\n\n");
        
        // 其他方法
        content.append("// 搜索\n");
        content.append("const search = () => {\n");
        content.append("  pagination.currentPage = 1\n");
        content.append("  getList()\n");
        content.append("}\n\n");
        
        content.append("// 重置搜索\n");
        content.append("const resetSearch = () => {\n");
        if (selectedSearchFields != null && !selectedSearchFields.isEmpty()) {
            for (TableInfo.ColumnInfo column : table.getColumns()) {
                if (!column.isPrimaryKey() && selectedSearchFields.contains(column.getJavaFieldName())) {
                    String defaultValue = "";
                    if ("Integer".equals(column.getJavaType()) || "Long".equals(column.getJavaType())) {
                        defaultValue = "null";
                    } else if ("Date".equals(column.getJavaType()) || "LocalDateTime".equals(column.getJavaType())) {
                        defaultValue = "null";
                    } else {
                        defaultValue = "''";
                    }
                    content.append("  searchForm.").append(column.getJavaFieldName()).append(" = ").append(defaultValue).append("\n");
                }
            }
        }
        content.append("  search()\n");
        content.append("}\n\n");
        
        content.append("// 打开新增对话框\n");
        content.append("const openAddDialog = () => {\n");
        content.append("  dialogTitle.value = '新增").append(tableComment).append("'\n");
        content.append("  isEdit.value = false\n");
        content.append("  resetForm()\n");
        content.append("  dialogVisible.value = true\n");
        content.append("}\n\n");
        
        content.append("// 打开编辑对话框\n");
        content.append("const openEditDialog = (row) => {\n");
        content.append("  dialogTitle.value = '编辑").append(tableComment).append("'\n");
        content.append("  isEdit.value = true\n");
        content.append("  Object.assign(form, row)\n");
        content.append("  dialogVisible.value = true\n");
        content.append("}\n\n");
        
        content.append("// 重置表单\n");
        content.append("const resetForm = () => {\n");
        for (TableInfo.ColumnInfo column : table.getColumns()) {
            String defaultValue = "";
            if ("Integer".equals(column.getJavaType()) || "Long".equals(column.getJavaType())) {
                defaultValue = "0";
            } else if ("Date".equals(column.getJavaType()) || "LocalDateTime".equals(column.getJavaType())) {
                defaultValue = "null";
            } else {
                defaultValue = "''";
            }
            content.append("  form.").append(column.getJavaFieldName()).append(" = ").append(defaultValue).append("\n");
        }
        content.append("  if (formRef.value) {\n");
        content.append("    formRef.value.clearValidate()\n");
        content.append("  }\n");
        content.append("}\n\n");
        
        content.append("// 提交表单\n");
        content.append("const submitForm = async () => {\n");
        content.append("  if (!formRef.value) return\n");
        content.append("  \n");
        content.append("  try {\n");
        content.append("    await formRef.value.validate()\n");
        content.append("    \n");
        content.append("    if (isEdit.value) {\n");
        content.append("      await update").append(className).append("(form)\n");
        content.append("      ElMessage.success('更新成功')\n");
        content.append("    } else {\n");
        content.append("      await add").append(className).append("(form)\n");
        content.append("      ElMessage.success('新增成功')\n");
        content.append("    }\n");
        content.append("    \n");
        content.append("    dialogVisible.value = false\n");
        content.append("    getList()\n");
        content.append("  } catch (error) {\n");
        content.append("    ElMessage.error('操作失败')\n");
        content.append("  }\n");
        content.append("}\n\n");
        
        content.append("// 删除记录\n");
        content.append("const deleteRecord = async (row) => {\n");
        content.append("  try {\n");
        content.append("    await ElMessageBox.confirm('确定要删除这条记录吗？', '提示', {\n");
        content.append("      confirmButtonText: '确定',\n");
        content.append("      cancelButtonText: '取消',\n");
        content.append("      type: 'warning'\n");
        content.append("    })\n");
        content.append("    \n");
        if (primaryKey != null) {
            content.append("    await delete").append(className).append("(row.").append(primaryKey.getJavaFieldName()).append(")\n");
        }
        content.append("    ElMessage.success('删除成功')\n");
        content.append("    getList()\n");
        content.append("  } catch (error) {\n");
        content.append("    if (error !== 'cancel') {\n");
        content.append("      ElMessage.error('删除失败')\n");
        content.append("    }\n");
        content.append("  }\n");
        content.append("}\n\n");
        
        content.append("// 分页处理\n");
        content.append("const handleSizeChange = (val) => {\n");
        content.append("  pagination.pageSize = val\n");
        content.append("  getList()\n");
        content.append("}\n\n");
        
        content.append("const handleCurrentChange = (val) => {\n");
        content.append("  pagination.currentPage = val\n");
        content.append("  getList()\n");
        content.append("}\n\n");
        
        // 添加图片上传相关方法（如果有图片字段）
        if (selectedImageFields != null && !selectedImageFields.isEmpty()) {
            content.append("// 图片上传成功回调\n");
            content.append("const handleUploadSuccess = (response, fieldName) => {\n");
            content.append("  if (response.code === 200) {\n");
            content.append("    form[fieldName] = response.data\n");
            content.append("    ElMessage.success('图片上传成功')\n");
            content.append("  } else {\n");
            content.append("    ElMessage.error('图片上传失败')\n");
            content.append("  }\n");
            content.append("}\n\n");
            
            content.append("// 图片上传前验证\n");
            content.append("const beforeUpload = (file) => {\n");
            content.append("  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/gif'\n");
            content.append("  const isLt2M = file.size / 1024 / 1024 < 2\n");
            content.append("  \n");
            content.append("  if (!isJPG) {\n");
            content.append("    ElMessage.error('上传图片只能是 JPG/PNG/GIF 格式!')\n");
            content.append("  }\n");
            content.append("  if (!isLt2M) {\n");
            content.append("    ElMessage.error('上传图片大小不能超过 2MB!')\n");
            content.append("  }\n");
            content.append("  return isJPG && isLt2M\n");
            content.append("}\n\n");
        }
        
        // 添加状态映射相关方法（如果有状态映射配置）
        if (statusMappings != null && !statusMappings.isEmpty()) {
            content.append("// 获取状态文本\n");
            content.append("const getStatusText = (value, mappingConfig) => {\n");
            content.append("  if (!value || !mappingConfig) return value\n");
            content.append("  const mappings = mappingConfig.split(',')\n");
            content.append("  for (const mapping of mappings) {\n");
            content.append("    const [key, text] = mapping.split('-')\n");
            content.append("    if (key && text && key.trim() === String(value)) {\n");
            content.append("      return text.trim()\n");
            content.append("    }\n");
            content.append("  }\n");
            content.append("  return value\n");
            content.append("}\n\n");
        }
        
        // 添加时间格式化方法（如果有日期时间字段）
        boolean hasDateTimeField = table.getColumns().stream()
            .anyMatch(col -> "Date".equals(getJavaType(col.getDataType())) || "LocalDateTime".equals(getJavaType(col.getDataType())));
        
        if (hasDateTimeField) {
            content.append("// 时间格式化函数\n");
            content.append("const formatDateTime = (dateTime) => {\n");
            content.append("  if (!dateTime) return ''\n");
            content.append("  const date = new Date(dateTime)\n");
            content.append("  const year = date.getFullYear()\n");
            content.append("  const month = String(date.getMonth() + 1).padStart(2, '0')\n");
            content.append("  const day = String(date.getDate()).padStart(2, '0')\n");
            content.append("  const hours = String(date.getHours()).padStart(2, '0')\n");
            content.append("  const minutes = String(date.getMinutes()).padStart(2, '0')\n");
            content.append("  const seconds = String(date.getSeconds()).padStart(2, '0')\n");
            content.append("  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`\n");
            content.append("}\n\n");
        }
        
        // 移除字段选择器相关方法，因为现在由代码生成器配置
        
        content.append("// 组件挂载时获取数据\n");
        content.append("onMounted(() => {\n");
        content.append("  getList()\n");
        content.append("})\n");
        content.append("</script>\n\n");
        
        // 样式
        content.append("<style scoped>\n");
        content.append(".").append(lowerClassName).append("-management {\n");
        content.append("  padding: 20px;\n");
        content.append("}\n\n");
        content.append(".card-header {\n");
        content.append("  display: flex;\n");
        content.append("  justify-content: space-between;\n");
        content.append("  align-items: center;\n");
        content.append("}\n\n");
        content.append(".field-selector .el-checkbox {\n");
        content.append("  display: block;\n");
        content.append("  margin-bottom: 8px;\n");
        content.append("}\n\n");
        content.append(".search-form {\n");
        content.append("  margin-bottom: 20px;\n");
        content.append("}\n\n");
        content.append(".image-upload-container {\n");
        content.append("  display: flex;\n");
        content.append("  align-items: center;\n");
        content.append("  gap: 20px;\n");
        content.append("}\n\n");
        content.append(".uploaded-image {\n");
        content.append("  position: relative;\n");
        content.append("  width: 160px;\n");
        content.append("  height: 160px;\n");
        content.append("  border-radius: 8px;\n");
        content.append("  overflow: hidden;\n");
        content.append("  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);\n");
        content.append("}\n\n");
        content.append(".uploaded-preview {\n");
        content.append("  width: 100%;\n");
        content.append("  height: 100%;\n");
        content.append("  object-fit: cover;\n");
        content.append("  cursor: pointer;\n");
        content.append("}\n\n");
        content.append(".image-overlay {\n");
        content.append("  position: absolute;\n");
        content.append("  top: 0;\n");
        content.append("  left: 0;\n");
        content.append("  right: 0;\n");
        content.append("  bottom: 0;\n");
        content.append("  background: rgba(0, 0, 0, 0.5);\n");
        content.append("  display: flex;\n");
        content.append("  align-items: center;\n");
        content.append("  justify-content: center;\n");
        content.append("  gap: 10px;\n");
        content.append("  opacity: 0;\n");
        content.append("  transition: opacity 0.3s;\n");
        content.append("}\n\n");
        content.append(".uploaded-image:hover .image-overlay {\n");
        content.append("  opacity: 1;\n");
        content.append("}\n\n");
        content.append(".overlay-icon {\n");
        content.append("  color: white;\n");
        content.append("  font-size: 40px;\n");
        content.append("  cursor: pointer;\n");
        content.append("  padding: 8px;\n");
        content.append("  border-radius: 4px;\n");
        content.append("  transition: background-color 0.3s;\n");
        content.append("}\n\n");
        content.append(".overlay-icon:hover {\n");
        content.append("  background-color: rgba(255, 255, 255, 0.2);\n");
        content.append("}\n\n");
        content.append(".image-uploader {\n");
        content.append("  width: 160px;\n");
        content.append("  height: 160px;\n");
        content.append("}\n\n");
        content.append(".upload-area {\n");
        content.append("  width: 160px;\n");
        content.append("  height: 160px;\n");
        content.append("  border: 2px dashed #d9d9d9;\n");
        content.append("  border-radius: 8px;\n");
        content.append("  display: flex;\n");
        content.append("  flex-direction: column;\n");
        content.append("  align-items: center;\n");
        content.append("  justify-content: space-between;\n");
        content.append("  cursor: pointer;\n");
        content.append("  transition: border-color 0.3s;\n");
        content.append("  padding: 20px;\n");
        content.append("  box-sizing: border-box;\n");
        content.append("}\n\n");
        content.append(".upload-area:hover {\n");
        content.append("  border-color: #409eff;\n");
        content.append("}\n\n");
        content.append(".upload-icon {\n");
        content.append("  flex: 1;\n");
        content.append("  display: flex;\n");
        content.append("  align-items: center;\n");
        content.append("  justify-content: center;\n");
        content.append("  font-size: 28px;\n");
        content.append("  color: #8c939d;\n");
        content.append("}\n\n");
        content.append(".upload-text {\n");
        content.append("  margin-top: auto;\n");
        content.append("  font-size: 14px;\n");
        content.append("  color: #606266;\n");
        content.append("  text-align: center;\n");
        content.append("  line-height: 1.4;\n");
        content.append("}\n");
        content.append("</style>");
        
        // 写入文件
        String filePath = "admin-ui/src/views/" + className + "Management.vue";
        writeToFile(filePath, content.toString());
        
        // 自动添加路由和菜单
        addRouteConfig(table, className);
        addMenuConfig(table, className);
    }
    
    /**
     * 添加路由配置
     */
    private void addRouteConfig(TableInfo table, String className) throws IOException {
        String routerPath = "admin-ui/src/router/index.js";
        Path path = Paths.get(routerPath);
        
        if (!Files.exists(path)) {
            return;
        }
        
        String content = new String(Files.readAllBytes(path), "UTF-8");
        String lowerClassName = toCamelCase(table.getTableName(), false);
        String tableComment = table.getTableComment() != null ? table.getTableComment() : className;
        
        // 检查路由是否已存在
        if (content.contains("path: '" + lowerClassName + "'")) {
            return;
        }
        
        // 构建新路由
        String newRoute = "      {\n" +
                "        path: '" + lowerClassName + "',\n" +
                "        name: '" + className + "Management',\n" +
                "        component: () => import('@/views/" + className + "Management.vue'),\n" +
                "        meta: { requiresAdmin: true }\n" +
                "      }";
        
        // 查找children数组中最后一个路由对象的结束位置
        int childrenStart = content.indexOf("children: [");
        if (childrenStart != -1) {
            int childrenEnd = content.indexOf("]", childrenStart);
            if (childrenEnd != -1) {
                // 查找最后一个}的位置（最后一个路由对象的结束）
                String childrenContent = content.substring(childrenStart, childrenEnd);
                int lastBraceIndex = childrenContent.lastIndexOf("}");
                if (lastBraceIndex != -1) {
                    int insertPosition = childrenStart + lastBraceIndex + 1;
                    // 在最后一个路由对象后添加逗号和新路由
                    content = content.substring(0, insertPosition) + ",\n" + newRoute + content.substring(insertPosition);
                } else {
                    // 如果没有找到}，说明children数组为空，直接添加
                    content = content.substring(0, childrenEnd) + "\n" + newRoute + "\n    " + content.substring(childrenEnd);
                }
            }
        }
        
        Files.write(path, content.getBytes("UTF-8"));
    }
    
    /**
     * 添加菜单配置
     */
    private void addMenuConfig(TableInfo table, String className) throws IOException {
        String menuPath = "admin-ui/src/layout/Layout.vue";
        Path path = Paths.get(menuPath);
        
        if (!Files.exists(path)) {
            return;
        }
        
        String content = new String(Files.readAllBytes(path), "UTF-8");
        String lowerClassName = toCamelCase(table.getTableName(), false);
        String tableComment = table.getTableComment() != null ? table.getTableComment() : className;
        
        // 检查菜单项是否已存在
        if (content.contains("index=\"/" + lowerClassName + "\"")) {
            return;
        }
        
        // 构建新菜单项
        String newMenuItem = "        <el-menu-item index=\"/" + lowerClassName + "\">\n" +
                "          <el-icon><Document /></el-icon>\n" +
                "          <span>" + tableComment + "管理</span>\n" +
                "        </el-menu-item>";
        
        // 查找管理员菜单的结束位置
        int adminMenuStart = content.indexOf("v-if=\"userStore.isAdmin\"");
        if (adminMenuStart != -1) {
            int menuEnd = content.indexOf("</el-menu>", adminMenuStart);
            if (menuEnd != -1) {
                // 在</el-menu>前插入新菜单项
                content = content.substring(0, menuEnd) + newMenuItem + "\n\n      " + content.substring(menuEnd);
            }
        }
        
        Files.write(path, content.getBytes("UTF-8"));
    }
    
    /**
     * 获取可搜索的字段
     */
    private List<TableInfo.ColumnInfo> getSearchFields(TableInfo table) {
        // 返回常用的搜索字段：字符串类型且非主键的字段
        return table.getColumns().stream()
                .filter(col -> !col.isPrimaryKey())
                .filter(col -> "String".equals(col.getJavaType()))
                .filter(col -> {
                    String fieldName = col.getJavaFieldName().toLowerCase();
                    // 包含常见的搜索字段名
                    return fieldName.contains("name") || 
                           fieldName.contains("title") || 
                           fieldName.contains("address") || 
                           fieldName.contains("description") ||
                           fieldName.contains("username") ||
                           fieldName.contains("email");
                })
                .collect(java.util.stream.Collectors.toList());
    }

    /**
     * 写入文件
     */
    private void writeToFile(String filePath, String content) throws IOException {
        Path path = Paths.get(filePath);
        Files.createDirectories(path.getParent());
        Files.write(path, content.getBytes("UTF-8"));
    }
    
    /**
     * 预览代码
     */
    public String previewCode(CodeGeneratorRequest request) throws Exception {
        TableInfo table = getTableInfo(request.getTableName());
        if (table == null) {
            throw new RuntimeException("表不存在: " + request.getTableName());
        }
        
        StringBuilder preview = new StringBuilder();
        String className = toCamelCase(table.getTableName(), true);
        
        // 预览Entity
        if (request.isGenerateEntity()) {
            preview.append("=== Entity类 ===").append("\n");
            preview.append(generateEntityPreview(table, className)).append("\n\n");
        }
        
        return preview.toString();
    }
    
    /**
     * 生成Entity预览
     */
    private String generateEntityPreview(TableInfo table, String className) {
        StringBuilder content = new StringBuilder();
        content.append("public class ").append(className).append(" {\n");
        
        for (TableInfo.ColumnInfo column : table.getColumns()) {
            content.append("    private ").append(column.getJavaType()).append(" ").append(column.getJavaFieldName()).append("; // ").append(column.getColumnComment()).append("\n");
        }
        
        content.append("    // ... getter/setter methods\n");
        content.append("}");
        
        return content.toString();
    }
    
    /**
     * 生成前端API文件
     */
    private void generateApiFile(TableInfo table, String className) throws IOException {
        String lowerClassName = toCamelCase(table.getTableName(), false);
        String tableComment = table.getTableComment() != null ? table.getTableComment() : className;
        
        StringBuilder content = new StringBuilder();
        
        // 导入request工具
        content.append("import request from '@/utils/request'\n\n");
        
        // 获取主键字段
        TableInfo.ColumnInfo primaryKey = table.getColumns().stream()
                .filter(TableInfo.ColumnInfo::isPrimaryKey)
                .findFirst().orElse(null);
        
        // 分页查询
        content.append("// 分页查询").append(tableComment).append("\n");
        content.append("export function get").append(className).append("List(params) {\n");
        content.append("  return request({\n");
        content.append("    url: '/").append(lowerClassName).append("/page',\n");
        content.append("    method: 'get',\n");
        content.append("    params\n");
        content.append("  })\n");
        content.append("}\n\n");
        
        if (primaryKey != null) {
            // 根据ID查询
            content.append("// 根据ID查询").append(tableComment).append("\n");
            content.append("export function get").append(className).append("ById(id) {\n");
            content.append("  return request({\n");
            content.append("    url: `/").append(lowerClassName).append("/${id}`,\n");
            content.append("    method: 'get'\n");
            content.append("  })\n");
            content.append("}\n\n");
        }
        
        // 新增
        content.append("// 新增").append(tableComment).append("\n");
        content.append("export function add").append(className).append("(data) {\n");
        content.append("  return request({\n");
        content.append("    url: '/").append(lowerClassName).append("',\n");
        content.append("    method: 'post',\n");
        content.append("    data\n");
        content.append("  })\n");
        content.append("}\n\n");
        
        // 更新
        content.append("// 更新").append(tableComment).append("\n");
        content.append("export function update").append(className).append("(data) {\n");
        content.append("  return request({\n");
        content.append("    url: '/").append(lowerClassName).append("',\n");
        content.append("    method: 'put',\n");
        content.append("    data\n");
        content.append("  })\n");
        content.append("}\n\n");
        
        if (primaryKey != null) {
            // 删除
            content.append("// 删除").append(tableComment).append("\n");
            content.append("export function delete").append(className).append("(id) {\n");
            content.append("  return request({\n");
            content.append("    url: `/").append(lowerClassName).append("/${id}`,\n");
            content.append("    method: 'delete'\n");
            content.append("  })\n");
            content.append("}\n\n");
        }
        
        // 查询所有（用于下拉选择等）
        content.append("// 查询所有").append(tableComment).append("列表\n");
        content.append("export function get").append(className).append("All() {\n");
        content.append("  return request({\n");
        content.append("    url: '/").append(lowerClassName).append("/list',\n");
        content.append("    method: 'get'\n");
        content.append("  })\n");
        content.append("}\n");
        
        // 写入文件
        String filePath = "admin-ui/src/api/" + lowerClassName + ".js";
        writeToFile(filePath, content.toString());
    }
}