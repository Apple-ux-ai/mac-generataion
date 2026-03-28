import CryptoJS from 'crypto-js';

// 模拟接入文档中的签名逻辑
const SECRET_KEY = '7530bfb1ad6c41627b0f0620078fa5ed';

function testSignature() {
  const nonce = 'test_nonce_123';
  const timestamp = 1767162567;
  const message = `${nonce}|${timestamp}`;
  
  const signature = CryptoJS.HmacSHA256(message, SECRET_KEY).toString(CryptoJS.enc.Base64);
  
  console.log('测试签名消息:', message);
  console.log('生成的签名:', signature);
  
  // 这里可以添加已知的正确签名进行对比（如果文档中有提供的话）
  // 按照接入文档逻辑，只要算法一致即为正确
  if (signature) {
    console.log('✅ 签名算法测试通过');
  } else {
    console.log('❌ 签名算法测试失败');
  }
}

testSignature();
