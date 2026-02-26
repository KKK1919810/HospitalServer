// API接口测试工具
import {
  departmentAPI,
  doctorAPI,
  medicineAPI,
  medicineCategoryAPI,
  appointmentAPI,
  consultationAPI,
  cartAPI,
  orderAPI,
  userAPI,
  scheduleAPI,
} from "./api.js";

// 测试结果统计
let testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  details: [],
};

// 执行单个API测试
const runSingleTest = async (testName, apiFunction, params = null) => {
  testResults.total++;
  const startTime = Date.now();

  try {
    console.log(`🧪 测试开始: ${testName}`);

    let result;
    if (params) {
      result = await apiFunction(params);
    } else {
      result = await apiFunction();
    }

    const endTime = Date.now();
    const duration = endTime - startTime;

    if (result && result.code === 200) {
      testResults.passed++;
      const detail = {
        name: testName,
        status: "PASS",
        duration: `${duration}ms`,
        data: result.data,
        message: "测试通过",
      };
      testResults.details.push(detail);
      console.log(`✅ ${testName} - 通过 (${duration}ms)`);
      return detail;
    } else {
      testResults.failed++;
      const detail = {
        name: testName,
        status: "FAIL",
        duration: `${duration}ms`,
        error: result?.message || "未知错误",
        message: `API返回错误: ${result?.message || "未知错误"}`,
      };
      testResults.details.push(detail);
      console.log(`❌ ${testName} - 失败: ${result?.message || "未知错误"}`);
      return detail;
    }
  } catch (error) {
    testResults.failed++;
    const endTime = Date.now();
    const duration = endTime - startTime;

    const detail = {
      name: testName,
      status: "ERROR",
      duration: `${duration}ms`,
      error: error.message || error,
      message: `网络或系统错误: ${error.message || error}`,
    };
    testResults.details.push(detail);
    console.log(`💥 ${testName} - 异常: ${error.message || error}`);
    return detail;
  }
};

// 基础API测试套件
export const runBasicAPITests = async () => {
  console.log("🚀 开始执行基础API测试...");
  testResults = { total: 0, passed: 0, failed: 0, details: [] };

  // 科室相关测试
  await runSingleTest("获取科室列表", departmentAPI.getList);
  await runSingleTest("分页查询科室", departmentAPI.getPage, {
    page: 1,
    size: 10,
  });

  // 医生相关测试
  await runSingleTest("获取医生列表", doctorAPI.getList);
  await runSingleTest("分页查询医生", doctorAPI.getPage, { page: 1, size: 10 });

  // 药品相关测试
  await runSingleTest("获取药品列表", medicineAPI.getList);
  await runSingleTest("分页查询药品", medicineAPI.getPage, {
    page: 1,
    size: 10,
  });

  // 药品分类测试
  await runSingleTest("获取药品分类列表", medicineCategoryAPI.getList);
  await runSingleTest("分页查询药品分类", medicineCategoryAPI.getPage, {
    page: 1,
    size: 10,
  });

  // 医生排班测试
  await runSingleTest("获取排班列表", scheduleAPI.getList);
  await runSingleTest("分页查询排班", scheduleAPI.getPage, {
    page: 1,
    size: 10,
  });

  return testResults;
};

// 用户相关API测试（需要登录）
export const runUserAPITests = async () => {
  console.log("🔐 开始执行用户相关API测试...");
  const userTestResults = { total: 0, passed: 0, failed: 0, details: [] };

  // 预约相关测试
  await runSingleTest("分页查询预约", appointmentAPI.getPageVO, {
    page: 1,
    size: 10,
  });

  // 问诊相关测试
  await runSingleTest("分页查询问诊", consultationAPI.getPageVO, {
    page: 1,
    size: 10,
  });

  // 购物车相关测试
  await runSingleTest("分页查询购物车", cartAPI.getPage, { page: 1, size: 10 });

  // 订单相关测试
  await runSingleTest("分页查询订单", orderAPI.getPage, { page: 1, size: 10 });

  return userTestResults;
};

// 完整API测试
export const runFullAPITests = async () => {
  console.log("🎯 开始执行完整API测试套件...");

  // 执行基础测试
  const basicResults = await runBasicAPITests();

  // 执行用户测试
  const userResults = await runUserAPITests();

  // 合并结果
  const fullResults = {
    total: basicResults.total + userResults.total,
    passed: basicResults.passed + userResults.passed,
    failed: basicResults.failed + userResults.failed,
    details: [...basicResults.details, ...userResults.details],
  };

  // 输出测试报告
  console.log("\n📊 测试报告:");
  console.log(`总计: ${fullResults.total} 个测试`);
  console.log(`通过: ${fullResults.passed} 个`);
  console.log(`失败: ${fullResults.failed} 个`);
  console.log(
    `成功率: ${((fullResults.passed / fullResults.total) * 100).toFixed(2)}%`,
  );

  return fullResults;
};

// 性能测试
export const runPerformanceTests = async () => {
  console.log("⚡ 开始执行性能测试...");

  const performanceResults = [];
  const testCount = 5; // 每个接口测试5次

  // 测试科室列表接口性能
  const deptTimes = [];
  for (let i = 0; i < testCount; i++) {
    const startTime = Date.now();
    try {
      await departmentAPI.getList();
      deptTimes.push(Date.now() - startTime);
    } catch (error) {
      console.error("性能测试失败:", error);
    }
  }

  const avgDeptTime = deptTimes.reduce((a, b) => a + b, 0) / deptTimes.length;
  performanceResults.push({
    api: "科室列表",
    avgTime: `${avgDeptTime.toFixed(2)}ms`,
    minTime: `${Math.min(...deptTimes)}ms`,
    maxTime: `${Math.max(...deptTimes)}ms`,
  });

  // 测试医生列表接口性能
  const doctorTimes = [];
  for (let i = 0; i < testCount; i++) {
    const startTime = Date.now();
    try {
      await doctorAPI.getList();
      doctorTimes.push(Date.now() - startTime);
    } catch (error) {
      console.error("性能测试失败:", error);
    }
  }

  const avgDoctorTime =
    doctorTimes.reduce((a, b) => a + b, 0) / doctorTimes.length;
  performanceResults.push({
    api: "医生列表",
    avgTime: `${avgDoctorTime.toFixed(2)}ms`,
    minTime: `${Math.min(...doctorTimes)}ms`,
    maxTime: `${Math.max(...doctorTimes)}ms`,
  });

  console.log("\n⚡ 性能测试报告:");
  performanceResults.forEach((result) => {
    console.log(
      `${result.api}: 平均 ${result.avgTime}, 最快 ${result.minTime}, 最慢 ${result.maxTime}`,
    );
  });

  return performanceResults;
};

// 导出测试工具
export default {
  runBasicAPITests,
  runUserAPITests,
  runFullAPITests,
  runPerformanceTests,
  runSingleTest,
};
