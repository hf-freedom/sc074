import React, { useState, useEffect } from 'react';
import { Table, Tag, message, Button, Modal, Form, Input, Select } from 'antd';
import { UploadOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { expenseApi } from '../api';

const { Option } = Select;
const { TextArea } = Input;

const Expenses = () => {
  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await expenseApi.getAll();
      setExpenses(res.data || []);
    } catch (error) {
      message.error('加载数据失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = (record) => {
    setSelectedExpense(record);
    form.resetFields();
    setModalVisible(true);
  };

  const handleAudit = (record, status) => {
    Modal.confirm({
      title: status === 'APPROVED' ? '审核通过' : '审核拒绝',
      content: (
        <Form layout="vertical">
          <Form.Item label="审核意见" name="comment">
            <TextArea rows={2} placeholder="请输入审核意见" />
          </Form.Item>
        </Form>
      ),
      async onOk() {
        const form = Modal._contextHolder.props.children[0].props.form;
        try {
          const values = await form.validateFields();
          await expenseApi.audit(record.id, status, values.comment || '', '系统管理员');
          message.success('审核完成');
          loadData();
        } catch (error) {
          message.error('操作失败: ' + error.message);
        }
      },
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await expenseApi.uploadVoucher(selectedExpense.id, values.voucherUrl);
      message.success('凭证上传成功');
      setModalVisible(false);
      loadData();
    } catch (error) {
      message.error('操作失败: ' + error.message);
    }
  };

  const columns = [
    {
      title: '项目',
      dataIndex: 'projectId',
      key: 'projectId',
      width: 120,
    },
    {
      title: '类别',
      dataIndex: 'category',
      key: 'category',
      width: 120,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      width: 200,
      ellipsis: true,
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 100,
      render: (val) => `¥${val || 0}`,
    },
    {
      title: '凭证状态',
      dataIndex: 'voucherStatus',
      key: 'voucherStatus',
      width: 100,
      render: (status) => {
        const statusMap = {
          'PENDING': { color: 'orange', text: '待上传' },
          'UPLOADED': { color: 'blue', text: '已上传' },
          'APPROVED': { color: 'green', text: '已通过' },
          'REJECTED': { color: 'red', text: '已拒绝' },
        };
        const { color, text } = statusMap[status] || { color: 'default', text: status };
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '凭证上传期限',
      dataIndex: 'voucherDeadlineDays',
      key: 'voucherDeadlineDays',
      width: 120,
      render: (val) => `${val || 7}天`,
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
        <span>
          {record.voucherStatus === 'PENDING' && (
            <Button
              type="link"
              icon={<UploadOutlined />}
              onClick={() => handleUpload(record)}
            >
              上传凭证
            </Button>
          )}
          {record.voucherStatus === 'UPLOADED' && (
            <>
              <Button
                type="link"
                icon={<CheckOutlined />}
                onClick={() => handleAudit(record, 'APPROVED')}
              >
                通过
              </Button>
              <Button
                type="link"
                danger
                icon={<CloseOutlined />}
                onClick={() => handleAudit(record, 'REJECTED')}
              >
                拒绝
              </Button>
            </>
          )}
        </span>
      ),
    },
  ];

  return (
    <div>
      <Table
        columns={columns}
        dataSource={expenses}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1200 }}
      />

      <Modal
        title="上传凭证"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="voucherUrl"
            label="凭证链接"
            rules={[{ required: true, message: '请输入凭证链接' }]}
          >
            <Input placeholder="请输入凭证链接（如文件上传地址）" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Expenses;
