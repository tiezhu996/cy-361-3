import type { FeatureItem, KpiItem, OperationRecord, Equipment, Reservation } from "../types";

export const localFeatures: FeatureItem[] = [
  {
    "id": 1,
    "title": "设备档案与分类管理",
    "description": "支持录入设备名称、型号、编号、存放位置、购置日期、使用说明文档，可上传设备图片，支持按分类（如光学仪器、电子仪器、生化设备）筛选和检索。",
    "status": "已上线",
    "metric": "88%"
  },
  {
    "id": 2,
    "title": "时段预约与资质校验",
    "description": "设备开放预约的最小单位为30分钟，用户选择日期后查看该设备当日可约时段，预约时自动校验用户资质（如是否需要培训认证），冲突时段禁止预约。",
    "status": "排期中",
    "metric": "31 单"
  },
  {
    "id": 3,
    "title": "扫码签到与违约释放",
    "description": "预约成功后生成使用二维码，使用人需在使用开始和结束时扫码签到，系统自动记录实际使用时长，超时未签到自动释放设备并标记违约。",
    "status": "巡检中",
    "metric": "10 项"
  },
  {
    "id": 4,
    "title": "设备维护计划管理",
    "description": "管理员可为设备设定定期维护周期（如每周/每月），维护时段自动从可预约池中剔除，维护完成后记录维护内容、耗材更换情况和维护人。",
    "status": "优化中",
    "metric": "4 级"
  },
  {
    "id": 5,
    "title": "利用率统计报表",
    "description": "管理员可查看设备利用率报表（按周/月/年）、高频使用人排行、设备故障率统计，支持导出Excel格式的月度使用报告。",
    "status": "可导出",
    "metric": "28 条"
  }
];

export const localKpis: KpiItem[] = [
  {
    "label": "今日处理",
    "value": "96",
    "trend": "+12%",
    "tone": "primary"
  },
  {
    "label": "预约/订单",
    "value": "28",
    "trend": "+8%",
    "tone": "warm"
  },
  {
    "label": "履约率",
    "value": "92%",
    "trend": "+3%",
    "tone": "cool"
  },
  {
    "label": "待处理",
    "value": "5",
    "trend": "需跟进",
    "tone": "neutral"
  }
];

export const operationRecords: OperationRecord[] = [
  {
    "key": "ldequipreserve-1",
    "name": "设备档案与分类管理",
    "owner": "运营组",
    "status": "已上线",
    "metric": "88%",
    "priority": "高"
  },
  {
    "key": "ldequipreserve-2",
    "name": "时段预约与资质校验",
    "owner": "管理员",
    "status": "排期中",
    "metric": "31 单",
    "priority": "中"
  },
  {
    "key": "ldequipreserve-3",
    "name": "扫码签到与违约释放",
    "owner": "服务台",
    "status": "巡检中",
    "metric": "10 项",
    "priority": "低"
  },
  {
    "key": "ldequipreserve-4",
    "name": "设备维护计划管理",
    "owner": "财务组",
    "status": "优化中",
    "metric": "4 级",
    "priority": "高"
  },
  {
    "key": "ldequipreserve-5",
    "name": "利用率统计报表",
    "owner": "审核组",
    "status": "可导出",
    "metric": "28 条",
    "priority": "中"
  }
];

export const localEquipments: Equipment[] = [
  {
    id: 1,
    name: "扫描电子显微镜",
    code: "SEM-001",
    location: "A栋301实验室",
    status: "available",
    description: "高分辨率场发射扫描电镜，支持表面形貌观察",
  },
  {
    id: 2,
    name: "X射线衍射仪",
    code: "XRD-002",
    location: "A栋302实验室",
    status: "available",
    description: "X射线多晶衍射仪，用于物相分析",
  },
  {
    id: 3,
    name: "傅里叶红外光谱仪",
    code: "FTIR-003",
    location: "B栋201实验室",
    status: "available",
    description: "傅里叶变换红外光谱仪，用于分子结构分析",
  },
  {
    id: 4,
    name: "紫外可见分光光度计",
    code: "UV-004",
    location: "B栋202实验室",
    status: "available",
    description: "双光束紫外可见分光光度计，用于定量分析",
  },
  {
    id: 5,
    name: "气相色谱质谱联用仪",
    code: "GCMS-005",
    location: "C栋101实验室",
    status: "available",
    description: "气相色谱-质谱联用仪，用于有机成分分析",
  },
  {
    id: 6,
    name: "核磁共振波谱仪",
    code: "NMR-006",
    location: "C栋102实验室",
    status: "available",
    description: "400MHz超导核磁共振波谱仪",
  },
];

export const TIME_SLOTS = [
  { key: "morning", label: "上午 09:00-12:00", startTime: "09:00", endTime: "12:00" },
  { key: "afternoon", label: "下午 14:00-17:00", startTime: "14:00", endTime: "17:00" },
  { key: "evening", label: "晚间 19:00-22:00", startTime: "19:00", endTime: "22:00" },
];

function getFutureDate(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().split("T")[0];
}

export const localReservations: Reservation[] = [
  {
    id: 1,
    userName: "张三",
    userEmail: "zhangsan@edu.cn",
    userPhone: "13800138001",
    equipmentId: 1,
    equipmentName: "扫描电子显微镜",
    reservationDate: getFutureDate(1),
    timeSlot: "morning",
    timeSlotLabel: "上午 09:00-12:00",
    purpose: "材料表面形貌观察",
    status: "approved",
    approver: "管理员",
    approvedAt: new Date(Date.now() - 3600000).toISOString(),
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 2,
    userName: "李四",
    userEmail: "lisi@edu.cn",
    userPhone: "13800138002",
    equipmentId: 2,
    equipmentName: "X射线衍射仪",
    reservationDate: getFutureDate(1),
    timeSlot: "afternoon",
    timeSlotLabel: "下午 14:00-17:00",
    purpose: "晶体结构分析",
    status: "approved",
    approver: "管理员",
    approvedAt: new Date(Date.now() - 1800000).toISOString(),
    createdAt: new Date(Date.now() - 5400000).toISOString(),
  },
  {
    id: 3,
    userName: "王五",
    userEmail: "wangwu@edu.cn",
    userPhone: "13800138003",
    equipmentId: 1,
    equipmentName: "扫描电子显微镜",
    reservationDate: getFutureDate(2),
    timeSlot: "morning",
    timeSlotLabel: "上午 09:00-12:00",
    purpose: "纳米颗粒表征",
    status: "pending",
    approver: "",
    approvedAt: "",
    createdAt: new Date(Date.now() - 900000).toISOString(),
  },
  {
    id: 4,
    userName: "赵六",
    userEmail: "zhaoliu@edu.cn",
    userPhone: "13800138004",
    equipmentId: 3,
    equipmentName: "傅里叶红外光谱仪",
    reservationDate: getFutureDate(3),
    timeSlot: "evening",
    timeSlotLabel: "晚间 19:00-22:00",
    purpose: "官能团分析",
    status: "pending",
    approver: "",
    approvedAt: "",
    createdAt: new Date(Date.now() - 600000).toISOString(),
  },
];

