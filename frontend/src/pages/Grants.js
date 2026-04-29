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
import { PlusOutlined, CheckOutlined, CloseOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { grantApi, projectApi } from '../api';

const { Option } = Select;
const { TextArea } = Input;

const Grants = () => {
  const [loading, setLoading] = useState(false);
  const [grants, setGrants] = useState([]);
  const [projects, setProjects] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [grantsRes, projectsRes] = await Promise.all([
        grantApi.getAll(),
        projectApi.getAll(),
      ]);
      setGrants(grantsRes.data || []);
      setProjects(projectsRes.data || []);
    } catch (error) {
      message.error('加载数据失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    form.resetFields();
    setSelectedProject(null);
    setModalVisible(true);
  };

  const handleApprove = async (id) => {
    try {
      await grantApi.approve(id, '系统管理员');
      message.success('拨款申请已批准');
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
          await grantApi.reject(id, values.reason, '系统管理员');
          message.success('拨款申请已拒绝');
          loadData();
        } catch (error) {
          message.error('操作失败: ' + error.message);
        }
      },
    });
  };

  const handleExecute = async (id) => {
    try {
      await grantApi.execute(id);
      message.success('拨款已执行');
      loadData();
    } catch (error) {
      message.error('操作失败: ' + error.message);
    }
  };

  const handleProjectChange = (projectId) => {
    setSelectedProject(projectId);
    form.setFieldValue('milestoneId', undefined);
  };

  const getAchievedMilestones = () => {
    if (!selectedProject) return [];
    const project = projects.find(p => p.id === selectedProject);
    if (!project || !project.milestones) return [];
    return project.milestones.filter(m => m.achieved === true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await grantApi.create(values);
      message.success('拨款申请创建成功');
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
      title: '阶段目标',
      dataIndex: 'milestoneName',
      key: 'milestoneName',
      width: 150,
      render: (val) => val || '-',
    },
    {
      title: '申请金额',
      dataIndex: 'requestAmount',
      key: 'requestAmount',
      width: 120,
      render: (val) => `¥${val || 0}`,
    },
    {
      title: '用途说明',
      dataIndex: 'purpose',
      key: 'purpose',
      width: 200,
      ellipsis: true,
    },
    {
      title: '申请人',
      dataIndex: 'applicant',
      key: 'applicant',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const statusMap = {
          'PENDING': { color: 'orange', text: '待审批' },
          'APPROVED': { color: 'green', text: '已批准' },
          'REJECTED': { color: 'red', text: '已拒绝' },
          'EXECUTED': { color: 'blue', text: '已执行' },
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
      width: 250,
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
              icon={<PlayCircleOutlined />}
              onClick={() => handleExecute(record.id)}
            >
              执行拨款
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
          新增拨款申请
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={grants}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1400 }}
      />

      <Modal
        title="新增拨款申请"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="projectId"
            label="选择项目"
            rules={[{ required: true, message: '请选择项目' }]}
          >
            <Select 
              placeholder="请选择项目"
              onChange={handleProjectChange}
            >
              {projects.filter(p => p.status === 'ACTIVE').map(p => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="milestoneId"
            label="关联阶段目标（必填）"
            rules={[{ required: true, message: '请选择已达成的阶段目标' }]}
            extra="注意：只有已达成的阶段目标才能申请拨款"
          >
            <Select 
              placeholder={selectedProject ? "请选择已达成的阶段目标" : "请先选择项目"}
              disabled={!selectedProject}
            >
              {getAchievedMilestones().map(m => (
                <Option key={m.id} value={m.id}>
                  {m.name} (目标金额: ¥{m.targetAmount})
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="requestAmount"
            label="申请金额"
            rules={[{ required: true, message: '请输入申请金额' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0.01}
              precision={2}
              placeholder="请输入申请金额"
              prefix="¥"
            />
          </Form.Item>
          <Form.Item
            name="purpose"
            label="用途说明"
            rules={[{ required: true, message: '请输入用途说明' }]}
          >
            <TextArea rows={3} placeholder="请输入用途说明" />
          </Form.Item>
          <Form.Item
            name="applicant"
            label="申请人"
            rules={[{ required: true, message: '请输入申请人' }]}
          >
            <Input placeholder="请输入申请人" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Grants;
