import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, InputNumber, message, Card, Descriptions, Divider } from 'antd';
import { PlusOutlined, EyeOutlined } from '@ant-design/icons';
import { progressApi, projectApi } from '../api';

const { Option } = Select;
const { TextArea } = Input;

const Progress = () => {
  const [loading, setLoading] = useState(false);
  const [progressList, setProgressList] = useState([]);
  const [projects, setProjects] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedProgress, setSelectedProgress] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [progressRes, projectsRes] = await Promise.all([
        progressApi.getAll(),
        projectApi.getAll(),
      ]);
      setProgressList(progressRes.data || []);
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

  const handleDetail = (record) => {
    setSelectedProgress(record);
    setDetailVisible(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      await progressApi.create(values);
      message.success('进度创建成功，已通知相关捐赠人');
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
      title: '进度标题',
      dataIndex: 'title',
      key: 'title',
      width: 200,
    },
    {
      title: '进度内容',
      dataIndex: 'content',
      key: 'content',
      width: 300,
      ellipsis: true,
    },
    {
      title: '完成百分比',
      dataIndex: 'progressPercentage',
      key: 'progressPercentage',
      width: 120,
      render: (val) => `${val || 0}%`,
    },
    {
      title: '创建人',
      dataIndex: 'createdBy',
      key: 'createdBy',
      width: 100,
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
          发布进度
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={progressList}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1200 }}
      />

      <Modal
        title="发布项目进度"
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
            <Select placeholder="请选择项目">
              {projects.filter(p => p.status === 'ACTIVE').map(p => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="title"
            label="进度标题"
            rules={[{ required: true, message: '请输入进度标题' }]}
          >
            <Input placeholder="请输入进度标题" />
          </Form.Item>
          <Form.Item
            name="content"
            label="进度内容"
            rules={[{ required: true, message: '请输入进度内容' }]}
          >
            <TextArea rows={4} placeholder="请输入进度内容，发布后将通知所有捐赠人" />
          </Form.Item>
          <Form.Item
            name="progressPercentage"
            label="完成百分比"
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              max={100}
              placeholder="请输入完成百分比"
              suffix="%"
            />
          </Form.Item>
          <Form.Item
            name="createdBy"
            label="发布人"
            rules={[{ required: true, message: '请输入发布人' }]}
          >
            <Input placeholder="请输入发布人" />
          </Form.Item>
          <Form.Item
            name="imageUrl"
            label="图片链接（可选）"
          >
            <Input placeholder="请输入图片链接" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="进度详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={700}
      >
        {selectedProgress && (
          <Card>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="项目名称">{selectedProgress.projectName}</Descriptions.Item>
              <Descriptions.Item label="进度标题">{selectedProgress.title}</Descriptions.Item>
              <Descriptions.Item label="完成百分比">{selectedProgress.progressPercentage || 0}%</Descriptions.Item>
              <Descriptions.Item label="进度内容">
                <div style={{ whiteSpace: 'pre-wrap' }}>{selectedProgress.content}</div>
              </Descriptions.Item>
              <Descriptions.Item label="发布人">{selectedProgress.createdBy || '-'}</Descriptions.Item>
              <Descriptions.Item label="发布时间">
                {selectedProgress.createdAt ? new Date(selectedProgress.createdAt).toLocaleString('zh-CN') : '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        )}
      </Modal>
    </div>
  );
};

export default Progress;
