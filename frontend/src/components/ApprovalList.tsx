import { useState, useEffect } from "react";
import { Table, Button, Tag, Modal, Typography, Space, Tabs, Card, Descriptions, message } from "antd";
import { CheckOutlined, CloseOutlined, ClockCircleOutlined, EyeOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { fetchReservations, approveReservation } from "../api/client";
import { localReservations } from "../data/workbench";
import type { Reservation } from "../types";
import { REQUEST_MESSAGES } from "../constants/messages";

const { Title, Text } = Typography;

interface ApprovalListProps {
  notice: string;
  setNotice: (msg: string) => void;
}

const statusMap: Record<string, { text: string; color: string }> = {
  pending: { text: "待审批", color: "orange" },
  approved: { text: "已通过", color: "green" },
  rejected: { text: "已拒绝", color: "red" },
};

export function ApprovalList({ notice, setNotice }: ApprovalListProps) {
  const [loading, setLoading] = useState(false);
  const [reservations, setReservations] = useState<Reservation[]>(localReservations);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [currentReservation, setCurrentReservation] = useState<Reservation | null>(null);

  const loadReservations = () => {
    setLoading(true);
    fetchReservations()
      .then((data) => {
        setReservations(data);
        setNotice("后端服务已联通，当前展示实时接口数据。");
      })
      .catch(() => {
        setReservations(localReservations);
        setNotice(REQUEST_MESSAGES.overviewFallback);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReservations();
  }, [setNotice]);

  const handleApprove = (record: Reservation, status: "approved" | "rejected") => {
    const actionText = status === "approved" ? "通过" : "拒绝";
    Modal.confirm({
      title: `确认${actionText}预约`,
      content: (
        <div>
          <p>确定要{actionText}该预约申请吗？</p>
          <p style={{ marginTop: 8 }}>
            <Text strong>设备：</Text>{record.equipmentName}
            <br />
            <Text strong>日期：</Text>{record.reservationDate} {record.timeSlotLabel}
            <br />
            <Text strong>申请人：</Text>{record.userName}
          </p>
        </div>
      ),
      okText: `确认${actionText}`,
      cancelText: "取消",
      okButtonProps: { danger: status === "rejected" },
      onOk: async () => {
        try {
          await approveReservation({
            id: record.id,
            status,
            approver: "管理员",
          });
          message.success(`已${actionText}该预约`);
          loadReservations();
        } catch (error) {
          message.error(`操作失败：${(error as Error).message}`);
        }
      },
    });
  };

  const handleViewDetail = (record: Reservation) => {
    setCurrentReservation(record);
    setDetailModalOpen(true);
  };

  const columns: ColumnsType<Reservation> = [
    {
      title: "申请时间",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 170,
      render: (value) => new Date(value).toLocaleString("zh-CN"),
    },
    {
      title: "申请人",
      dataIndex: "userName",
      key: "userName",
      width: 100,
      render: (value, record) => (
        <div>
          <Text strong>{value}</Text>
          <div style={{ fontSize: 12, color: "color-mix(in srgb, #17201b 55%, transparent)" }}>
            {record.userEmail}
          </div>
        </div>
      ),
    },
    {
      title: "设备",
      dataIndex: "equipmentName",
      key: "equipmentName",
      width: 200,
    },
    {
      title: "预约时段",
      key: "timeSlot",
      width: 220,
      render: (_, record) => (
        <div>
          <Text strong>{record.reservationDate}</Text>
          <div style={{ fontSize: 12, color: "color-mix(in srgb, #17201b 65%, #2f7d5b 35%)" }}>
            {record.timeSlotLabel}
          </div>
        </div>
      ),
    },
    {
      title: "用途",
      dataIndex: "purpose",
      key: "purpose",
      ellipsis: true,
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (value) => {
        const statusInfo = statusMap[value] || statusMap.pending;
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
      },
    },
    {
      title: "操作",
      key: "actions",
      width: 180,
      render: (_, record) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === "pending" && (
            <>
              <Button
                type="text"
                size="small"
                icon={<CheckOutlined style={{ color: "#2f7d5b" }} />}
                onClick={() => handleApprove(record, "approved")}
              >
                通过
              </Button>
              <Button
                type="text"
                size="small"
                danger
                icon={<CloseOutlined />}
                onClick={() => handleApprove(record, "rejected")}
              >
                拒绝
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  const pendingCount = reservations.filter((r) => r.status === "pending").length;
  const approvedCount = reservations.filter((r) => r.status === "approved").length;
  const rejectedCount = reservations.filter((r) => r.status === "rejected").length;

  const tabItems = [
    {
      key: "all",
      label: (
        <span>
          全部 <Tag style={{ marginLeft: 6 }}>{reservations.length}</Tag>
        </span>
      ),
      children: (
        <Table
          columns={columns}
          dataSource={reservations}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: false }}
        />
      ),
    },
    {
      key: "pending",
      label: (
        <span>
          <ClockCircleOutlined style={{ color: "#d98f45" }} /> 待审批
          <Tag color="orange" style={{ marginLeft: 6 }}>{pendingCount}</Tag>
        </span>
      ),
      children: (
        <Table
          columns={columns}
          dataSource={reservations.filter((r) => r.status === "pending")}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: false }}
        />
      ),
    },
    {
      key: "approved",
      label: (
        <span>
          已通过
          <Tag color="green" style={{ marginLeft: 6 }}>{approvedCount}</Tag>
        </span>
      ),
      children: (
        <Table
          columns={columns}
          dataSource={reservations.filter((r) => r.status === "approved")}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: false }}
        />
      ),
    },
    {
      key: "rejected",
      label: (
        <span>
          已拒绝
          <Tag color="red" style={{ marginLeft: 6 }}>{rejectedCount}</Tag>
        </span>
      ),
      children: (
        <Table
          columns={columns}
          dataSource={reservations.filter((r) => r.status === "rejected")}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, showSizeChanger: false }}
        />
      ),
    },
  ];

  return (
    <div>
      <span className="pill">{notice}</span>
      <Title level={2} style={{ marginTop: 16 }}>预约审批管理</Title>
      <p style={{ color: "color-mix(in srgb, #17201b 72%, #2f7d5b 28%)", lineHeight: 1.8 }}>
        审核设备预约申请，查看申请人信息和实验用途，通过或拒绝预约请求。
      </p>

      <div className="lead-grid" style={{ marginTop: 24 }}>
        <section className="metric-grid" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
          <article className="metric-card">
            <span>总申请数</span>
            <strong className="metric-value">{reservations.length}</strong>
            <small>累计预约</small>
          </article>
          <article className="metric-card">
            <span>待审批</span>
            <strong className="metric-value" style={{ color: "#d98f45" }}>{pendingCount}</strong>
            <small>需要处理</small>
          </article>
          <article className="metric-card">
            <span>已通过</span>
            <strong className="metric-value" style={{ color: "#2f7d5b" }}>{approvedCount}</strong>
            <small>通过率 {reservations.length > 0 ? Math.round((approvedCount / reservations.length) * 100) : 0}%</small>
          </article>
          <article className="metric-card">
            <span>已拒绝</span>
            <strong className="metric-value" style={{ color: "#c0392b" }}>{rejectedCount}</strong>
            <small>拒绝记录</small>
          </article>
        </section>
      </div>

      <section className="work-panel" style={{ marginTop: 26 }}>
        <Tabs items={tabItems} defaultActiveKey="pending" />
      </section>

      <Modal
        title="预约详情"
        open={detailModalOpen}
        onCancel={() => setDetailModalOpen(false)}
        footer={currentReservation?.status === "pending" ? [
          <Button key="reject" danger onClick={() => {
            setDetailModalOpen(false);
            if (currentReservation) handleApprove(currentReservation, "rejected");
          }}>拒绝</Button>,
          <Button key="approve" type="primary" onClick={() => {
            setDetailModalOpen(false);
            if (currentReservation) handleApprove(currentReservation, "approved");
          }}>通过</Button>,
        ] : [
          <Button key="close" onClick={() => setDetailModalOpen(false)}>关闭</Button>,
        ]}
        width={600}
      >
        {currentReservation && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="申请状态">
              <Tag color={statusMap[currentReservation.status]?.color}>
                {statusMap[currentReservation.status]?.text}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="申请时间">
              {new Date(currentReservation.createdAt).toLocaleString("zh-CN")}
            </Descriptions.Item>
            <Descriptions.Item label="申请人">
              {currentReservation.userName}
            </Descriptions.Item>
            <Descriptions.Item label="联系邮箱">
              {currentReservation.userEmail}
            </Descriptions.Item>
            <Descriptions.Item label="联系电话">
              {currentReservation.userPhone || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="预约设备">
              {currentReservation.equipmentName}
            </Descriptions.Item>
            <Descriptions.Item label="预约日期">
              {currentReservation.reservationDate}
            </Descriptions.Item>
            <Descriptions.Item label="预约时段">
              {currentReservation.timeSlotLabel}
            </Descriptions.Item>
            <Descriptions.Item label="使用用途">
              {currentReservation.purpose || "-"}
            </Descriptions.Item>
            {currentReservation.approver && (
              <Descriptions.Item label="审批人">
                {currentReservation.approver}
              </Descriptions.Item>
            )}
            {currentReservation.approvedAt && (
              <Descriptions.Item label="审批时间">
                {new Date(currentReservation.approvedAt).toLocaleString("zh-CN")}
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
