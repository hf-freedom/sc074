import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Progress, Table, Tag, message } from 'antd';
import {
  FundOutlined,
  HeartOutlined,
  DollarOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { projectApi, donationApi, alertApi } from '../api';

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    totalDonations: 0,
    totalAmount: '0',
    pendingAlerts: 0,
  });
  const [projects, setProjects] = useState([]);
  const [recentDonations, setRecentDonations] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [projectsRes, donationsRes, alertsRes] = await Promise.all([
        projectApi.getAll(),
        donationApi.getAll(),
        alertApi.getPending(),
      ]);

      const allProjects = projectsRes.data || [];
      const activeProjects = allProjects.filter(p => p.status === 'ACTIVE');
      const allDonations = donationsRes.data || [];
      const successfulDonations = allDonations.filter(d => d.status === 'SUCCESS');
      
      const totalAmount = successfulDonations.reduce((sum, d) => {
        return sum + parseFloat(d.amount || 0);
      }, 0);

      setStats({
        totalProjects: allProjects.length,
        activeProjects: activeProjects.length,
        totalDonations: allDonations.length,
        totalAmount: totalAmount.toLocaleString('zh-CN'),
        pendingAlerts: (alertsRes.data || []).length,
      });

      setProjects(activeProjects.slice(0, 5));
      setRecentDonations(allDonations.slice(0, 5));
    } catch (error) {
      message.error('加载数据失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const projectColumns = [
    {
      title: '项目名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      render: (_, record) => {
        const target = parseFloat(record.targetAmount || 0);
        const raised = parseFloat(record.raisedAmount || 0);
        const percent = target > 0 ? Math.min((raised / target) * 100, 100) : 0;
        return (
          <Progress percent={parseInt(percent)} size="small" />
        );
      },
    },
    {
      title: '已筹金额',
      dataIndex: 'raisedAmount',
      key: 'raisedAmount',
      render: (val) => `¥${val || 0}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const statusMap = {
          'ACTIVE': { color: 'green', text: '进行中' },
          'DRAFT': { color: 'default', text: '草稿' },
          'PAUSED': { color: 'orange', text: '暂停' },
          'COMPLETED': { color: 'blue', text: '已完成' },
          'CANCELLED': { color: 'red', text: '已取消' },
        };
        const { color, text } = statusMap[status] || { color: 'default', text: status };
        return <Tag color={color}>{text}</Tag>;
      },
    },
  ];

  const donationColumns = [
    {
      title: '捐赠人',
      dataIndex: 'donorName',
      key: 'donorName',
    },
    {
      title: '项目',
      dataIndex: 'projectName',
      key: 'projectName',
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (val) => `¥${val || 0}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const statusMap = {
          'SUCCESS': { color: 'green', text: '支付成功' },
          'PENDING': { color: 'orange', text: '待支付' },
          'FAILED': { color: 'red', text: '支付失败' },
          'REFUNDED': { color: 'default', text: '已退款' },
        };
        const { color, text } = statusMap[status] || { color: 'default', text: status };
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '捐赠时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (val) => val ? new Date(val).toLocaleString('zh-CN') : '-',
    },
  ];

  return (
    <div>
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic
              title="项目总数"
              value={stats.totalProjects}
              prefix={<FundOutlined style={{ color: '#1890ff' }} />}
            />
            <div style={{ marginTop: 8, color: '#666' }}>
              活跃项目: <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{stats.activeProjects}</span>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="捐赠总数"
              value={stats.totalDonations}
              prefix={<HeartOutlined style={{ color: '#eb2f96' }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="筹款总额"
              value={stats.totalAmount}
              prefix={<DollarOutlined style={{ color: '#faad14' }} />}
              suffix="元"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="待处理预警"
              value={stats.pendingAlerts}
              prefix={<WarningOutlined style={{ color: '#ff4d4f' }} />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col span={12}>
          <Card title="活跃项目">
            <Table
              columns={projectColumns}
              dataSource={projects}
              rowKey="id"
              pagination={false}
              size="small"
              loading={loading}
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="最近捐赠">
            <Table
              columns={donationColumns}
              dataSource={recentDonations}
              rowKey="id"
              pagination={false}
              size="small"
              loading={loading}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
