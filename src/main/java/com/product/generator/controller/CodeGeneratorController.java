package com.product.generator.controller;

import com.product.common.Result;
import com.product.generator.dto.CodeGeneratorRequest;
import com.product.generator.dto.TableInfo;
import com.product.generator.service.CodeGeneratorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 代码生成器控制器
 */
@RestController
@RequestMapping("/generator")
public class CodeGeneratorController {
    
    @Autowired
    private CodeGeneratorService codeGeneratorService;
    
    /**
     * 获取数据库表列表
     */
    @GetMapping("/tables")
    public Result<List<TableInfo>> getTableList() {
        try {
            List<TableInfo> tables = codeGeneratorService.getTableList();
            return Result.success(tables);
        } catch (Exception e) {
            return Result.error("获取表列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取单个表的详细信息
     */
    @GetMapping("/table/{tableName}")
    public Result<TableInfo> getTableInfo(@PathVariable String tableName) {
        try {
            TableInfo table = codeGeneratorService.getTableInfo(tableName);
            if (table == null) {
                return Result.error("表不存在: " + tableName);
            }
            return Result.success(table);
        } catch (Exception e) {
            return Result.error("获取表信息失败: " + e.getMessage());
        }
    }
    
    /**
     * 生成代码
     */
    @PostMapping("/generate")
    public Result<String> generateCode(@RequestBody CodeGeneratorRequest request) {
        try {
            codeGeneratorService.generateCode(request);
            return Result.success("代码生成成功");
        } catch (Exception e) {
            return Result.error("代码生成失败: " + e.getMessage());
        }
    }
    
    /**
     * 预览生成的代码
     */
    @PostMapping("/preview")
    public Result<String> previewCode(@RequestBody CodeGeneratorRequest request) {
        try {
            String code = codeGeneratorService.previewCode(request);
            return Result.success(code);
        } catch (Exception e) {
            return Result.error("代码预览失败: " + e.getMessage());
        }
    }
    
    /**
     * 批量生成代码
     */
    @PostMapping("/batch-generate")
    public Result<String> batchGenerateCode(@RequestBody List<String> tableNames) {
        try {
            int successCount = 0;
            int failCount = 0;
            StringBuilder errorMsg = new StringBuilder();
            
            for (String tableName : tableNames) {
                try {
                    CodeGeneratorRequest request = new CodeGeneratorRequest();
                    request.setTableName(tableName);
                    codeGeneratorService.generateCode(request);
                    successCount++;
                } catch (Exception e) {
                    failCount++;
                    errorMsg.append(tableName).append(": ").append(e.getMessage()).append("; ");
                }
            }
            
            String result = String.format("批量生成完成，成功: %d, 失败: %d", successCount, failCount);
            if (failCount > 0) {
                result += "，失败详情: " + errorMsg.toString();
            }
            
            return Result.success(result);
        } catch (Exception e) {
            return Result.error("批量生成失败: " + e.getMessage());
        }
    }
}