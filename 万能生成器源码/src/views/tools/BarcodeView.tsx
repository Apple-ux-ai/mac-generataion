import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Card, Form, Input, Select, InputNumber, ColorPicker, Checkbox, Radio, Button, Row, Col, Space, Divider, Tag, Empty, message, Tooltip, Modal } from 'antd';
import { CreditCardOutlined, DownloadOutlined, QuestionCircleOutlined, EyeOutlined, InfoCircleOutlined, EditOutlined, ThunderboltOutlined, WarningOutlined } from '@ant-design/icons';
import JsBarcode from 'jsbarcode';
import ToolDescription from '../../components/ToolDescription';
import { BARCODE_RULES, validateBarcode, getBarcodeErrorMessage } from '../../utils/barcodeValidator';

const STORAGE_KEY = 'tool_barcode_settings';

const BarcodeView: React.FC = () => {
  const [form] = Form.useForm();
  const [, setLoading] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const inputRef = useRef<any>(null);
  const lastErrorRef = useRef<string | null>(null);

  const [initialValues] = useState(() => {
    const defaultValues = {
      text: 'BARCODE12345',
      format: 'CODE128',
      width: 2,
      height: 80,
      displayValue: true,
      fontSize: 16,
      textAlign: 'center',
      textPosition: 'bottom',
      background: '#FFFFFF',
      lineColor: '#000000',
      margin: 10
    };

    try {
      if (typeof window === 'undefined') return defaultValues;
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return defaultValues;

      const parsed = JSON.parse(saved);

      const normalizeSavedColor = (value: any, fallback: string) => {
        if (!value) return fallback;
        if (typeof value === 'string') return value;
        if (typeof value === 'object') {
          if (typeof (value as any).toHexString === 'function') {
            return (value as any).toHexString();
          }
          if (typeof (value as any).color?.hex === 'string') {
            return (value as any).color.hex;
          }
          if (typeof (value as any).value?.hex === 'string') {
            return (value as any).value.hex;
          }
        }
        return fallback;
      };

      return {
        ...defaultValues,
        ...parsed,
        background: normalizeSavedColor(parsed.background, '#FFFFFF'),
        lineColor: normalizeSavedColor(parsed.lineColor, '#000000')
      };
    } catch {
      return defaultValues;
    }
  });

  const [currentText, setCurrentText] = useState(initialValues.text);
  
  // 使用 Form.useWatch 实时监听表单字段变化
  const watchedFormat = Form.useWatch('format', form);
  const watchedText = Form.useWatch('text', form);

  const toNumberOrDefault = (value: any, defaultValue: number) => {
    if (typeof value === 'number' && !Number.isNaN(value)) return value;
    if (typeof value === 'string' && value !== '' && !Number.isNaN(Number(value))) {
      return Number(value);
    }
    return defaultValue;
  };

  const generate = useCallback((values: any) => {
    try {
      if (!values || !values.text || !svgRef.current) {
        if (svgRef.current) svgRef.current.innerHTML = '';
        return;
      }

      console.log('[Barcode] Generating with values:', values);

      const width = toNumberOrDefault(values.width, 2);
      const height = toNumberOrDefault(values.height, 80);
      const fontSize = toNumberOrDefault(values.fontSize, 16);
      const margin = toNumberOrDefault(values.margin, 10);

      // 预处理颜色，确保 JsBarcode 能识别
      const lineColor = typeof values.lineColor === 'string' ? values.lineColor : 
                        (values.lineColor?.toHexString?.() || values.lineColor?.hex || '#000000');
      const background = typeof values.background === 'string' ? values.background : 
                         (values.background?.toHexString?.() || values.background?.hex || '#FFFFFF');

      // 为了保证“条码内容”输入框与“预览区域”显示的文字完全一致，
      // 我们不再主动截取或修正用户的输入，而是直接将用户输入传给 JsBarcode。
      // 并且对于 EAN13、EAN8、UPC 和 ITF14，我们增加硬性的长度限制和校验检查
      let textToGenerate = values.text;
      const isEAN13 = values.format === 'EAN13';
      const isEAN8 = values.format === 'EAN8';
      const isUPC = values.format === 'UPC';
      const isITF14 = values.format === 'ITF14';

      if (isEAN13 && textToGenerate.length !== 13) {
        if (svgRef.current) svgRef.current.innerHTML = '';
        return;
      }
      if (isEAN8 && textToGenerate.length !== 8) {
        if (svgRef.current) svgRef.current.innerHTML = '';
        return;
      }
      if (isUPC && textToGenerate.length !== 12) {
        if (svgRef.current) svgRef.current.innerHTML = '';
        return;
      }
      if (isITF14 && textToGenerate.length !== 14) {
        if (svgRef.current) svgRef.current.innerHTML = '';
        return;
      }

      // 如果内容校验不通过（包括校验位错误），不渲染预览，避免内容不一致
      if (!validateBarcode(textToGenerate, values.format)) {
        if (svgRef.current) svgRef.current.innerHTML = '';
        return;
      }

      JsBarcode(svgRef.current, textToGenerate, {
        format: values.format || 'CODE128',
        lineColor,
        background,
        width,
        height,
        displayValue: !!values.displayValue,
        fontSize,
        textAlign: values.textAlign || 'center',
        textPosition: values.textPosition || 'bottom',
        margin,
        flat: isEAN13 || isEAN8 || isUPC || isITF14,
        valid: (valid) => {
          if (!valid) {
            console.warn(`[Barcode] JsBarcode marked input as invalid for format ${values.format}`);
          }
        }
      });
    } catch (e) {
      console.error('[Barcode] JsBarcode generation error:', e);
    }
  }, []);

  // 页面加载时执行初始生成
  useEffect(() => {
    console.log('[Barcode] Initial mount, generating barcode with initial values');
    const values = form.getFieldsValue();
    generate(values);
  }, [generate, form]);

  const [validationStatus, setValidationStatus] = useState<{ status: "" | "error" | "success" | "warning" | "validating"; help: string | null }>({ status: '', help: null });
  const isModalShowingRef = useRef(false);

  const showErrorModal = useCallback((text: string, format: string) => {
    if (isModalShowingRef.current) return;
    
    const errorMsg = getBarcodeErrorMessage(text, format);
    isModalShowingRef.current = true;
    
    // 记录日志
    console.warn(`[Barcode Validation] Mismatch detected: Content="${text}", Type="${format}"`);
    
    Modal.confirm({
      title: <span style={{ color: '#fa8c16' }}><WarningOutlined /> 类型不匹配</span>,
      content: (
        <div style={{ marginTop: '10px' }}>
          {errorMsg}
        </div>
      ),
      okText: '确认',
      cancelButtonProps: { style: { display: 'none' } },
      okButtonProps: { danger: true },
      centered: true,
      onOk: () => {
        isModalShowingRef.current = false;
      },
      onCancel: () => {
        isModalShowingRef.current = false;
      }
    });
  }, []);

  const onValuesChange = useCallback((changedValues: any, allValues: any) => {
    // 调试日志：确认变更是否被捕获
    console.log('[Barcode] Values changed:', changedValues);

    const toHex = (value: any, fallback: string) => {
      if (!value) return fallback;
      if (typeof value === 'string') return value;
      // 兼容 Antd Color 对象
      if (typeof value.toHexString === 'function') {
        return value.toHexString();
      }
      // 兼容可能存在的直接对象结构
      if (value.hex) return value.hex;
      return fallback;
    };

    // 确保合并逻辑正确，优先使用 allValues，但要处理 Color 对象的序列化
    const mergedValues = {
      ...allValues,
      background: toHex(allValues.background, '#FFFFFF'),
      lineColor: toHex(allValues.lineColor, '#000000')
    };

    // 如果是 EAN13、EAN8、UPC 或 ITF14，同步处理逻辑
    const isEAN13 = allValues.format === 'EAN13';
    const isEAN8 = allValues.format === 'EAN8';
    const isUPC = allValues.format === 'UPC';
    const isITF14 = allValues.format === 'ITF14';
    
    if (isEAN13 || isEAN8 || isUPC || isITF14) {
      // 这里的逻辑已统一到 generate 函数中处理
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedValues));
    setCurrentText(allValues.text);
    
    // 强制触发重新生成
    generate(mergedValues);

    // 实时校验逻辑：仅更新状态，不再在输入过程中触发弹窗
    const { text, format } = allValues;
    if (text && !validateBarcode(text, format)) {
      setValidationStatus({
        status: 'error',
        help: getBarcodeErrorMessage(text, format)
      });
      lastErrorRef.current = `${text}-${format}`;
    } else {
      setValidationStatus({ status: '', help: null });
      lastErrorRef.current = null;
    }
  }, [generate]);

  // 新增：失去焦点时校验，如果错误则弹窗
   const handleBlur = useCallback(() => {
     // 如果弹窗正在显示，或者输入框为空，不触发
     const { text, format } = form.getFieldsValue();
     if (isModalShowingRef.current || !text) return;

     if (!validateBarcode(text, format)) {
       showErrorModal(text, format);
     }
   }, [form, showErrorModal]);

  const handleGenerateClick = useCallback(async () => {
    try {
      const values = await form.validateFields();
      console.log(`[Barcode] Generate button clicked. Current Format: ${values.format}, Text: ${values.text}`);
      
      // 二次校验：确保内容与类型完全匹配（包括校验位）
      if (!validateBarcode(values.text, values.format)) {
        const errorMsg = getBarcodeErrorMessage(values.text, values.format);
        message.error(errorMsg);
        // 强制触发预览更新（清空）
        generate(values);
        return;
      }

      const toHex = (value: any, fallback: string) => {
        if (!value) return fallback;
        if (typeof value === 'string') return value;
        if (typeof value.toHexString === 'function') return value.toHexString();
        if (value.hex) return value.hex;
        return fallback;
      };

      const mergedValues = {
        ...values,
        background: toHex(values.background, '#FFFFFF'),
        lineColor: toHex(values.lineColor, '#000000')
      };

      setCurrentText(values.text);
      generate(mergedValues);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedValues));
      message.success(`条形码已更新: ${values.format}`);
    } catch (e) {
      console.error('[Barcode] Validation failed before generation', e);
      // 如果校验失败，确保预览区域清空（如果是因为校验不通过导致 generate 未被调用）
      const currentValues = form.getFieldsValue();
      generate(currentValues);
    }
  }, [form, generate]);

  const download = () => {
    const svg = svgRef.current;
    if (!svg || !currentText) return;
    
    setLoading(true);
    
    // 增加延迟确保 SVG 已完全渲染
    setTimeout(() => {
      try {
        const values = form.getFieldsValue();
        const bgColor = typeof values.background === 'string' ? values.background : values.background?.toHexString?.() || '#FFFFFF';
        
        // 获取克隆的 SVG 以免影响原始显示
        const svgClone = svg.cloneNode(true) as SVGSVGElement;
        
        // 修正：确保 SVG 内部背景矩形也是正确的，或者设为透明让 Canvas 处理
        const bgRect = svgClone.querySelector('rect');
        if (bgRect) {
          bgRect.setAttribute('fill', 'transparent');
        }

        const svgData = new XMLSerializer().serializeToString(svgClone);
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const img = new Image();
        
        // 获取实际尺寸
        const svgSize = svg.getBBox();
        const width = svgSize.width;
        const height = svgSize.height;
        
        const scale = 4; // 进一步提高倍数确保清晰
        canvas.width = width * scale;
        canvas.height = height * scale;
        
        if (ctx) {
          ctx.scale(scale, scale);
          // 关键：先填充 Canvas 背景
          ctx.fillStyle = bgColor;
          ctx.fillRect(0, 0, width, height);
        }
        
        img.onload = () => {
          // 在背景之上绘制 SVG 线条
          ctx?.drawImage(img, 0, 0, width, height);
          
          try {
            const pngFile = canvas.toDataURL("image/png");
            const downloadLink = document.createElement("a");
            downloadLink.download = `barcode-${currentText}.png`;
            downloadLink.href = pngFile;
            downloadLink.click();
            message.success('图片已开始下载');
          } catch (err) {
            console.error('Canvas toDataURL failed:', err);
            message.error('导出图片失败，请重试');
          }
          setLoading(false);
        };
        
        img.onerror = (err) => {
          console.error('Image load failed:', err);
          message.error('渲染图片失败');
          setLoading(false);
        };
        
        // 确保 SVG 包含命名空间和尺寸
        let svgString = svgData;
        if (!svgString.includes('xmlns="http://www.w3.org/2000/svg"')) {
          svgString = svgString.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
        }
        // 显式设置宽度和高度属性，有助于某些浏览器渲染
        if (!svgString.includes('width="')) {
          svgString = svgString.replace('<svg', `<svg width="${width}" height="${height}"`);
        }
        
        const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        img.src = url;
        
        // 下载完成后释放 URL
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (e) {
        console.error('Download error:', e);
        message.error('下载失败');
        setLoading(false);
      }
    }, 100);
  };

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <Space>
                <CreditCardOutlined style={{ color: 'var(--el-color-primary)' }} />
                <span>条形码生成器</span>
              </Space>
              <Button type="primary" onClick={download} icon={<DownloadOutlined />} disabled={!currentText} aria-label="下载条形码图片">
                下载图片
              </Button>
            </div>
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content">
            <Row gutter={32}>
              <Col xs={24} lg={10}>
                <Form
                  form={form}
                  layout="vertical"
                  initialValues={initialValues}
                  onValuesChange={onValuesChange}
                >
                  <Form.Item
                    label={
                      <Space>
                        条码内容
                        <Tooltip title="部分条码（如 EAN, UPC, ITF14）需要输入完整位数（包含校验位）才能正常预览。">
                          <QuestionCircleOutlined />
                        </Tooltip>
                      </Space>
                    }
                    name="text"
                    validateStatus={validationStatus.status}
                    help={validationStatus.help}
                    rules={[{ required: true, message: '请输入条码内容' }]}
                  >
                    <Input 
                      ref={inputRef}
                      placeholder="请输入条码内容" 
                      allowClear 
                      prefix={<EditOutlined />}
                      onBlur={handleBlur}
                      maxLength={
                        watchedFormat === 'EAN13' ? 13 : 
                        watchedFormat === 'EAN8' ? 8 : 
                        watchedFormat === 'UPC' ? 12 : 
                        watchedFormat === 'ITF14' ? 14 : 50
                      }
                    />
                  </Form.Item>

                  <Row gutter={12}>
                    <Col span={12}>
                      <Form.Item label="条码类型" name="format">
                        <Select style={{ width: '100%' }} aria-label="选择条码类型">
                          <Select.Option value="CODE128">CODE128 auto</Select.Option>
                          <Select.Option value="CODE128A">CODE128 A</Select.Option>
                          <Select.Option value="CODE128B">CODE128 B</Select.Option>
                          <Select.Option value="CODE128C">CODE128 C</Select.Option>
                          <Select.Option value="EAN13">EAN13</Select.Option>
                          <Select.Option value="EAN8">EAN8</Select.Option>
                          <Select.Option value="UPC">UPC</Select.Option>
                          <Select.Option value="CODE39">CODE39</Select.Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item label="文字字号" name="fontSize">
                        <InputNumber min={8} max={72} style={{ width: '100%' }} aria-label="设置文字字号" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <div style={{ 
                    marginBottom: 20, 
                    fontSize: 12, 
                    color: '#606266', 
                    padding: '12px 16px', 
                    background: '#f8f9fb', 
                    borderRadius: 8,
                    border: '1px solid #ebeef5'
                  }}>
                    {(() => {
                      const currentFormat = form.getFieldValue('format') || 'CODE128';
                      const meta = BARCODE_RULES[currentFormat];
                      if (!meta) return null;
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <div style={{ fontWeight: 600, color: '#303133', fontSize: 13, display: 'flex', alignItems: 'center' }}>
                            <div style={{ width: 3, height: 14, background: '#1677ff', marginRight: 8, borderRadius: 2 }} />
                            {meta.name}
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '6px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                              <span style={{ color: '#909399', marginRight: 6 }}>·</span>
                              <span>{meta.spec}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                              <span style={{ color: '#909399', marginRight: 6 }}>·</span>
                              <span>{meta.usage}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gridColumn: '1 / -1' }}>
                              <span style={{ color: '#909399', marginRight: 6 }}>·</span>
                              <span style={{ marginRight: 8 }}>示例:</span>
                              <Tag color="blue" style={{ margin: 0 }}>{meta.exampleText}</Tag>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <Row gutter={12}>
                    <Col span={12}>
                      <Form.Item label="线条宽度" name="width">
                        <InputNumber min={1} max={10} style={{ width: '100%' }} aria-label="设置线条宽度" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item label="线条高度" name="height">
                        <InputNumber min={10} max={300} style={{ width: '100%' }} aria-label="设置线条高度" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={12}>
                    <Col span={12}>
                      <Form.Item label="背景颜色" name="background">
                        <ColorPicker showText style={{ width: '100%' }} aria-label="选择背景颜色" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item label="条码颜色" name="lineColor">
                        <ColorPicker showText style={{ width: '100%' }} aria-label="选择条码颜色" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item label="显示选项">
                    <Space split={<Divider type="vertical" />}>
                      <Form.Item name="displayValue" valuePropName="checked" noStyle>
                        <Checkbox aria-label="设置是否显示文字">显示文字</Checkbox>
                      </Form.Item>
                      <Form.Item 
                        noStyle
                        dependencies={['displayValue']}
                      >
                        {({ getFieldValue }) => (
                          <Form.Item name="textPosition" noStyle>
                            <Radio.Group 
                              size="small" 
                              disabled={!getFieldValue('displayValue')}
                              aria-label="选择文字显示位置"
                            >
                              <Radio.Button value="bottom">下方</Radio.Button>
                              <Radio.Button value="top">上方</Radio.Button>
                            </Radio.Group>
                          </Form.Item>
                        )}
                      </Form.Item>
                    </Space>
                  </Form.Item>

                  <Form.Item label="对齐方式" name="textAlign">
                    <Radio.Group buttonStyle="solid" style={{ width: '100%', display: 'flex' }} aria-label="选择文字对齐方式">
                      <Radio.Button value="left" style={{ flex: 1, textAlign: 'center' }}>左对齐</Radio.Button>
                      <Radio.Button value="center" style={{ flex: 1, textAlign: 'center' }}>居中</Radio.Button>
                      <Radio.Button value="right" style={{ flex: 1, textAlign: 'center' }}>右对齐</Radio.Button>
                    </Radio.Group>
                  </Form.Item>

                  <Form.Item>
                    <Button
                      type="primary"
                      icon={<ThunderboltOutlined />}
                      block
                      onClick={handleGenerateClick}
                    >
                      生成条形码
                    </Button>
                  </Form.Item>
                </Form>
              </Col>

              <Col xs={24} lg={14}>
                <div style={{ 
                  background: '#f5f7fa', 
                  borderRadius: '12px', 
                  padding: '24px', 
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.05)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <Space>
                      <EyeOutlined />
                      <span style={{ fontWeight: 600 }}>实时预览</span>
                    </Space>
                    {watchedText && (
                      <Tag color="success" icon={<ThunderboltOutlined />}>
                        {watchedFormat || 'CODE128'}
                      </Tag>
                    )}
                  </div>
                  
                  <div style={{ 
                    flex: 1, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    background: '#FFFFFF',
                    borderRadius: '8px',
                    padding: '20px',
                    overflow: 'auto',
                    minHeight: '200px'
                  }}>
                    {currentText ? (
                      <svg ref={svgRef}></svg>
                    ) : (
                      <Empty description="请输入内容生成条码" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                    )}
                  </div>

                  <div style={{ marginTop: '16px', color: '#909399', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <InfoCircleOutlined />
                    <span>支持实时预览，调整左侧参数可立即看到效果</span>
                  </div>
                </div>
              </Col>
            </Row>

            <Divider />

            <ToolDescription 
              title="关于条形码"
              description={[
                '条形码（Barcode）是将宽度不等的多个黑条和空白，按照一定的编码规则排列，用以表达一组信息的图形标识符。',
                'CODE128 是一种高密度条码，支持全部 128 个 ASCII 字符，适用于大多数通用场景。',
                'EAN-13 是国际标准条码，主要用于零售商品，由 13 位数字组成。',
                '本工具支持自定义颜色、尺寸和文字样式，生成的条码可直接下载为 PNG 图片使用。'
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default BarcodeView;
