package com.product.util;

import java.sql.*;

public class DatabaseChecker {
    private static final String URL = "jdbc:mysql://localhost:3306/hospital_db?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai";
    private static final String USERNAME = "root";
    private static final String PASSWORD = "123456";

    public static void main(String[] args) {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            Connection conn = DriverManager.getConnection(URL, USERNAME, PASSWORD);
            
            String sql = "SELECT id, title, images FROM consultation WHERE id = 1";
            PreparedStatement stmt = conn.prepareStatement(sql);
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                Long id = rs.getLong("id");
                String title = rs.getString("title");
                String images = rs.getString("images");
                
                System.out.println("ID: " + id);
                System.out.println("Title: " + title);
                System.out.println("Images: " + (images == null ? "NULL" : "'" + images + "'"));
                System.out.println("Images length: " + (images == null ? "NULL" : images.length()));
            }
            
            rs.close();
            stmt.close();
            conn.close();
            
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}