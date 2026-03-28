import React, { createContext, useContext, useState, useEffect } from 'react';
import { ConfigProvider, theme as antTheme } from 'antd';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  isDarkMode: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: 'system',
  setMode: () => {},
  isDarkMode: false,
});

const STORAGE_KEY = 'app_theme_mode';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return (saved as ThemeMode) || 'system';
  });

  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const updateTheme = () => {
      if (mode === 'system') {
        setIsDarkMode(mediaQuery.matches);
      } else {
        setIsDarkMode(mode === 'dark');
      }
    };

    updateTheme();
    mediaQuery.addEventListener('change', updateTheme);
    return () => mediaQuery.removeEventListener('change', updateTheme);
  }, [mode]);

  useEffect(() => {
    // 设置 body 类名以便 CSS 使用
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
      document.body.classList.remove('light-mode');
    } else {
      document.body.classList.add('light-mode');
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
  };

  return (
    <ThemeContext.Provider value={{ mode, setMode, isDarkMode }}>
      <ConfigProvider
        theme={{
          algorithm: isDarkMode ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
          token: {
            colorPrimary: '#1677ff',
            borderRadius: 6,
            colorBgContainer: isDarkMode ? '#1f1f1f' : '#ffffff',
            colorBgLayout: isDarkMode ? '#141414' : '#f5f7fa',
            colorText: isDarkMode ? 'rgba(255, 255, 255, 0.85)' : '#000000',
            colorTextSecondary: isDarkMode ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.45)',
            colorBorder: isDarkMode ? '#303030' : '#f0f0f0',
          },
          components: {
            Layout: {
              headerBg: isDarkMode ? '#1f1f1f' : '#ffffff',
              siderBg: isDarkMode ? '#1f1f1f' : '#ffffff',
              bodyBg: isDarkMode ? '#141414' : '#f5f7fa',
            },
            Card: {
              colorBgContainer: isDarkMode ? '#1f1f1f' : '#ffffff',
            },
            Modal: {
              contentBg: isDarkMode ? '#1f1f1f' : '#ffffff',
              headerBg: isDarkMode ? '#1f1f1f' : '#ffffff',
            },
            Drawer: {
              colorBgElevated: isDarkMode ? '#1f1f1f' : '#ffffff',
            },
            Input: {
              colorBgContainer: isDarkMode ? '#1f1f1f' : '#ffffff',
              colorTextPlaceholder: isDarkMode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.25)',
            },
            Select: {
              colorBgContainer: isDarkMode ? '#1f1f1f' : '#ffffff',
              colorBgElevated: isDarkMode ? '#1f1f1f' : '#ffffff',
              optionSelectedBg: isDarkMode ? '#111b26' : '#e6f4ff',
            },
            Tabs: {
              itemColor: isDarkMode ? 'rgba(255, 255, 255, 0.65)' : 'rgba(0, 0, 0, 0.65)',
              itemSelectedColor: '#1677ff',
              itemHoverColor: '#4096ff',
            },
            Form: {
              labelColor: isDarkMode ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 0, 0, 0.85)',
            }
          }
        }}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
