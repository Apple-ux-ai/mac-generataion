import React, { useState, useMemo } from 'react';
import { Card, Form, Radio, InputNumber, Button, Input, Space, Divider, Row, Col, message, Tooltip, Tag } from 'antd';
import { EnvironmentOutlined, ThunderboltOutlined, CopyOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { historyService } from '../../services/historyService';
import { NetworkService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const STORAGE_KEY = 'tool_ip_settings';

const IpView: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [ipType, setIpType] = useState('v4');

  // 从本地存储加载设置
  React.useEffect(() => {
    const savedSettings = localStorage.getItem(STORAGE_KEY);
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        form.setFieldsValue(settings);
        if (settings.type) setIpType(settings.type);
      } catch (e) {
        console.error('Failed to parse saved settings', e);
      }
    }
  }, [form]);

  // 保存设置到本地存储
  const handleValuesChange = (changed: any, allValues: any) => {
    if (changed.type) setIpType(changed.type);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allValues));
  };

  const resultString = useMemo(() => results.join('\n'), [results]);

  const generate = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      setTimeout(() => {
        try {
          const generated = NetworkService.generateIP(values);
          setResults(generated);
          historyService.add('ip', generated);
          message.success(t('common:toolsPages.ip.genSuccess'));
        } catch (e: any) {
          message.error(e.message || t('common:toolsPages.ip.genFail'));
        } finally {
          setLoading(false);
        }
      }, 300);
    } catch (e) {
      // 验证失败
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  const copyResult = async () => {
    if (resultString) {
      const success = await copyToClipboard(resultString);
      if (success) {
        message.success(t('common:toolsPages.ip.copySuccess'));
      } else {
        message.error(t('common:toolsPages.ip.copyFail'));
      }
    }
  };

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <Space>
              <EnvironmentOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>{t('common:toolsPages.ip.title')}</span>
            </Space>
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content">
            <Form
              form={form}
              layout="vertical"
              initialValues={{ type: 'v4', ipv4Class: 'unrestricted', count: 10, unique: true }}
              onValuesChange={handleValuesChange}
            >
              <Row gutter={24}>
                <Col xs={24} md={8}>
                  <Form.Item label={t('common:toolsPages.ip.version')} name="type">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择 IP 版本">
                      <Radio.Button value="v4" style={{ flex: 1, textAlign: 'center' }}>IPv4</Radio.Button>
                      <Radio.Button value="v6" style={{ flex: 1, textAlign: 'center' }}>IPv6</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                {ipType === 'v4' && (
                  <Col xs={24} md={16}>
                    <Form.Item label={t('common:toolsPages.ip.ipv4Type')} name="ipv4Class">
                      <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择 IPv4 类型">
                        <Tooltip title={t('common:toolsPages.ip.unrestrictedTip')}>
                          <Radio.Button value="unrestricted" style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.ip.unrestricted')}</Radio.Button>
                        </Tooltip>
                        <Tooltip title={t('common:toolsPages.ip.classATip')}>
                          <Radio.Button value="A" style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.ip.classA')}</Radio.Button>
                        </Tooltip>
                        <Tooltip title={t('common:toolsPages.ip.classBTip')}>
                          <Radio.Button value="B" style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.ip.classB')}</Radio.Button>
                        </Tooltip>
                        <Tooltip title={t('common:toolsPages.ip.classCTip')}>
                          <Radio.Button value="C" style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.ip.classC')}</Radio.Button>
                        </Tooltip>
                        <Tooltip title={t('common:toolsPages.ip.classDTip')}>
                          <Radio.Button value="D" style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.ip.classD')}</Radio.Button>
                        </Tooltip>
                        <Tooltip title={t('common:toolsPages.ip.classETip')}>
                          <Radio.Button value="E" style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.ip.classE')}</Radio.Button>
                        </Tooltip>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                )}
              </Row>

              <Row gutter={24}>
                <Col xs={24} md={12}>
                  <Form.Item label={t('common:toolsPages.ip.genCount')} name="count" rules={[{ required: true, message: t('common:toolsPages.ip.countRequired') }]}>
                    <InputNumber min={1} max={100} style={{ width: '100%' }} aria-label="输入生成数量" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label={t('common:toolsPages.ip.unique')} name="unique">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择是否保证唯一性">
                      <Radio.Button value={false} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.ip.noLimit')}</Radio.Button>
                      <Radio.Button value={true} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.ip.strictUnique')}</Radio.Button>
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
                  {t('common:toolsPages.ip.generate')}
                </Button>
              </div>
            </Form>

            {results.length > 0 && (
              <div style={{ marginTop: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                    <h4 style={{ margin: 0 }}>{t('common:toolsPages.ip.result')}</h4>
                    <Tag color="blue" style={{ marginLeft: '8px' }}>{t('common:toolsPages.ip.resultCount', { count: results.length })}</Tag>
                  </div>
                  <Button type="link" onClick={clearResults} icon={<DeleteOutlined />} aria-label="清空生成结果">{t('common:toolsPages.ip.clear')}</Button>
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
                      padding: '16px',
                      backgroundColor: 'var(--bg-container)',
                      color: 'var(--text-color)',
                      borderColor: 'var(--border-color)'
                    }}
                    aria-label="IP 地址生成结果"
                  />
                  <div style={{ position: 'absolute', right: '16px', bottom: '16px' }}>
                    <Button type="primary" shape="circle" icon={<CopyOutlined />} onClick={copyResult} aria-label="复制结果到剪贴板" />
                  </div>
                </div>
              </div>
            )}

            <Divider />

            <ToolDescription 
              title={t('common:toolsPages.ip.aboutTitle')}
              description={[
                t('common:toolsPages.ip.desc1'),
                t('common:toolsPages.ip.desc2'),
                t('common:toolsPages.ip.desc3'),
                t('common:toolsPages.ip.desc4')
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default IpView;
