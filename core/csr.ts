import forge from 'node-forge';

const pki = forge.pki;
const md_forge = forge.md;

export interface CSROptions {
  commonName: string;
  countryName?: string;
  stateOrProvinceName?: string;
  localityName?: string;
  organizationName?: string;
  organizationalUnitName?: string;
  emailAddress?: string;
  keyAlgorithm?: 'RSA' | 'DSA' | 'DH' | 'ECC';
  keySize?: number; // 512, 1024, 2048, 4096
  altNames?: string[]; // SAN
  signatureAlgorithm?: 'md5' | 'sha1' | 'sha224' | 'sha256' | 'sha384' | 'sha512'; // default sha256
}

export interface CSRResult {
  privateKey: string;
  publicKey: string;
  csr: string;
}

export interface ParsedCSR {
  subject: {
    commonName: string;
    countryName?: string;
    stateOrProvinceName?: string;
    localityName?: string;
    organizationName?: string;
    organizationalUnitName?: string;
    emailAddress?: string;
  };
  publicKey: string;
  publicKeyAlgorithm: string;
  keySize: number;
  signatureAlgorithm: string;
}

export function parseCSR(pem: string): ParsedCSR {
  try {
    let cleanInput = pem.trim();
    
    // 1. 尝试匹配 PEM 块 (支持 CERTIFICATE REQUEST 或 NEW CERTIFICATE REQUEST)
    // 更加宽松的匹配，允许头尾前后有其他文字
    const pemRegex = /-----BEGIN (?:NEW )?CERTIFICATE REQUEST-----([\s\S]*?)-----END (?:NEW )?CERTIFICATE REQUEST-----/;
    const match = cleanInput.match(pemRegex);
    
    let base64 = '';
    if (match) {
        // 提取中间的内容，并移除所有非 Base64 字符（只保留 A-Z, a-z, 0-9, +, /, =）
        base64 = match[1].replace(/[^A-Za-z0-9+/=]/g, '');
    } else {
        // 2. 如果没有找到头尾，尝试检查是否是纯 Base64
        // 先检查是否误传了其他类型的 PEM
        if (cleanInput.includes('-----BEGIN CERTIFICATE-----')) {
            throw new Error('检测到证书 (Certificate) 内容，请提供 CSR (Certificate Signing Request) 内容');
        }
        if (cleanInput.includes('-----BEGIN PRIVATE KEY-----') || cleanInput.includes('-----BEGIN RSA PRIVATE KEY-----')) {
            throw new Error('检测到私钥 (Private Key) 内容，请提供 CSR (Certificate Signing Request) 内容');
        }
        if (cleanInput.includes('-----BEGIN PUBLIC KEY-----')) {
            throw new Error('检测到公钥 (Public Key) 内容，请提供 CSR (Certificate Signing Request) 内容');
        }

        // 尝试从混乱的输入中提取可能的 Base64 块
        // 移除所有空白和干扰字符后尝试解析
        const possibleBase64 = cleanInput.replace(/[^A-Za-z0-9+/=]/g, '');
        
        if (possibleBase64.length > 20) {
            base64 = possibleBase64;
        } else {
            throw new Error('找不到有效的 CSR PEM 头，且内容不是有效的 Base64 格式');
        }
    }
    
    // 3. 构造标准的 PEM 格式供 node-forge 解析
    // 每 64 字符换行是标准 PEM 格式的要求，有些解析器很挑剔
    const lines = base64.match(/.{1,64}/g) || [];
    const formattedPem = `-----BEGIN CERTIFICATE REQUEST-----\n${lines.join('\n')}\n-----END CERTIFICATE REQUEST-----`;
    
    const csr = pki.certificationRequestFromPem(formattedPem);
    const subject: any = {};
    
    csr.subject.attributes.forEach((attr: any) => {
      const name = attr.name || '';
      const shortName = attr.shortName || '';
      
      if (name === 'commonName' || shortName === 'CN') subject.commonName = attr.value;
      if (name === 'countryName' || shortName === 'C') subject.countryName = attr.value;
      if (name === 'stateOrProvinceName' || shortName === 'ST') subject.stateOrProvinceName = attr.value;
      if (name === 'localityName' || shortName === 'L') subject.localityName = attr.value;
      if (name === 'organizationName' || shortName === 'O') subject.organizationName = attr.value;
      if (name === 'organizationalUnitName' || shortName === 'OU') subject.organizationalUnitName = attr.value;
      if (name === 'emailAddress') subject.emailAddress = attr.value;
    });

    if (!csr.publicKey) {
        throw new Error('CSR 中不包含有效的公钥');
    }

    const publicKey = csr.publicKey as any;
    let keyAlgorithm = 'RSA';
    let keySize = 0;
    
    if (publicKey.n) {
        keySize = publicKey.n.bitLength();
    }

    return {
      subject,
      publicKey: pki.publicKeyToPem(csr.publicKey as forge.pki.PublicKey),
      publicKeyAlgorithm: keyAlgorithm,
      keySize: keySize,
      signatureAlgorithm: pki.oids[(csr as any).siginfo.algorithmOid] || (csr as any).siginfo.algorithmOid
    };
  } catch (e: any) {
    throw new Error('无效的 CSR PEM 格式: ' + e.message);
  }
}

export async function generateCSR(options: CSROptions): Promise<CSRResult> {
  return new Promise((resolve, reject) => {
    try {
      if (options.keyAlgorithm && options.keyAlgorithm !== 'RSA') {
        throw new Error(`目前仅支持 RSA 算法生成 CSR。${options.keyAlgorithm} 算法暂未实现。`);
      }
      const keys = pki.rsa.generateKeyPair(options.keySize || 2048);
      const csr = pki.createCertificationRequest();
      csr.publicKey = keys.publicKey;
      
      const attrs = [
        { name: 'commonName', value: options.commonName },
      ];

      if (options.countryName) attrs.push({ name: 'countryName', value: options.countryName });
      if (options.stateOrProvinceName) attrs.push({ name: 'stateOrProvinceName', value: options.stateOrProvinceName });
      if (options.localityName) attrs.push({ name: 'localityName', value: options.localityName });
      if (options.organizationName) attrs.push({ name: 'organizationName', value: options.organizationName });
      if (options.organizationalUnitName) attrs.push({ name: 'organizationalUnitName', value: options.organizationalUnitName });
      if (options.emailAddress) attrs.push({ name: 'emailAddress', value: options.emailAddress });

      csr.setSubject(attrs);

      // Add SAN extension if needed
      if (options.altNames && options.altNames.length > 0) {
          const altNames = options.altNames.map(name => ({ type: 2, value: name })); // type 2 is dNSName
          csr.setAttributes([{
            name: 'extensionRequest',
            extensions: [{
              name: 'subjectAltName',
              altNames: altNames
            }]
          }]);
      }

      // Sign
      let md;
      switch (options.signatureAlgorithm) {
        case 'md5': md = md_forge.md5.create(); break;
        case 'sha1': md = md_forge.sha1.create(); break;
        case 'sha256': md = md_forge.sha256.create(); break;
        case 'sha384': md = (md_forge as any).sha384.create(); break;
        case 'sha512': md = md_forge.sha512.create(); break;
        default: md = md_forge.sha256.create();
      }
      csr.sign(keys.privateKey, md);

      const pem = {
        privateKey: pki.privateKeyToPem(keys.privateKey),
        publicKey: pki.publicKeyToPem(keys.publicKey),
        csr: pki.certificationRequestToPem(csr)
      };

      resolve(pem);
    } catch (e) {
      reject(e);
    }
  });
}
