CREATE TABLE IF NOT EXISTS operation_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  module_name VARCHAR(120) NOT NULL,
  owner_name VARCHAR(80) NOT NULL,
  status VARCHAR(40) NOT NULL,
  metric VARCHAR(40) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO operation_records (module_name, owner_name, status, metric)
VALUES ('设备档案与分类管理', '运营组', 'ready', '100%');

CREATE TABLE IF NOT EXISTS equipments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  code VARCHAR(40) NOT NULL UNIQUE,
  location VARCHAR(120) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'available',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO equipments (name, code, location, status, description) VALUES
('扫描电子显微镜', 'SEM-001', 'A栋301实验室', 'available', '高分辨率场发射扫描电镜，支持表面形貌观察'),
('X射线衍射仪', 'XRD-002', 'A栋302实验室', 'available', 'X射线多晶衍射仪，用于物相分析'),
('傅里叶红外光谱仪', 'FTIR-003', 'B栋201实验室', 'available', '傅里叶变换红外光谱仪，用于分子结构分析'),
('紫外可见分光光度计', 'UV-004', 'B栋202实验室', 'available', '双光束紫外可见分光光度计，用于定量分析'),
('气相色谱质谱联用仪', 'GCMS-005', 'C栋101实验室', 'available', '气相色谱-质谱联用仪，用于有机成分分析'),
('核磁共振波谱仪', 'NMR-006', 'C栋102实验室', 'available', '400MHz超导核磁共振波谱仪');

CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_name VARCHAR(80) NOT NULL,
  user_email VARCHAR(120),
  user_phone VARCHAR(20),
  equipment_id INT NOT NULL,
  reservation_date DATE NOT NULL,
  time_slot VARCHAR(20) NOT NULL,
  purpose TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  approver VARCHAR(80),
  approved_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (equipment_id) REFERENCES equipments(id)
);

INSERT INTO reservations (user_name, user_email, equipment_id, reservation_date, time_slot, purpose, status, approver, approved_at) VALUES
('张三', 'zhangsan@edu.cn', 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'morning', '材料表面形貌观察', 'approved', '管理员', DATE_ADD(NOW(), INTERVAL 1 HOUR)),
('李四', 'lisi@edu.cn', 2, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'afternoon', '晶体结构分析', 'approved', '管理员', DATE_ADD(NOW(), INTERVAL 2 HOUR)),
('王五', 'wangwu@edu.cn', 1, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'morning', '纳米颗粒表征', 'pending', NULL, NULL),
('赵六', 'zhaoliu@edu.cn', 3, DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'evening', '官能团分析', 'pending', NULL, NULL);
