import React, { useState, useEffect, useCallback } from 'react';
import { Card, Form, Input, Select, Button, Row, Col, Space, Divider, Tabs, Tooltip, Descriptions, Upload, message, Tag, Radio } from 'antd';
import { LockOutlined, DeleteOutlined, QuestionCircleOutlined, ThunderboltOutlined, CopyOutlined, DownloadOutlined, InboxOutlined } from '@ant-design/icons';
import { CSRService } from '../../services/generatorService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const { Dragger } = Upload;

const STORAGE_KEY = 'tool_csr_settings';

const CsrView: React.FC = () => {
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
          const parsed = CSRService.parseCSR(res.csr);
          setParsedResult(parsed);
          message.success('CSR 和私钥生成成功');
        } catch (e: any) {
          message.error(e.message || '生成失败');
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
      message.warning('请输入 CSR 内容');
      return;
    }
    try {
      const parsed = CSRService.parseCSR(viewPemInput);
      setViewParsedResult(parsed);
      message.success('解析成功');
    } catch (e: any) {
      message.error(e.message || '解析失败');
    }
  };

  const handleExportPublicKey = () => {
    if (!exportPemInput) {
      message.warning('请输入 CSR 内容');
      return;
    }
    setExportLoading(true);
    setTimeout(() => {
      try {
        const parsed = CSRService.parseCSR(exportPemInput);
        setExportResult(parsed);
        message.success('公钥导出成功');
      } catch (e: any) {
        message.error(e.message || '解析失败，请检查 CSR 内容是否正确');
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
        message.success('文件读取并导出公钥成功');
      } catch (err: any) {
        message.error(err.message || '解析失败');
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
      message.success('已复制到剪贴板');
    } else {
      message.error('复制失败');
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
        message.success('文件读取并解析成功');
      } catch (err: any) {
        message.error(err.message || '解析失败');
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
                <span>CSR 生成与查看</span>
              </Space>
              {activeTab === 'generate' && result && (
                <Button type="link" danger onClick={clearResults} icon={<DeleteOutlined />}>
                  清空结果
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
                  label: '生成 CSR',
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
                                  <span>通用名 (CN)</span>
                                  <Tooltip title="站点的域名 (如: example.com)">
                                    <QuestionCircleOutlined style={{ color: '#909399' }} />
                                  </Tooltip>
                                </Space>
                              } 
                              name="commonName"
                              rules={[{ required: true, message: '请输入通用名' }]}
                            >
                              <Input placeholder="站点的域名 (如: example.com)" allowClear aria-label="输入通用名" />
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item label="省份 (State/Province)" name="stateOrProvinceName">
                              <Input placeholder="例：北京 或 Beijing" allowClear aria-label="输入省份" />
                            </Form.Item>
                          </Col>
                        </Row>

                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item label="组织 (Organization)" name="organizationName">
                              <Input placeholder="例：Company Name" allowClear aria-label="输入组织名称" />
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item label="城市 (Locality)" name="localityName">
                              <Input placeholder="例：北京 或 Beijing" allowClear aria-label="输入城市名称" />
                            </Form.Item>
                          </Col>
                        </Row>

                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item label="部门 (Unit)" name="organizationalUnitName">
                              <Input placeholder="例：IT / Security" allowClear aria-label="输入部门名称" />
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item 
                              label={
                                <Space>
                                  <span>备用名 (SAN)</span>
                                  <Tooltip title="多个备用域名以分号 (;) 隔开">
                                    <QuestionCircleOutlined style={{ color: '#909399' }} />
                                  </Tooltip>
                                </Space>
                              }
                            >
                              <Input 
                                value={sanInput} 
                                onChange={e => setSanInput(e.target.value)} 
                                placeholder="多个以分号隔开" 
                                allowClear 
                                aria-label="输入备用域名"
                              />
                            </Form.Item>
                          </Col>
                        </Row>

                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item label="国家 (Country)" name="countryName">
                              <Input placeholder="两位国家代码 (如: CN)" maxLength={2} allowClear aria-label="输入国家代码" />
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item label="邮箱" name="emailAddress">
                              <Input placeholder="admin@example.com" allowClear aria-label="输入邮箱地址" />
                            </Form.Item>
                          </Col>
                        </Row>

                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item label="密钥算法" name="keyAlgorithm">
                              <Select style={{ width: '100%' }} aria-label="选择密钥算法">
                                <Select.Option value="RSA">RSA</Select.Option>
                                <Select.Option value="DSA">DSA</Select.Option>
                                <Select.Option value="DH">DH</Select.Option>
                                <Select.Option value="ECC">ECC</Select.Option>
                              </Select>
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item label="签名算法" name="signatureAlgorithm">
                              <Select style={{ width: '100%' }} aria-label="选择签名算法">
                                <Select.Option value="sha256">sha256</Select.Option>
                                <Select.Option value="sha384">sha384</Select.Option>
                                <Select.Option value="sha512">sha512</Select.Option>
                                <Select.Option value="sha1">sha1 (不推荐)</Select.Option>
                                <Select.Option value="md5">md5 (已弃用)</Select.Option>
                              </Select>
                            </Form.Item>
                          </Col>
                        </Row>

                        <Row gutter={20}>
                          <Col xs={24} sm={12}>
                            <Form.Item label="密钥长度" name="keySize">
                              <Select style={{ width: '100%' }} aria-label="选择密钥长度">
                                <Select.Option value={2048}>2048 bit</Select.Option>
                                <Select.Option value={4096}>4096 bit</Select.Option>
                                <Select.Option value={1024}>1024 bit (不安全)</Select.Option>
                              </Select>
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item 
                              label={
                                <Space>
                                  <span>私钥密码 (选填)</span>
                                  <Tooltip title="若填写，生成的私钥文件将被加密">
                                    <QuestionCircleOutlined style={{ color: '#909399' }} />
                                  </Tooltip>
                                </Space>
                              }
                            >
                              <Input.Password 
                                value={privateKeyPassword} 
                                onChange={e => setPrivateKeyPassword(e.target.value)} 
                                placeholder="若加密私钥则填写" 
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
                            生成 CSR 和私钥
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
                                    <span style={{ fontWeight: 600 }}>CSR 请求内容 (PEM)</span>
                                  </Space>
                                  <Space>
                                    <Button type="link" size="small" icon={<CopyOutlined />} onClick={() => copy(result.csr)} aria-label="复制 CSR" />
                                    <Button type="link" size="small" icon={<DownloadOutlined />} onClick={() => downloadFile(result.csr, 'csr.pem')} aria-label="下载 CSR" />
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
                                    <span style={{ fontWeight: 600 }}>私钥内容 (PEM)</span>
                                  </Space>
                                  <Space>
                                    <Button type="link" size="small" icon={<CopyOutlined />} onClick={() => copy(result.privateKey)} aria-label="复制私钥" />
                                    <Button type="link" size="small" icon={<DownloadOutlined />} onClick={() => downloadFile(result.privateKey, 'private.key')} aria-label="下载私钥" />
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
                                <h4 style={{ margin: 0 }}>CSR 解析信息</h4>
                              </div>
                              <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small" style={{ background: '#fff' }}>
                                <Descriptions.Item label="通用名 (CN)">{parsedResult.subject.commonName}</Descriptions.Item>
                                <Descriptions.Item label="国家 (C)">{parsedResult.subject.countryName || '-'}</Descriptions.Item>
                                <Descriptions.Item label="组织 (O)">{parsedResult.subject.organizationName || '-'}</Descriptions.Item>
                                <Descriptions.Item label="部门 (OU)">{parsedResult.subject.organizationalUnitName || '-'}</Descriptions.Item>
                                <Descriptions.Item label="算法">{parsedResult.signatureAlgorithm}</Descriptions.Item>
                                <Descriptions.Item label="邮箱">{parsedResult.subject.emailAddress || '-'}</Descriptions.Item>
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
                  label: '查看 CSR',
                  children: (
                    <div style={{ padding: '20px 0' }}>
                      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <Radio.Group value={viewInputType} onChange={e => setViewInputType(e.target.value)} buttonStyle="solid" aria-label="选择输入方式">
                          <Radio.Button value="content">粘贴内容</Radio.Button>
                          <Radio.Button value="file">上传文件</Radio.Button>
                        </Radio.Group>
                      </div>

                      {viewInputType === 'content' ? (
                        <div style={{ marginBottom: '24px' }}>
                          <Input.TextArea
                            value={viewPemInput}
                            onChange={e => setViewPemInput(e.target.value)}
                            rows={10}
                            placeholder="-----BEGIN CERTIFICATE REQUEST-----"
                            style={{ fontFamily: 'monospace', borderRadius: '8px', padding: '16px' }}
                            aria-label="输入 CSR 内容"
                          />
                          <div style={{ textAlign: 'center', marginTop: '24px' }}>
                            <Button type="primary" size="large" onClick={parseView} style={{ width: '100%', maxWidth: '200px', borderRadius: '24px' }} aria-label="解析 CSR">
                              解析 CSR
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
                            aria-label="点击或将 CSR 文件拖拽到此处上传"
                          >
                            <p className="ant-upload-drag-icon">
                              <InboxOutlined style={{ color: 'var(--el-color-primary)' }} />
                            </p>
                            <p className="ant-upload-text">点击或将 CSR 文件拖拽到此处上传</p>
                            <p className="ant-upload-hint">仅支持 .csr, .pem, .txt 等格式</p>
                          </Dragger>
                        </div>
                      )}

                      {viewParsedResult && (
                        <div style={{ marginTop: '24px', padding: '20px', background: '#f0f9eb', borderRadius: '12px', border: '1px solid #e1f3d8' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                            <div style={{ width: '6px', height: '6px', background: '#67c23a', borderRadius: '50%' }}></div>
                            <h4 style={{ margin: 0 }}>CSR 解析结果</h4>
                          </div>
                          <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small" style={{ background: '#fff' }}>
                            <Descriptions.Item label="通用名 (CN)">{viewParsedResult.subject.commonName}</Descriptions.Item>
                            <Descriptions.Item label="国家 (C)">{viewParsedResult.subject.countryName || '-'}</Descriptions.Item>
                            <Descriptions.Item label="组织 (O)">{viewParsedResult.subject.organizationName || '-'}</Descriptions.Item>
                            <Descriptions.Item label="部门 (OU)">{viewParsedResult.subject.organizationalUnitName || '-'}</Descriptions.Item>
                            <Descriptions.Item label="算法">{viewParsedResult.signatureAlgorithm}</Descriptions.Item>
                            <Descriptions.Item label="密钥位数">{viewParsedResult.publicKey.bitSize} bit</Descriptions.Item>
                            <Descriptions.Item label="备用名 (SAN)" span={2}>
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
                  label: '导出公钥',
                  children: (
                    <div style={{ padding: '20px 0' }}>
                      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <Radio.Group value={exportInputType} onChange={e => setExportInputType(e.target.value)} buttonStyle="solid" aria-label="选择输入方式">
                          <Radio.Button value="content">文件内容</Radio.Button>
                          <Radio.Button value="file">上传文件</Radio.Button>
                        </Radio.Group>
                      </div>

                      {exportInputType === 'content' ? (
                        <div style={{ marginBottom: '24px' }}>
                          <div style={{ marginBottom: '8px', fontSize: '14px', color: '#606266' }}>粘贴文件内容</div>
                          <Input.TextArea
                            value={exportPemInput}
                            onChange={e => setExportPemInput(e.target.value)}
                            rows={12}
                            placeholder="-----BEGIN CERTIFICATE REQUEST-----"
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
                              开启计算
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
                            aria-label="点击或将 CSR 文件拖拽到此处上传以导出公钥"
                          >
                            <p className="ant-upload-drag-icon">
                              <InboxOutlined style={{ color: 'var(--el-color-primary)' }} />
                            </p>
                            <p className="ant-upload-text">点击或将 CSR 文件拖拽到此处上传</p>
                            <p className="ant-upload-hint">仅支持 .csr, .pem, .txt 等格式</p>
                          </Dragger>
                        </div>
                      )}

                      {exportResult && (
                        <div style={{ marginTop: '32px' }}>
                          <div style={{ background: '#f5f7fa', padding: '20px', borderRadius: '12px', border: '1px solid #ebeef5' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                              <Space>
                                <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                                <span style={{ fontWeight: 600 }}>提取的公钥 (PEM)</span>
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
                                <span style={{ fontWeight: 600 }}>公钥详情</span>
                              </Space>
                            </div>
                            <Descriptions column={{ xs: 1, sm: 2 }} bordered size="small" style={{ background: '#fff' }}>
                              <Descriptions.Item label="通用名 (CN)">{exportResult.subject.commonName}</Descriptions.Item>
                              <Descriptions.Item label="算法">{exportResult.publicKeyAlgorithm}</Descriptions.Item>
                              <Descriptions.Item label="位数">{exportResult.keySize} bit</Descriptions.Item>
                              <Descriptions.Item label="签名算法">{exportResult.signatureAlgorithm}</Descriptions.Item>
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
              title="CSR 说明"
              description={[
                'CSR (Certificate Signing Request) 即证书签名请求文件，是获取 SSL/TLS 证书的第一步。',
                'CSR 包含您的公开密钥以及关于您的组织、域名的识别信息（如通用名 CN）。',
                '在生成 CSR 的同时，会同步生成一个私钥 (Private Key)，请务必妥善保管私钥，不要泄露。',
                '本工具在浏览器本地完成所有加密运算，不会将您的私钥上传到服务器。'
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CsrView;
