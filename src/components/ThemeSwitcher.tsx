import React from 'react';
import { Button, Dropdown, MenuProps } from 'antd';
import { SunOutlined, MoonOutlined, DesktopOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from './ThemeProvider';

const ThemeSwitcher: React.FC = () => {
  const { t } = useTranslation();
  const { mode, setMode, isDarkMode } = useTheme();

  const items: MenuProps['items'] = [
    {
      key: 'light',
      label: t('common:theme.light'),
      icon: <SunOutlined />,
      onClick: () => setMode('light'),
    },
    {
      key: 'dark',
      label: t('common:theme.dark'),
      icon: <MoonOutlined />,
      onClick: () => setMode('dark'),
    },
    {
      key: 'system',
      label: t('common:theme.system'),
      icon: <DesktopOutlined />,
      onClick: () => setMode('system'),
    },
  ];

  const getIcon = () => {
    if (mode === 'system') return <DesktopOutlined />;
    return isDarkMode ? <MoonOutlined /> : <SunOutlined />;
  };

  return (
    <Dropdown menu={{ items, selectedKeys: [mode] }} placement="bottomRight" arrow>
      <Button 
        type="text" 
        icon={getIcon()} 
        style={{ fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      />
    </Dropdown>
  );
};

export default ThemeSwitcher;
