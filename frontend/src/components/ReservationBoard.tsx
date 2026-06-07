import { useState, useEffect } from "react";
import { DatePicker, Select, Card, Button, Form, Input, Modal, message, Tag, Tooltip, Typography, Space } from "antd";
import { CalendarOutlined, UserOutlined, MailOutlined, PhoneOutlined, InfoCircleOutlined } from "@ant-design/icons";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { fetchEquipments, fetchDaySchedule, createReservation } from "../api/client";
import { localEquipments, TIME_SLOTS, localReservations } from "../data/workbench";
import type { Equipment, DaySchedule, TimeSlot } from "../types";
import { REQUEST_MESSAGES } from "../constants/messages";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface ReservationBoardProps {
  notice: string;
  setNotice: (msg: string) => void;
}

export function ReservationBoard({ notice, setNotice }: ReservationBoardProps) {
  const [equipments, setEquipments] = useState<Equipment[]>(localEquipments);
  const [selectedEquipment, setSelectedEquipment] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [schedule, setSchedule] = useState<DaySchedule | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchEquipments()
      .then((data) => {
        setEquipments(data);
        setNotice("后端服务已联通，当前展示实时接口数据。");
      })
      .catch(() => {
        setEquipments(localEquipments);
        setNotice(REQUEST_MESSAGES.overviewFallback);
      });
  }, [setNotice]);

  useEffect(() => {
    if (selectedEquipment) {
      loadSchedule(selectedEquipment, selectedDate.format("YYYY-MM-DD"));
    }
  }, [selectedEquipment, selectedDate]);

  const loadSchedule = (equipmentId: number, date: string) => {
    setLoading(true);
    fetchDaySchedule(equipmentId, date)
      .then((data) => {
        setSchedule(data);
      })
      .catch(() => {
        const reservedForDate = localReservations.filter(
          (r) => r.equipmentId === equipmentId && r.reservationDate === date && r.status === "approved",
        );
        const reservedSlots = new Set(reservedForDate.map((r) => r.timeSlot));

        const slots = TIME_SLOTS.map((slot) => {
          const isAvailable = !reservedSlots.has(slot.key);
          const reservation = reservedForDate.find((r) => r.timeSlot === slot.key);
          return {
            timeSlot: slot.key,
            timeSlotLabel: slot.label,
            available: isAvailable,
            reservation,
          };
        });

        setSchedule({ date, slots } as DaySchedule);
      })
      .finally(() => setLoading(false));
  };

  const handleSlotClick = (slotKey: string, available: boolean) => {
    if (!available) {
      message.warning("该时段已被预约，请选择其他时段");
      return;
    }
    if (!selectedEquipment) {
      message.warning("请先选择设备");
      return;
    }
    setSelectedSlot(slotKey);
    setModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    if (!selectedEquipment || !selectedSlot) return;

    const slot = TIME_SLOTS.find((s) => s.key === selectedSlot);
    const conflictCheck = localReservations.some(
      (r) =>
        r.equipmentId === selectedEquipment &&
        r.reservationDate === selectedDate.format("YYYY-MM-DD") &&
        r.timeSlot === selectedSlot &&
        (r.status === "approved" || r.status === "pending"),
    );

    if (conflictCheck) {
      Modal.error({
        title: "预约冲突",
        content: `该时段（${slot?.label}）已有预约，请选择其他时段。`,
        okText: "确定",
      });
      return;
    }

    setLoading(true);
    try {
      await createReservation({
        userName: values.userName,
        userEmail: values.userEmail,
        userPhone: values.userPhone,
        equipmentId: selectedEquipment,
        reservationDate: selectedDate.format("YYYY-MM-DD"),
        timeSlot: selectedSlot,
        purpose: values.purpose,
      });

      message.success("预约提交成功，请等待管理员审批");
      setModalOpen(false);
      form.resetFields();
      setSelectedSlot(null);
      loadSchedule(selectedEquipment, selectedDate.format("YYYY-MM-DD"));
    } catch (error: any) {
      Modal.error({
        title: "预约失败",
        content: error.message || "预约提交失败，请稍后重试",
        okText: "确定",
      });
    } finally {
      setLoading(false);
    }
  };

  const disabledDate = (current: Dayjs) => {
    return current && current < dayjs().startOf("day");
  };

  const getSlotStatus = (available: boolean) => {
    if (!available) {
      return {
        style: { background: "color-mix(in srgb, #17201b 18%, transparent)", borderColor: "transparent", opacity: 0.6, cursor: "not-allowed" },
        tag: <Tag color="default">已预约</Tag>,
      };
    }
    return {
      style: { background: "color-mix(in srgb, #2f7d5b 14%, transparent)", borderColor: "color-mix(in srgb, #2f7d5b 30%, transparent)", cursor: "pointer" },
      tag: <Tag color="success">可预约</Tag>,
    };
  };

  return (
    <div>
      <span className="pill">{notice}</span>
      <Title level={2} style={{ marginTop: 16 }}>设备预约看板</Title>
      <p style={{ color: "color-mix(in srgb, #17201b 72%, #2f7d5b 28%)", lineHeight: 1.8 }}>
        选择设备和日期，查看当日可预约时段。已预约时段将标灰显示，无法重复预约。提交后请等待管理员审批。
      </p>

      <div className="lead-grid" style={{ marginTop: 24 }}>
        <article className="hero-panel">
          <Space direction="vertical" size="large" style={{ width: "100%" }}>
            <Space size="middle" wrap>
              <div style={{ minWidth: 280 }}>
                <Text strong style={{ display: "block", marginBottom: 8 }}>
                  <CalendarOutlined style={{ marginRight: 8 }} />选择日期
                </Text>
                <DatePicker
                  value={selectedDate}
                  onChange={(date) => date && setSelectedDate(date)}
                  disabledDate={disabledDate}
                  style={{ width: "100%" }}
                  size="large"
                />
              </div>
              <div style={{ minWidth: 320, flex: 1 }}>
                <Text strong style={{ display: "block", marginBottom: 8 }}>
                  <InfoCircleOutlined style={{ marginRight: 8 }} />选择设备
                </Text>
                <Select
                  placeholder="请选择要预约的设备"
                  value={selectedEquipment}
                  onChange={(value) => setSelectedEquipment(value)}
                  style={{ width: "100%" }}
                  size="large"
                  options={equipments.map((eq) => ({
                    label: `${eq.name} (${eq.code}) - ${eq.location}`,
                    value: eq.id,
                  }))}
                />
              </div>
            </Space>

            {selectedEquipment && (
              <Card
                size="small"
                style={{
                  border: "1px solid color-mix(in srgb, #2f7d5b 30%, transparent)",
                  background: "color-mix(in srgb, #2f7d5b 8%, transparent)",
                }}
              >
                {(() => {
                  const eq = equipments.find((e) => e.id === selectedEquipment);
                  return eq ? (
                    <div>
                      <Text strong style={{ fontSize: 16 }}>{eq.name}</Text>
                      <div style={{ marginTop: 4, color: "color-mix(in srgb, #17201b 68%, #2f7d5b 32%)" }}>
                        <Text>编号：{eq.code} | 位置：{eq.location}</Text>
                      </div>
                      <div style={{ marginTop: 4 }}>{eq.description}</div>
                    </div>
                  ) : null;
                })()}
              </Card>
            )}
          </Space>
        </article>

        <article className="work-panel" style={{ marginTop: 0 }}>
          <Title level={4} style={{ marginTop: 0, marginBottom: 16 }}>
            时段安排
            <Text type="secondary" style={{ fontSize: 14, marginLeft: 12 }}>
              {selectedDate.format("YYYY年MM月DD日")}
            </Text>
          </Title>

          <div style={{ display: "grid", gap: 12 }}>
            {schedule
              ? schedule.slots.map((slot) => {
                  const slotInfo = TIME_SLOTS.find((s) => s.key === slot.timeSlot) as TimeSlot;
                  const status = getSlotStatus(slot.available);
                  return (
                    <Card
                      key={slot.timeSlot}
                      size="small"
                      hoverable={slot.available}
                      onClick={() => handleSlotClick(slot.timeSlot, slot.available)}
                      style={status.style}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <Text strong style={{ fontSize: 16 }}>{slotInfo.label}</Text>
                          {slot.reservation && (
                            <div style={{ marginTop: 4, fontSize: 12, opacity: 0.8 }}>
                              预约人：{slot.reservation.userName}
                            </div>
                          )}
                        </div>
                        {status.tag}
                      </div>
                    </Card>
                  );
                })
              : !selectedEquipment
                ? <div style={{ textAlign: "center", padding: "40px 20px", color: "color-mix(in srgb, #17201b 50%, transparent)" }}>请先选择设备查看时段</div>
                : <div style={{ textAlign: "center", padding: "40px 20px", color: "color-mix(in srgb, #17201b 50%, transparent)" }}>加载中...</div>}
          </div>
        </article>
      </div>

      <Modal
        title="填写预约信息"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={520}
      >
        <div style={{ marginBottom: 16, padding: 12, background: "color-mix(in srgb, #d98f45 10%, transparent)", borderRadius: 8 }}>
          <Text strong>
            设备：{equipments.find((e) => e.id === selectedEquipment)?.name}
          </Text>
          <br />
          <Text>
            日期：{selectedDate.format("YYYY年MM月DD日")} | 时段：{TIME_SLOTS.find((s) => s.key === selectedSlot)?.label}
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
        >
          <Form.Item
            name="userName"
            label="预约人姓名"
            rules={[{ required: true, message: "请输入姓名" }]}
          >
            <Input prefix={<UserOutlined />} placeholder="请输入您的姓名" size="large" />
          </Form.Item>

          <Form.Item
            name="userEmail"
            label="邮箱"
            rules={[{ required: true, type: "email", message: "请输入有效邮箱" }]}
          >
            <Input prefix={<MailOutlined />} placeholder="example@edu.cn" size="large" />
          </Form.Item>

          <Form.Item
            name="userPhone"
            label="联系电话"
            rules={[{ required: true, message: "请输入联系电话" }]}
          >
            <Input prefix={<PhoneOutlined />} placeholder="请输入手机号码" size="large" />
          </Form.Item>

          <Form.Item
            name="purpose"
            label="使用用途"
            rules={[{ required: true, message: "请简要说明使用用途" }]}
          >
            <Input.TextArea rows={3} placeholder="请简要说明实验用途和样品信息" showCount maxLength={200} />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
            <Space style={{ width: "100%", justifyContent: "flex-end" }}>
              <Button size="large" onClick={() => setModalOpen(false)}>取消</Button>
              <Button type="primary" size="large" htmlType="submit" loading={loading}>提交预约</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
