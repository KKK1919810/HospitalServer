package com.product.utils;

/**
 * JWT工具类
 * 简化版本，用于从token中提取用户ID
 */
public class JwtUtil {
    
    /**
     * 从token中获取用户ID
     * 解析前端传来的token格式：user_token_{userId}
     * @param token JWT token
     * @return 用户ID
     */
    public static Long getUserIdFromToken(String token) {
        if (token == null || token.trim().isEmpty()) {
            throw new RuntimeException("Token不能为空");
        }
        
        // 前端token格式：user_token_{userId}
        if (token.startsWith("user_token_")) {
            try {
                String userIdStr = token.substring("user_token_".length());
                return Long.parseLong(userIdStr);
            } catch (NumberFormatException e) {
                throw new RuntimeException("Token格式错误，无法解析用户ID");
            }
        } else {
            throw new RuntimeException("Token格式错误，应以user_token_开头");
        }
    }
    
    /**
     * 验证token是否有效
     * @param token JWT token
     * @return 是否有效
     */
    public static boolean validateToken(String token) {
        // 简化实现：只要token不为空就认为有效
        return token != null && !token.trim().isEmpty();
    }
}