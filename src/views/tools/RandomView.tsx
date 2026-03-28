import React, { useState, useMemo, useEffect } from 'react';
import { Card, Form, Radio, Button, Input, Space, Divider, Row, Col, message, Tooltip, Statistic, Tag } from 'antd';
import { BarChartOutlined, ThunderboltOutlined, CopyOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { historyService } from '../../services/historyService';
import { RandomService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const STORAGE_KEY = 'tool_random_settings';

const RandomView: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<number[]>([]);

  // 从本地存储加载设置
  useEffect(() => {
    const savedSettings = localStorage.getItem(STORAGE_KEY);
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        form.setFieldsValue(settings);
      } catch (e) {
        console.error('Failed to parse saved settings', e);
      }
    }
  }, [form]);

  // 保存设置到本地存储
  const handleValuesChange = (_: any, allValues: any) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allValues));
  };

  const resultString = useMemo(() => results.join(', '), [results]);

  const validateNumberLength = (_: any, value: any) => {
    if (value === undefined || value === null) {
      return Promise.resolve();
    }
    const str = String(value).replace('-', '');
    if (str.length > 9) {
      return Promise.reject(new Error(t('common:toolsPages.random.errMaxLength')));
    }
    return Promise.resolve();
  };

  const validateStrictNumber = (_: any, value: any) => {
    if (value === undefined || value === null || String(value).trim() === '') {
      return Promise.reject(new Error(t('common:toolsPages.random.errValidNumber')));
    }
    const strValue = String(value);
    if (!/^-?\d+$/.test(strValue)) {
      return Promise.reject(new Error(t('common:toolsPages.random.errValidNumber')));
    }
    return Promise.resolve();
  };

  const getNumericValueFromEvent = (e: React.ChangeEvent<HTMLInputElement>, allowNegative: boolean) => {
    const raw = e.target.value as string;
    const pattern = allowNegative ? /^-?\d*$/ : /^\d*$/;
    if (raw === '' || pattern.test(raw)) {
      return raw;
    }
    const filtered = raw.replace(allowNegative ? /[^\d-]/g : /[^\d]/g, '');
    message.error({ content: t('common:toolsPages.random.errValidNumber'), key: 'input-num-error' });
    return filtered;
  };

  const generate = async () => {
    try {
      const values = await form.validateFields();

      const min = parseInt(values.min, 10);
      const max = parseInt(values.max, 10);
      const count = parseInt(values.count, 10);

      if (Number.isNaN(min) || Number.isNaN(max) || Number.isNaN(count)) {
        message.error(t('common:toolsPages.random.errValidNumber'));
        return;
      }

      if (min > max) {
        message.error(t('common:toolsPages.random.errMinMax'));
        return;
      }

      if (values.unique && (max - min + 1) < count) {
        message.error(t('common:toolsPages.random.errUniqueRange'));
        return;
      }

      setLoading(true);
      setTimeout(() => {
        try {
          const generated = RandomService.generateNumbers({
            ...values,
            min,
            max,
            count,
          });
          setResults(generated);
          historyService.add('random', generated.map(String));
          message.success(t('common:toolsPages.random.genSuccess'));
        } catch (e: any) {
          message.error(e.message);
        } finally {
          setLoading(false);
        }
      }, 300);
    } catch (e) {
      // 表单验证失败
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  const copyResult = async () => {
    if (resultString) {
      const success = await copyToClipboard(resultString);
      if (success) {
        message.success(t('common:toolsPages.random.copySuccess'));
      } else {
        message.error(t('common:toolsPages.random.copyFail'));
      }
    }
  };

  const stats = useMemo(() => {
    if (results.length === 0) return null;
    const min = Math.min(...results);
    const max = Math.max(...results);
    const sum = results.reduce((a, b) => a + b, 0);
    const avg = (sum / results.length).toFixed(2);
    return { min, max, avg };
  }, [results]);

  const distributionBars = useMemo(() => {
    if (results.length < 2) return [];
    const min = Math.min(...results);
    const max = Math.max(...results);
    const range = max - min;
    const binCount = 10;
    const binSize = range / binCount || 1;
    
    const bins = Array.from({ length: binCount }, (_, i) => {
      const start = min + i * binSize;
      const end = i === binCount - 1 ? max : min + (i + 1) * binSize;
      const count = results.filter(n => n >= start && (i === binCount - 1 ? n <= end : n < end)).length;
      return {
        range: `${start.toFixed(0)}-${end.toFixed(0)}`,
        count,
        percent: (count / results.length) * 100
      };
    });
    
    const maxCount = Math.max(...bins.map(b => b.count));
    return bins.map(b => ({
      ...b,
      percent: maxCount > 0 ? (b.count / maxCount) * 100 : 0
    }));
  }, [results]);

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <Space>
              <BarChartOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>{t('common:toolsPages.random.title')}</span>
            </Space>
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content">
            <Form
              form={form}
              layout="vertical"
              initialValues={{ min: '0', max: '100', count: '10', unique: true }}
              onValuesChange={handleValuesChange}
            >
              <Row gutter={24}>
                <Col xs={24} md={6}>
                  <Form.Item
                    label={t('common:toolsPages.random.min')}
                    name="min"
                    rules={[
                      { required: true, message: t('common:toolsPages.random.errValidNumber') },
                      { validator: validateStrictNumber },
                      { validator: validateNumberLength }
                    ]}
                    getValueFromEvent={(e) => getNumericValueFromEvent(e, true)}
                  >
                    <Input
                      style={{ width: '100%' }}
                      aria-label="输入随机数最小值"
                      inputMode="numeric"
                      className="strict-number-input"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={6}>
                  <Form.Item
                    label={t('common:toolsPages.random.max')}
                    name="max"
                    rules={[
                      { required: true, message: t('common:toolsPages.random.errValidNumber') },
                      { validator: validateStrictNumber },
                      { validator: validateNumberLength }
                    ]}
                    getValueFromEvent={(e) => getNumericValueFromEvent(e, true)}
                  >
                    <Input
                      style={{ width: '100%' }}
                      aria-label="输入随机数最大值"
                      inputMode="numeric"
                      className="strict-number-input"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={6}>
                  <Form.Item
                    label={t('common:toolsPages.random.genCount')}
                    name="count"
                    rules={[
                      { required: true, message: t('common:toolsPages.random.errValidNumber') },
                      { validator: validateStrictNumber },
                      {
                        validator: (_: any, value: any) => {
                          if (value === undefined || value === null || String(value).trim() === '') {
                            return Promise.reject(new Error(t('common:toolsPages.random.errValidNumber')));
                          }
                          const num = parseInt(String(value), 10);
                          if (Number.isNaN(num) || num < 1 || num > 1000) {
                            return Promise.reject(new Error(t('common:toolsPages.random.errCountRange')));
                          }
                          return Promise.resolve();
                        }
                      }
                    ]}
                    getValueFromEvent={(e) => getNumericValueFromEvent(e, false)}
                  >
                    <Input
                      style={{ width: '100%' }}
                      aria-label="输入生成数量"
                      inputMode="numeric"
                      className="strict-number-input"
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={6}>
                  <Form.Item label={t('common:toolsPages.random.unique')} name="unique">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择结果是否唯一">
                      <Radio.Button value={true} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.random.uniqueOnly')}</Radio.Button>
                      <Radio.Button value={false} style={{ flex: 1, textAlign: 'center' }}>{t('common:toolsPages.random.allowDup')}</Radio.Button>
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
                  {t('common:toolsPages.random.generate')}
                </Button>
              </div>
            </Form>

            {results.length > 0 && (
              <div style={{ marginTop: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                    <h4 style={{ margin: 0 }}>{t('common:toolsPages.random.result')}</h4>
                    <Tag color="default" style={{ marginLeft: '8px' }}>{t('common:toolsPages.random.totalCount', { count: results.length })}</Tag>
                  </div>
                  <Button type="link" onClick={clearResults} icon={<DeleteOutlined />}>{t('common:toolsPages.random.clear')}</Button>
                </div>

                {stats && results.length > 1 && (
                  <div style={{ background: '#f5f7fa', padding: '20px', borderRadius: '16px', marginBottom: '24px' }}>
                    <Row gutter={16} style={{ marginBottom: '20px' }}>
                      <Col span={8}>
                        <Card size="small" style={{ borderRadius: '12px', textAlign: 'center' }}>
                          <Statistic title={t('common:toolsPages.random.minStat')} value={stats.min} valueStyle={{ color: 'var(--el-color-primary)' }} />
                        </Card>
                      </Col>
                      <Col span={8}>
                        <Card size="small" style={{ borderRadius: '12px', textAlign: 'center' }}>
                          <Statistic title={t('common:toolsPages.random.maxStat')} value={stats.max} valueStyle={{ color: 'var(--el-color-primary)' }} />
                        </Card>
                      </Col>
                      <Col span={8}>
                        <Card size="small" style={{ borderRadius: '12px', textAlign: 'center' }}>
                          <Statistic title={t('common:toolsPages.random.avgStat')} value={stats.avg} valueStyle={{ color: 'var(--el-color-primary)' }} />
                        </Card>
                      </Col>
                    </Row>

                    <div className="distribution-chart">
                      <div style={{ marginBottom: '12px', fontSize: '13px', fontWeight: 600 }}>{t('common:toolsPages.random.distribution')}</div>
                      <div style={{ height: '80px', display: 'flex', alignItems: 'flex-end', gap: '4px', padding: '0 10px' }}>
                        {distributionBars.map((bar, index) => (
                          <Tooltip key={index} title={t('common:toolsPages.random.rangeCount', { range: bar.range, count: bar.count })}>
                            <div style={{ flex: 1, height: '100%', display: 'flex', alignItems: 'flex-end' }}>
                              <div style={{ 
                                  width: '100%', 
                                  height: '100%', 
                                  background: '#ffffff', 
                                  borderRadius: '4px 4px 0 0', 
                                  position: 'relative', 
                                  overflow: 'hidden',
                                  border: '1px solid #d9d9d9'
                                }}>
                                <div style={{ 
                                    position: 'absolute', 
                                    bottom: 0, 
                                    left: 0, 
                                    width: '100%', 
                                    height: `${bar.percent}%`, 
                                    background: '#1890ff', 
                                    transition: 'height 0.5s ease',
                                    borderRadius: '2px 2px 0 0',
                                    zIndex: 2,
                                    boxShadow: '0 -2px 4px rgba(24, 144, 255, 0.2)'
                                  }}></div>
                              </div>
                            </div>
                          </Tooltip>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                
                <div style={{ position: 'relative' }}>
                  <Input.TextArea 
                    rows={results.length > 20 ? 10 : 6} 
                    value={resultString} 
                    readOnly 
                    style={{ resize: 'none', fontFamily: 'monospace', borderRadius: '8px', padding: '16px' }}
                    aria-label="随机数生成结果"
                  />
                  <div style={{ position: 'absolute', right: '16px', bottom: '16px' }}>
                    <Button type="primary" shape="circle" icon={<CopyOutlined />} onClick={copyResult} aria-label="复制结果" />
                  </div>
                </div>
              </div>
            )}

            <Divider />

            <ToolDescription 
              title={t('common:toolsPages.random.aboutTitle')}
              description={[
                t('common:toolsPages.random.desc1'),
                t('common:toolsPages.random.desc2'),
                t('common:toolsPages.random.desc3'),
                t('common:toolsPages.random.desc4')
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RandomView;
