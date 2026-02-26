package com.product.generator.dto;

import java.util.List;

/**
 * 数据库表信息
 */
public class TableInfo {
    
    private String tableName;
    private String tableComment;
    private List<ColumnInfo> columns;
    
    public TableInfo() {}
    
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
    
    public List<ColumnInfo> getColumns() {
        return columns;
    }
    
    public void setColumns(List<ColumnInfo> columns) {
        this.columns = columns;
    }
    
    /**
     * 数据库列信息
     */
    public static class ColumnInfo {
        
        private String columnName;
        private String dataType;
        private int columnSize;
        private boolean nullable;
        private String columnComment;
        private String defaultValue;
        private boolean primaryKey;
        
        public ColumnInfo() {}
        
        public String getColumnName() {
            return columnName;
        }
        
        public void setColumnName(String columnName) {
            this.columnName = columnName;
        }
        
        public String getDataType() {
            return dataType;
        }
        
        public void setDataType(String dataType) {
            this.dataType = dataType;
        }
        
        public int getColumnSize() {
            return columnSize;
        }
        
        public void setColumnSize(int columnSize) {
            this.columnSize = columnSize;
        }
        
        public boolean isNullable() {
            return nullable;
        }
        
        public void setNullable(boolean nullable) {
            this.nullable = nullable;
        }
        
        public String getColumnComment() {
            return columnComment;
        }
        
        public void setColumnComment(String columnComment) {
            this.columnComment = columnComment;
        }
        
        public String getDefaultValue() {
            return defaultValue;
        }
        
        public void setDefaultValue(String defaultValue) {
            this.defaultValue = defaultValue;
        }
        
        public boolean isPrimaryKey() {
            return primaryKey;
        }
        
        public void setPrimaryKey(boolean primaryKey) {
            this.primaryKey = primaryKey;
        }
        
        /**
         * 获取Java属性名（驼峰命名）
         */
        public String getJavaFieldName() {
            return toCamelCase(this.columnName, false);
        }
        
        /**
         * 获取Java类型
         */
        public String getJavaType() {
            String dbType = this.dataType.toUpperCase();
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
         * 获取MyBatis的jdbcType
         */
        public String getJdbcType() {
            String dbType = this.dataType.toUpperCase();
            switch (dbType) {
                case "INT":
                case "INTEGER":
                case "TINYINT":
                case "SMALLINT":
                case "MEDIUMINT":
                    return "INTEGER";
                case "BIGINT":
                    return "BIGINT";
                case "FLOAT":
                    return "FLOAT";
                case "DOUBLE":
                case "DECIMAL":
                case "NUMERIC":
                    return "DOUBLE";
                case "CHAR":
                case "VARCHAR":
                case "TEXT":
                case "LONGTEXT":
                case "MEDIUMTEXT":
                case "TINYTEXT":
                    return "VARCHAR";
                case "DATE":
                    return "DATE";
                case "TIME":
                    return "TIME";
                case "DATETIME":
                case "TIMESTAMP":
                    return "TIMESTAMP";
                case "BOOLEAN":
                case "BIT":
                    return "BOOLEAN";
                default:
                    return "VARCHAR";
            }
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
    }
}