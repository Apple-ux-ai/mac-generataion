import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, Form, Select, Radio, Button, Input, Space, Tag, message, Row, Col, Divider } from 'antd';
import { KeyOutlined, ThunderboltOutlined, DeleteOutlined, CopyOutlined } from '@ant-design/icons';
import { UUIDService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const STORAGE_KEY = 'tool_guid_settings';

const GuidView: React.FC = () => {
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
          message.success(`已成功生成 ${generated.length} 个 GUID`);
          saveSettings(values);
        } catch (error) {
          message.error('生成失败');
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
        message.success('已复制到剪贴板');
      } else {
        message.error('复制失败');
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
              <span>GUID 生成工具</span>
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
                  <Form.Item label="生成数量" name="count">
                    <Select style={{ width: '100%' }} aria-label="选择生成 GUID 的数量">
                      <Select.Option value={1}>1个</Select.Option>
                      <Select.Option value={5}>5个</Select.Option>
                      <Select.Option value={10}>10个</Select.Option>
                      <Select.Option value={20}>20个</Select.Option>
                      <Select.Option value={50}>50个</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item label="字母大小写" name="upperCase">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择字母大小写">
                      <Radio.Button value={false} style={{ flex: 1, textAlign: 'center' }}>小写</Radio.Button>
                      <Radio.Button value={true} style={{ flex: 1, textAlign: 'center' }}>大写</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item label="连字符 (-)" name="removeHyphens">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择是否保留连字符">
                      <Radio.Button value={false} style={{ flex: 1, textAlign: 'center' }}>保留</Radio.Button>
                      <Radio.Button value={true} style={{ flex: 1, textAlign: 'center' }}>移除</Radio.Button>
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
                  生成 GUID
                </Button>
              </div>
            </Form>

            {results.length > 0 && (
              <div style={{ marginTop: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                    <h4 style={{ margin: 0 }}>生成结果</h4>
                    <Tag color="default" style={{ marginLeft: '8px' }}>{results.length}</Tag>
                  </div>
                  <Button type="link" danger onClick={clearResults} icon={<DeleteOutlined />} aria-label="清空生成结果">清空</Button>
                </div>
                
                <div style={{ position: 'relative' }}>
                  <Input.TextArea 
                    rows={results.length > 10 ? 12 : 8} 
                    value={resultString} 
                    readOnly 
                    style={{ resize: 'none', fontFamily: 'monospace', borderRadius: '8px' }}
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
              title="GUID"
              description={[
                'GUID (Globally Unique Identifier) 是一种由算法生成的 128 位标识符，旨在保证全球唯一性。',
                '它通常以 32 位十六进制数表示，标准格式包含 4 个连字符（如 550e8400-e29b-41d4-a716-446655440000）。',
                'GUID 广泛用于软件开发、数据库主键、系统标识以及网络协议中。',
                '本工具生成的 GUID 遵循标准 v4 规范，基于随机数生成。'
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default GuidView;
