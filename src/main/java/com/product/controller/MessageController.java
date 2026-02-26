package com.product.controller;

import com.product.entity.ConsultationReply;
import com.product.mapper.ConsultationReplyMapper;
import com.product.common.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 消息控制器
 * 
 * @author  
 * @date 2025-01-17
 */
@RestController
@RequestMapping("/message")
@CrossOrigin
public class MessageController {

    @Autowired
    private ConsultationReplyMapper consultationReplyMapper;

    /**
     * 获取消息列表（问诊回复列表）
     */
    @GetMapping("/list")
    public Result getMessageList(@RequestParam Long consultationId,
                                @RequestParam(defaultValue = "1") Integer page,
                                @RequestParam(defaultValue = "50") Integer size) {
        try {
            // 根据问诊ID查询回复列表
            List<ConsultationReply> replies = consultationReplyMapper.selectByConsultationId(consultationId);
            
            // 构造返回数据
            Map<String, Object> data = new HashMap<>();
            data.put("records", replies);
            data.put("total", replies.size());
            data.put("current", page);
            data.put("size", size);
            
            return Result.success(data);
        } catch (Exception e) {
            e.printStackTrace();
            return Result.error("获取消息列表失败");
        }
    }

    /**
     * 发送消息（添加问诊回复）
     */
    @PostMapping("/send")
    public Result sendMessage(@RequestBody ConsultationReply reply) {
        try {
            // 设置创建时间
            reply.setCreateTime(java.time.LocalDateTime.now());
            
            // 插入回复
            int result = consultationReplyMapper.insert(reply);
            
            if (result > 0) {
                return Result.success("发送成功");
            } else {
                return Result.error("发送失败");
            }
        } catch (Exception e) {
            e.printStackTrace();
            return Result.error("发送消息失败");
        }
    }

    /**
     * 标记消息已读（暂时返回成功，实际可根据需要实现）
     */
    @PutMapping("/{messageId}/read")
    public Result markRead(@PathVariable Long messageId) {
        // 这里可以根据需要实现标记已读的逻辑
        return Result.success("标记已读成功");
    }

    /**
     * 获取未读消息数量（暂时返回0，实际可根据需要实现）
     */
    @GetMapping("/unread/count")
    public Result getUnreadCount(@RequestParam Long consultationId) {
        // 这里可以根据需要实现获取未读消息数量的逻辑
        return Result.success(0);
    }
}