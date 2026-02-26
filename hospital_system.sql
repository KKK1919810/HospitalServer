/*
 Navicat Premium Data Transfer

 Source Server         : localhost
 Source Server Type    : MySQL
 Source Server Version : 50732
 Source Host           : localhost:3306
 Source Schema         : hospital_system

 Target Server Type    : MySQL
 Target Server Version : 50732
 File Encoding         : 65001

 Date: 12/11/2025 17:17:31
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for admins
-- ----------------------------
DROP TABLE IF EXISTS `admins`;
CREATE TABLE `admins`  (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '管理员ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '用户名',
  `password` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '密码',
  `real_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '真实姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '手机号',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '邮箱',
  `avatar` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '头像',
  `permissions` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '权限列表(JSON格式)',
  `status` tinyint(4) NULL DEFAULT 1 COMMENT '状态(0:禁用 1:正常)',
  `created_time` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `updated_at` timestamp(0) NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_username`(`username`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '管理员表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of admins
-- ----------------------------
INSERT INTO `admins` VALUES (1, 'admin', 'admin123', '系统管理员', NULL, NULL, NULL, '[\"*\"]', 1, '2025-08-29 10:33:06', '2025-08-29 10:33:06');

-- ----------------------------
-- Table structure for appointment
-- ----------------------------
DROP TABLE IF EXISTS `appointment`;
CREATE TABLE `appointment`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '预约ID',
  `appointment_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '预约单号',
  `user_id` bigint(20) NOT NULL COMMENT '用户ID',
  `patient_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '就诊人姓名',
  `patient_id_card` varchar(18) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '就诊人身份证',
  `patient_phone` varchar(11) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '就诊人手机号',
  `doctor_id` bigint(20) NOT NULL COMMENT '医生ID',
  `department_id` bigint(20) NOT NULL COMMENT '科室ID',
  `schedule_id` bigint(20) NOT NULL COMMENT '排班ID',
  `slot_id` bigint(20) NOT NULL COMMENT '时段ID',
  `appointment_date` date NOT NULL COMMENT '预约日期',
  `appointment_time` time(0) NOT NULL COMMENT '预约时间',
  `registration_fee` decimal(10, 2) NOT NULL DEFAULT 0.00 COMMENT '挂号费',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：1-待就诊，2-已就诊，3-已取消，4-已退费',
  `cancel_reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '取消原因',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_appointment_no`(`appointment_no`) USING BTREE,
  INDEX `idx_user_id`(`user_id`) USING BTREE,
  INDEX `idx_doctor_id`(`doctor_id`) USING BTREE,
  INDEX `idx_appointment_date`(`appointment_date`) USING BTREE,
  INDEX `idx_status`(`status`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 9 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '预约记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of appointment
-- ----------------------------
INSERT INTO `appointment` VALUES (2, 'APT202401150002', 2, '李四', '110101199002022345', '13800138002', 1, 1, 1, 2, '2024-01-15', '08:15:00', 15.00, 2, NULL, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `appointment` VALUES (3, 'APT202401160001', 3, '王五', '110101199003033456', '13800138003', 3, 3, 6, 1, '2025-09-19', '08:00:00', 12.00, 1, NULL, '2025-09-03 15:37:14', '2025-09-19 11:57:53');
INSERT INTO `appointment` VALUES (4, 'YY20251012211207365', 1, '张三1', '110101199001011234', '13800138001', 3, 3, 14, 1, '2025-10-13', '08:00:00', 10.00, 1, NULL, '2025-10-12 21:12:08', '2025-10-12 21:12:08');
INSERT INTO `appointment` VALUES (5, 'YY20251012212636477', 1, '张三1', '110101199001011234', '13800138001', 3, 3, 14, 2, '2025-10-13', '08:15:00', 10.00, 1, NULL, '2025-10-12 21:26:36', '2025-10-12 21:26:36');
INSERT INTO `appointment` VALUES (6, 'YY20251012213230378', 1, '张三1', '110101199001011234', '13800138001', 3, 3, 14, 3, '2025-10-13', '08:30:00', 10.00, 1, NULL, '2025-10-12 21:32:31', '2025-10-12 21:32:31');
INSERT INTO `appointment` VALUES (7, 'YY20251012230632486', 1, '张三1', '110101199001011234', '13800138001', 3, 3, 14, 4, '2025-10-13', '08:45:00', 10.00, 3, NULL, '2025-10-12 23:06:32', '2025-10-12 23:26:48');
INSERT INTO `appointment` VALUES (8, 'YY20251112120809194', 1, '张三1', NULL, '13800138001', 3, 3, 17, 1, '2025-11-12', '14:00:00', 10.00, 1, NULL, '2025-11-12 12:08:09', '2025-11-12 12:08:09');

-- ----------------------------
-- Table structure for article
-- ----------------------------
DROP TABLE IF EXISTS `article`;
CREATE TABLE `article`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '文章ID',
  `title` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '文章标题',
  `image` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '封面图片URL',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '文章内容',
  `author` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '作者',
  `read_count` int(11) NOT NULL DEFAULT 0 COMMENT '阅读次数',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：0-下线，1-上线',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_article_status`(`status`) USING BTREE,
  INDEX `idx_article_create_time`(`create_time`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '文章表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of article
-- ----------------------------
INSERT INTO `article` VALUES (1, '春季养生小贴士', '/upload/8e81daeec7ca45c49836c45d55adf75e.jpeg', '春季是万物复苏的季节，也是养生的好时机。在这个季节里，我们应该注意以下几个方面：\n\n1. 饮食调理：多吃新鲜蔬菜和水果，少吃油腻食物\n2. 运动锻炼：适当进行户外运动，如散步、慢跑等\n3. 作息规律：保持充足的睡眠，早睡早起\n4. 情绪调节：保持心情愉悦，避免过度焦虑\n\n通过这些方法，可以有效提高身体免疫力，预防春季常见疾病。', '健康专家', 165, 1, '2025-09-30 10:57:45', '2025-11-12 12:04:55');
INSERT INTO `article` VALUES (2, '夏季防暑降温指南', '/upload/990e1cb6c5a04c40aa2854a3977ae032.jpeg', '夏季高温炎热，容易引发中暑等健康问题。以下是一些实用的防暑降温方法：\n\n1. 合理饮水：每天至少喝8杯水，及时补充水分\n2. 避免高温时段外出：上午10点到下午4点尽量待在室内\n3. 穿着透气衣物：选择浅色、宽松、透气的衣服\n4. 饮食清淡：多吃清热解暑的食物，如绿豆汤、西瓜等\n5. 适当使用空调：室内外温差不宜过大\n\n做好这些防护措施，让您安全度过炎热夏季。', '养生顾问', 204, 1, '2025-09-30 10:57:45', '2025-10-11 15:07:56');
INSERT INTO `article` VALUES (3, '秋冬季节如何预防感冒', '/upload/86dba576b81d490e9b271ec244ff21b4.jpg', '秋冬季节是感冒高发期，预防感冒需要从多个方面入手：\n\n1. 增强免疫力：\n   - 均衡饮食，多吃富含维生素C的食物\n   - 适量运动，提高身体抵抗力\n   - 保证充足睡眠\n\n2. 个人卫生：\n   - 勤洗手，避免用手触摸口鼻\n   - 咳嗽打喷嚏时用纸巾遮挡\n   - 避免与感冒患者密切接触\n\n3. 环境调节：\n   - 保持室内空气流通\n   - 适当增减衣物，避免受凉\n   - 多喝温开水\n\n预防胜于治疗，做好这些措施可以大大降低感冒风险。', '医学专家', 90, 1, '2025-09-30 10:57:45', '2025-10-11 15:08:00');

-- ----------------------------
-- Table structure for consultation
-- ----------------------------
DROP TABLE IF EXISTS `consultation`;
CREATE TABLE `consultation`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '问诊ID',
  `consultation_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '问诊单号',
  `user_id` bigint(20) NOT NULL COMMENT '用户ID',
  `doctor_id` bigint(20) NOT NULL COMMENT '医生ID',
  `patient_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '患者姓名',
  `patient_age` int(11) NULL DEFAULT NULL COMMENT '患者年龄',
  `patient_gender` tinyint(4) NULL DEFAULT NULL COMMENT '患者性别：1-男，2-女',
  `title` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '问诊标题',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '病情描述',
  `images` json NULL COMMENT '图片附件（JSON数组）',
  `consultation_fee` decimal(10, 2) NOT NULL DEFAULT 0.00 COMMENT '问诊费用',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：1-待回复，2-已回复，3-已关闭',
  `reply_time` datetime(0) NULL DEFAULT NULL COMMENT '医生回复时间',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_consultation_no`(`consultation_no`) USING BTREE,
  INDEX `idx_user_id`(`user_id`) USING BTREE,
  INDEX `idx_doctor_id`(`doctor_id`) USING BTREE,
  INDEX `idx_status`(`status`) USING BTREE,
  INDEX `idx_create_time`(`create_time`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '问诊记录表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of consultation
-- ----------------------------
INSERT INTO `consultation` VALUES (1, 'CON202401150001', 1, 1, '张三', 34, 1, '胸闷气短咨询', '最近几天感觉胸闷气短，特别是爬楼梯的时候，想咨询一下是什么原因', NULL, 50.00, 2, '2025-09-09 11:23:30', '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `consultation` VALUES (2, 'CON202401150002', 2, 3, '李四的孩子', 5, 1, '小儿发热咨询', '孩子发热38.5度，已经持续2天，食欲不振，请问需要如何处理', NULL, 40.00, 2, NULL, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `consultation` VALUES (3, 'CON202401150003', 3, 2, '王五', 45, 1, '腹痛咨询', '右下腹疼痛，按压时疼痛加重，担心是阑尾炎', NULL, 45.00, 1, NULL, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `consultation` VALUES (4, 'CON20250928163908177', 1, 3, '阿三', 6, 1, '肚子疼', '肚子疼哦的', '[]', 40.00, 2, '2025-09-28 16:46:49', '2025-09-28 16:39:09', '2025-11-11 15:49:37');
INSERT INTO `consultation` VALUES (5, 'CON20251014002451673', 1, 1, '小小', 12, 1, '肚子疼，头也疼', '我吃错药了，所以肚子疼', '[]', 50.00, 1, NULL, '2025-10-14 00:24:52', '2025-11-11 15:49:45');
INSERT INTO `consultation` VALUES (6, 'CON20251112122630701', 1, 3, '张三', 35, 1, '头疼，晚上睡不好', '半夜失眠，总是睡不好', NULL, 40.00, 2, '2025-11-12 12:27:13', '2025-11-12 12:26:30', '2025-11-12 12:26:30');
INSERT INTO `consultation` VALUES (7, 'CON20251112125937622', 1, 3, '李四', 35, 1, '123', '123123123', NULL, 40.00, 2, '2025-11-12 13:00:15', '2025-11-12 12:59:38', '2025-11-12 12:59:38');

-- ----------------------------
-- Table structure for consultation_reply
-- ----------------------------
DROP TABLE IF EXISTS `consultation_reply`;
CREATE TABLE `consultation_reply`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '回复ID',
  `consultation_id` bigint(20) NOT NULL COMMENT '问诊ID',
  `doctor_id` bigint(20) NOT NULL COMMENT '医生ID',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '回复内容',
  `images` json NULL COMMENT '图片附件（JSON数组）',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_consultation_id`(`consultation_id`) USING BTREE,
  INDEX `idx_doctor_id`(`doctor_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '问诊回复表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of consultation_reply
-- ----------------------------
INSERT INTO `consultation_reply` VALUES (1, 2, 3, '根据您描述的症状，孩子可能是病毒性感冒引起的发热。建议：1.多喝水，注意休息；2.物理降温，如温水擦浴；3.如果体温超过39度可以服用退热药；4.观察3天，如果症状加重请及时就医。', NULL, '2025-09-03 15:37:14');
INSERT INTO `consultation_reply` VALUES (2, 1, 1, '建议拍一下心脏彩超，结合具体情况进行复查', NULL, '2025-09-09 11:23:30');
INSERT INTO `consultation_reply` VALUES (3, 4, 3, '多喝热水哦，注意保暖，禁忌生冷辛辣刺激食物', NULL, '2025-09-28 16:46:49');
INSERT INTO `consultation_reply` VALUES (4, 6, 3, '晚上早点睡，不要老是看手机', NULL, '2025-11-12 12:27:13');
INSERT INTO `consultation_reply` VALUES (5, 7, 3, '注意休息，多喝热水。', NULL, '2025-11-12 13:00:15');

-- ----------------------------
-- Table structure for department
-- ----------------------------
DROP TABLE IF EXISTS `department`;
CREATE TABLE `department`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '科室ID',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '科室名称',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '科室描述',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '科室表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of department
-- ----------------------------
INSERT INTO `department` VALUES (1, '内科', '内科是医院的重要科室，主要诊治内脏器官的疾病', 1, '2025-09-03 15:37:14');
INSERT INTO `department` VALUES (2, '外科', '外科是以手术为主要治疗手段的临床医学科室', 1, '2025-09-03 15:37:14');
INSERT INTO `department` VALUES (3, '儿科', '儿科是专门研究儿童健康与疾病防治的医学分支', 1, '2025-09-03 15:37:14');

-- ----------------------------
-- Table structure for doctor
-- ----------------------------
DROP TABLE IF EXISTS `doctor`;
CREATE TABLE `doctor`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '医生ID',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '医生姓名',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '医生编号',
  `department_id` bigint(20) NOT NULL COMMENT '科室ID',
  `title` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '职称',
  `specialty` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '专长介绍',
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '头像',
  `introduction` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '个人简介',
  `consultation_fee` decimal(10, 2) NULL DEFAULT 0.00 COMMENT '问诊费用',
  `registration_fee` decimal(10, 2) NULL DEFAULT 0.00 COMMENT '挂号费用',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_code`(`code`) USING BTREE,
  INDEX `idx_department_id`(`department_id`) USING BTREE,
  INDEX `idx_status`(`status`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '医生表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of doctor
-- ----------------------------
INSERT INTO `doctor` VALUES (1, '张医生', 'DOC001', 1, '主任医师', '心血管疾病、高血压、糖尿病', '/upload/c3ad912d8e2c4ac5b7eda63ca4beb999.jpeg', '从事内科临床工作20年，擅长心血管疾病诊治', 50.00, 15.00, 0, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `doctor` VALUES (2, '李医生', 'DOC002', 2, '副主任医师', '普外科手术、腹腔镜手术', '/upload/b3e97d9d303a4ce98e40cd02721d76ac.jpeg', '从事外科临床工作15年，擅长微创手术', 45.00, 12.00, 0, '2025-09-03 15:37:14', '2025-09-29 15:03:14');
INSERT INTO `doctor` VALUES (3, '王医生', 'DOC003', 3, '主治医师', '儿童常见病、新生儿疾病', '/upload/3177c53b0d8c4468a3459820dcc0d676.png', '从事儿科临床工作10年，对儿童疾病有丰富经验', 40.00, 10.00, 1, '2025-09-03 15:37:14', '2025-09-29 15:03:17');

-- ----------------------------
-- Table structure for doctor_schedule
-- ----------------------------
DROP TABLE IF EXISTS `doctor_schedule`;
CREATE TABLE `doctor_schedule`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '排班ID',
  `doctor_id` bigint(20) NOT NULL COMMENT '医生ID',
  `schedule_date` date NOT NULL COMMENT '排班日期',
  `time_period` tinyint(4) NOT NULL COMMENT '时段：1-上午，2-下午',
  `start_time` time(0) NOT NULL COMMENT '开始时间',
  `end_time` time(0) NOT NULL COMMENT '结束时间',
  `total_slots` int(11) NOT NULL DEFAULT 0 COMMENT '总号源数',
  `available_slots` int(11) NOT NULL DEFAULT 0 COMMENT '可用号源数',
  `slot_duration` int(11) NOT NULL DEFAULT 15 COMMENT '每个号源时长（分钟）',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：0-停诊，1-正常',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_doctor_date_period`(`doctor_id`, `schedule_date`, `time_period`) USING BTREE,
  INDEX `idx_schedule_date`(`schedule_date`) USING BTREE,
  INDEX `idx_status`(`status`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 18 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '医生排班表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of doctor_schedule
-- ----------------------------
INSERT INTO `doctor_schedule` VALUES (1, 1, '2024-01-15', 1, '08:00:00', '12:00:00', 16, 12, 15, 1, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `doctor_schedule` VALUES (2, 1, '2024-01-15', 2, '14:00:00', '18:00:00', 16, 15, 15, 1, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `doctor_schedule` VALUES (3, 2, '2024-01-16', 1, '08:30:00', '12:00:00', 14, 10, 15, 1, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `doctor_schedule` VALUES (4, 3, '2025-09-18', 1, '08:00:00', '12:00:00', 16, 14, 15, 1, '2025-09-18 15:44:42', '2025-09-18 15:44:42');
INSERT INTO `doctor_schedule` VALUES (5, 3, '2025-09-18', 2, '14:00:00', '18:00:00', 16, 16, 15, 1, '2025-09-18 15:44:42', '2025-09-18 15:44:42');
INSERT INTO `doctor_schedule` VALUES (6, 3, '2025-09-19', 1, '08:00:00', '12:00:00', 16, 15, 15, 1, '2025-09-18 15:44:42', '2025-09-18 15:44:42');
INSERT INTO `doctor_schedule` VALUES (7, 3, '2025-09-19', 2, '14:00:00', '18:00:00', 16, 16, 15, 1, '2025-09-18 15:44:42', '2025-09-18 15:44:42');
INSERT INTO `doctor_schedule` VALUES (8, 3, '2025-09-20', 1, '08:00:00', '12:00:00', 16, 12, 15, 1, '2025-09-18 15:44:42', '2025-09-18 15:44:42');
INSERT INTO `doctor_schedule` VALUES (9, 3, '2025-09-20', 2, '14:00:00', '18:00:00', 16, 15, 15, 1, '2025-09-18 15:44:42', '2025-09-18 15:44:42');
INSERT INTO `doctor_schedule` VALUES (12, 3, '2025-09-22', 1, '08:00:00', '12:00:00', 16, 10, 15, 1, '2025-09-18 15:44:42', '2025-09-18 15:44:42');
INSERT INTO `doctor_schedule` VALUES (13, 3, '2025-10-11', 2, '14:00:00', '18:00:00', 16, 14, 15, 1, '2025-09-18 15:44:42', '2025-10-11 16:41:50');
INSERT INTO `doctor_schedule` VALUES (14, 3, '2025-10-13', 1, '08:00:00', '12:00:00', 16, 11, 15, 1, '2025-09-18 15:44:42', '2025-10-12 23:11:03');
INSERT INTO `doctor_schedule` VALUES (15, 3, '2025-09-23', 2, '14:00:00', '18:00:00', 16, 16, 15, 1, '2025-09-18 15:44:42', '2025-09-18 15:44:42');
INSERT INTO `doctor_schedule` VALUES (16, 3, '2025-11-13', 1, '08:00:00', '12:00:00', 16, 13, 15, 1, '2025-09-18 15:44:42', '2025-09-18 15:44:42');
INSERT INTO `doctor_schedule` VALUES (17, 3, '2025-11-12', 2, '14:00:00', '18:00:00', 16, 14, 15, 1, '2025-09-18 15:44:42', '2025-11-12 12:08:09');

-- ----------------------------
-- Table structure for doctors
-- ----------------------------
DROP TABLE IF EXISTS `doctors`;
CREATE TABLE `doctors`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '用户名',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '密码（加密）',
  `real_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '真实姓名',
  `phone` varchar(11) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '手机号',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '邮箱',
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '头像',
  `last_login_time` datetime(0) NULL DEFAULT NULL COMMENT '最后登录时间',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  `code` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '医生编号',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_username`(`username`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '医生用户表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of doctors
-- ----------------------------
INSERT INTO `doctors` VALUES (1, 'doctor_zhang', '123456', '张医生', '13900139001', 'zhang.doctor@hospital.com', '/upload/a36da5f3f94345e69eb17bec1afc0016.jpeg', NULL, '2025-09-03 15:37:14', '2025-09-29 15:42:18', 'DOC001');
INSERT INTO `doctors` VALUES (2, 'doctor_li', '123456', '李医生', '13900139002', 'li.doctor@hospital.com', '/upload/1c873d9d2da542caa63167d5eede7936.jpeg', NULL, '2025-09-03 15:37:14', '2025-09-29 15:42:22', 'DOC002');
INSERT INTO `doctors` VALUES (3, 'doctor_wang', '1234567', '王医生', '13900139003', 'wang.doctor@hospital.com', '/upload/a947ec0006194a2fa1cba660fef798fd.png', NULL, '2025-09-03 15:37:14', '2025-09-29 15:42:24', 'DOC003');

-- ----------------------------
-- Table structure for medicine
-- ----------------------------
DROP TABLE IF EXISTS `medicine`;
CREATE TABLE `medicine`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '药品ID',
  `name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '药品名称',
  `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '药品编码',
  `category_id` bigint(20) NOT NULL COMMENT '分类ID',
  `specification` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '规格',
  `unit` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '单位',
  `manufacturer` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '生产厂家',
  `price` decimal(10, 2) NOT NULL DEFAULT 0.00 COMMENT '价格',
  `stock` int(11) NOT NULL DEFAULT 0 COMMENT '库存数量',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '药品描述',
  `usage` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '用法用量',
  `contraindication` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '禁忌',
  `side_effects` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '不良反应',
  `images` json NULL COMMENT '药品图片（JSON数组）',
  `is_prescription` tinyint(4) NOT NULL DEFAULT 0 COMMENT '是否处方药：0-非处方药，1-处方药',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：0-下架，1-上架',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_code`(`code`) USING BTREE,
  INDEX `idx_category_id`(`category_id`) USING BTREE,
  INDEX `idx_name`(`name`) USING BTREE,
  INDEX `idx_status`(`status`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '药品信息表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of medicine
-- ----------------------------
INSERT INTO `medicine` VALUES (1, '感康复方氨酚烷胺片', 'MED001', 1, '12片/盒', '盒', '吉林省吴太感康药业有限公司', 15.80, 500, '用于缓解普通感冒及流行性感冒引起的发热、头痛、四肢酸痛等症状', '口服，成人一次1片，一日2次', NULL, NULL, '[\"/upload/e69d0f327a99472891352aa373f0e73a.jpg\"]', 0, 1, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `medicine` VALUES (2, '硝苯地平缓释片', 'MED002', 2, '30mg*7片/盒', '盒', '拜耳医药保健有限公司', 28.50, 200, '用于治疗高血压、心绞痛', '口服，一次1片，一日1次，餐后服用', NULL, NULL, '[\"/upload/9ab44707feda42a8803791b3f25869e7.jpg\"]', 1, 1, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `medicine` VALUES (3, '奥美拉唑肠溶胶囊', 'MED003', 3, '20mg*14粒/盒', '盒', '阿斯利康制药有限公司', 32.00, 300, '用于胃溃疡、十二指肠溃疡、反流性食管炎等', '口服，一次1粒，一日1-2次，餐前服用', NULL, NULL, '[\"/upload/2f90f2fa8d404425870a39a92bfb1d51.jpg\"]', 1, 1, '2025-09-03 15:37:14', '2025-09-03 15:37:14');

-- ----------------------------
-- Table structure for medicine_category
-- ----------------------------
DROP TABLE IF EXISTS `medicine_category`;
CREATE TABLE `medicine_category`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '分类名称',
  `sort_order` int(11) NOT NULL DEFAULT 0 COMMENT '排序',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_status`(`status`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '药品分类表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of medicine_category
-- ----------------------------
INSERT INTO `medicine_category` VALUES (1, '感冒发热', 1, 1, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `medicine_category` VALUES (2, '心血管用药', 2, 1, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `medicine_category` VALUES (3, '消化系统用药', 3, 1, '2025-09-03 15:37:14', '2025-09-03 15:37:14');

-- ----------------------------
-- Table structure for medicine_order
-- ----------------------------
DROP TABLE IF EXISTS `medicine_order`;
CREATE TABLE `medicine_order`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '订单ID',
  `order_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '订单号',
  `user_id` bigint(20) NOT NULL COMMENT '用户ID',
  `receiver_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '收货人姓名',
  `receiver_phone` varchar(11) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '收货人电话',
  `receiver_address` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '收货地址',
  `total_amount` decimal(10, 2) NOT NULL DEFAULT 0.00 COMMENT '订单总金额',
  `actual_amount` decimal(10, 2) NOT NULL DEFAULT 0.00 COMMENT '实付金额',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：1-待付款，2-待发货，3-待收货，4-已完成，5-已评价',
  `payment_time` datetime(0) NULL DEFAULT NULL COMMENT '付款时间',
  `shipping_time` datetime(0) NULL DEFAULT NULL COMMENT '发货时间',
  `delivery_time` datetime(0) NULL DEFAULT NULL COMMENT '收货时间',
  `cancel_reason` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '取消原因',
  `remark` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '备注',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_order_no`(`order_no`) USING BTREE,
  INDEX `idx_user_id`(`user_id`) USING BTREE,
  INDEX `idx_status`(`status`) USING BTREE,
  INDEX `idx_create_time`(`create_time`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 18 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '药品订单表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of medicine_order
-- ----------------------------
INSERT INTO `medicine_order` VALUES (1, 'ORD202401150001', 1, '张三', '13800138001', '北京市朝阳区某某街道123号', 47.60, 47.60, 4, '2024-01-15 10:30:00', NULL, NULL, NULL, NULL, '2025-09-03 15:37:14', '2025-10-10 15:17:56');
INSERT INTO `medicine_order` VALUES (2, 'ORD202401150002', 2, '李四', '13800138002', '北京市海淀区某某路456号', 15.80, 15.80, 4, '2024-01-15 14:20:00', NULL, NULL, NULL, NULL, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `medicine_order` VALUES (3, 'ORD202401160001', 3, '王五', '13800138003', '北京市西城区某某胡同789号', 32.00, 32.00, 2, NULL, NULL, NULL, NULL, NULL, '2025-09-03 15:37:14', '2025-10-10 15:16:40');
INSERT INTO `medicine_order` VALUES (15, 'ORD1758617525976', 1, '张三', '138****8888', '广东省深圳市南山区科技园南区深南大道10000号', 60.50, 60.50, 4, NULL, NULL, NULL, NULL, '', '2025-09-23 16:52:06', '2025-10-14 11:36:41');
INSERT INTO `medicine_order` VALUES (16, 'ORD1760372786695', 1, '张三', '13888888888', '广东省深圳市南山区科技园南区深南大道10000号', 60.50, 60.50, 4, NULL, NULL, NULL, NULL, '', '2025-10-14 00:26:26', '2025-10-14 11:33:33');
INSERT INTO `medicine_order` VALUES (17, 'ORD1762921711305', 1, '张三', '13893525035', '广东省深圳市南山区科技园南区深南大道10000号', 60.50, 60.50, 4, '2025-11-12 12:28:31', NULL, NULL, NULL, '', '2025-11-12 12:28:31', '2025-11-12 12:29:20');

-- ----------------------------
-- Table structure for medicine_order_item
-- ----------------------------
DROP TABLE IF EXISTS `medicine_order_item`;
CREATE TABLE `medicine_order_item`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '明细ID',
  `order_id` bigint(20) NOT NULL COMMENT '订单ID',
  `medicine_id` bigint(20) NOT NULL COMMENT '药品ID',
  `medicine_name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '药品名称',
  `medicine_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '药品编码',
  `specification` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '规格',
  `unit` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '单位',
  `price` decimal(10, 2) NOT NULL COMMENT '单价',
  `quantity` int(11) NOT NULL COMMENT '数量',
  `total_price` decimal(10, 2) NOT NULL COMMENT '小计',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_order_id`(`order_id`) USING BTREE,
  INDEX `idx_medicine_id`(`medicine_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '订单明细表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of medicine_order_item
-- ----------------------------
INSERT INTO `medicine_order_item` VALUES (1, 1, 1, '感康复方氨酚烷胺片', 'MED001', '12片/盒', '盒', 15.80, 1, 15.80, '2025-09-03 15:37:14');
INSERT INTO `medicine_order_item` VALUES (2, 1, 3, '奥美拉唑肠溶胶囊', 'MED003', '20mg*14粒/盒', '盒', 32.00, 1, 32.00, '2025-09-03 15:37:14');
INSERT INTO `medicine_order_item` VALUES (3, 2, 1, '感康复方氨酚烷胺片', 'MED001', '12片/盒', '盒', 15.80, 1, 15.80, '2025-09-03 15:37:14');
INSERT INTO `medicine_order_item` VALUES (4, 3, 3, '奥美拉唑肠溶胶囊', 'MED003', '20mg*14粒/盒', '盒', 32.00, 1, 32.00, '2025-09-03 15:37:14');
INSERT INTO `medicine_order_item` VALUES (5, 15, 3, '奥美拉唑肠溶胶囊', '', '', '盒', 32.00, 1, 32.00, '2025-09-23 16:52:06');
INSERT INTO `medicine_order_item` VALUES (6, 15, 2, '硝苯地平缓释片', '', '', '盒', 28.50, 1, 28.50, '2025-09-23 16:52:06');
INSERT INTO `medicine_order_item` VALUES (7, 16, 3, '奥美拉唑肠溶胶囊', '', '', '盒', 32.00, 1, 32.00, '2025-10-14 00:26:27');
INSERT INTO `medicine_order_item` VALUES (8, 16, 2, '硝苯地平缓释片', '', '', '盒', 28.50, 1, 28.50, '2025-10-14 00:26:27');
INSERT INTO `medicine_order_item` VALUES (9, 17, 3, '奥美拉唑肠溶胶囊', '', '', '盒', 32.00, 1, 32.00, '2025-11-12 12:28:31');
INSERT INTO `medicine_order_item` VALUES (10, 17, 2, '硝苯地平缓释片', '', '', '盒', 28.50, 1, 28.50, '2025-11-12 12:28:31');

-- ----------------------------
-- Table structure for shopping_cart
-- ----------------------------
DROP TABLE IF EXISTS `shopping_cart`;
CREATE TABLE `shopping_cart`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '购物车ID',
  `user_id` bigint(20) NOT NULL COMMENT '用户ID',
  `medicine_id` bigint(20) NOT NULL COMMENT '药品ID',
  `quantity` int(11) NOT NULL DEFAULT 1 COMMENT '数量',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_user_medicine`(`user_id`, `medicine_id`) USING BTREE,
  INDEX `idx_user_id`(`user_id`) USING BTREE,
  INDEX `idx_medicine_id`(`medicine_id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '购物车表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of shopping_cart
-- ----------------------------
INSERT INTO `shopping_cart` VALUES (2, 2, 3, 2, '2025-09-03 15:37:14', '2025-09-03 15:37:14');
INSERT INTO `shopping_cart` VALUES (3, 3, 1, 1, '2025-09-03 15:37:14', '2025-09-03 15:37:14');

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '用户名',
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '密码（加密）',
  `phone` varchar(11) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '手机号',
  `real_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '真实姓名',
  `id_card` varchar(18) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '身份证号',
  `gender` tinyint(4) NULL DEFAULT NULL COMMENT '性别：0-未知，1-男，2-女',
  `birth_date` date NULL DEFAULT NULL COMMENT '出生日期',
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '头像URL',
  `openid` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '微信openid',
  `unionid` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '微信unionid',
  `status` tinyint(4) NOT NULL DEFAULT 1 COMMENT '状态：0-禁用，1-正常',
  `create_time` datetime(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) COMMENT '创建时间',
  `update_time` datetime(0) NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0) COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_phone`(`phone`) USING BTREE,
  UNIQUE INDEX `uk_username`(`username`) USING BTREE,
  INDEX `idx_openid`(`openid`) USING BTREE,
  INDEX `idx_id_card`(`id_card`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '用户表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES (1, 'zhangsan', '123456', '13800138001', '张三1', '110101199001011234', 1, '1990-01-01', '/upload/c3cdd16320ae45c084a95641433bc9a5.jpg', 'wx_openid_001', NULL, 1, '2025-09-03 15:37:14', '2025-09-18 11:21:45');
INSERT INTO `users` VALUES (2, 'lisi', '123456', '13800138002', '李四', '110101199002022345', 2, '1990-02-02', '/upload/1324ee03d8b049ef9a604e97223c6961.jpg', 'wx_openid_002', NULL, 1, '2025-09-03 15:37:14', '2025-09-18 11:21:50');
INSERT INTO `users` VALUES (3, 'wangwu', '123456', '13800138003', '王五', '110101199003033456', 1, '1990-03-03', '/upload/4fd7f518b44545fb8c62957d9733534d.jpg', 'wx_openid_003', NULL, 1, '2025-09-03 15:37:14', '2025-09-03 15:59:17');

SET FOREIGN_KEY_CHECKS = 1;
