import React, { useState, useEffect } from 'react';
import { Layout, Menu, theme, Badge } from 'antd';
import {
  HomeOutlined,
  FundOutlined,
  HeartOutlined,
  FileTextOutlined,
  MoneyCollectOutlined,
  ScheduleOutlined,
  BellOutlined,
  WarningOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { BrowserRouter } from 'react-router-dom';
import { alertApi } from './api';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Donations from './pages/Donations';
import Invoices from './pages/Invoices';
import Grants from './pages/Grants';
import Expenses from './pages/Expenses';
import Progress from './pages/Progress';
import Notifications from './pages/Notifications';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/', icon: <HomeOutlined />, label: '首页概览' },
  { key: '/projects', icon: <FundOutlined />, label: '项目管理' },
  { key: '/donations', icon: <HeartOutlined />, label: '捐赠管理' },
  { key: '/invoices', icon: <FileTextOutlined />, label: '票据管理' },
  { key: '/grants', icon: <MoneyCollectOutlined />, label: '拨款管理' },
  { key: '/expenses', icon: <ScheduleOutlined />, label: '支出管理' },
  { key: '/progress', icon: <BarChartOutlined />, label: '进度公示' },
  { key: '/notifications', icon: <BellOutlined />, label: '通知中心' },
  { key: '/alerts', icon: <WarningOutlined />, label: '审计预警' },
  { key: '/reports', icon: <BarChartOutlined />, label: '月度报表' },
];

function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [pendingAlerts, setPendingAlerts] = useState(0);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  useEffect(() => {
    loadPendingAlerts();
  }, []);

  const loadPendingAlerts = async () => {
    try {
      const res = await alertApi.getPending();
      setPendingAlerts(res.data?.length || 0);
    } catch (error) {
      console.error('加载待处理预警失败:', error);
    }
  };

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  const getMenuItems = () => {
    return menuItems.map(item => {
      if (item.key === '/alerts' && pendingAlerts > 0) {
        return {
          ...item,
          label: (
            <span>
              {item.label}
              <Badge
                count={pendingAlerts}
                style={{ marginLeft: 8 }}
                size="small"
              />
            </span>
          ),
        };
      }
      return item;
    });
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={(value) => setCollapsed(value)}
        theme="dark"
      >
        <div className="logo" style={{ height: 32, margin: 16, background: 'rgba(255,255,255,0.2)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold', fontSize: collapsed ? 12 : 16 }}>
          {collapsed ? '公益' : '公益捐赠系统'}
        </div>
        <Menu
          theme="dark"
          selectedKeys={[location.pathname]}
          mode="inline"
          items={getMenuItems()}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: '0 24px',
            background: colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            boxShadow: '0 1px 4px rgba(0,21,41,0.08)',
          }}
        >
          <span className="header-title" style={{ fontSize: 18, fontWeight: 600, color: '#1890ff' }}>
            公益捐赠、项目拨款、票据、进度公示系统
          </span>
        </Header>
        <Content
          style={{
            margin: '24px',
            padding: 24,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            minHeight: 280,
          }}
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/donations" element={<Donations />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/grants" element={<Grants />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
