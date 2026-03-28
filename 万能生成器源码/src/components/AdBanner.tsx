import React, { useEffect, useState } from 'react';
import { adService, AdData } from '../services/adService';

interface AdBannerProps {
  position: string;
  aspectRatio?: number; // width / height
  style?: React.CSSProperties;
  className?: string;
}

const AdBanner: React.FC<AdBannerProps> = ({ position, aspectRatio, style, className }) => {
  const [ad, setAd] = useState<AdData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchAd = async () => {
      try {
        const data = await adService.getAd(position);
        if (mounted) {
          setAd(data);
        }
      } catch (error) {
        console.error('Error loading ad:', error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchAd();

    return () => {
      mounted = false;
    };
  }, [position]);

  if (loading) {
    // 可以在这里返回一个占位符或 loading 状态，或者为了不影响布局跳动暂时返回 null
    // 考虑到用户体验，如果是广告位，可以先不显示或者显示一个灰色块
    // 这里暂时返回 null，等加载完成后显示
    return null;
  }

  if (!ad) {
    return null; // 没有广告时不显示
  }

  const handleClick = () => {
    if (ad.target_url) {
      // 使用 window.open 或 electron 的 shell.openExternal
      // 这里假设在浏览器环境或 electron 环境下 window.open 有效
      // 如果是 Electron，建议通过 preload API 调用 shell.openExternal，但这里先用通用方法
      // 检查是否有 electronAPI (在 LoginButton 中看到过)
      if ((window as any).electronAPI?.openExternal) {
        (window as any).electronAPI.openExternal(ad.target_url);
      } else {
        window.open(ad.target_url, '_blank');
      }
    }
  };

  // 计算样式
  const containerStyle: React.CSSProperties = {
    cursor: 'pointer',
    overflow: 'hidden',
    ...style,
  };

  const imageStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block'
  };

  return (
    <div
      className={`ad-banner ${className || ''}`}
      style={containerStyle}
      onClick={handleClick}
      title="点击查看详情"
    >
      {aspectRatio && aspectRatio > 0 ? (
        <div
          style={{
            position: 'relative',
            width: '100%',
            paddingBottom: `${100 / aspectRatio}%`
          }}
        >
          <img
            src={ad.adv_url}
            alt="广告"
            style={{
              ...imageStyle,
              position: 'absolute',
              inset: 0
            }}
          />
        </div>
      ) : (
        <img src={ad.adv_url} alt="广告" style={imageStyle} />
      )}
    </div>
  );
};

export default AdBanner;
