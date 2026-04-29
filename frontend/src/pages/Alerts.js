import React, { useState, useEffect } from 'react';
import { Table, Tag, message, Button, Alert, Modal, Form, Input, Select, Space } from 'antd';
import { CheckOutlined, CloseOutlined, WarningOutlined } from '@ant-design/icons';
import { alertApi } from '../api';

const { Option } = Select;
const { TextArea } = Input;

const Alerts = () => {
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await alertApi.getAll();
      setAlerts(res.data || []);
    } catch (error) {
      message.error('加载数据失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = (record) => {
    Modal.confirm({
      title: '处理预警',
      content: (
        <Form form={form} layout="vertical">
          <Form.Item label="处理说明" name="resolution" rules={[{ required: true, message: '请输入处理说明' }]}>
            <TextArea rows={3} placeholder="请输入处理说明" />
          </Form.Item>
        </Form>
      ),
      async onOk() {
        const form = Modal._contextHolder.props.children[0].props.form;
        try {
          const values = await form.validateFields();
          await alertApi.resolve(record.id, values.resolution, '系统管理员');
          message.success('预警已处理');
          loadData();
        } catch (error) {
          message.error('操作失败: ' + error.message);
        }
      },
    });
  };

  const handleDismiss = (record) => {
    Modal.confirm({
      title: '忽略预警',
      content: (
        <Form form={form} layout="vertical">
          <Form.Item label="忽略原因" name="reason" rules={[{ required: true, message: '请输入忽略原因' }]}>
            <TextArea rows={2} placeholder="请输入忽略原因" />
          </Form.Item>
        </Form>
      ),
      async onOk() {
        const form = Modal._contextHolder.props.children[0].props.form;
        try {
          const values = await form.validateFields();
          await alertApi.dismiss(record.id, values.reason, '系统管理员');
          message.success('已忽略预警');
          loadData();
        } catch (error) {
          message.error('操作失败: ' + error.message);
        }
      },
    });
  };

  const handleCheckOverdue = async () => {
    try {
      await alertApi.checkOverdue();
      message.success('已检查逾期凭证');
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
      title: '预警类型',
      dataIndex: 'alertType',
      key: 'alertType',
      width: 150,
      render: (val) => {
        const typeMap = {
          'VOUCHER_OVERDUE': { color: 'orange', text: '凭证逾期' },
          'BUDGET_EXCEEDED': { color: 'red', text: '预算超支' },
          'IRREGULAR_EXPENSE': { color: 'purple', text: '异常支出' },
        };
        const { color, text } = typeMap[val] || { color: 'default', text: val };
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '预警级别',
      dataIndex: 'alertLevel',
      key: 'alertLevel',
      width: 100,
      render: (val) => {
        const levelMap = {
          'LOW': { color: 'blue', text: '低' },
          'MEDIUM': { color: 'orange', text: '中' },
          'HIGH': { color: 'red', text: '高' },
        };
        const { color, text } = levelMap[val] || { color: 'default', text: val };
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '预警信息',
      dataIndex: 'message',
      key: 'message',
      width: 300,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const statusMap = {
          'PENDING': { color: 'orange', text: '待处理' },
          'RESOLVED': { color: 'green', text: '已处理' },
          'DISMISSED': { color: 'default', text: '已忽略' },
        };
        const { color, text } = statusMap[status] || { color: 'default', text: status };
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val) => val ? new Date(val).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          {record.status === 'PENDING' && (
            <>
              <Button
                type="link"
                icon={<CheckOutlined />}
                onClick={() => handleResolve(record)}
              >
                处理
              </Button>
              <Button
                type="link"
                icon={<CloseOutlined />}
                onClick={() => handleDismiss(record)}
              >
                忽略
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, textAlign: 'right' }}>
        <Button type="primary" icon={<WarningOutlined />} onClick={handleCheckOverdue}>
          检查逾期凭证
        </Button>
      </div>

      {alerts.some(a => a.status === 'PENDING') && (
        <Alert
          message="有待处理的审计预警"
          description={`当前有 ${alerts.filter(a => a.status === 'PENDING').length} 条待处理的审计预警，请及时处理。`}
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      <Table
        columns={columns}
        dataSource={alerts}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1200 }}
      />
    </div>
  );
};

export default Alerts;
