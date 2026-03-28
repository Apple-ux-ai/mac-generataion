import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, Form, Select, Radio, Button, Input, Space, message, Divider, Row, Col } from 'antd';
import { ApiOutlined, ThunderboltOutlined, CopyOutlined, DeleteOutlined } from '@ant-design/icons';
import { NetworkService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const STORAGE_KEY = 'tool_mac_settings';

const MacView: React.FC = () => {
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
          const generated = NetworkService.generateMac({
            separator: values.separator || '-',
            case: values.case || 'lower',
            count: values.count || 5,
            prefix: values.prefix || ''
          });
          setResults(generated);
          message.success(`已生成 ${generated.length} 个 MAC 地址`);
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
              <ApiOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>随机 MAC 地址生成</span>
            </Space>
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content">
            <Form
              form={form}
              layout="vertical"
              initialValues={{ separator: '-', case: 'lower', count: 5, prefix: '' }}
              onValuesChange={(_, allValues) => saveSettings(allValues)}
            >
              <Row gutter={24}>
                <Col xs={24} md={8}>
                  <Form.Item label="生成数量" name="count">
                    <Select style={{ width: '100%' }} aria-label="选择生成 MAC 地址的数量">
                      <Select.Option value={1}>1个</Select.Option>
                      <Select.Option value={5}>5个</Select.Option>
                      <Select.Option value={10}>10个</Select.Option>
                      <Select.Option value={20}>20个</Select.Option>
                      <Select.Option value={50}>50个</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item label="字母大小写" name="case">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择字母大小写">
                      <Radio.Button value="lower" style={{ flex: 1, textAlign: 'center' }}>小写</Radio.Button>
                      <Radio.Button value="upper" style={{ flex: 1, textAlign: 'center' }}>大写</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item label="分隔符号" name="separator">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择分隔符号">
                      <Radio.Button value="-" style={{ flex: 1, textAlign: 'center' }}>短横杠 (-)</Radio.Button>
                      <Radio.Button value=":" style={{ flex: 1, textAlign: 'center' }}>冒号 (:)</Radio.Button>
                      <Radio.Button value=" " style={{ flex: 1, textAlign: 'center' }}>空格 ( )</Radio.Button>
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
                  生成 MAC 地址
                </Button>
              </div>
            </Form>

            {results.length > 0 && (
              <div style={{ marginTop: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                    <h4 style={{ margin: 0 }}>生成结果</h4>
                  </div>
                  <Button type="link" onClick={clearResults} icon={<DeleteOutlined />}>清空</Button>
                </div>
                
                <div style={{ position: 'relative' }}>
                  <Input.TextArea 
                    rows={results.length > 10 ? 12 : 8} 
                    value={resultString} 
                    readOnly 
                    style={{ resize: 'none', fontFamily: 'monospace', borderRadius: '8px' }}
                    aria-label="MAC 地址生成结果"
                  />
                  <div style={{ position: 'absolute', right: '16px', bottom: '16px' }}>
                    <Button type="primary" shape="circle" icon={<CopyOutlined />} onClick={copyResults} aria-label="复制所有结果" />
                  </div>
                </div>
              </div>
            )}

            <Divider />

            <ToolDescription 
              title="MAC 地址"
              description={[
                'MAC 地址（Media Access Control Address）是分配给网络接口控制器（NIC）用于在网络段内通信的唯一标识符。',
                '它通常由 48 位（6 字节）组成，以六组两位十六进制数字表示。',
                '本工具生成的 MAC 地址均为随机生成，适用于测试和模拟场景。',
                '您可以根据需要选择不同的分隔符和大写/小写格式。'
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MacView;
