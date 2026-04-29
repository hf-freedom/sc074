import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Select,
  Tag,
  message,
  Space,
  Popconfirm,
  Card,
  Descriptions,
  Divider,
  Progress,
} from 'antd';
import { PlusOutlined, EyeOutlined, EditOutlined, StopOutlined } from '@ant-design/icons';
import { projectApi } from '../api';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;

const Projects = () => {
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await projectApi.getAll();
      setProjects(res.data || []);
    } catch (error) {
      message.error('加载项目列表失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedProject(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setSelectedProject(record);
    form.setFieldsValue({
      name: record.name,
      description: record.description,
      targetAmount: parseFloat(record.targetAmount || 0),
      status: record.status,
      expectedEndDate: record.expectedEndDate ? dayjs(record.expectedEndDate) : null,
    });
    setModalVisible(true);
  };

  const handleDetail = (record) => {
    setSelectedProject(record);
    setDetailVisible(true);
  };

  const handleCancelProject = async (id) => {
    try {
      await projectApi.cancel(id, '手动取消');
      message.success('项目已取消');
      loadProjects();
    } catch (error) {
      message.error('取消项目失败: ' + error.message);
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const data = {
        ...values,
        expectedEndDate: values.expectedEndDate ? values.expectedEndDate.toISOString() : null,
      };

      if (selectedProject) {
        await projectApi.update(selectedProject.id, data);
        message.success('项目更新成功');
      } else {
        await projectApi.create(data);
        message.success('项目创建成功');
      }
      setModalVisible(false);
      loadProjects();
    } catch (error) {
      message.error('操作失败: ' + error.message);
    }
  };

  const columns = [
    {
      title: '项目名称',
      dataIndex: 'name',
      key: 'name',
      width: 180,
    },
    {
      title: '目标金额',
      dataIndex: 'targetAmount',
      key: 'targetAmount',
      render: (val) => `¥${val || 0}`,
      width: 120,
    },
    {
      title: '已筹金额',
      dataIndex: 'raisedAmount',
      key: 'raisedAmount',
      render: (val) => `¥${val || 0}`,
      width: 120,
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
          <Progress percent={parseInt(percent)} size="small" format={percent => `${percent}%`} />
        );
      },
      width: 150,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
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
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleDetail(record)}
          >
            详情
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          {record.status === 'ACTIVE' && (
            <Popconfirm
              title="确定要取消该项目吗？"
              onConfirm={() => handleCancelProject(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <Button
                type="link"
                danger
                icon={<StopOutlined />}
              >
                取消项目
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 16, textAlign: 'right' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新建项目
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={projects}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1200 }}
      />

      <Modal
        title={selectedProject ? '编辑项目' : '新建项目'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="项目名称"
            rules={[{ required: true, message: '请输入项目名称' }]}
          >
            <Input placeholder="请输入项目名称" />
          </Form.Item>
          <Form.Item
            name="description"
            label="项目描述"
          >
            <TextArea rows={3} placeholder="请输入项目描述" />
          </Form.Item>
          <Form.Item
            name="targetAmount"
            label="目标金额"
            rules={[{ required: true, message: '请输入目标金额' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              precision={2}
              placeholder="请输入目标金额"
              prefix="¥"
            />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
          >
            <Select placeholder="请选择状态">
              <Option value="DRAFT">草稿</Option>
              <Option value="ACTIVE">进行中</Option>
              <Option value="PAUSED">暂停</Option>
              <Option value="COMPLETED">已完成</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="expectedEndDate"
            label="预计结束日期"
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="项目详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={800}
      >
        {selectedProject && (
          <div>
            <Card>
              <Descriptions bordered column={2}>
                <Descriptions.Item label="项目名称">{selectedProject.name}</Descriptions.Item>
                <Descriptions.Item label="项目状态">
                  {selectedProject.status === 'ACTIVE' ? <Tag color="green">进行中</Tag> : 
                   selectedProject.status === 'DRAFT' ? <Tag color="default">草稿</Tag> :
                   selectedProject.status === 'PAUSED' ? <Tag color="orange">暂停</Tag> :
                   selectedProject.status === 'COMPLETED' ? <Tag color="blue">已完成</Tag> :
                   <Tag color="red">已取消</Tag>}
                </Descriptions.Item>
                <Descriptions.Item label="目标金额">¥{selectedProject.targetAmount || 0}</Descriptions.Item>
                <Descriptions.Item label="已筹金额">¥{selectedProject.raisedAmount || 0}</Descriptions.Item>
                <Descriptions.Item label="创建时间">
                  {selectedProject.createdAt ? new Date(selectedProject.createdAt).toLocaleString('zh-CN') : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="预计结束时间">
                  {selectedProject.expectedEndDate ? new Date(selectedProject.expectedEndDate).toLocaleDateString('zh-CN') : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="项目描述" span={2}>
                  {selectedProject.description || '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            <Divider />

            <Card title="预算明细">
              {selectedProject.budgetItems && selectedProject.budgetItems.length > 0 ? (
                <Table
                  columns={[
                    { title: '类别', dataIndex: 'category', key: 'category' },
                    { title: '描述', dataIndex: 'description', key: 'description' },
                    { title: '预算金额', dataIndex: 'amount', key: 'amount', render: val => `¥${val || 0}` },
                    { title: '已使用', dataIndex: 'usedAmount', key: 'usedAmount', render: val => `¥${val || 0}` },
                  ]}
                  dataSource={selectedProject.budgetItems}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              ) : (
                <p style={{ color: '#999' }}>暂无预算明细</p>
              )}
            </Card>

            <Divider />

            <Card title="阶段目标">
              {selectedProject.milestones && selectedProject.milestones.length > 0 ? (
                <Table
                  columns={[
                    { title: '阶段名称', dataIndex: 'name', key: 'name' },
                    { title: '描述', dataIndex: 'description', key: 'description' },
                    { title: '目标金额', dataIndex: 'targetAmount', key: 'targetAmount', render: val => `¥${val || 0}` },
                    { title: '状态', dataIndex: 'achieved', key: 'achieved', 
                      render: val => val ? <Tag color="green">已达成</Tag> : <Tag color="orange">进行中</Tag> },
                  ]}
                  dataSource={selectedProject.milestones}
                  rowKey="id"
                  pagination={false}
                  size="small"
                />
              ) : (
                <p style={{ color: '#999' }}>暂无阶段目标</p>
              )}
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Projects;
