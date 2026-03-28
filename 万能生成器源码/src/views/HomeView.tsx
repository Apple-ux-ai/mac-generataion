import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Tag, Space, Typography, Button, Modal } from 'antd';
import { useNavigate } from 'react-router-dom';
import { toolBoxEvent } from '../App';
import kqLogo from '../assets/kq-logo.ico';
import {
  RocketOutlined,
  StarOutlined,
  BulbOutlined,
  CoffeeOutlined,
  LockOutlined,
  KeyOutlined,
  NodeIndexOutlined,
  GlobalOutlined,
  BarcodeOutlined,
  UserOutlined,
  ReadOutlined,
  PartitionOutlined,
  SecurityScanOutlined,
  AppstoreOutlined,
  ThunderboltOutlined,
  RightOutlined,
  SyncOutlined,
  QuestionCircleOutlined
} from '@ant-design/icons';
import { feedbackService, SOFT_NUMBER } from '../services/feedbackService';

const { Title, Paragraph } = Typography;

const HomeView: React.FC = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsModalOpen(true);
    toolBoxEvent.onOpen(handleOpen);
    return () => toolBoxEvent.offOpen(handleOpen);
  }, []);

  const introItems = [
    {
      title: '应用定位',
      icon: <RocketOutlined />,
      content: '专为开发者、网络安全从业者及办公族打造的轻量级、全能型在线工具集合。'
    },
    {
      title: '核心功能',
      icon: <StarOutlined />,
      content: '集成密码安全、标识符生成、网络模拟及创意起名等 11 项高频核心工具。'
    },
    {
      title: '技术优势',
      icon: <BulbOutlined />,
      content: '基于 React + TypeScript 构建，纯前端计算，确保数据不上传，极致安全与速度。'
    },
    {
      title: '交互体验',
      icon: <CoffeeOutlined />,
      content: '支持响应式布局，完美适配移动端，让工具使用也能成为一种享受。'
    }
  ];

  const scenes = ['系统开发调试', '密码安全管理', '网络协议测试', '创意文案起名', '文件系统整理'];

  const categorizedTools = [
    {
      name: '安全与标识符',
      icon: <LockOutlined />,
      list: [
        { title: '随机密码生成器', desc: '强安全等级密码随机生成', path: '/password', icon: <LockOutlined />, color: '#e74c3c' },
        { title: 'GUID生成工具', desc: '标准的 128 位唯一标识符', path: '/guid', icon: <KeyOutlined />, color: '#f39c12' },
        { title: 'UUID生成工具', desc: 'RFC 标准通用唯一识别码', path: '/uuid', icon: <AppstoreOutlined />, color: '#a855f7' },
        { title: 'CSR生成与查看', desc: 'SSL 证书请求文件解析与提取', path: '/csr', icon: <SecurityScanOutlined />, color: '#3498db' },
      ]
    },
    {
      name: '网络与开发',
      icon: <ThunderboltOutlined />,
      list: [
        { title: '随机MAC地址', desc: '虚拟网络接口物理地址模拟', path: '/mac', icon: <NodeIndexOutlined />, color: '#2ecc71' },
        { title: '随机IP地址生成器', desc: 'IPv4/IPv6 地址快速生成', path: '/ip', icon: <GlobalOutlined />, color: '#16a085' },
        { title: '条形码生成器', desc: '支持多种格式的一维条码', path: '/barcode', icon: <BarcodeOutlined />, color: '#2c3e50' },
        { title: '文件目录树生成', desc: '可视化展示项目文件夹结构', path: '/tree', icon: <PartitionOutlined />, color: '#7f8c8d' },
      ]
    },
    {
      name: '数据与命名',
      icon: <UserOutlined />,
      list: [
        { title: '随机数生成器', desc: '多范围高质量伪随机数序列', path: '/random', icon: <ThunderboltOutlined />, color: '#e67e22' },
        { title: '姓名生成器', desc: '随机生成各种风格的姓名', path: '/names', icon: <UserOutlined />, color: '#34495e' },
        { title: '古风名字生成器', desc: '极具意境的传统古风起名', path: '/ancient-names', icon: <ReadOutlined />, color: '#c0392b' },
      ]
    }
  ];

  return (
    <div className="home-container" style={{ padding: '10px 0 0', position: 'relative', overflow: 'hidden', minHeight: '100%' }}>
      {/* 背景水印 - 手动放置几个完整的 Logo */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        <img src={kqLogo} alt="" style={{ position: 'absolute', top: '5%', left: '5%', width: '160px', opacity: 0.03, transform: 'rotate(-15deg)' }} />
        <img src={kqLogo} alt="" style={{ position: 'absolute', top: '15%', right: '8%', width: '180px', opacity: 0.03, transform: 'rotate(10deg)' }} />
        <img src={kqLogo} alt="" style={{ position: 'absolute', bottom: '25%', left: '10%', width: '150px', opacity: 0.03, transform: 'rotate(15deg)' }} />
        <img src={kqLogo} alt="" style={{ position: 'absolute', bottom: '15%', right: '5%', width: '170px', opacity: 0.03, transform: 'rotate(-10deg)' }} />
        <img src={kqLogo} alt="" style={{ position: 'absolute', top: '45%', left: '45%', width: '140px', opacity: 0.03, transform: 'rotate(5deg)' }} />
      </div>
      
      {/* 应用介绍模块 */}
      <section className="intro-section" style={{ marginBottom: '40px', textAlign: 'center' }}>
        <div className="intro-header" style={{ marginBottom: '32px' }}>
          <Title level={1} style={{ fontSize: '40px', fontWeight: '800', marginBottom: '12px' }}>万能生成器</Title>
          <div style={{ marginBottom: '16px' }}></div>
          <Space>
            <Button 
              type="primary" 
              size="large" 
              icon={<AppstoreOutlined />} 
              style={{ 
                height: '56px', 
                padding: '0 40px', 
                fontSize: '18px', 
                borderRadius: '28px',
                boxShadow: '0 8px 24px rgba(22, 119, 255, 0.25)'
              }}
              onClick={() => setIsModalOpen(true)}
            >
              立即进入工具箱 <RightOutlined />
            </Button>
          </Space>
        </div>

        <Row gutter={[24, 24]} style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {introItems.map((item) => (
            <Col xs={24} sm={12} lg={6} key={item.title}>
              <div className="intro-card" style={{ padding: '24px 20px', background: '#fff', borderRadius: '20px', height: '100%', border: '1px solid #f0f0f0', transition: 'all 0.3s' }}>
                <div className="intro-icon" style={{ fontSize: '36px', color: '#1677ff', marginBottom: '20px' }}>
                  {item.icon}
                </div>
                <Title level={4} style={{ marginBottom: '12px' }}>{item.title}</Title>
                <Paragraph style={{ color: '#666', marginBottom: 0, fontSize: '14px', lineHeight: '1.6' }}>{item.content}</Paragraph>
              </div>
            </Col>
          ))}
        </Row>

        <div className="usage-scenes" style={{ marginTop: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Space size={[8, 16]} wrap>
              {scenes.map((scene) => (
                <Tag key={scene} color="default" style={{ padding: '6px 16px', borderRadius: '20px', background: '#f0f2f5', border: 'none', color: '#666' }}>
                  {scene}
                </Tag>
              ))}
            </Space>
          </div>
        </div>
      </section>

      {/* 工具箱弹窗 */}
      <Modal
        title={
          <div style={{ padding: '10px 0', fontSize: '20px', fontWeight: '600' }}>
            <AppstoreOutlined style={{ marginRight: '10px', color: '#1677ff' }} />
            全部工具
          </div>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={1000}
        centered
        styles={{
          mask: { backdropFilter: 'blur(4px)' },
          content: { borderRadius: '20px', padding: '24px' }
        }}
      >
        <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '10px' }}>
          {categorizedTools.map((category) => (
            <div key={category.name} style={{ marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>
                <span style={{ color: '#1677ff' }}>{category.icon}</span>
                <span>{category.name}</span>
              </div>
              
              <Row gutter={[16, 16]}>
                {category.list.map((tool) => (
                  <Col xs={24} sm={12} md={8} key={tool.path}>
                    <Card 
                      hoverable 
                      onClick={() => {
                        navigate(tool.path);
                        setIsModalOpen(false);
                      }}
                      styles={{ body: { padding: '16px' } }}
                      style={{ borderRadius: '12px', border: '1px solid #f0f0f0' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div 
                          style={{ 
                            backgroundColor: tool.color + '15', 
                            width: '40px', 
                            height: '40px', 
                            borderRadius: '10px', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            color: tool.color,
                            fontSize: '20px'
                          }}
                        >
                          {tool.icon}
                        </div>
                        <div style={{ flex: 1 }}>
                          <h4 style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: '600' }}>{tool.title}</h4>
                          <p style={{ margin: 0, fontSize: '12px', color: '#999' }}>{tool.desc}</p>
                        </div>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          ))}
        </div>
      </Modal>

      {/* 底部右下角功能区 */}
      <div style={{ position: 'fixed', bottom: '12px', right: '24px', zIndex: 100 }}>
        <Space>
          <Button
            type="text"
            size="small"
            icon={<QuestionCircleOutlined />}
            style={{ color: '#999', fontSize: '12px' }}
            onClick={async () => {
              try {
                const url = await feedbackService.getFeedbackUrl();
                if (url) {
                  const fullUrl = `${url}${SOFT_NUMBER}`;
                  if (window.electronAPI && window.electronAPI.openExternal) {
                    window.electronAPI.openExternal(fullUrl);
                  } else {
                    window.open(fullUrl, '_blank');
                  }
                }
              } catch (error) {
                console.error('Failed to open feedback url', error);
              }
            }}
          >
            问题反馈
          </Button>
          <Button 
            type="text" 
            size="small" 
            icon={<SyncOutlined />} 
            style={{ color: '#999', fontSize: '12px' }}
            onClick={() => {
              if (window.electronAPI && window.electronAPI.checkForUpdate) {
                window.electronAPI.checkForUpdate();
              } else {
                console.warn('Electron API not available');
              }
            }}
          >
            检查更新
          </Button>
        </Space>
      </div>
    </div>
  );
};

export default HomeView;
