import React, { useState, useEffect } from 'react';
import { Card, List, Typography, Button, Space, Tag, Popconfirm, message, Tooltip, Empty } from 'antd';
import { 
  DeleteOutlined, 
  CopyOutlined, 
  StarOutlined, 
  StarFilled, 
  ClearOutlined, 
  HistoryOutlined,
  ClockCircleOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { historyService, HistoryItem } from '../services/historyService';
import { copyToClipboard } from '../utils/copyUtils';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;

const HistoryView: React.FC = () => {
  const { t } = useTranslation();
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    // Load initial
    setHistory(historyService.getHistory());

    // Subscribe to updates
    const unsubscribe = historyService.subscribe(() => {
      setHistory(historyService.getHistory());
    });

    return unsubscribe;
  }, []);

  const handleDelete = (id: string) => {
    historyService.delete(id);
    message.success(t('common:history.deleted'));
  };

  const handleClear = () => {
    historyService.clear();
    message.success(t('common:history.cleared'));
  };

  const handleToggleFavorite = (id: string) => {
    historyService.toggleFavorite(id);
  };

  const handleCopy = async (content: string | string[]) => {
    const text = Array.isArray(content) ? content.join('\n') : content;
    const success = await copyToClipboard(text);
    if (success) {
      message.success(t('common:copySuccess'));
    } else {
      message.error(t('common:copyFailed'));
    }
  };

  const getToolName = (toolId: string) => {
    // Mapping toolId to translation key
    // This assumes toolIds match the menu keys or similar
    const keyMap: Record<string, string> = {
      'password': 'menu.password',
      'guid': 'menu.guid',
      'uuid': 'menu.uuid',
      'mac': 'menu.mac',
      'random': 'menu.random',
      'barcode': 'menu.barcode',
      'names': 'menu.names',
      'ancient-names': 'menu.ancientNames',
      'ip': 'menu.ip',
      'csr': 'menu.csr',
      'tree': 'menu.tree',
    };
    const key = keyMap[toolId];
    return key ? t(`common:${key}`) : toolId;
  };

  const renderContent = (content: string | string[]) => {
    if (Array.isArray(content)) {
      return (
        <div style={{ 
          maxHeight: '100px', 
          overflowY: 'auto', 
          background: 'var(--bg-color)', 
          padding: '8px', 
          borderRadius: '4px',
          border: '1px solid var(--border-color)',
          color: 'var(--text-color)'
        }}>
          {content.map((line, i) => (
            <div key={i} style={{ fontFamily: 'monospace', fontSize: '12px' }}>{line}</div>
          ))}
        </div>
      );
    }
    return (
      <Paragraph 
        ellipsis={{ rows: 3, expandable: true, symbol: t('common:more') }} 
        copyable={{ text: content }}
        style={{ 
          fontFamily: 'monospace', 
          marginBottom: 0, 
          background: 'var(--bg-color)', 
          padding: '8px', 
          borderRadius: '4px',
          border: '1px solid var(--border-color)',
          color: 'var(--text-color)'
        }}
      >
        {content}
      </Paragraph>
    );
  };

  return (
    <div className="history-container" style={{ maxWidth: '800px', margin: '0 auto', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <Title level={2} style={{ marginBottom: 0, color: 'var(--text-color)' }}>
          <HistoryOutlined /> {t('common:history.title')}
        </Title>
        {history.length > 0 && (
          <Popconfirm
            title={t('common:history.clearConfirm')}
            onConfirm={handleClear}
            okText={t('common:yes')}
            cancelText={t('common:no')}
          >
            <Button type="primary" danger icon={<ClearOutlined />}>
              {t('common:history.clear')}
            </Button>
          </Popconfirm>
        )}
      </div>

      {history.length === 0 ? (
        <Empty description={t('common:history.empty')} />
      ) : (
        <List
          itemLayout="vertical"
          dataSource={history}
          renderItem={(item) => (
            <Card 
              style={{ 
                marginBottom: '16px', 
                borderRadius: '8px', 
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                backgroundColor: 'var(--bg-container)',
                borderColor: 'var(--border-color)'
              }}
              bodyStyle={{ padding: '16px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <Space>
                  <Tag color="blue">{getToolName(item.toolId)}</Tag>
                  <Text type="secondary" style={{ fontSize: '12px', color: 'var(--text-color-secondary)' }}>
                    <ClockCircleOutlined style={{ marginRight: '4px' }} />
                    {dayjs(item.timestamp).format('YYYY-MM-DD HH:mm:ss')}
                  </Text>
                </Space>
                <Space>
                  <Tooltip title={item.isFavorite ? t('common:history.unfavorite') : t('common:history.favorite')}>
                    <Button 
                      type="text" 
                      icon={item.isFavorite ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />} 
                      onClick={() => handleToggleFavorite(item.id)}
                    />
                  </Tooltip>
                  <Tooltip title={t('common:copy')}>
                    <Button type="text" icon={<CopyOutlined />} onClick={() => handleCopy(item.content)} />
                  </Tooltip>
                  <Tooltip title={t('common:delete')}>
                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(item.id)} />
                  </Tooltip>
                </Space>
              </div>
              
              {renderContent(item.content)}
            </Card>
          )}
        />
      )}
    </div>
  );
};

export default HistoryView;
