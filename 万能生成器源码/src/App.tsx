import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, Button, Drawer } from 'antd';
import {
  ToolOutlined,
  HomeOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import logo from './assets/logo.png';
import kqLogo from './assets/kq-logo.ico';
import HomeView from './views/HomeView';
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
  const [drawerVisible, setDrawerVisible] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const allTools = [
    { key: '/password', label: '随机密码生成器' },
    { key: '/guid', label: 'GUID生成工具' },
    { key: '/uuid', label: 'UUID生成工具' },
    { key: '/mac', label: '随机MAC地址' },
    { key: '/random', label: '随机数生成器' },
    { key: '/barcode', label: '条形码生成器' },
    { key: '/names', label: '姓名生成器' },
    { key: '/ancient-names', label: '古风名字生成器' },
    { key: '/ip', label: '随机IP地址生成器' },
    { key: '/csr', label: 'CSR生成与查看' },
    { key: '/tree', label: '文件目录树生成' },
  ];

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: <Link to="/">首页</Link>,
    },
    {
      key: 'tools',
      icon: <ToolOutlined />,
      label: '工具列表',
      children: allTools.map(tool => ({
        key: tool.key,
        label: <Link to={tool.key}>{tool.label}</Link>
      }))
    }
  ];

  const currentToolTitle = allTools.find(tool => tool.key === location.pathname)?.label || '工具详情';

  const handleCustomSoftware = async () => {
    try {
      const url = await customService.getCustomUrl();
      if (window.electronAPI) {
        await window.electronAPI.openExternal(url);
      } else {
        window.open(url, '_blank');
      }
    } catch (error: any) {
      message.error(error.message || '获取定制链接失败');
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
          background: '#fff',
          borderRight: '1px solid #f0f0f0',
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
            color: '#333',
            flexShrink: 0
          }}>
            <img src={logo} alt="logo" style={{ width: '40px', height: '40px', marginRight: '12px' }} />
            <div style={{ lineHeight: '1.2' }}>
              <div>万能生成器</div>
            </div>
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
              style={{ width: '100%', borderRadius: '8px', background: '#f5f5f5' }} 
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
          color: '#333'
        }}>
          <img src={logo} alt="logo" style={{ width: '40px', height: '40px', marginRight: '12px' }} />
          <div style={{ lineHeight: '1.2' }}>
            <div>万能生成器</div>
          </div>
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
          background: '#fff', 
          padding: '0 24px', 
          borderBottom: '1px solid #f0f0f0', 
          display: 'flex', 
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '64px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {location.pathname !== '/' && (
              <Button 
                type="text" 
                icon={<ArrowLeftOutlined />} 
                onClick={() => {
                  navigate('/');
                  // 给路由跳转留一点时间再触发弹窗
                  setTimeout(() => toolBoxEvent.trigger(), 100);
                }}
                style={{ marginRight: '16px', display: 'flex', alignItems: 'center' }}
              >
                返回工具箱
              </Button>
            )}
            {/* 隐藏菜单按钮 */}
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '500', color: '#333' }}>
              {location.pathname === '/' ? '欢迎使用' : currentToolTitle}
            </h2>
          </div>
          <div className="no-drag" style={{ display: 'flex', alignItems: 'center', gap: '20px', paddingRight: '160px' }}>
            <AdBanner 
              position="adv_position_01"
              aspectRatio={4}
              style={{ width: 200, borderRadius: 4, background: '#fffbe6' }}
            />
            <LoginButton />
          </div>
        </Header>
        <Content
          className="main"
          style={{
            padding: '24px',
            background: '#f5f7fa',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 64px)'
          }}
        >
          <div className="page-transition-wrapper" style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<HomeView />} />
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
              <Route path="*" element={<div style={{ padding: '40px', textAlign: 'center' }}>模块开发中...</div>} />
            </Routes>
          </div>
          <div
            style={{
              marginTop: 24,
              paddingBottom: 8,
              textAlign: 'center',
              color: '#444',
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
              我要定制软件
            </Button>
            <span>万能生成器 | 鲲穹AI旗下工具</span>
            <img src={kqLogo} alt="kq-logo" style={{ height: '22px', width: '22px' }} />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
