import axios from 'axios';

const API_BASE_URL = 'https://api-web.kunqiongai.com';
export const SOFT_NUMBER = '10019';

export interface FeedbackUrlResponse {
  code: number;
  msg: string;
  time: number;
  data: {
    url: string;
  };
}

export const feedbackService = {
  /**
   * 获得软件问题反馈页面链接
   */
  getFeedbackUrl: async (): Promise<string> => {
    try {
      const response = await axios.post<FeedbackUrlResponse>(
        `${API_BASE_URL}/soft_desktop/get_feedback_url`,
        null, // No body parameters
        {
            // No specific Content-Type required by doc (says "none"), 
            // but axios usually sends json or form-urlencoded. 
            // Doc says "Content-Type: none", which is unusual. 
            // However, looking at customService it uses urlencoded.
            // I will try without specific headers first or just standard axios behavior, 
            // but let's stick to what customService does if it's similar, 
            // or just follow the doc "Content-Type: none" implies maybe no header or plain?
            // Actually "Content-Type: none" in the doc likely means it doesn't care or it's empty.
            // I'll assume standard POST is fine.
        }
      );

      if (response.data.code === 1) {
        return response.data.data.url;
      }
      throw new Error(response.data.msg || '获取反馈链接失败');
    } catch (error: any) {
      console.error('Failed to fetch feedback URL:', error);
      throw error;
    }
  }
};
