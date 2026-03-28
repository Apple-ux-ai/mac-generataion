import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, Form, Checkbox, Slider, InputNumber, Switch, Select, Input, Button, Space, Row, Col, Divider, message, Tooltip, Radio } from 'antd';
import { LockOutlined, ThunderboltOutlined, CopyOutlined, ReloadOutlined, CheckOutlined, CloseOutlined, StopOutlined, ExperimentOutlined } from '@ant-design/icons';
import { PasswordService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const DEFAULT_SYMBOLS = '!@#$%^&*=';
const STORAGE_KEY = 'password_generator_settings';

const PasswordView: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [useDesignB, setUseDesignB] = useState(true); // Default to new design for A/B test
  const [results, setResults] = useState<string[]>([]);
  const [formValues, setFormValues] = useState<any>({
    length: 16,
    useUpperCase: true,
    useLowerCase: true,
    useNumbers: true,
    useSymbols: true,
    customSymbols: DEFAULT_SYMBOLS,
    excludeSimilar: false,
    excludeChars: '',
    noDuplicate: false,
    count: 5
  });

  // Load settings
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setFormValues(parsed);
        form.setFieldsValue(parsed);
      } catch (e) {
        console.error('Failed to load settings:', e);
      }
    }
  }, [form]);

  // Save settings
  const saveSettings = useCallback((values: any) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  }, []);

  const getDerivedValues = (values: any) => {
    const options = values.options || [];
    return {
      ...values,
      useNumbers: options.includes('numbers'),
      useLowerCase: options.includes('lowerCase'),
      useUpperCase: options.includes('upperCase'),
      useSymbols: options.includes('symbols'),
    };
  };

  const handleValuesChange = (_: any, allValues: any) => {
    const updatedValues = getDerivedValues(allValues);
    setFormValues(updatedValues);
    saveSettings(updatedValues);
  };

  const strengthInfo = useMemo(() => {
    if (results.length !== 1) return null;
    const pwd = results[0];
    let score = 0;
    if (pwd.length > 8) score += 1;
    if (pwd.length > 12) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[a-z]/.test(pwd)) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    
    const percent = Math.min((score / 6) * 100, 100);
    let label = '弱';
    let color = '#ff4d4f';
    
    if (score >= 5) {
      label = '极强';
      color = '#52c41a';
    } else if (score >= 4) {
      label = '强';
      color = '#73d13d';
    } else if (score >= 3) {
      label = '中';
      color = '#ffec3d';
    }
    
    return { percent, label, color };
  }, [results]);

  const generate = async () => {
    try {
      const values = await form.validateFields();
      const options = values.options || [];
      if (options.length === 0) {
        message.warning('请至少选择一种字符类型');
        return;
      }
      
      setLoading(true);
      setTimeout(() => {
        try {
          const newResults: string[] = [];
          const config = getDerivedValues(values);
          for (let i = 0; i < (values.count || 5); i++) {
            newResults.push(PasswordService.generate(config));
          }
          setResults(newResults);
          message.success(`已生成 ${newResults.length} 个强密码`);
        } catch (e: any) {
          message.error(e.message);
        } finally {
          setLoading(false);
        }
      }, 300);
    } catch (e) {
      // 验证失败
    }
  };

  const copyOne = async (text: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      message.success('已复制到剪贴板');
    } else {
      message.error('复制失败');
    }
  };

  const copyAll = async () => {
    const success = await copyToClipboard(results.join('\n'));
    if (success) {
      message.success('全部复制成功');
    } else {
      message.error('复制失败');
    }
  };

  const resetForm = () => {
    const defaultValues = {
      length: 16,
      options: ['numbers', 'lowerCase', 'upperCase', 'symbols'],
      count: 5,
      customSymbols: DEFAULT_SYMBOLS,
      noDuplicate: false,
      excludeSimilar: false,
      excludeChars: ''
    };
    form.setFieldsValue(defaultValues);
    const updatedValues = getDerivedValues(defaultValues);
    setFormValues(updatedValues);
    saveSettings(updatedValues);
    message.info('已重置配置');
  };

  const clearResults = () => {
    setResults([]);
    message.info('结果已清空');
  };

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <Space>
              <LockOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>随机密码生成器</span>
            </Space>
          }
          extra={
            <Tooltip title={useDesignB ? "切换到设计A (开关)" : "切换到设计B (按钮)"}>
              <Button 
                type="text" 
                icon={<ExperimentOutlined />} 
                onClick={() => setUseDesignB(!useDesignB)}
                style={{ color: useDesignB ? '#1890ff' : '#909399' }}
              >
                {useDesignB ? "新设计" : "原设计"}
              </Button>
            </Tooltip>
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content">
            <Form
              form={form}
              layout="vertical"
              initialValues={{
                length: 16,
                options: ['numbers', 'lowerCase', 'upperCase', 'symbols'],
                count: 5,
                customSymbols: DEFAULT_SYMBOLS,
                noDuplicate: false,
                excludeSimilar: false
              }}
              onValuesChange={handleValuesChange}
            >
              <Row gutter={24}>
                <Col xs={24} md={12}>
                  <Form.Item label="生成选项" name="options">
                    <Checkbox.Group className="w-full" aria-label="选择密码包含的字符类型">
                      <Row gutter={[8, 8]}>
                        <Col span={12}><Checkbox value="numbers" aria-label="包含数字">数字</Checkbox></Col>
                        <Col span={12}><Checkbox value="lowerCase" aria-label="包含小写字母">小写字母</Checkbox></Col>
                        <Col span={12}><Checkbox value="upperCase" aria-label="包含大写字母">大写字母</Checkbox></Col>
                        <Col span={12}><Checkbox value="symbols" aria-label="包含特殊符号">特殊符号</Checkbox></Col>
                      </Row>
                    </Checkbox.Group>
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item label="密码长度">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <Form.Item name="length" noStyle>
                        <Slider min={4} max={128} style={{ flex: 1 }} aria-label="调整密码长度" />
                      </Form.Item>
                      <Form.Item name="length" noStyle>
                        <InputNumber min={4} max={128} aria-label="输入密码长度" />
                      </Form.Item>
                    </div>
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={24}>
                <Col xs={24} md={8}>
                  <Form.Item label="重复设置" name="noDuplicate" valuePropName={useDesignB ? undefined : "checked"}>
                    {useDesignB ? (
                      <Radio.Group buttonStyle="solid" className="w-full" style={{ display: 'flex', width: '100%' }}>
                        <Radio.Button value={true} style={{ flex: 1, textAlign: 'center', padding: '0 8px' }}>
                          <Space size={4}><StopOutlined /><span>禁止重复</span></Space>
                        </Radio.Button>
                        <Radio.Button value={false} style={{ flex: 1, textAlign: 'center', padding: '0 8px' }}>
                          <Space size={4}><CheckOutlined /><span>允许重复</span></Space>
                        </Radio.Button>
                      </Radio.Group>
                    ) : (
                      <Switch checkedChildren="字符不重复" unCheckedChildren="允许重复" aria-label="设置是否允许字符重复" />
                    )}
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item label="相似字符" name="excludeSimilar" valuePropName={useDesignB ? undefined : "checked"}>
                    {useDesignB ? (
                      <Radio.Group buttonStyle="solid" className="w-full" style={{ display: 'flex', width: '100%' }}>
                        <Radio.Button value={true} style={{ flex: 1, textAlign: 'center', padding: '0 8px' }}>
                          <Space size={4}><CloseOutlined /><span>排除相似</span></Space>
                        </Radio.Button>
                        <Radio.Button value={false} style={{ flex: 1, textAlign: 'center', padding: '0 8px' }}>
                          <Space size={4}><CheckOutlined /><span>包含相似</span></Space>
                        </Radio.Button>
                      </Radio.Group>
                    ) : (
                      <Switch checkedChildren="排除相似" unCheckedChildren="包含相似" aria-label="设置是否排除相似字符" />
                    )}
                  </Form.Item>
                </Col>
                <Col xs={24} md={8}>
                  <Form.Item label="生成数量" name="count">
                    <Select style={{ width: '100%' }} aria-label="选择生成密码的数量">
                      <Select.Option value={1}>1个</Select.Option>
                      <Select.Option value={5}>5个</Select.Option>
                      <Select.Option value={10}>10个</Select.Option>
                      <Select.Option value={20}>20个</Select.Option>
                      <Select.Option value={50}>50个</Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              {(formValues.useSymbols || formValues.excludeChars) && (
                <Row gutter={24}>
                  {formValues.useSymbols && (
                    <Col xs={24} md={12}>
                      <Form.Item label="自定义特殊符号" name="customSymbols">
                        <Input 
                          placeholder="!@#$%^&*=" 
                          aria-label="自定义特殊符号内容"
                          suffix={
                            <Button 
                              type="text" 
                              size="small" 
                              onClick={() => form.setFieldsValue({ customSymbols: DEFAULT_SYMBOLS })}
                              aria-label="重置特殊符号"
                            >
                              重置
                            </Button>
                          }
                        />
                      </Form.Item>
                    </Col>
                  )}
                  <Col xs={24} md={12}>
                    <Form.Item label="排除特定字符" name="excludeChars">
                      <Input placeholder="输入需要排除的符号" aria-label="输入需要排除的特定字符" />
                    </Form.Item>
                  </Col>
                </Row>
              )}

              <div style={{ marginTop: '32px', textAlign: 'center' }}>
                <Space size="middle" direction={useDesignB ? "horizontal" : "vertical"} style={{ width: '100%', justifyContent: 'center' }}>
                  <Button 
                    type="primary" 
                    size="large" 
                    onClick={generate} 
                    loading={loading}
                    icon={<ThunderboltOutlined />}
                    style={{ width: useDesignB ? '200px' : '100%', maxWidth: '300px', borderRadius: '8px' }}
                  >
                    立即生成
                  </Button>
                  {useDesignB && (
                    <Button 
                      size="large" 
                      onClick={resetForm}
                      icon={<ReloadOutlined />}
                      style={{ width: '200px', borderRadius: '8px' }}
                    >
                      重置配置
                    </Button>
                  )}
                </Space>
              </div>
            </Form>

            {results.length > 0 && (
              <div style={{ marginTop: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--el-color-primary)' }}></div>
                    <h4 style={{ margin: 0 }}>生成结果</h4>
                  </div>
                  {results.length === 1 && strengthInfo && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '12px', color: '#909399' }}>强度分析:</span>
                      <div style={{ width: '100px', height: '8px', background: '#f0f2f5', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${strengthInfo.percent}%`, height: '100%', background: strengthInfo.color, transition: 'all 0.3s' }}></div>
                      </div>
                      <span style={{ fontSize: '12px', color: strengthInfo.color, fontWeight: 'bold' }}>{strengthInfo.label}</span>
                    </div>
                  )}
                  {results.length > 0 && (
                    <Space>
                      <Button type="link" onClick={copyAll} icon={<CopyOutlined />} aria-label="复制所有生成的密码">复制全部</Button>
                      <Button type="link" danger onClick={clearResults} icon={<ReloadOutlined />} aria-label="清空生成结果">清空结果</Button>
                    </Space>
                  )}
                </div>

                <Row gutter={[16, 16]}>
                  {results.map((pwd, index) => (
                    <Col span={results.length === 1 ? 24 : 12} key={index}>
                      <Input 
                        value={pwd} 
                        readOnly 
                        aria-label={`生成的密码 ${index + 1}`}
                        suffix={
                          <Tooltip title="复制密码">
                            <Button type="text" icon={<CopyOutlined />} onClick={() => copyOne(pwd)} aria-label={`复制第 ${index + 1} 个密码`} />
                          </Tooltip>
                        }
                      />
                    </Col>
                  ))}
                </Row>
              </div>
            )}

            <Divider />

            <ToolDescription 
              title="随机密码"
              description={[
                '随机密码生成器可以生成包含数字、大小写字母和特殊符号的高强度随机序列。',
                '通过调整长度和包含的字符集，您可以平衡安全性和易记性。',
                '建议为不同账户使用唯一的密码，并配合密码管理工具使用以获得最佳安全性。'
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PasswordView;
