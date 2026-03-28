import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, Button, Drawer, Input } from 'antd';
import {
  ToolOutlined,
  HomeOutlined,
  ArrowLeftOutlined,
  SearchOutlined,
  HistoryOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import logo from './assets/logo.png';
import kqLogo from './assets/kq-logo.ico';
import HomeView from './views/HomeView';
import HistoryView from './views/HistoryView';
import PasswordView from './views/tools/PasswordView';
import GuidView from './views/tools/GuidView';
import UuidView from './views/tools/UuidView';
import MacView from './views/tools/MacView';
import RandomView from './views/tools/RandomView';
import BarcodeView from './views/tools/BarcodeView';
import NamesView from './views/tools/NamesView';
import AncientNamesView from './views/tools/AncientNamesView';
import IpView from './views/tools/IpView';
import CsrView from './views/tools/CsrView';
import TreeView from './views/tools/TreeView';
import LoginButton from './components/LoginButton';
import LanguageSwitcher from './components/LanguageSwitcher';
import ThemeSwitcher from './components/ThemeSwitcher';
import { ThemeProvider } from './components/ThemeProvider';
import AdBanner from './components/AdBanner';
import { customService } from './services/customService';
import { message } from 'antd';

const { Header, Content, Sider } = Layout;

// 创建一个全局 EventBus 用于跨组件触发弹窗
export const toolBoxEvent = {
  onOpen: (callback: () => void) => {
    window.addEventListener('open-toolbox', callback);
  },
  offOpen: (callback: () => void) => {
    window.removeEventListener('open-toolbox', callback);
  },
  trigger: () => {
    window.dispatchEvent(new CustomEvent('open-toolbox'));
  }
};

const AppContent: React.FC = () => {
  const { t } = useTranslation();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [toolboxSearch, setToolboxSearch] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const allTools = [
    { key: '/password', labelKey: 'menu.password' as const },
    { key: '/guid', labelKey: 'menu.guid' as const },
    { key: '/uuid', labelKey: 'menu.uuid' as const },
    { key: '/mac', labelKey: 'menu.mac' as const },
    { key: '/random', labelKey: 'menu.random' as const },
    { key: '/barcode', labelKey: 'menu.barcode' as const },
    { key: '/names', labelKey: 'menu.names' as const },
    { key: '/ancient-names', labelKey: 'menu.ancientNames' as const },
    { key: '/ip', labelKey: 'menu.ip' as const },
    { key: '/csr', labelKey: 'menu.csr' as const },
    { key: '/tree', labelKey: 'menu.tree' as const },
  ];

  const searchTerm = toolboxSearch.trim().toLowerCase();
  const filteredTools = searchTerm
    ? allTools.filter(tool => t(`common:${tool.labelKey}`).toLowerCase().includes(searchTerm))
    : allTools;

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: t('common:menu.home'),
      onClick: () => navigate('/'),
    },
    {
      key: '/history',
      icon: <HistoryOutlined />,
      label: t('common:menu.history'),
      onClick: () => navigate('/history'),
    },
    {
      key: 'tools',
      icon: <ToolOutlined />,
      label: t('common:menu.toolList'),
      children: filteredTools.length > 0
        ? filteredTools.map(tool => ({
            key: tool.key,
            label: t(`common:${tool.labelKey}`),
            onClick: () => navigate(tool.key),
          }))
        : [{ key: 'no-match', label: t('common:menu.noMatch'), disabled: true }],
    }
  ];

  const currentToolTitle = allTools.find(tool => tool.key === location.pathname)
    ? t(`common:${allTools.find(tool => tool.key === location.pathname)!.labelKey}`)
    : t('common:app.toolDetail');

  const handleCustomSoftware = async () => {
    try {
      const url = await customService.getCustomUrl();
      if (window.electronAPI) {
        await window.electronAPI.openExternal(url);
      } else {
        window.open(url, '_blank');
      }
    } catch (error: any) {
      message.error(error.message || t('common:message.customUrlFailed'));
    }
  };

  return (
    <Layout className="layout-container">
      <Sider
        width={250}
        collapsed={false}
        collapsedWidth="0"
        className="aside hidden-xs-only"
        style={{
          background: 'var(--bg-container)',
          borderRight: '1px solid var(--border-color)',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div className="logo" style={{ 
            height: '80px', 
            display: 'flex', 
            alignItems: 'center', 
            padding: '0 24px', 
            fontSize: '18px', 
            fontWeight: '600',
            color: 'var(--text-color)',
            flexShrink: 0,
            overflow: 'visible',
            minWidth: 0
          }}>
            <img src={logo} alt="logo" style={{ width: '40px', height: '40px', marginRight: '12px', flexShrink: 0 }} />
            <div style={{ lineHeight: '1.2', minWidth: 0, overflow: 'visible', wordBreak: 'break-word' }}>
              <div>{t('common:app.name')}</div>
            </div>
          </div>

          <div style={{ padding: '0 16px 12px', flexShrink: 0 }}>
            <Input
              placeholder={t('common:menu.searchPlaceholder')}
              prefix={<SearchOutlined style={{ color: 'var(--text-color-secondary)' }} />}
              value={toolboxSearch}
              onChange={e => setToolboxSearch(e.target.value)}
              allowClear
              className="no-drag"
              style={{ borderRadius: '8px' }}
            />
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <Menu
              mode="inline"
              selectedKeys={[location.pathname]}
              defaultOpenKeys={['tools']}
              items={menuItems}
              style={{ borderRight: 0 }}
            />
          </div>

          <div style={{ padding: '16px', flexShrink: 0 }}>
            <AdBanner 
              position="adv_position_04" 
              aspectRatio={2 / 3}
              style={{ width: '100%', borderRadius: '8px', background: 'var(--bg-color)' }} 
            />
          </div>
        </div>
      </Sider>

      {/* Mobile Drawer */}
      <Drawer
        placement="left"
        closable={false}
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={250}
        styles={{ body: { padding: 0 } }}
      >
        <div className="logo" style={{ 
          height: '80px', 
          display: 'flex', 
          alignItems: 'center', 
          padding: '0 24px', 
          fontSize: '18px', 
          fontWeight: '600',
          color: '#333',
          overflow: 'visible'
        }}>
          <img src={logo} alt="logo" style={{ width: '40px', height: '40px', marginRight: '12px', flexShrink: 0 }} />
          <div style={{ lineHeight: '1.2', minWidth: 0, overflow: 'visible', wordBreak: 'break-word' }}>
            <div>{t('common:app.name')}</div>
          </div>
        </div>
        <div style={{ padding: '0 16px 12px' }}>
          <Input
            placeholder={t('common:menu.searchPlaceholder')}
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            value={toolboxSearch}
            onChange={e => setToolboxSearch(e.target.value)}
            allowClear
            style={{ borderRadius: '8px' }}
          />
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={() => setDrawerVisible(false)}
          className="custom-sidebar-menu"
          style={{ padding: '0 12px' }}
        />
      </Drawer>

      <Layout className="site-layout" style={{ marginLeft: 250 }}>
        <Header className="header header-drag-region" style={{ 
          background: 'var(--bg-container)', 
          padding: '0 24px', 
          borderBottom: '1px solid var(--border-color)', 
          display: 'flex', 
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '64px',
          minHeight: '64px',
          overflow: 'visible'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0, minWidth: 0, overflow: 'visible' }}>
            {location.pathname !== '/' && (
              <Button 
                type="text" 
                icon={<ArrowLeftOutlined />} 
                onClick={() => {
                  navigate('/');
                  // 给路由跳转留一点时间再触发弹窗
                  setTimeout(() => toolBoxEvent.trigger(), 100);
                }}
                style={{ marginRight: '16px', display: 'flex', alignItems: 'center', color: 'var(--text-color)' }}
              >
                {t('common:app.backToToolbox')}
              </Button>
            )}
            {/* 隐藏菜单按钮 */}
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '500', color: 'var(--text-color)', whiteSpace: 'nowrap', overflow: 'visible', textOverflow: 'clip' }}>
              {location.pathname === '/' ? t('common:app.welcome') : currentToolTitle}
            </h2>
          </div>
          <div
            className="no-drag"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              paddingRight: typeof window !== 'undefined' && (window as any).electronAPI ? 140 : 24,
              flexShrink: 0,
              minWidth: 0,
            }}
          >
            <AdBanner
              position="adv_position_01"
              aspectRatio={4}
              style={{ width: 160, minWidth: 120, borderRadius: 4, background: '#fffbe6' }}
            />
            <ThemeSwitcher />
            <LanguageSwitcher />
            <LoginButton />
          </div>
        </Header>
        <Content
          className="main"
          style={{
            padding: '24px',
            background: 'var(--bg-color)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 64px)'
          }}
        >
          <div className="page-transition-wrapper" style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<HomeView />} />
              <Route path="/history" element={<HistoryView />} />
              <Route path="/password" element={<PasswordView />} />
              <Route path="/guid" element={<GuidView />} />
              <Route path="/uuid" element={<UuidView />} />
              <Route path="/mac" element={<MacView />} />
              <Route path="/random" element={<RandomView />} />
              <Route path="/barcode" element={<BarcodeView />} />
              <Route path="/names" element={<NamesView />} />
              <Route path="/ancient-names" element={<AncientNamesView />} />
              <Route path="/ip" element={<IpView />} />
              <Route path="/csr" element={<CsrView />} />
              <Route path="/tree" element={<TreeView />} />
              <Route path="*" element={<div style={{ padding: '40px', textAlign: 'center' }}>{t('common:app.moduleDeveloping')}</div>} />
            </Routes>
          </div>
          <div
            style={{
              marginTop: 24,
              paddingBottom: 8,
              textAlign: 'center',
              color: 'var(--text-color)',
              fontSize: 18,
              fontWeight: 800,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px'
            }}
          >
            <Button
                type="primary"
                size="small"
                onClick={handleCustomSoftware}
                style={{
                  height: '28px',
                  padding: '0 12px',
                  fontSize: '14px',
                  fontWeight: '500',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
              {t('common:app.customSoftware')}
            </Button>
            <span>{t('common:app.footerBrand')}</span>
            <img src={kqLogo} alt="kq-logo" style={{ height: '22px', width: '22px' }} />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <Router>
        <AppContent />
      </Router>
    </ThemeProvider>
  );
};

export default App;
