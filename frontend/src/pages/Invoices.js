import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  message,
  Space,
  InputNumber,
} from 'antd';
import { PlusOutlined, CheckOutlined, CloseOutlined, FileOutlined } from '@ant-design/icons';
import { invoiceApi, donationApi } from '../api';

const { Option } = Select;
const { TextArea } = Input;

const Invoices = () => {
  const [loading, setLoading] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [donations, setDonations] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [invoicesRes, donationsRes] = await Promise.all([
        invoiceApi.getAll(),
        donationApi.getAll(),
      ]);
      setInvoices(invoicesRes.data || []);
      const successDonations = (donationsRes.data || []).filter(d => d.status === 'SUCCESS' && !d.invoiceRequested);
      setDonations(successDonations);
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

  const handleApprove = async (id) => {
    try {
      await invoiceApi.approve(id, '系统管理员');
      message.success('票据申请已批准');
      loadData();
    } catch (error) {
      message.error('操作失败: ' + error.message);
    }
  };

  const handleReject = async (id) => {
    Modal.confirm({
      title: '拒绝原因',
      content: (
        <Form layout="vertical">
          <Form.Item label="拒绝原因" name="reason" rules={[{ required: true, message: '请输入拒绝原因' }]}>
            <TextArea rows={3} placeholder="请输入拒绝原因" />
          </Form.Item>
        </Form>
      ),
      async onOk() {
        const form = Modal._contextHolder.props.children[0].props.form;
        try {
          const values = await form.validateFields();
          await invoiceApi.reject(id, values.reason, '系统管理员');
          message.success('票据申请已拒绝');
          loadData();
        } catch (error) {
          message.error('操作失败: ' + error.message);
        }
      },
    });
  };

  const handleIssue = async (id) => {
    try {
      await invoiceApi.issue(id);
      message.success('票据已开具');
      loadData();
    } catch (error) {
      message.error('操作失败: ' + error.message);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await invoiceApi.create(values);
      message.success('票据申请创建成功');
      setModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败: ' + error.message);
    }
  };

  const columns = [
    {
      title: '申请人',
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
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 100,
      render: (val) => `¥${val || 0}`,
    },
    {
      title: '票据类型',
      dataIndex: 'invoiceType',
      key: 'invoiceType',
      width: 100,
      render: (val) => val === 'PERSONAL' ? '个人' : '企业',
    },
    {
      title: '发票抬头',
      dataIndex: 'invoiceTitle',
      key: 'invoiceTitle',
      width: 150,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const statusMap = {
          'PENDING': { color: 'orange', text: '待处理' },
          'APPROVED': { color: 'green', text: '已批准' },
          'REJECTED': { color: 'red', text: '已拒绝' },
          'ISSUED': { color: 'blue', text: '已开具' },
        };
        const { color, text } = statusMap[status] || { color: 'default', text: status };
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '申请时间',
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
                onClick={() => handleApprove(record.id)}
              >
                批准
              </Button>
              <Button
                type="link"
                danger
                icon={<CloseOutlined />}
                onClick={() => handleReject(record.id)}
              >
                拒绝
              </Button>
            </>
          )}
          {record.status === 'APPROVED' && (
            <Button
              type="link"
              icon={<FileOutlined />}
              onClick={() => handleIssue(record.id)}
            >
              开具票据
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
          新增票据申请
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={invoices}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1200 }}
      />

      <Modal
        title="新增票据申请"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="donationId"
            label="选择捐赠记录"
            rules={[{ required: true, message: '请选择捐赠记录' }]}
          >
            <Select placeholder="请选择捐赠记录">
              {donations.map(d => (
                <Option key={d.id} value={d.id}>
                  {d.donorName} - ¥{d.amount} ({new Date(d.createdAt).toLocaleDateString()})
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="invoiceType"
            label="票据类型"
            rules={[{ required: true, message: '请选择票据类型' }]}
          >
            <Select placeholder="请选择票据类型">
              <Option value="PERSONAL">个人</Option>
              <Option value="ENTERPRISE">企业</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="invoiceTitle"
            label="发票抬头"
            rules={[{ required: true, message: '请输入发票抬头' }]}
          >
            <Input placeholder="请输入发票抬头" />
          </Form.Item>
          <Form.Item
            name="taxNumber"
            label="税号"
          >
            <Input placeholder="请输入税号（企业必填）" />
          </Form.Item>
          <Form.Item
            name="address"
            label="地址"
          >
            <Input placeholder="请输入地址" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="联系电话"
          >
            <Input placeholder="请输入联系电话" />
          </Form.Item>
          <Form.Item
            name="bankName"
            label="开户银行"
          >
            <Input placeholder="请输入开户银行" />
          </Form.Item>
          <Form.Item
            name="bankAccount"
            label="银行账号"
          >
            <Input placeholder="请输入银行账号" />
          </Form.Item>
          <Form.Item
            name="remark"
            label="备注"
          >
            <TextArea rows={2} placeholder="请输入备注信息" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Invoices;
