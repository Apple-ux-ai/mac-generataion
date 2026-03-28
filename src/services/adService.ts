import axios from 'axios';

const API_BASE_URL = 'https://api-web.kunqiongai.com';
const SOFT_NUMBER = '10019';

export interface AdData {
  soft_number: number;
  adv_position: string;
  adv_url: string;
  target_url: string;
  width: number;
  height: number;
}

export interface AdResponse {
  code: number;
  msg: string;
  time: number;
  data: AdData[];
}

export const adService = {
  getAd: async (position: string): Promise<AdData | null> => {
    try {
      const body = new URLSearchParams();
      body.append('soft_number', SOFT_NUMBER);
      body.append('adv_position', position);

      const response = await axios.post<AdResponse>(
        `${API_BASE_URL}/soft_desktop/get_adv`,
        body.toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      if (response.data.code === 1 && response.data.data && response.data.data.length > 0) {
        return response.data.data[0];
      }
      return null;
    } catch (error) {
      console.error('Failed to fetch ad:', error);
      return null;
    }
  }
};
