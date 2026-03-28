import React, { useState, useEffect, useCallback } from 'react';
import { Card, Form, Input, Select, Button, Row, Col, Space, Divider, Tabs, Tooltip, Descriptions, Upload, message, Tag, Radio } from 'antd';
import { LockOutlined, DeleteOutlined, QuestionCircleOutlined, ThunderboltOutlined, CopyOutlined, DownloadOutlined, InboxOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { historyService } from '../../services/historyService';
import { CSRService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const { Dragger } = Upload;

const STORAGE_KEY = 'tool_csr_settings';

const CsrView: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [activeTab, setActiveTab] = useState('generate');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [parsedResult, setParsedResult] = useState<any>(null);
  const [sanInput, setSanInput] = useState('');
  const [privateKeyPassword, setPrivateKeyPassword] = useState('');
  const [viewInputType, setViewInputType] = useState('content');
  const [viewPemInput, setViewPemInput] = useState('');
  const [viewParsedResult, setViewParsedResult] = useState<any>(null);

  // 导出公钥状态
  const [exportInputType, setExportInputType] = useState('content');
  const [exportPemInput, setExportPemInput] = useState('');
  const [exportResult, setExportResult] = useState<any>(null);
  const [exportLoading, setExportLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        form.setFieldsValue(parsed);
        if (parsed.sanInput) setSanInput(parsed.sanInput);
      } catch (e) {
        console.error('Failed to load settings:', e);
      }
    }
  }, [form]);

  const onValuesChange = useCallback((_: any, allValues: any) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...allValues, sanInput }));
  }, [sanInput]);

  const generate = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      setTimeout(async () => {
        try {
          const san = sanInput.split(';').map(s => s.trim()).filter(Boolean);
          const data = {
            ...values,
            subjectAlternativeNames: san,
            privateKeyPassword: privateKeyPassword || undefined
          };
          const res = await CSRService.generateCSR(data);
          setResult(res);
          historyService.add('csr', res.csr);
          const parsed = CSRService.parseCSR(res.csr);
          setParsedResult(parsed);
          message.success(t('common:toolsPages.csr.genSuccess'));
        } catch (e: any) {
          message.error(e.message || t('common:toolsPages.csr.genFail'));
        } finally {
          setLoading(false);
        }
      }, 500);
    } catch (e) {
      // 验证失败
    }
  };

  const parseView = () => {
    if (!viewPemInput) {
      message.warning(t('common:toolsPages.csr.inputCsr'));
      return;
    }
    try {
      const parsed = CSRService.parseCSR(viewPemInput);
      setViewParsedResult(parsed);
      message.success(t('common:toolsPages.csr.parseSuccess'));
    } catch (e: any) {
      message.error(e.message || t('common:toolsPages.csr.parseFail'));
    }
  };

  const handleExportPublicKey = () => {
    if (!exportPemInput) {
      message.warning(t('common:toolsPages.csr.inputCsr'));
      return;
    }
    setExportLoading(true);
    setTimeout(() => {
      try {
        const parsed = CSRService.parseCSR(exportPemInput);
        setExportResult(parsed);
        message.success(t('common:toolsPages.csr.exportSuccess'));
      } catch (e: any) {
        message.error(e.message || t('common:toolsPages.csr.parseFailCheck'));
      } finally {
        setExportLoading(false);
      }
    }, 500);
  };

  const handleExportUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setExportPemInput(content);
      try {
        const parsed = CSRService.parseCSR(content);
        setExportResult(parsed);
        message.success(t('common:toolsPages.csr.exportReadSuccess'));
      } catch (err: any) {
        message.error(err.message || t('common:toolsPages.csr.parseFail'));
      }
    };
    reader.readAsText(file);
    return false;
  };

  const clearResults = () => {
    setResult(null);
    setParsedResult(null);
  };

  const copy = async (text: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      message.success(t('common:toolsPages.csr.copySuccess'));
    } else {
      message.error(t('common:toolsPages.csr.copyFail'));
    }
  };

  const downloadFile = (content: string, fileName: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setViewPemInput(content);
      try {
        const parsed = CSRService.parseCSR(content);
        setViewParsedResult(parsed);
        message.success(t('common:toolsPages.csr.uploadReadSuccess'));
      } catch (err: any) {
        message.error(err.message || t('common:toolsPages.csr.parseFail'));
      }
    };
    reader.readAsText(file);
    return false;
  };

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <Space>
                <LockOutlined style={{ color: 'var(--el-color-primary)' }} />
                <span>{t('common:toolsPages.csr.title')}</span>
              </Space>
              {activeTab === 'generate' && result && (
                <Button type="link" danger onClick={clearResults} icon={<DeleteOutlined />}>
                  {t('common:toolsPages.csr.clearResult')}
                </Button>
              )}
            </div>
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content">
            <Tabs 
              activeKey={activeTab} 
              onChange={setActiveTab} 
              className="modern-tabs"
              items={[
                {
                  key: 'generate',
                  label: t('common:toolsPages.csr.tabGenerate'),
                  children: (
                    <>
                      <Form
                        form={form}
                        layout="vertical"
                        initialValues={{
                          keyAlgorithm: 'RSA',
                          signatureAlgorithm: 'sha256',
                          keySize: 2048,
                          countryName: 'CN'
                        }}
                        onValuesChange={onValuesChange}
                      >
                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item 
                              label={
                                <Space>
                                  <span>{t('common:toolsPages.csr.commonName')}</span>
                                  <Tooltip title={t('common:toolsPages.csr.commonNameTip')}>
                                    <QuestionCircleOutlined style={{ color: '#909399' }} />
                                  </Tooltip>
                                </Space>
                              } 
                              name="commonName"
                              rules={[{ required: true, message: t('common:toolsPages.csr.commonNameRequired') }]}
                            >
                              <Input placeholder={t('common:toolsPages.csr.commonNamePlaceholder')} allowClear aria-label="输入通用名" />
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item label={t('common:toolsPages.csr.state')} name="stateOrProvinceName">
                              <Input placeholder={t('common:toolsPages.csr.statePlaceholder')} allowClear aria-label="输入省份" />
                            </Form.Item>
                          </Col>
                        </Row>

                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item label={t('common:toolsPages.csr.organization')} name="organizationName">
                              <Input placeholder={t('common:toolsPages.csr.orgPlaceholder')} allowClear aria-label="输入组织名称" />
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item label={t('common:toolsPages.csr.locality')} name="localityName">
                              <Input placeholder={t('common:toolsPages.csr.localityPlaceholder')} allowClear aria-label="输入城市名称" />
                            </Form.Item>
                          </Col>
                        </Row>

                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item label={t('common:toolsPages.csr.unit')} name="organizationalUnitName">
                              <Input placeholder={t('common:toolsPages.csr.unitPlaceholder')} allowClear aria-label="输入部门名称" />
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item 
                              label={
                                <Space>
                                  <span>{t('common:toolsPages.csr.san')}</span>
                                  <Tooltip title={t('common:toolsPages.csr.sanTip')}>
                                    <QuestionCircleOutlined style={{ color: '#909399' }} />
                                  </Tooltip>
                                </Space>
                              }
                            >
                              <Input 
                                value={sanInput} 
                                onChange={e => setSanInput(e.target.value)} 
                                placeholder={t('common:toolsPages.csr.sanPlaceholder')} 
                                allowClear 
                                aria-label="输入备用域名"
                              />
                            </Form.Item>
                          </Col>
                        </Row>

                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item label={t('common:toolsPages.csr.country')} name="countryName">
                              <Input placeholder={t('common:toolsPages.csr.countryPlaceholder')} maxLength={2} allowClear aria-label="输入国家代码" />
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item label={t('common:toolsPages.csr.email')} name="emailAddress">
                              <Input placeholder={t('common:toolsPages.csr.emailPlaceholder')} allowClear aria-label="输入邮箱地址" />
                            </Form.Item>
                          </Col>
                        </Row>

                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item label={t('common:toolsPages.csr.keyAlgorithm')} name="keyAlgorithm">
                              <Select style={{ width: '100%' }} aria-label="选择密钥算法">
                                <Select.Option value="RSA">RSA</Select.Option>
                                <Select.Option value="DSA">DSA</Select.Option>
                                <Select.Option value="DH">DH</Select.Option>
                                <Select.Option value="ECC">ECC</Select.Option>
                              </Select>
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item label={t('common:toolsPages.csr.signatureAlgorithm')} name="signatureAlgorithm">
                              <Select style={{ width: '100%' }} aria-label="选择签名算法">
                                <Select.Option value="sha256">sha256</Select.Option>
                                <Select.Option value="sha384">sha384</Select.Option>
                                <Select.Option value="sha512">sha512</Select.Option>
                                <Select.Option value="sha1">{t('common:toolsPages.csr.sha1NotRecommended')}</Select.Option>
                                <Select.Option value="md5">{t('common:toolsPages.csr.md5Deprecated')}</Select.Option>
                              </Select>
                            </Form.Item>
                          </Col>
                        </Row>

                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item label={t('common:toolsPages.csr.keySize')} name="keySize">
                              <Select style={{ width: '100%' }} aria-label="选择密钥长度">
                                <Select.Option value={2048}>{t('common:toolsPages.csr.key2048')}</Select.Option>
                                <Select.Option value={4096}>{t('common:toolsPages.csr.key4096')}</Select.Option>
                                <Select.Option value={1024}>{t('common:toolsPages.csr.key1024Insecure')}</Select.Option>
                              </Select>
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item 
                              label={
                                <Space>
                                  <span>{t('common:toolsPages.csr.privateKeyPassword')}</span>
                                  <Tooltip title={t('common:toolsPages.csr.privateKeyPasswordTip')}>
                                    <QuestionCircleOutlined style={{ color: '#909399' }} />
                                  </Tooltip>
                                </Space>
                              }
                            >
                              <Input.Password 
                                value={privateKeyPassword} 
                                onChange={e => setPrivateKeyPassword(e.target.value)} 
                                placeholder={t('common:toolsPages.csr.privateKeyPasswordPlaceholder')} 
                                allowClear 
                                aria-label="输入私钥密码"
                              />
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
                            {t('common:toolsPages.csr.generateButton')}
                          </Button>
                        </div>
                      </Form>

                      {result && (
                        <div style={{ marginTop: '32px' }}>
                          <Row gutter={20}>
                            <Col xs={24} md={12}>
                              <div style={{ background: '#f5f7fa', padding: '16px', borderRadius: '12px', marginBottom: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                  <Space>
                                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                                    <span style={{ fontWeight: 600 }}>{t('common:toolsPages.csr.csrContentLabel')}</span>
                                  </Space>
                                  <Space>
                                    <Button type="link" size="small" icon={<CopyOutlined />} onClick={() => copy(result.csr)} aria-label="复制 CSR" />
                                    <Button type="link" size="small" icon={<DownloadOutlined />} onClick={() => downloadFile(result.csr, 'csr.pem')} aria-label={t('common:toolsPages.csr.downloadCsr')} />
                                  </Space>
                                </div>
                                <Input.TextArea value={result.csr} rows={10} readOnly style={{ fontFamily: 'monospace', borderRadius: '8px' }} aria-label="CSR 结果内容" />
                              </div>
                            </Col>
                            <Col xs={24} md={12}>
                              <div style={{ background: '#f5f7fa', padding: '16px', borderRadius: '12px', marginBottom: '16px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                  <Space>
                                    <div style={{ width: '6px', height: '6px', background: '#e6a23c', borderRadius: '50%' }}></div>
                                    <span style={{ fontWeight: 600 }}>{t('common:toolsPages.csr.privateKeyLabel')}</span>
                                  </Space>
                                  <Space>
                                    <Button type="link" size="small" icon={<CopyOutlined />} onClick={() => copy(result.privateKey)} aria-label="复制私钥" />
                                    <Button type="link" size="small" icon={<DownloadOutlined />} onClick={() => downloadFile(result.privateKey, 'private.key')} aria-label={t('common:toolsPages.csr.downloadKey')} />
                                  </Space>
                                </div>
                                <Input.TextArea value={result.privateKey} rows={10} readOnly style={{ fontFamily: 'monospace', borderRadius: '8px' }} aria-label="私钥结果内容" />
                              </div>
                            </Col>
                          </Row>

                          {parsedResult && (
                            <div style={{ marginTop: '24px', padding: '20px', background: '#f0f9eb', borderRadius: '12px', border: '1px solid #e1f3d8' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                                <div style={{ width: '6px', height: '6px', background: '#67c23a', borderRadius: '50%' }}></div>
                                <h4 style={{ margin: 0 }}>{t('common:toolsPages.csr.parseInfoTitle')}</h4>
                              </div>
                              <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small" style={{ background: '#fff' }}>
                                <Descriptions.Item label={t('common:toolsPages.csr.labelCN')}>{parsedResult.subject.commonName}</Descriptions.Item>
                                <Descriptions.Item label={t('common:toolsPages.csr.labelC')}>{parsedResult.subject.countryName || '-'}</Descriptions.Item>
                                <Descriptions.Item label={t('common:toolsPages.csr.labelO')}>{parsedResult.subject.organizationName || '-'}</Descriptions.Item>
                                <Descriptions.Item label={t('common:toolsPages.csr.labelOU')}>{parsedResult.subject.organizationalUnitName || '-'}</Descriptions.Item>
                                <Descriptions.Item label={t('common:toolsPages.csr.labelAlgorithm')}>{parsedResult.signatureAlgorithm}</Descriptions.Item>
                                <Descriptions.Item label={t('common:toolsPages.csr.labelEmail')}>{parsedResult.subject.emailAddress || '-'}</Descriptions.Item>
                              </Descriptions>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )
                },
                {
                  key: 'view',
                  label: t('common:toolsPages.csr.tabView'),
                  children: (
                    <div style={{ padding: '20px 0' }}>
                      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <Radio.Group value={viewInputType} onChange={e => setViewInputType(e.target.value)} buttonStyle="solid" aria-label="选择输入方式">
                          <Radio.Button value="content">{t('common:toolsPages.csr.viewInputContent')}</Radio.Button>
                          <Radio.Button value="file">{t('common:toolsPages.csr.viewInputFile')}</Radio.Button>
                        </Radio.Group>
                      </div>

                      {viewInputType === 'content' ? (
                        <div style={{ marginBottom: '24px' }}>
                          <Input.TextArea
                            value={viewPemInput}
                            onChange={e => setViewPemInput(e.target.value)}
                            rows={10}
                            placeholder={t('common:toolsPages.csr.pastePlaceholder')}
                            style={{ fontFamily: 'monospace', borderRadius: '8px', padding: '16px' }}
                            aria-label="输入 CSR 内容"
                          />
                          <div style={{ textAlign: 'center', marginTop: '24px' }}>
                            <Button type="primary" size="large" onClick={parseView} style={{ width: '100%', maxWidth: '200px', borderRadius: '24px' }} aria-label="解析 CSR">
                              {t('common:toolsPages.csr.parseCsr')}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ marginBottom: '24px' }}>
                          <Dragger 
                            beforeUpload={handleUpload} 
                            showUploadList={false}
                            accept=".csr,.pem,.txt"
                            style={{ borderRadius: '12px', padding: '40px 0' }}
                            aria-label={t('common:toolsPages.csr.uploadText')}
                          >
                            <p className="ant-upload-drag-icon">
                              <InboxOutlined style={{ color: 'var(--el-color-primary)' }} />
                            </p>
                            <p className="ant-upload-text">{t('common:toolsPages.csr.uploadText')}</p>
                            <p className="ant-upload-hint">{t('common:toolsPages.csr.uploadHint')}</p>
                          </Dragger>
                        </div>
                      )}

                      {viewParsedResult && (
                        <div style={{ marginTop: '24px', padding: '20px', background: '#f0f9eb', borderRadius: '12px', border: '1px solid #e1f3d8' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                            <div style={{ width: '6px', height: '6px', background: '#67c23a', borderRadius: '50%' }}></div>
                            <h4 style={{ margin: 0 }}>{t('common:toolsPages.csr.viewParseResultTitle')}</h4>
                          </div>
                          <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small" style={{ background: '#fff' }}>
                            <Descriptions.Item label={t('common:toolsPages.csr.labelCN')}>{viewParsedResult.subject.commonName}</Descriptions.Item>
                            <Descriptions.Item label={t('common:toolsPages.csr.labelC')}>{viewParsedResult.subject.countryName || '-'}</Descriptions.Item>
                            <Descriptions.Item label={t('common:toolsPages.csr.labelO')}>{viewParsedResult.subject.organizationName || '-'}</Descriptions.Item>
                            <Descriptions.Item label={t('common:toolsPages.csr.labelOU')}>{viewParsedResult.subject.organizationalUnitName || '-'}</Descriptions.Item>
                            <Descriptions.Item label={t('common:toolsPages.csr.labelAlgorithm')}>{viewParsedResult.signatureAlgorithm}</Descriptions.Item>
                            <Descriptions.Item label={t('common:toolsPages.csr.labelKeyBits')}>{viewParsedResult.publicKey.bitSize} bit</Descriptions.Item>
                            <Descriptions.Item label={t('common:toolsPages.csr.labelSAN')} span={2}>
                              {viewParsedResult.subjectAlternativeNames?.length > 0 ? (
                                <Space wrap>
                                  {viewParsedResult.subjectAlternativeNames.map((name: string, i: number) => (
                                    <Tag key={i} color="blue">{name}</Tag>
                                  ))}
                                </Space>
                              ) : '-'}
                            </Descriptions.Item>
                          </Descriptions>
                        </div>
                      )}
                    </div>
                  )
                },
                {
                  key: 'export',
                  label: t('common:toolsPages.csr.tabExport'),
                  children: (
                    <div style={{ padding: '20px 0' }}>
                      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <Radio.Group value={exportInputType} onChange={e => setExportInputType(e.target.value)} buttonStyle="solid" aria-label="选择输入方式">
                          <Radio.Button value="content">{t('common:toolsPages.csr.exportInputContent')}</Radio.Button>
                          <Radio.Button value="file">{t('common:toolsPages.csr.exportInputFile')}</Radio.Button>
                        </Radio.Group>
                      </div>

                      {exportInputType === 'content' ? (
                        <div style={{ marginBottom: '24px' }}>
                          <div style={{ marginBottom: '8px', fontSize: '14px', color: '#606266' }}>{t('common:toolsPages.csr.exportPasteLabel')}</div>
                          <Input.TextArea
                            value={exportPemInput}
                            onChange={e => setExportPemInput(e.target.value)}
                            rows={12}
                            placeholder={t('common:toolsPages.csr.pastePlaceholder')}
                            style={{ fontFamily: 'monospace', borderRadius: '8px', padding: '16px', border: '1px solid #dcdfe6' }}
                            aria-label="输入 CSR 内容以导出公钥"
                          />
                          <div style={{ textAlign: 'center', marginTop: '24px' }}>
                            <Button 
                              type="primary" 
                              size="large" 
                              onClick={handleExportPublicKey} 
                              loading={exportLoading}
                              style={{ width: '100%', borderRadius: '8px', height: '48px' }} 
                              aria-label="开启计算导出公钥"
                            >
                              {t('common:toolsPages.csr.startCompute')}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ marginBottom: '24px' }}>
                          <Dragger 
                            beforeUpload={handleExportUpload} 
                            showUploadList={false}
                            accept=".csr,.pem,.txt"
                            style={{ borderRadius: '12px', padding: '40px 0' }}
                            aria-label={t('common:toolsPages.csr.uploadText')}
                          >
                            <p className="ant-upload-drag-icon">
                              <InboxOutlined style={{ color: 'var(--el-color-primary)' }} />
                            </p>
                            <p className="ant-upload-text">{t('common:toolsPages.csr.uploadText')}</p>
                            <p className="ant-upload-hint">{t('common:toolsPages.csr.uploadHint')}</p>
                          </Dragger>
                        </div>
                      )}

                      {exportResult && (
                        <div style={{ marginTop: '32px' }}>
                          <div style={{ background: '#f5f7fa', padding: '20px', borderRadius: '12px', border: '1px solid #ebeef5' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                              <Space>
                                <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                                <span style={{ fontWeight: 600 }}>{t('common:toolsPages.csr.exportPublicKeyLabel')}</span>
                                <Tag color="blue">{exportResult.publicKeyAlgorithm} {exportResult.keySize} bit</Tag>
                              </Space>
                              <Space>
                                <Button type="link" size="small" icon={<CopyOutlined />} onClick={() => copy(exportResult.publicKey)} aria-label="复制公钥" />
                                <Button type="link" size="small" icon={<DownloadOutlined />} onClick={() => downloadFile(exportResult.publicKey, 'public.key')} aria-label="下载公钥" />
                              </Space>
                            </div>
                            <Input.TextArea 
                              value={exportResult.publicKey} 
                              rows={10} 
                              readOnly 
                              style={{ fontFamily: 'monospace', borderRadius: '8px', border: '1px solid #dcdfe6', background: '#fff' }} 
                              aria-label="导出公钥结果内容" 
                            />
                            
                            <Divider style={{ margin: '20px 0' }} />
                            
                            <div style={{ marginBottom: '12px' }}>
                              <Space>
                                <div style={{ width: '6px', height: '6px', background: '#67c23a', borderRadius: '50%' }}></div>
                                <span style={{ fontWeight: 600 }}>{t('common:toolsPages.csr.publicKeyDetail')}</span>
                              </Space>
                            </div>
                            <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small" style={{ background: '#fff' }}>
                              <Descriptions.Item label={t('common:toolsPages.csr.labelCN')}>{exportResult.subject.commonName}</Descriptions.Item>
                              <Descriptions.Item label={t('common:toolsPages.csr.labelAlgorithm')}>{exportResult.publicKeyAlgorithm}</Descriptions.Item>
                              <Descriptions.Item label={t('common:toolsPages.csr.labelBits')}>{exportResult.keySize} bit</Descriptions.Item>
                              <Descriptions.Item label={t('common:toolsPages.csr.labelSignatureAlgorithm')}>{exportResult.signatureAlgorithm}</Descriptions.Item>
                            </Descriptions>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                }
              ]}
            />

            <Divider />

            <ToolDescription 
              title={t('common:toolsPages.csr.aboutTitle')}
              description={[
                t('common:toolsPages.csr.desc1'),
                t('common:toolsPages.csr.desc2'),
                t('common:toolsPages.csr.desc3'),
                t('common:toolsPages.csr.desc4')
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CsrView;
