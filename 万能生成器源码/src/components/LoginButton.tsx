import React, { useState, useEffect, useRef } from 'react';
import { Button, Avatar, Popover, message, Modal, Spin, Space, Typography } from 'antd';
import { UserOutlined, LogoutOutlined, LoadingOutlined } from '@ant-design/icons';
import { loginService, UserInfo } from '../services/loginService';

const { Text } = Typography;

const LoginButton: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('auth_token'));
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (token) {
      handleCheckLogin(token);
    }
  }, []);

  const handleCheckLogin = async (savedToken: string) => {
    const isValid = await loginService.checkLogin(savedToken);
    if (isValid) {
      try {
        const info = await loginService.getUserInfo(savedToken);
        setUserInfo(info);
      } catch {
        handleLogout();
      }
    } else {
      handleLogout();
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    abortControllerRef.current = new AbortController();

    try {
      // 1. 生成签名 nonce
      const signedNonce = loginService.generateSignedNonce();
      const encodedNonce = loginService.encodeSignedNonce(signedNonce);

      // 2. 获取登录 URL
      const webLoginUrl = await loginService.getWebLoginUrl();
      const finalUrl = `${webLoginUrl}?client_type=desktop&client_nonce=${encodedNonce}`;

      // 3. 唤起浏览器
      if (window.electronAPI) {
        await window.electronAPI.openExternal(finalUrl);
      } else {
        window.open(finalUrl, '_blank');
      }

      message.loading({ content: '请在浏览器中完成登录...', key: 'login_polling', duration: 0 });

      // 4. 开始轮询
      const newToken = await loginService.pollToken(encodedNonce, abortControllerRef.current.signal);
      
      localStorage.setItem('auth_token', newToken);
      setToken(newToken);
      
      const info = await loginService.getUserInfo(newToken);
      setUserInfo(info);
      
      message.success({ content: '登录成功！', key: 'login_polling' });
    } catch (error: any) {
      if (error.message === 'POLL_CANCELLED') {
        message.info({ content: '已取消登录', key: 'login_polling' });
      } else if (error.message === 'TIMEOUT') {
        message.error({ content: '登录超时，请重试', key: 'login_polling' });
      } else {
        message.error({ content: error.message || '登录失败', key: 'login_polling' });
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancelLogin = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await loginService.logout(token);
      } catch {}
    }
    localStorage.removeItem('auth_token');
    setToken(null);
    setUserInfo(null);
    message.success('已退出登录');
  };

  const userMenu = (
    <div style={{ width: 180 }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', marginBottom: 8, textAlign: 'center' }}>
        <Avatar size={64} src={userInfo?.avatar} icon={<UserOutlined />} style={{ marginBottom: 8 }} />
        <div style={{ fontWeight: 'bold', fontSize: 16 }}>{userInfo?.nickname || '用户'}</div>
      </div>
      <Button 
        type="text" 
        danger 
        icon={<LogoutOutlined />} 
        onClick={handleLogout}
        style={{ width: '100%', textAlign: 'left', padding: '8px 16px', height: 'auto' }}
      >
        退出登录
      </Button>
    </div>
  );

  return (
    <div className="login-button-container">
      {userInfo ? (
        <Popover content={userMenu} trigger="click" placement="bottomRight">
          <Space style={{ cursor: 'pointer', padding: '4px 8px', borderRadius: 8, transition: 'all 0.3s' }} className="user-profile-hover">
            <Avatar src={userInfo.avatar} icon={<UserOutlined />} />
            <Text strong>{userInfo.nickname}</Text>
          </Space>
        </Popover>
      ) : (
        <Button 
          type="primary" 
          icon={loading ? <LoadingOutlined /> : <UserOutlined />} 
          onClick={loading ? handleCancelLogin : handleLogin}
          loading={loading}
          style={{ borderRadius: 8 }}
        >
          {loading ? '取消登录' : '登录 / 注册'}
        </Button>
      )}

      <Modal
        title="正在登录"
        open={loading}
        footer={[
          <Button key="cancel" onClick={handleCancelLogin}>
            取消登录
          </Button>
        ]}
        closable={false}
        maskClosable={false}
        centered
      >
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <Spin size="large" />
          <div style={{ marginTop: 20 }}>
            <Text type="secondary">请在外部浏览器中完成登录验证...</Text>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default LoginButton;
