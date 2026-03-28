import React, { useState, useEffect, useCallback } from 'react';
import { Card, Form, Select, Switch, Button, Tag, message, Space, Divider, Row, Col } from 'antd';
import { CopyOutlined, ReloadOutlined, DeleteOutlined, EyeOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { UUIDService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const STORAGE_KEY = 'tool_uuid_settings';

const UuidView: React.FC = () => {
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
      message.success('全部复制成功');
    } else {
      message.error('复制失败');
    }
  };

  const clearResults = () => {
    setResults([]);
    message.success('结果已清空');
  };

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <Space>
              <EyeOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>UUID 生成器</span>
            </Space>
          }
          extra={
            results.length > 0 && (
              <Button type="link" danger onClick={clearResults} icon={<DeleteOutlined />}>
                清空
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
                      label="生成数量"
                      name="count"
                      rules={[{ required: true, message: '请选择生成数量' }]}
                    >
                      <Select
                        style={{ width: '100%' }}
                        aria-label="选择生成数量"
                        options={[
                          { value: 1, label: '1个' },
                          { value: 5, label: '5个' },
                          { value: 10, label: '10个' },
                          { value: 20, label: '20个' },
                          { value: 50, label: '50个' },
                          { value: 100, label: '100个' },
                        ]}
                      />
                    </Form.Item>

                    <Space size="large" style={{ marginBottom: '24px', display: 'flex' }}>
                      <Form.Item label="大写字母" name="uppercase" valuePropName="checked" style={{ marginBottom: 0 }}>
                        <Switch aria-label="切换大写字母" />
                      </Form.Item>
                      <Form.Item label="使用连字符" name="hyphen" valuePropName="checked" style={{ marginBottom: 0 }}>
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
                        立即生成 UUID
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
                      <span style={{ fontWeight: 600, color: '#909399' }}>生成结果</span>
                      {results.length > 0 && <Tag color="blue">{results.length}</Tag>}
                    </Space>
                    {results.length > 0 && (
                      <Button type="link" icon={<CopyOutlined />} onClick={copyAll} style={{ padding: 0 }}>
                        复制全部
                      </Button>
                    )}
                  </div>

                  <div className="results-list" style={{ 
                    background: '#f8f9fa', 
                    borderRadius: '12px', 
                    padding: '16px', 
                    flex: 1,
                    overflowY: 'auto',
                    minHeight: 0
                  }}>
                    {results.length > 0 ? (
                      <Space direction="vertical" style={{ width: '100%' }}>
                        {results.map((uuid, index) => (
                          <div key={index} style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'space-between', 
                            background: '#fff', 
                            padding: '12px', 
                            borderRadius: '8px', 
                            border: '1px solid #ebeef5',
                            transition: 'all 0.3s'
                          }} className="result-item-hover">
                            <code style={{ flex: 1, fontSize: '14px', fontFamily: 'monospace' }}>{uuid}</code>
                            <Button 
                              type="text" 
                              size="small" 
                              icon={<CopyOutlined />} 
                              aria-label={`复制 UUID: ${uuid}`}
                              onClick={async () => {
                                const success = await copyToClipboard(uuid);
                                if (success) {
                                  message.success('复制成功');
                                } else {
                                  message.error('复制失败');
                                }
                              }} 
                            />
                          </div>
                        ))}
                      </Space>
                    ) : (
                      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#c0c4cc', padding: '40px 0' }}>
                        <ReloadOutlined style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.2 }} />
                        <p>点击上方按钮开始生成</p>
                      </div>
                    )}
                  </div>
                </div>
              </Col>
            </Row>

            <div style={{ flexShrink: 0 }}>
              <Divider />

              <ToolDescription 
                title="UUID"
                description={[
                  'UUID (Universally Unique Identifier) 是一种软件建构的标准。',
                  '本工具生成的 UUID 符合 v4 标准，基于随机数生成。',
                  '您可以选择是否包含连字符以及是否使用大写字母。'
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
