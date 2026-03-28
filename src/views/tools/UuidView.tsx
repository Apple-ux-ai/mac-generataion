import React, { useState, useEffect, useCallback } from 'react';
import { Card, Form, Select, Switch, Button, Tag, message, Space, Divider, Row, Col } from 'antd';
import { CopyOutlined, ReloadOutlined, DeleteOutlined, EyeOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { historyService } from '../../services/historyService';
import { UUIDService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const STORAGE_KEY = 'tool_uuid_settings';

const UuidView: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // 初始化加载设置
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        form.setFieldsValue(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load settings:', e);
      }
    }
  }, [form]);

  // 保存设置
  const saveSettings = useCallback((values: any) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  }, []);

  const generate = useCallback(async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      setTimeout(() => {
        const newUuids = UUIDService.generateUUID({
          version: 'v4',
          count: values.count || 5,
          upperCase: values.uppercase,
          removeHyphens: values.hyphen === false
        });
        setResults(newUuids);
        historyService.add('uuid', newUuids);
        setLoading(false);
        saveSettings(values);
      }, 300);
    } catch (e) {
    }
  }, [form, saveSettings]);

  const copyAll = async () => {
    if (results.length === 0) return;
    const success = await copyToClipboard(results.join('\n'));
    if (success) {
      message.success(t('common:toolsPages.uuid.allCopySuccess'));
    } else {
      message.error(t('common:toolsPages.uuid.copyFail'));
    }
  };

  const clearResults = () => {
    setResults([]);
    message.success(t('common:toolsPages.uuid.resultCleared'));
  };

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <Space>
              <EyeOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>{t('common:toolsPages.uuid.title')}</span>
            </Space>
          }
          extra={
            results.length > 0 && (
              <Button type="link" danger onClick={clearResults} icon={<DeleteOutlined />}>
                {t('common:toolsPages.uuid.clear')}
              </Button>
            )
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content" style={{ height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
            <Row gutter={32} style={{ height: '100%' }}>
              {/* 配置面板 */}
              <Col xs={24} lg={12} style={{ height: '100%', overflowY: 'auto', paddingBottom: '24px' }}>
                <div className="config-section">
                  <Form
                    form={form}
                    layout="vertical"
                    initialValues={{ count: 5, uppercase: false, hyphen: true }}
                    onValuesChange={(_, allValues) => saveSettings(allValues)}
                  >
                    <Form.Item
                      label={t('common:toolsPages.uuid.genCount')}
                      name="count"
                      rules={[{ required: true, message: t('common:toolsPages.uuid.countPlaceholder') }]}
                    >
                      <Select
                        style={{ width: '100%' }}
                        aria-label="选择生成数量"
                        options={[
                          { value: 1, label: '1' },
                          { value: 5, label: '5' },
                          { value: 10, label: '10' },
                          { value: 20, label: '20' },
                          { value: 50, label: '50' },
                          { value: 100, label: '100' },
                        ]}
                      />
                    </Form.Item>

                    <Space size="large" style={{ marginBottom: '24px', display: 'flex' }}>
                      <Form.Item label={t('common:toolsPages.uuid.uppercase')} name="uppercase" valuePropName="checked" style={{ marginBottom: 0 }}>
                        <Switch aria-label="切换大写字母" />
                      </Form.Item>
                      <Form.Item label={t('common:toolsPages.uuid.useHyphen')} name="hyphen" valuePropName="checked" style={{ marginBottom: 0 }}>
                        <Switch aria-label="切换连字符" />
                      </Form.Item>
                    </Space>

                    <Form.Item style={{ marginTop: '24px' }}>
                      <Button 
                        type="primary" 
                        size="large" 
                        onClick={generate} 
                        loading={loading}
                        icon={<ThunderboltOutlined />}
                        style={{ width: '100%', borderRadius: '8px', height: '48px' }}
                      >
                        {t('common:toolsPages.uuid.generate')}
                      </Button>
                    </Form.Item>
                  </Form>
                </div>
              </Col>

              {/* 结果展示 */}
              <Col xs={24} lg={12} style={{ height: '100%' }}>
                <div className={`result-section ${results.length > 0 ? 'has-results' : ''}`} style={{ 
                  height: '100%',
                  display: 'flex', 
                  flexDirection: 'column'
                }}>
                  <div className="preview-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexShrink: 0 }}>
                    <Space>
                      <span style={{ fontWeight: 600, color: '#909399' }}>{t('common:toolsPages.uuid.result')}</span>
                      {results.length > 0 && <Tag color="blue">{results.length}</Tag>}
                    </Space>
                    {results.length > 0 && (
                      <Button type="link" icon={<CopyOutlined />} onClick={copyAll} style={{ padding: 0 }}>
                        {t('common:toolsPages.uuid.copyAll')}
                      </Button>
                    )}
                  </div>

                  <div className="results-list" style={{ 
                    background: 'var(--bg-container)', 
                    borderRadius: '12px', 
                    padding: '16px', 
                    flex: 1,
                    overflowY: 'auto',
                    minHeight: 0,
                    border: '1px solid var(--border-color)'
                  }}>
                    {results.length > 0 ? (
                      <Space direction="vertical" style={{ width: '100%' }}>
                        {results.map((uuid, index) => (
                          <div key={index} style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'space-between', 
                            background: 'var(--bg-color)', 
                            padding: '12px', 
                            borderRadius: '8px', 
                            border: '1px solid var(--border-color)',
                            transition: 'all 0.3s'
                          }} className="result-item-hover">
                            <code style={{ flex: 1, fontSize: '14px', fontFamily: 'monospace', color: 'var(--text-color)' }}>{uuid}</code>
                            <Button 
                              type="text" 
                              size="small" 
                              icon={<CopyOutlined />} 
                              aria-label={`复制 UUID: ${uuid}`}
                              onClick={async () => {
                                const success = await copyToClipboard(uuid);
                                if (success) {
                                  message.success(t('common:toolsPages.uuid.copySuccess'));
                                } else {
                                  message.error(t('common:toolsPages.uuid.copyFail'));
                                }
                              }} 
                            />
                          </div>
                        ))}
                      </Space>
                    ) : (
                      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-color-secondary)', padding: '40px 0' }}>
                        <ReloadOutlined style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.2 }} />
                        <p>{t('common:toolsPages.uuid.clickToGenerate')}</p>
                      </div>
                    )}
                  </div>
                </div>
              </Col>
            </Row>

            <div style={{ flexShrink: 0 }}>
              <Divider />

              <ToolDescription 
                title={t('common:toolsPages.uuid.aboutTitle')}
                description={[
                  t('common:toolsPages.uuid.desc1'),
                  t('common:toolsPages.uuid.desc2'),
                  t('common:toolsPages.uuid.desc3')
                ]}
              />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default UuidView;
