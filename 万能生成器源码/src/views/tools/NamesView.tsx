import React, { useState, useEffect, useCallback } from 'react';
import { Card, Form, Radio, Select, Button, Input, Space, Divider, Row, Col, message, Tag } from 'antd';
import { UserOutlined, ThunderboltOutlined, CopyOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { TextService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const STORAGE_KEY = 'tool_names_settings';

const NamesView: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<string[]>([]);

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

  const onValuesChange = useCallback((_: any, allValues: any) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allValues));
  }, []);

  const generate = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      setTimeout(() => {
        try {
          const generated = TextService.generateName({ ...values, type: 'modern' });
          setResults(generated);
          message.success(`已成功生成 ${generated.length} 个姓名`);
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

  const copyOne = async (name: string) => {
    const success = await copyToClipboard(name);
    if (success) {
      message.success(`复制 ${name} 成功`);
    } else {
      message.error('复制失败');
    }
  };

  const copyAll = async () => {
    if (results.length === 0) return;
    const success = await copyToClipboard(results.join('\n'));
    if (success) {
      message.success('全部复制成功');
    } else {
      message.error('复制失败');
    }
  };

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <Space>
              <UserOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>姓名生成器</span>
            </Space>
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content">
            <Form
              form={form}
              layout="vertical"
              initialValues={{ gender: 'random', count: 10, nameLength: 0 }}
              onValuesChange={onValuesChange}
            >
              <Row gutter={24}>
                <Col xs={24} md={12}>
                  <Form.Item label="选择性别" name="gender">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择性别">
                      <Radio.Button value="male" style={{ flex: 1, textAlign: 'center' }}>男</Radio.Button>
                      <Radio.Button value="female" style={{ flex: 1, textAlign: 'center' }}>女</Radio.Button>
                      <Radio.Button value="random" style={{ flex: 1, textAlign: 'center' }}>随机</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="指定姓氏 (可选)" name="surname">
                    <Input placeholder="李 (支持复姓)" prefix={<EditOutlined />} allowClear aria-label="输入指定姓氏" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={24}>
                <Col xs={24} md={12}>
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
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="名字长度" name="nameLength">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择名字长度">
                      <Radio.Button value={0} style={{ flex: 1, textAlign: 'center' }}>随机</Radio.Button>
                      <Radio.Button value={2} style={{ flex: 1, textAlign: 'center' }}>2字</Radio.Button>
                      <Radio.Button value={3} style={{ flex: 1, textAlign: 'center' }}>3字</Radio.Button>
                      <Radio.Button value={4} style={{ flex: 1, textAlign: 'center' }}>4字</Radio.Button>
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
                  开启生成
                </Button>
              </div>
            </Form>

            {results.length > 0 && (
              <div style={{ marginTop: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                    <h4 style={{ margin: 0 }}>生成结果</h4>
                    <Tag color="blue" style={{ marginLeft: '8px' }}>{results.length}</Tag>
                  </div>
                  <Space>
                    <Button type="link" onClick={copyAll} icon={<CopyOutlined />} aria-label="复制所有生成的姓名">复制全部</Button>
                    <Button type="link" danger onClick={clearResults} icon={<DeleteOutlined />} aria-label="清空生成结果">清空</Button>
                  </Space>
                </div>
                
                <div 
                  role="list"
                  aria-label="姓名生成结果列表"
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', 
                    gap: '12px',
                    background: '#f5f7fa',
                    padding: '20px',
                    borderRadius: '12px'
                  }}
                >
                  {results.map((name, index) => (
                    <div 
                      key={index} 
                      role="listitem"
                      aria-label={`姓名: ${name}, 点击复制`}
                      onClick={() => copyOne(name)}
                      style={{ 
                        background: '#fff', 
                        padding: '10px', 
                        borderRadius: '8px', 
                        textAlign: 'center', 
                        cursor: 'pointer',
                        border: '1px solid #ebeef5',
                        transition: 'all 0.3s',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                      className="name-item-hover"
                    >
                      <span style={{ fontSize: '15px', fontWeight: 500 }}>{name}</span>
                      <CopyOutlined style={{ fontSize: '12px', color: '#909399' }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Divider />

            <ToolDescription 
              title="关于姓名生成器"
              description={[
                '本工具可以快速随机生成多个中文姓名供您参考。',
                '支持自定义姓氏（含复姓）、性别偏好以及名字长度。',
                '名字库包含常用汉字，生成的姓名符合现代中文取名习惯。',
                '适用于产品测试数据生成、小说创作命名等多种场景。'
              ]}
            />
          </div>
        </Card>
      </div>
      <style>{`
        .name-item-hover:hover {
          border-color: var(--el-color-primary) !important;
          color: var(--el-color-primary) !important;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }
      `}</style>
    </div>
  );
};

export default NamesView;
