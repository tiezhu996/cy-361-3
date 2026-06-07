import { useEffect, useState } from "react";
import { Button, ConfigProvider, Layout, Typography, theme, Menu } from "antd";
import { ApiOutlined, DashboardOutlined, CalendarOutlined, CheckCircleOutlined, DatabaseOutlined, BarChartOutlined } from "@ant-design/icons";
import { fetchOverview } from "./api/client";
import { APP_CODE, APP_NAME, APP_THEME } from "./constants/app";
import { REQUEST_MESSAGES } from "./constants/messages";
import { createFallbackOverview } from "./state/dashboard";
import type { OverviewResponse } from "./types";
import { FeatureStrip } from "./components/FeatureStrip";
import { MetricGrid } from "./components/MetricGrid";
import { OperationsTable } from "./components/OperationsTable";
import { ReservationBoard } from "./components/ReservationBoard";
import { ApprovalList } from "./components/ApprovalList";
import { routes } from "./routes";

const { Header, Content, Sider } = Layout;
const { Title } = Typography;

type PageKey = "overview" | "reservation" | "approval" | "resources" | "analytics";

export default function App() {
  const [overview, setOverview] = useState<OverviewResponse>(createFallbackOverview());
  const [notice, setNotice] = useState(REQUEST_MESSAGES.overviewFallback);
  const [currentPage, setCurrentPage] = useState<PageKey>("overview");

  useEffect(() => {
    fetchOverview()
      .then((payload) => {
        setOverview(payload);
        setNotice("后端服务已联通，当前展示实时接口数据。");
      })
      .catch(() => setNotice(REQUEST_MESSAGES.overviewFallback));
  }, []);

  const menuItems = [
    { key: "overview", icon: <DashboardOutlined />, label: "运营总览" },
    { key: "reservation", icon: <CalendarOutlined />, label: "预约看板" },
    { key: "approval", icon: <CheckCircleOutlined />, label: "审批管理" },
    { key: "resources", icon: <DatabaseOutlined />, label: "资源管理" },
    { key: "analytics", icon: <BarChartOutlined />, label: "数据分析" },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case "overview":
        return (
          <>
            <section className="lead-grid">
              <article className="hero-panel">
                <span className="pill">{notice}</span>
                <Title level={2}>{overview.appName}</Title>
                <p>{overview.description}</p>
              </article>
              <MetricGrid items={overview.kpis} />
            </section>
            <FeatureStrip items={overview.features} />
            <section className="work-panel">
              <Title level={3}>运营任务流</Title>
              <OperationsTable records={overview.records} />
            </section>
          </>
        );
      case "reservation":
        return <ReservationBoard notice={notice} setNotice={setNotice} />;
      case "approval":
        return <ApprovalList notice={notice} setNotice={setNotice} />;
      case "resources":
      case "analytics":
        return (
          <section className="work-panel" style={{ textAlign: "center", padding: "80px 20px" }}>
            <Title level={3} type="secondary">功能建设中</Title>
            <p style={{ color: "color-mix(in srgb, #17201b 60%, transparent)" }}>
              该模块正在开发中，敬请期待。
            </p>
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: APP_THEME.accent,
          colorText: APP_THEME.ink,
          colorBgBase: APP_THEME.paper,
          borderRadius: 8,
        },
      }}
    >
      <Layout className="app-shell" style={{ minHeight: "100vh" }}>
        <Header className="topbar">
          <div className="brand-block">
            <span className="brand-code">{APP_CODE}</span>
            <h1 className="brand-title">{APP_NAME}</h1>
          </div>
          <Button type="primary" icon={<ApiOutlined />} href={REQUEST_MESSAGES.healthPath}>API Health</Button>
        </Header>
        <Layout style={{ background: "transparent" }}>
          <Sider
            width={220}
            style={{
              background: "transparent",
              borderRight: "1px solid color-mix(in srgb, #17201b 12%, transparent)",
              paddingTop: 24,
            }}
          >
            <Menu
              mode="inline"
              selectedKeys={[currentPage]}
              onClick={({ key }) => setCurrentPage(key as PageKey)}
              items={menuItems}
              style={{
                background: "transparent",
                borderRight: "none",
                fontSize: 15,
              }}
            />
          </Sider>
          <Content className="workspace">
            {renderPage()}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}
