import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, Form, Select, Radio, Button, Input, Space, Tag, message, Row, Col, Divider } from 'antd';
import { KeyOutlined, ThunderboltOutlined, DeleteOutlined, CopyOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { historyService } from '../../services/historyService';
import { UUIDService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const STORAGE_KEY = 'tool_guid_settings';

const GuidView: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  // Load settings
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

  // Save settings
  const saveSettings = useCallback((values: any) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  }, []);

  const resultString = useMemo(() => results.join('\n'), [results]);

  const generate = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      setTimeout(() => {
        try {
          const generated = UUIDService.generateUUID({
            version: values.version || 'v4',
            count: values.count || 5,
            upperCase: values.upperCase || false,
            removeHyphens: values.removeHyphens || false
          });
          setResults(generated);
          historyService.add('guid', generated);
          message.success(t('common:toolsPages.guid.genSuccess', { count: generated.length }));
          saveSettings(values);
        } catch (error) {
          message.error(t('common:toolsPages.guid.genFail'));
        } finally {
          setLoading(false);
        }
      }, 400);
    } catch (e) {
      // 验证失败
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  const copyResults = async () => {
    if (resultString) {
      const success = await copyToClipboard(resultString);
      if (success) {
        message.success(t('common:toolsPages.guid.copySuccess'));
      } else {
        message.error(t('common:toolsPages.guid.copyFail'));
      }
    }
  };

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <Space>
              <KeyOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>{t('common:toolsPages.guid.title')}</span>
            </Space>
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content">
            <Form
              form={form}
              layout="vertical"
              initialValues={{ count: 5, upperCase: false, removeHyphens: false, version: 'v4' }}
              onValuesChange={(_, allValues) => saveSettings(allValues)}
            >
              <Row gutter={24}>
                <Col xs={24} md={8}>
                  <Form.Item label={t('common:toolsPages.guid.genCount')} name="count">
                    <Select style={{ width: '100%' }} aria-label="选择生成 GUID 的数量">
                      <Select.Option value={1}>1</Select.Option>
                      <Select.Option value={5}>5</Select.Option>
                      <Select.Option value={10}>10</Select.Option>
                      <Select.Option value={20}>20</Select.Option>
                      <Select.Option value={50}>50</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item label={t('common:toolsPages.guid.letterCase')} name="upperCase">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择字母大小写">
                      <Radio.Button value={false} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.guid.lower')}</Radio.Button>
                      <Radio.Button value={true} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.guid.upper')}</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item label={t('common:toolsPages.guid.hyphen')} name="removeHyphens">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择是否保留连字符">
                      <Radio.Button value={false} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.guid.keep')}</Radio.Button>
                      <Radio.Button value={true} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.guid.remove')}</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
              </Row>

              <div style={{ marginTop: '24px', textAlign: 'center' }}>
                <Button 
                  type="primary" 
                  size="large" 
                  onClick={generate} 
                  loading={loading}
                  icon={<ThunderboltOutlined />}
                  style={{ width: '100%', maxWidth: '300px', borderRadius: '24px', height: '48px' }}
                >
                  {t('common:toolsPages.guid.generate')}
                </Button>
              </div>
            </Form>

            {results.length > 0 && (
              <div style={{ marginTop: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                    <h4 style={{ margin: 0 }}>{t('common:toolsPages.guid.result')}</h4>
                    <Tag color="default" style={{ marginLeft: '8px' }}>{results.length}</Tag>
                  </div>
                  <Button type="link" danger onClick={clearResults} icon={<DeleteOutlined />} aria-label="清空生成结果">{t('common:toolsPages.guid.clear')}</Button>
                </div>
                
                <div style={{ position: 'relative' }}>
                  <Input.TextArea 
                    rows={results.length > 10 ? 12 : 8} 
                    value={resultString} 
                    readOnly 
                    style={{ 
                      resize: 'none', 
                      fontFamily: 'monospace', 
                      borderRadius: '8px',
                      backgroundColor: 'var(--bg-container)',
                      color: 'var(--text-color)',
                      borderColor: 'var(--border-color)'
                    }}
                    aria-label="GUID 生成结果"
                  />
                  <div style={{ position: 'absolute', right: '16px', bottom: '16px' }}>
                    <Button type="primary" shape="circle" icon={<CopyOutlined />} onClick={copyResults} aria-label="复制结果到剪贴板" />
                  </div>
                </div>
              </div>
            )}

            <Divider />

            <ToolDescription 
              title={t('common:toolsPages.guid.aboutTitle')}
              description={[
                t('common:toolsPages.guid.desc1'),
                t('common:toolsPages.guid.desc2'),
                t('common:toolsPages.guid.desc3'),
                t('common:toolsPages.guid.desc4')
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default GuidView;
