import axios from 'axios';
import CryptoJS from 'crypto-js';
import { v4 as uuidv4 } from 'uuid';

const SECRET_KEY = '7530bfb1ad6c41627b0f0620078fa5ed';
const API_BASE_URL = 'https://api-web.kunqiongai.com';

export interface UserInfo {
  avatar: string;
  nickname: string;
}

export interface SignedNonce {
  nonce: string;
  timestamp: number;
  signature: string;
}

export const loginService = {
  /**
   * 生成带签名的临时会话ID（nonce）
   */
  generateSignedNonce(): SignedNonce {
    const nonce = uuidv4().replace(/-/g, '');
    const timestamp = Math.floor(Date.now() / 1000);
    const message = `${nonce}|${timestamp}`;
    
    const signature = CryptoJS.HmacSHA256(message, SECRET_KEY).toString(CryptoJS.enc.Base64);
    
    return {
      nonce,
      timestamp,
      signature
    };
  },

  /**
   * 将带签名的nonce编码为URL安全的字符串
   */
  encodeSignedNonce(signedNonce: SignedNonce): string {
    const jsonStr = JSON.stringify(signedNonce);
    let urlSafeStr = CryptoJS.enc.Utf8.parse(jsonStr).toString(CryptoJS.enc.Base64);
    
    // 替换 URL 不安全字符
    urlSafeStr = urlSafeStr.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return urlSafeStr;
  },

  /**
   * 获取网页端登录地址
   */
  async getWebLoginUrl(): Promise<string> {
    const response = await axios.post(`${API_BASE_URL}/soft_desktop/get_web_login_url`);
    if (response.data.code === 1) {
      return response.data.data.login_url;
    }
    throw new Error(response.data.msg || '获取登录地址失败');
  },

  /**
   * 轮询获取 Token
   */
  async pollToken(encodedNonce: string, signal?: AbortSignal): Promise<string> {
    const pollUrl = `${API_BASE_URL}/user/desktop_get_token`;
    const startTime = Date.now();
    const timeout = 300 * 1000; // 300秒超时

    while (Date.now() - startTime < timeout) {
      if (signal?.aborted) {
        throw new Error('POLL_CANCELLED');
      }

      try {
        const response = await axios.post(pollUrl, null, {
          params: {
            client_type: 'desktop',
            client_nonce: encodedNonce
          },
          signal
        });

        if (response.data.code === 1) {
          return response.data.data.token;
        }
      } catch (error: any) {
        if (error.name === 'CanceledError' || error.message === 'POLL_CANCELLED') {
          throw new Error('POLL_CANCELLED');
        }
        // 忽略网络错误继续轮询
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    throw new Error('TIMEOUT');
  },

  /**
   * 检查登录状态
   */
  async checkLogin(token: string): Promise<boolean> {
    try {
      const response = await axios.post(`${API_BASE_URL}/user/check_login`, `token=${token}`, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });
      return response.data.code === 1;
    } catch {
      return false;
    }
  },

  /**
   * 获取用户信息
   */
  async getUserInfo(token: string): Promise<UserInfo> {
    const response = await axios.post(`${API_BASE_URL}/soft_desktop/get_user_info`, null, {
      headers: {
        'token': token
      }
    });
    if (response.data.code === 1) {
      return response.data.data.user_info;
    }
    throw new Error(response.data.msg || '获取用户信息失败');
  },

  /**
   * 退出登录
   */
  async logout(token: string): Promise<void> {
    await axios.post(`${API_BASE_URL}/logout`, null, {
      headers: {
        'token': token
      }
    });
  }
};
