import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Select,
  InputNumber,
  message,
  Card,
  Descriptions,
  Statistic,
  Row,
  Col,
  Divider,
} from 'antd';
import { PlusOutlined, EyeOutlined, BarChartOutlined } from '@ant-design/icons';
import { reportApi, projectApi } from '../api';

const { Option } = Select;

const Reports = () => {
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [reportsRes, projectsRes] = await Promise.all([
        reportApi.getAll(),
        projectApi.getAll(),
      ]);
      setReports(reportsRes.data || []);
      setProjects(projectsRes.data || []);
    } catch (error) {
      message.error('加载数据失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    form.resetFields();
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    form.setFieldsValue({ year: currentYear, month: currentMonth });
    setModalVisible(true);
  };

  const handleDetail = (record) => {
    setSelectedReport(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const res = await reportApi.generate(values.projectId, values.year, values.month);
      message.success('报表生成成功');
      setModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败: ' + error.message);
    }
  };

  const columns = [
    {
      title: '项目名称',
      dataIndex: 'projectName',
      key: 'projectName',
      width: 180,
    },
    {
      title: '年份',
      dataIndex: 'year',
      key: 'year',
      width: 80,
    },
    {
      title: '月份',
      dataIndex: 'month',
      key: 'month',
      width: 80,
      render: (val) => `${val}月`,
    },
    {
      title: '期初余额',
      dataIndex: 'beginningBalance',
      key: 'beginningBalance',
      width: 120,
      render: (val) => `¥${val || 0}`,
    },
    {
      title: '本月收入',
      dataIndex: 'totalIncome',
      key: 'totalIncome',
      width: 120,
      render: (val) => <span style={{ color: '#52c41a' }}>¥{val || 0}</span>,
    },
    {
      title: '本月支出',
      dataIndex: 'totalExpense',
      key: 'totalExpense',
      width: 120,
      render: (val) => <span style={{ color: '#ff4d4f' }}>¥{val || 0}</span>,
    },
    {
      title: '期末余额',
      dataIndex: 'endingBalance',
      key: 'endingBalance',
      width: 120,
      render: (val) => <strong>¥{val || 0}</strong>,
    },
    {
      title: '生成时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val) => val ? new Date(val).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleDetail(record)}
        >
          详情
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, textAlign: 'right' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          生成报表
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={reports}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1400 }}
      />

      <Modal
        title="生成月度报表"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="projectId"
            label="选择项目"
            rules={[{ required: true, message: '请选择项目' }]}
          >
            <Select placeholder="请选择项目">
              {projects.map(p => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="year"
            label="年份"
            rules={[{ required: true, message: '请选择年份' }]}
          >
            <Select placeholder="请选择年份">
              {[2023, 2024, 2025, 2026, 2027].map(year => (
                <Option key={year} value={year}>{year}年</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="month"
            label="月份"
            rules={[{ required: true, message: '请选择月份' }]}
          >
            <Select placeholder="请选择月份">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(month => (
                <Option key={month} value={month}>{month}月</Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="报表详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={800}
      >
        {selectedReport && (
          <div>
            <Card>
              <Descriptions bordered title="基本信息">
                <Descriptions.Item label="项目名称">{selectedReport.projectName}</Descriptions.Item>
                <Descriptions.Item label="报表期间">{selectedReport.year}年{selectedReport.month}月</Descriptions.Item>
                <Descriptions.Item label="生成时间">
                  {selectedReport.createdAt ? new Date(selectedReport.createdAt).toLocaleString('zh-CN') : '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Divider />

            <Card title="收支汇总">
              <Row gutter={16}>
                <Col span={6}>
                  <Statistic title="期初余额" value={selectedReport.beginningBalance || 0} prefix="¥" />
                </Col>
                <Col span={6}>
                  <Statistic title="本月收入" value={selectedReport.totalIncome || 0} prefix="¥" valueStyle={{ color: '#52c41a' }} />
                </Col>
                <Col span={6}>
                  <Statistic title="本月支出" value={selectedReport.totalExpense || 0} prefix="¥" valueStyle={{ color: '#ff4d4f' }} />
                </Col>
                <Col span={6}>
                  <Statistic title="期末余额" value={selectedReport.endingBalance || 0} prefix="¥" />
                </Col>
              </Row>
            </Card>

            <Divider />

            <Card title="收入明细">
              {selectedReport.incomeItems && selectedReport.incomeItems.length > 0 ? (
                <Table
                  columns={[
                    { title: '捐赠人', dataIndex: 'donorName', key: 'donorName' },
                    { title: '金额', dataIndex: 'amount', key: 'amount', render: val => `¥${val || 0}` },
                    { title: '日期', dataIndex: 'date', key: 'date', render: val => val ? new Date(val).toLocaleDateString() : '-' },
                  ]}
                  dataSource={selectedReport.incomeItems}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              ) : (
                <p style={{ color: '#999', textAlign: 'center' }}>本月无收入</p>
              )}
            </Card>

            <Divider />

            <Card title="支出明细">
              {selectedReport.expenseItems && selectedReport.expenseItems.length > 0 ? (
                <Table
                  columns={[
                    { title: '类别', dataIndex: 'category', key: 'category' },
                    { title: '描述', dataIndex: 'description', key: 'description' },
                    { title: '金额', dataIndex: 'amount', key: 'amount', render: val => `¥${val || 0}` },
                    { title: '日期', dataIndex: 'date', key: 'date', render: val => val ? new Date(val).toLocaleDateString() : '-' },
                  ]}
                  dataSource={selectedReport.expenseItems}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              ) : (
                <p style={{ color: '#999', textAlign: 'center' }}>本月无支出</p>
              )}
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Reports;
