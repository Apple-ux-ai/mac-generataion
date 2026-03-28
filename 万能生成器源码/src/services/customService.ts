import axios from 'axios';

const API_BASE_URL = 'https://api-web.kunqiongai.com';

export interface CustomUrlResponse {
  code: number;
  msg: string;
  time: number;
  data: {
    url: string;
  };
}

export const customService = {
  /**
   * 获取需求定制页面链接
   */
  getCustomUrl: async (): Promise<string> => {
    try {
      const response = await axios.post<CustomUrlResponse>(
        `${API_BASE_URL}/soft_desktop/get_custom_url`,
        null,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      if (response.data.code === 1) {
        return response.data.data.url;
      }
      throw new Error(response.data.msg || '获取链接失败');
    } catch (error: any) {
      console.error('Failed to fetch custom URL:', error);
      throw error;
    }
  }
};
