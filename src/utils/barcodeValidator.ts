/** 校验错误描述，由视图层用 i18n 翻译 */
export type BarcodeErrorResult = { key: string; params?: Record<string, string | number> };

/**
 * 条形码内容校验规则
 */
export const BARCODE_RULES: Record<string, {
  pattern: RegExp;
  errorMessage: string;
  name: string;
  spec: string;
  usage: string;
  exampleText: string;
}> = {
  CODE128: {
    pattern: /^[\x00-\x7F]*$/,
    errorMessage: '仅支持 ASCII 字符',
    name: 'CODE128 (自动)',
    spec: '支持全部 128 个 ASCII 字符，自动选择最佳编码集',
    usage: '通用场景，如内部编码、物流单号、系统内部标识',
    exampleText: 'BARCODE123456'
  },
  CODE128A: {
    pattern: /^[\x00-\x7F]*$/,
    errorMessage: '仅支持 ASCII 字符，通常用于大写字母、控制字符和数字',
    name: 'CODE128 A',
    spec: 'CODE128 子集 A，包含大写字母、控制字符和数字',
    usage: '工业控制设备、旧系统兼容场景',
    exampleText: 'CODE128A1'
  },
  CODE128B: {
    pattern: /^[\x00-\x7F]*$/,
    errorMessage: '仅支持 ASCII 字符，通常用于可打印字符',
    name: 'CODE128 B',
    spec: 'CODE128 子集 B，覆盖大部分可打印 ASCII 字符',
    usage: '票据、标签、需要混合字母与数字的编码',
    exampleText: 'Code128B-01'
  },
  CODE128C: {
    pattern: /^\d+$/,
    errorMessage: 'CODE128 C 模式仅支持纯数字，且总位数必须为偶数',
    name: 'CODE128 C',
    spec: '使用两位数字编码一个条码字符（高密度编码）',
    usage: '纯数字且长度较长的编码，如物流单号、批次号',
    exampleText: '0011223344'
  },
  EAN13: {
    pattern: /^\d{13}$/,
    errorMessage: '必须且仅能包含 13 位数字',
    name: 'EAN-13',
    spec: '固定 13 位数字，包含国家码、厂商码、商品码和校验位',
    usage: '零售商品国际标准条码，超市商品常见',
    exampleText: '6901234567890'
  },
  EAN8: {
    pattern: /^\d{8}$/,
    errorMessage: '必须且仅能包含 8 位数字',
    name: 'EAN-8',
    spec: '固定 8 位数字，用于空间受限的商品',
    usage: '小包装商品或体积较小的商品条码',
    exampleText: '55123457'
  },
  UPC: {
    pattern: /^\d{12}$/,
    errorMessage: '必须且仅能包含 12 位数字',
    name: 'UPC',
    spec: '固定 12 位数字，为北美地区常用商品条码',
    usage: '北美零售商品条码体系，超市商品常见',
    exampleText: '012345678905'
  },
  CODE39: {
    pattern: /^[0-9A-Z\-\.\ \$\/\+\%]*$/,
    errorMessage: '仅支持数字、大写字母和特殊字符 (- . $ / + % 空格)',
    name: 'CODE39',
    spec: '可变长度条码，支持数字、大写字母和少量符号',
    usage: '工业、物流领域常用，如仓库管理、资产标签',
    exampleText: 'CODE39-ABC123'
  },
  ITF14: {
    pattern: /^\d{14}$/,
    errorMessage: '必须且仅能包含 14 位数字',
    name: 'ITF-14',
    spec: '固定 14 位数字，采用交叉二五码格式',
    usage: '外包装箱标识码，用于物流和批量包装',
    exampleText: '12345678901234'
  },
  MSI: {
    pattern: /^\d+$/,
    errorMessage: '仅支持数字',
    name: 'MSI',
    spec: '可变长度，仅支持数字，一般带校验位',
    usage: '仓储管理、会员卡、资产标签等场景',
    exampleText: '1234567890'
  },
  pharmacode: {
    pattern: /^\d+$/,
    errorMessage: '仅支持数字 (范围 3-131070)',
    name: 'Pharmacode',
    spec: '仅支持整数，数值范围 3-131070',
    usage: '医药包装行业，用于药品包装识别',
    exampleText: '12345'
  }
};

/**
 * 计算 EAN/UPC/ITF 校验位 (Luhn Mod 10 变体)
 */
export const calculateChecksum = (text: string): number => {
  const digits = text.split('').map(Number);
  let sum = 0;
  // 从右往左（不包括校验位本身，所以从倒数第二位开始，或者直接处理全部数据位）
  // 实际上标准算法是：从右往左，第1位权重3，第2位权重1，第3位权重3...
  // 对于 EAN-13: 前12位，从右往左（第12位到第1位），权重分别是 3, 1, 3, 1...
  // 对于 EAN-8: 前7位，从右往左，权重分别是 3, 1, 3, 1...
  // 统一逻辑：倒数第一位权重3，倒数第二位权重1...
  for (let i = digits.length - 1; i >= 0; i--) {
    const weight = (digits.length - i) % 2 === 1 ? 3 : 1;
    sum += digits[i] * weight;
  }
  const mod = sum % 10;
  return mod === 0 ? 0 : 10 - mod;
};

/**
 * 校验条形码内容是否匹配类型
 */
export const validateBarcode = (text: string, format: string): boolean => {
  const rule = BARCODE_RULES[format];
  if (!rule) return true;
  
  if (!rule.pattern.test(text)) return false;

  if (format === 'pharmacode') {
    const num = parseInt(text, 10);
    return num >= 3 && num <= 131070;
  }
  if (format === 'CODE128C') {
    return text.length % 2 === 0;
  }
  
  // 校验位检查
  if (['EAN13', 'EAN8', 'UPC', 'ITF14'].includes(format)) {
    const data = text.slice(0, -1);
    const check = parseInt(text.slice(-1), 10);
    return calculateChecksum(data) === check;
  }
  
  return true;
};

/**
 * 获取校验错误（key + params），由视图层用 t('common:toolsPages.barcode.errors.' + key, params) 翻译
 */
export const getBarcodeError = (text: string, format: string): BarcodeErrorResult | null => {
  const rule = BARCODE_RULES[format];

  if (!text) return { key: 'errEmpty' };

  if (rule && !rule.pattern.test(text)) {
    return { key: `errPattern_${format}` };
  }

  if (['EAN13', 'EAN8', 'UPC', 'ITF14'].includes(format)) {
    const data = text.slice(0, -1);
    const check = parseInt(text.slice(-1), 10);
    const expected = calculateChecksum(data);
    if (check !== expected) {
      return { key: 'errChecksum', params: { check, expected } };
    }
  }

  if (format === 'pharmacode') {
    const num = parseInt(text, 10);
    if (num < 3 || num > 131070) return { key: 'errPharmacodeRange' };
  }

  if (format === 'CODE128C' && text.length % 2 !== 0) {
    return { key: 'errCODE128COdd' };
  }

  if (rule && validateBarcode(text, format)) return null;
  return { key: 'errMismatch', params: { text: text.slice(0, 50), format } };
};

/**
 * 获取错误提示信息（兼容旧用法，返回中文；新代码请用 getBarcodeError + i18n）
 * @deprecated 使用 getBarcodeError + t() 以支持多语言
 */
export const getBarcodeErrorMessage = (text: string, format: string): string => {
  const rule = BARCODE_RULES[format];
  const typeName = rule?.name || format;
  if (!text) return '请输入内容';
  if (!rule?.pattern.test(text)) return rule?.errorMessage || `内容不符合 ${typeName} 的格式要求`;
  if (['EAN13', 'EAN8', 'UPC', 'ITF14'].includes(format)) {
    const data = text.slice(0, -1);
    const check = parseInt(text.slice(-1), 10);
    const expected = calculateChecksum(data);
    if (check !== expected) return `校验位不正确。您输入的是 ${check}，根据算法预期的校验位应该是 ${expected}。`;
  }
  if (format === 'pharmacode') {
    const num = parseInt(text, 10);
    if (num < 3 || num > 131070) return '数值范围必须在 3-131070 之间';
  }
  if (format === 'CODE128C' && text.length % 2 !== 0) return 'CODE128 C 模式必须输入偶数位数字';
  return `您选择的条形内容 [${text}] 与当前条码类型 [${typeName}] 不匹配，请检查并修正。`;
};
