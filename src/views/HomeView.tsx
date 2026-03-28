import React, { useState, useEffect, useMemo } from 'react';
import { Row, Col, Card, Tag, Space, Typography, Button, Modal, Input } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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
  QuestionCircleOutlined,
  SearchOutlined
} from '@ant-design/icons';
import { feedbackService, SOFT_NUMBER } from '../services/feedbackService';

const { Title, Paragraph } = Typography;

const HomeView: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toolboxModalSearch, setToolboxModalSearch] = useState('');

  useEffect(() => {
    const handleOpen = () => setIsModalOpen(true);
    toolBoxEvent.onOpen(handleOpen);
    return () => toolBoxEvent.offOpen(handleOpen);
  }, []);

  const introItems = [
    { titleKey: 'home.intro.positionTitle' as const, contentKey: 'home.intro.positionContent' as const, icon: <RocketOutlined /> },
    { titleKey: 'home.intro.featureTitle', contentKey: 'home.intro.featureContent', icon: <StarOutlined /> },
    { titleKey: 'home.intro.techTitle', contentKey: 'home.intro.techContent', icon: <BulbOutlined /> },
    { titleKey: 'home.intro.uxTitle', contentKey: 'home.intro.uxContent', icon: <CoffeeOutlined /> },
  ];

  const sceneKeys = ['home.scenes.dev', 'home.scenes.security', 'home.scenes.network', 'home.scenes.naming', 'home.scenes.file'] as const;

  const categorizedTools = [
    {
      nameKey: 'home.categories.security' as const,
      icon: <LockOutlined />,
      list: [
        { titleKey: 'home.tools.passwordTitle', descKey: 'home.tools.passwordDesc', path: '/password', icon: <LockOutlined />, color: '#e74c3c' },
        { titleKey: 'home.tools.guidTitle', descKey: 'home.tools.guidDesc', path: '/guid', icon: <KeyOutlined />, color: '#f39c12' },
        { titleKey: 'home.tools.uuidTitle', descKey: 'home.tools.uuidDesc', path: '/uuid', icon: <AppstoreOutlined />, color: '#a855f7' },
        { titleKey: 'home.tools.csrTitle', descKey: 'home.tools.csrDesc', path: '/csr', icon: <SecurityScanOutlined />, color: '#3498db' },
      ]
    },
    {
      nameKey: 'home.categories.network',
      icon: <ThunderboltOutlined />,
      list: [
        { titleKey: 'home.tools.macTitle', descKey: 'home.tools.macDesc', path: '/mac', icon: <NodeIndexOutlined />, color: '#2ecc71' },
        { titleKey: 'home.tools.ipTitle', descKey: 'home.tools.ipDesc', path: '/ip', icon: <GlobalOutlined />, color: '#16a085' },
        { titleKey: 'home.tools.barcodeTitle', descKey: 'home.tools.barcodeDesc', path: '/barcode', icon: <BarcodeOutlined />, color: '#2c3e50' },
        { titleKey: 'home.tools.treeTitle', descKey: 'home.tools.treeDesc', path: '/tree', icon: <PartitionOutlined />, color: '#7f8c8d' },
      ]
    },
    {
      nameKey: 'home.categories.data',
      icon: <UserOutlined />,
      list: [
        { titleKey: 'home.tools.randomTitle', descKey: 'home.tools.randomDesc', path: '/random', icon: <ThunderboltOutlined />, color: '#e67e22' },
        { titleKey: 'home.tools.namesTitle', descKey: 'home.tools.namesDesc', path: '/names', icon: <UserOutlined />, color: '#34495e' },
        { titleKey: 'home.tools.ancientNamesTitle', descKey: 'home.tools.ancientNamesDesc', path: '/ancient-names', icon: <ReadOutlined />, color: '#c0392b' },
      ]
    }
  ];

  const modalSearchTerm = toolboxModalSearch.trim().toLowerCase();
  const filteredCategorizedTools = useMemo(() => {
    if (!modalSearchTerm) return categorizedTools;
    return categorizedTools
      .map(cat => ({
        ...cat,
        list: cat.list.filter(
          tool =>
            t(`common:${tool.titleKey}`).toLowerCase().includes(modalSearchTerm) ||
            t(`common:${tool.descKey}`).toLowerCase().includes(modalSearchTerm)
        )
      }))
      .filter(cat => cat.list.length > 0);
  }, [modalSearchTerm, t]);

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
          <Title level={1} style={{ fontSize: '40px', fontWeight: '800', marginBottom: '12px', color: 'var(--text-color)' }}>{t('common:home.title')}</Title>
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
              {t('common:home.enterToolbox')} <RightOutlined />
            </Button>
          </Space>
        </div>

        <Row gutter={[24, 24]} style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {introItems.map((item) => (
            <Col xs={24} sm={12} lg={6} key={item.titleKey}>
              <div className="intro-card" style={{ padding: '24px 20px', background: 'var(--bg-container)', borderRadius: '20px', height: '100%', border: '1px solid var(--border-color)', transition: 'all 0.3s' }}>
                <div className="intro-icon" style={{ fontSize: '36px', color: 'var(--primary-color)', marginBottom: '20px' }}>
                  {item.icon}
                </div>
                <Title level={4} style={{ marginBottom: '12px', color: 'var(--text-color)' }}>{t(`common:${item.titleKey}`)}</Title>
                <Paragraph style={{ color: 'var(--text-color-secondary)', marginBottom: 0, fontSize: '14px', lineHeight: '1.6' }}>{t(`common:${item.contentKey}`)}</Paragraph>
              </div>
            </Col>
          ))}
        </Row>

        <div className="usage-scenes" style={{ marginTop: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Space size={[8, 16]} wrap>
              {sceneKeys.map((key) => (
                <Tag key={key} color="default" style={{ padding: '6px 16px', borderRadius: '20px', background: 'var(--bg-container)', border: '1px solid var(--border-color)', color: 'var(--text-color-secondary)' }}>
                  {t(`common:${key}`)}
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
            {t('common:home.allTools')}
          </div>
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          setToolboxModalSearch('');
        }}
        footer={null}
        width={1000}
        centered
        styles={{
          mask: { backdropFilter: 'blur(4px)' },
          content: { borderRadius: '20px', padding: '24px' }
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <Input
            placeholder={t('common:home.searchPlaceholder')}
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            value={toolboxModalSearch}
            onChange={e => setToolboxModalSearch(e.target.value)}
            allowClear
            style={{ borderRadius: '8px' }}
          />
        </div>
        <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '10px' }}>
          {filteredCategorizedTools.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
              {t('common:home.noMatch')}
            </div>
          ) : (
          filteredCategorizedTools.map((category) => (
            <div key={category.nameKey} style={{ marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>
                <span style={{ color: 'var(--primary-color)' }}>{category.icon}</span>
                <span style={{ color: 'var(--text-color)' }}>{t(`common:${category.nameKey}`)}</span>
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
                      style={{ 
                        borderRadius: '12px', 
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-container)'
                      }}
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
                          <h4 style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: '600', color: 'var(--text-color)' }}>{t(`common:${tool.titleKey}`)}</h4>
                          <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-color-secondary)' }}>{t(`common:${tool.descKey}`)}</p>
                        </div>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          )))}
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
            {t('common:home.feedback')}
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
            {t('common:home.checkUpdate')}
          </Button>
        </Space>
      </div>
    </div>
  );
};

export default HomeView;
