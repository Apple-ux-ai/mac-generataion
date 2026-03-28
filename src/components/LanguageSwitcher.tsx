import React from 'react';
import { Button, Dropdown } from 'antd';
import { GlobalOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

type MenuItem = { key: string; label: string };

const LANGUAGE_ITEMS: MenuItem[] = [
  { key: 'zh-CN', label: '简体中文' },
  { key: 'en', label: 'English' },
  { key: 'zh-TW', label: '繁體中文' },
  { key: 'ar', label: 'العربية' },
  { key: 'bn', label: 'বাংলা' },
  { key: 'de', label: 'Deutsch' },
  { key: 'es', label: 'Español' },
  { key: 'fa', label: 'فارسی' },
  { key: 'fr', label: 'Français' },
  { key: 'he', label: 'עברית' },
  { key: 'hi', label: 'हिन्दी' },
  { key: 'id', label: 'Bahasa Indonesia' },
  { key: 'it', label: 'Italiano' },
  { key: 'ja', label: '日本語' },
  { key: 'ko', label: '한국어' },
  { key: 'ms', label: 'Bahasa Melayu' },
  { key: 'nl', label: 'Nederlands' },
  { key: 'pl', label: 'Polski' },
  { key: 'pt', label: 'Português' },
  { key: 'pt-BR', label: 'Português (Brasil)' },
  { key: 'ru', label: 'Русский' },
  { key: 'sw', label: 'Kiswahili' },
  { key: 'ta', label: 'தமிழ்' },
  { key: 'th', label: 'ไทย' },
  { key: 'tl', label: 'Tagalog' },
  { key: 'tr', label: 'Türkçe' },
  { key: 'uk', label: 'Українська' },
  { key: 'ur', label: 'اردو' },
  { key: 'vi', label: 'Tiếng Việt' },
];

const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();

  const currentKey = i18n.language === 'en-US' ? 'en' : i18n.language;
  const currentLabel = LANGUAGE_ITEMS.find((item) => item.key === currentKey)?.label ?? currentKey;

  const menuItems = LANGUAGE_ITEMS.map((item) => ({
    key: item.key,
    label: item.label,
    onClick: () => {
      i18n.changeLanguage(item.key);
    },
  }));

  return (
    <Dropdown
      menu={{
        items: menuItems,
        selectedKeys: [currentKey],
        style: { maxHeight: 280, overflowY: 'auto' },
      }}
      placement="bottomRight"
      overlayStyle={{ zIndex: 1100, overflow: 'visible' }}
    >
      <Button type="text" icon={<GlobalOutlined />} style={{ marginRight: 8 }}>
        {currentLabel}
      </Button>
    </Dropdown>
  );
};

export default LanguageSwitcher;
