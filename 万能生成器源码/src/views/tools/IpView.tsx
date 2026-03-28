import React, { useState, useMemo } from 'react';
import { Card, Form, Radio, InputNumber, Button, Input, Space, Divider, Row, Col, message, Tooltip, Tag } from 'antd';
import { EnvironmentOutlined, ThunderboltOutlined, CopyOutlined, DeleteOutlined } from '@ant-design/icons';
import { NetworkService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const STORAGE_KEY = 'tool_ip_settings';

const IpView: React.FC = () => {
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
          message.success('IP 地址生成成功');
        } catch (e: any) {
          message.error(e.message || '生成失败');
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
              <EnvironmentOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>随机 IP 地址生成器</span>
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
                  <Form.Item label="IP 版本" name="type">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择 IP 版本">
                      <Radio.Button value="v4" style={{ flex: 1, textAlign: 'center' }}>IPv4</Radio.Button>
                      <Radio.Button value="v6" style={{ flex: 1, textAlign: 'center' }}>IPv6</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                {ipType === 'v4' && (
                  <Col xs={24} md={16}>
                    <Form.Item label="IPv4 类型" name="ipv4Class">
                      <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择 IPv4 类型">
                        <Tooltip title="随机生成 0.0.0.0 到 255.255.255.255 之间的地址">
                          <Radio.Button value="unrestricted" style={{ flex: 1, textAlign: 'center' }}>全随机</Radio.Button>
                        </Tooltip>
                        <Tooltip title="大型网络 (0.0.0.0 - 127.255.255.255)">
                          <Radio.Button value="A" style={{ flex: 1, textAlign: 'center' }}>A类</Radio.Button>
                        </Tooltip>
                        <Tooltip title="中型网络 (128.0.0.0 - 191.255.255.255)">
                          <Radio.Button value="B" style={{ flex: 1, textAlign: 'center' }}>B类</Radio.Button>
                        </Tooltip>
                        <Tooltip title="小型网络 (192.0.0.0 - 223.255.255.255)">
                          <Radio.Button value="C" style={{ flex: 1, textAlign: 'center' }}>C类</Radio.Button>
                        </Tooltip>
                        <Tooltip title="组播地址 (224.0.0.0 - 239.255.255.255)">
                          <Radio.Button value="D" style={{ flex: 1, textAlign: 'center' }}>D类</Radio.Button>
                        </Tooltip>
                        <Tooltip title="保留/实验性地址 (240.0.0.0 - 255.255.255.255)">
                          <Radio.Button value="E" style={{ flex: 1, textAlign: 'center' }}>E类</Radio.Button>
                        </Tooltip>
                      </Radio.Group>
                    </Form.Item>
                  </Col>
                )}
              </Row>

              <Row gutter={24}>
                <Col xs={24} md={12}>
                  <Form.Item label="生成数量" name="count" rules={[{ required: true, message: '请输入生成数量' }]}>
                    <InputNumber min={1} max={100} style={{ width: '100%' }} aria-label="输入生成数量" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="唯一性保证" name="unique">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择是否保证唯一性">
                      <Radio.Button value={false} style={{ flex: 1, textAlign: 'center' }}>不限制</Radio.Button>
                      <Radio.Button value={true} style={{ flex: 1, textAlign: 'center' }}>严格唯一</Radio.Button>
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
                  生成随机 IP
                </Button>
              </div>
            </Form>

            {results.length > 0 && (
              <div style={{ marginTop: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                    <h4 style={{ margin: 0 }}>生成结果</h4>
                    <Tag color="blue" style={{ marginLeft: '8px' }}>{results.length} 个结果</Tag>
                  </div>
                  <Button type="link" onClick={clearResults} icon={<DeleteOutlined />} aria-label="清空生成结果">清空</Button>
                </div>
                
                <div style={{ position: 'relative' }}>
                  <Input.TextArea 
                    rows={results.length > 10 ? 12 : 8} 
                    value={resultString} 
                    readOnly 
                    style={{ resize: 'none', fontFamily: 'monospace', borderRadius: '8px', padding: '16px' }}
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
              title="关于随机 IP 生成"
              description={[
                'IPv4 地址由四个 0-255 的数字组成（如 192.168.1.1），本工具支持按网段类别（A-E类）生成。',
                'IPv6 地址是 128 位长，通常表示为 8 组十六进制数（如 2001:0db8:85a3:0000:0000:8a2e:0370:7334）。',
                'A类范围：0.0.0.0 - 127.255.255.255；B类范围：128.0.0.0 - 191.255.255.255；C类范围：192.0.0.0 - 223.255.255.255。',
                'D类（组播）：224.0.0.0 - 239.255.255.255；E类（保留）：240.0.0.0 - 255.255.255.255。'
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default IpView;
