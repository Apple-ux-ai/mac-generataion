import React, { useState, useEffect, useCallback } from 'react';
import { Card, Form, Radio, Select, Button, Input, Space, Divider, Row, Col, message, Tag } from 'antd';
import { UserOutlined, ThunderboltOutlined, CopyOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { historyService } from '../../services/historyService';
import { TextService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const STORAGE_KEY = 'tool_names_settings';

const NamesView: React.FC = () => {
  const { t } = useTranslation();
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
          historyService.add('names', generated);
          message.success(t('common:toolsPages.names.genSuccess', { count: generated.length }));
        } catch (error) {
          message.error(t('common:toolsPages.names.genFail'));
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
      message.success(t('common:toolsPages.names.copyOneSuccess', { name }));
    } else {
      message.error(t('common:toolsPages.names.copyFail'));
    }
  };

  const copyAll = async () => {
    if (results.length === 0) return;
    const success = await copyToClipboard(results.join('\n'));
    if (success) {
      message.success(t('common:toolsPages.names.allCopySuccess'));
    } else {
      message.error(t('common:toolsPages.names.copyFail'));
    }
  };

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <Space>
              <UserOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>{t('common:toolsPages.names.title')}</span>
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
                  <Form.Item label={t('common:toolsPages.names.gender')} name="gender">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择性别">
                      <Radio.Button value="male" style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.names.male')}</Radio.Button>
                      <Radio.Button value="female" style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.names.female')}</Radio.Button>
                      <Radio.Button value="random" style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.names.random')}</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label={t('common:toolsPages.names.surname')} name="surname">
                    <Input placeholder={t('common:toolsPages.names.surnamePlaceholder')} prefix={<EditOutlined />} allowClear aria-label="输入指定姓氏" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={24}>
                <Col xs={24} md={12}>
                  <Form.Item 
                    label={t('common:toolsPages.names.genCount')} 
                    name="count" 
                    rules={[{ required: true, message: t('common:toolsPages.names.countPlaceholder') }]}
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
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label={t('common:toolsPages.names.nameLength')} name="nameLength">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择名字长度">
                      <Radio.Button value={0} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.names.lenRandom')}</Radio.Button>
                      <Radio.Button value={2} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.names.len2')}</Radio.Button>
                      <Radio.Button value={3} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.names.len3')}</Radio.Button>
                      <Radio.Button value={4} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.names.len4')}</Radio.Button>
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
                  {t('common:toolsPages.names.generate')}
                </Button>
              </div>
            </Form>

            {results.length > 0 && (
              <div style={{ marginTop: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                    <h4 style={{ margin: 0 }}>{t('common:toolsPages.names.result')}</h4>
                    <Tag color="blue" style={{ marginLeft: '8px' }}>{results.length}</Tag>
                  </div>
                  <Space>
                    <Button type="link" onClick={copyAll} icon={<CopyOutlined />} aria-label="复制所有生成的姓名">{t('common:toolsPages.names.copyAll')}</Button>
                    <Button type="link" danger onClick={clearResults} icon={<DeleteOutlined />} aria-label="清空生成结果">{t('common:toolsPages.names.clear')}</Button>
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
              title={t('common:toolsPages.names.aboutTitle')}
              description={[
                t('common:toolsPages.names.desc1'),
                t('common:toolsPages.names.desc2'),
                t('common:toolsPages.names.desc3'),
                t('common:toolsPages.names.desc4')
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
