import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Tag,
  message,
  Space,
} from 'antd';
import { PlusOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { donationApi, projectApi } from '../api';

const { Option } = Select;

const Donations = () => {
  const [loading, setLoading] = useState(false);
  const [donations, setDonations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [donationsRes, projectsRes] = await Promise.all([
        donationApi.getAll(),
        projectApi.getActive(),
      ]);
      setDonations(donationsRes.data || []);
      setProjects(projectsRes.data || []);
    } catch (error) {
      message.error('加载数据失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    form.resetFields();
    setModalVisible(true);
  };

  const handlePay = async (id) => {
    try {
      await donationApi.pay(id);
      message.success('支付成功');
      loadData();
    } catch (error) {
      message.error('支付失败: ' + error.message);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await donationApi.create(values);
      message.success('捐赠记录创建成功');
      setModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败: ' + error.message);
    }
  };

  const columns = [
    {
      title: '捐赠人',
      dataIndex: 'donorName',
      key: 'donorName',
      width: 120,
    },
    {
      title: '邮箱',
      dataIndex: 'donorEmail',
      key: 'donorEmail',
      width: 180,
    },
    {
      title: '电话',
      dataIndex: 'donorPhone',
      key: 'donorPhone',
      width: 130,
    },
    {
      title: '捐赠项目',
      dataIndex: 'projectName',
      key: 'projectName',
      width: 180,
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 100,
      render: (val) => `¥${val || 0}`,
    },
    {
      title: '支付方式',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: 100,
      render: (val) => {
        const methodMap = {
          'WECHAT': '微信支付',
          'ALIPAY': '支付宝',
          'BANK_TRANSFER': '银行转账',
        };
        return methodMap[val] || val;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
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
      title: '已申请票据',
      dataIndex: 'invoiceRequested',
      key: 'invoiceRequested',
      width: 100,
      render: (val) => val ? <Tag color="blue">已申请</Tag> : <Tag color="default">未申请</Tag>,
    },
    {
      title: '捐赠时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val) => val ? new Date(val).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space>
          {record.status === 'PENDING' && (
            <Button
              type="link"
              icon={<CheckCircleOutlined />}
              onClick={() => handlePay(record.id)}
            >
              确认支付
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, textAlign: 'right' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新增捐赠
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={donations}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1400 }}
      />

      <Modal
        title="新增捐赠"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="donorName"
            label="捐赠人姓名"
            rules={[{ required: true, message: '请输入捐赠人姓名' }]}
          >
            <Input placeholder="请输入捐赠人姓名" />
          </Form.Item>
          <Form.Item
            name="donorEmail"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item
            name="donorPhone"
            label="联系电话"
          >
            <Input placeholder="请输入联系电话" />
          </Form.Item>
          <Form.Item
            name="projectId"
            label="捐赠项目"
            rules={[{ required: true, message: '请选择捐赠项目' }]}
          >
            <Select placeholder="请选择捐赠项目">
              {projects.map(p => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="amount"
            label="捐赠金额"
            rules={[{ required: true, message: '请输入捐赠金额' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0.01}
              precision={2}
              placeholder="请输入捐赠金额"
              prefix="¥"
            />
          </Form.Item>
          <Form.Item
            name="paymentMethod"
            label="支付方式"
            rules={[{ required: true, message: '请选择支付方式' }]}
          >
            <Select placeholder="请选择支付方式">
              <Option value="WECHAT">微信支付</Option>
              <Option value="ALIPAY">支付宝</Option>
              <Option value="BANK_TRANSFER">银行转账</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea rows={2} placeholder="请输入备注信息" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Donations;
