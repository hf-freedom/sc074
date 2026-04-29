import React, { useState, useEffect } from 'react';
import { Table, Tag, message, Button, Badge, Card, Descriptions, Modal } from 'antd';
import { EyeOutlined, CheckOutlined } from '@ant-design/icons';
import { notificationApi } from '../api';

const Notifications = () => {
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await notificationApi.getAll();
      setNotifications(res.data || []);
    } catch (error) {
      message.error('加载数据失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDetail = async (record) => {
    setSelectedNotification(record);
    setDetailVisible(true);
    if (!record.read) {
      try {
        await notificationApi.markAsRead(record.id);
        loadData();
      } catch (error) {
        console.error('标记已读失败:', error);
      }
    }
  };

  const columns = [
    {
      title: '收件人',
      dataIndex: 'donorName',
      key: 'donorName',
      width: 120,
      render: (val, record) => (
        <span>
          {val}
          <br />
          <span style={{ color: '#999', fontSize: 12 }}>{record.donorEmail}</span>
        </span>
      ),
    },
    {
      title: '项目',
      dataIndex: 'projectName',
      key: 'projectName',
      width: 150,
    },
    {
      title: '通知标题',
      dataIndex: 'title',
      key: 'title',
      width: 250,
    },
    {
      title: '通知类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (val) => {
        const typeMap = {
          'PROGRESS_UPDATE': { color: 'blue', text: '进度更新' },
          'DONATION_SUCCESS': { color: 'green', text: '捐赠成功' },
          'INVOICE_STATUS': { color: 'orange', text: '票据状态' },
        };
        const { color, text } = typeMap[val] || { color: 'default', text: val };
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'read',
      key: 'read',
      width: 80,
      render: (val) => val ? 
        <Tag color="default">已读</Tag> : 
        <Badge status="processing" text="未读" />,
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
          查看
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Table
        columns={columns}
        dataSource={notifications}
        rowKey="id"
        loading={loading}
        scroll={{ x: 1200 }}
      />

      <Modal
        title="通知详情"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={600}
      >
        {selectedNotification && (
          <Card>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="收件人">{selectedNotification.donorName}</Descriptions.Item>
              <Descriptions.Item label="邮箱">{selectedNotification.donorEmail}</Descriptions.Item>
              <Descriptions.Item label="关联项目">{selectedNotification.projectName}</Descriptions.Item>
              <Descriptions.Item label="通知标题">{selectedNotification.title}</Descriptions.Item>
              <Descriptions.Item label="通知类型">
                {selectedNotification.type === 'PROGRESS_UPDATE' ? '进度更新' :
                 selectedNotification.type === 'DONATION_SUCCESS' ? '捐赠成功' :
                 selectedNotification.type === 'INVOICE_STATUS' ? '票据状态' : selectedNotification.type}
              </Descriptions.Item>
              <Descriptions.Item label="通知内容">
                <div style={{ whiteSpace: 'pre-wrap' }}>{selectedNotification.content}</div>
              </Descriptions.Item>
              <Descriptions.Item label="发送时间">
                {selectedNotification.createdAt ? new Date(selectedNotification.createdAt).toLocaleString('zh-CN') : '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        )}
      </Modal>
    </div>
  );
};

export default Notifications;
