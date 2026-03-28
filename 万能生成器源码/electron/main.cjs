const { app, BrowserWindow, Menu, shell, ipcMain, nativeImage, dialog, net } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

const SOFTWARE_ID = "10018";
const UPDATE_API = "http://software.kunqiongai.com:8000/api/v1/updates/check/";

// 处理唤起外部浏览器
ipcMain.handle('open-external', async (event, url) => {
  return await shell.openExternal(url);
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    title: '万能生成器-Generation Tool',
    frame: false,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#ffffff',
      symbolColor: '#333333',
      height: 32
    },
    icon: path.join(__dirname, '../public/logo.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
      zoomFactor: 1.0,
    },
  });

  // 禁止缩放
  win.webContents.on('did-finish-load', () => {
    win.webContents.setZoomFactor(1.0);
    win.webContents.setVisualZoomLevelLimits(1, 1);
  });

  // 隐藏默认菜单栏
  Menu.setApplicationMenu(null);

  // 加载打包后的 index.html
  if (app.isPackaged) {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  } else {
    // 开发环境下加载 vite 的 dev server
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools(); // 自动打开调试工具以排查白屏
  }
}

function startUpdate(url, hash) {
  // updater.exe 与主程序同级
  const updaterPath = path.join(path.dirname(app.getPath('exe')), 'updater.exe');
  
  const args = [
    '--url', url,
    '--hash', hash,
    '--dir', path.dirname(app.getPath('exe')),
    '--exe', path.basename(app.getPath('exe')),
    '--pid', process.pid.toString()
  ];

  console.log('Starting updater:', updaterPath, args);

  try {
    const subprocess = spawn(updaterPath, args, {
      detached: true,
      stdio: 'ignore'
    });
    subprocess.unref();
    app.quit();
  } catch (error) {
    console.error('Failed to start updater:', error);
    dialog.showErrorBox('更新失败', '无法启动更新程序，请尝试手动下载安装。');
  }
}

function checkForUpdates(manual = false) {
  const version = app.getVersion();
  const url = `${UPDATE_API}?software=${SOFTWARE_ID}&version=${version}`;
  
  const request = net.request(url);
  request.on('response', (response) => {
    let data = '';
    response.on('data', (chunk) => {
      data += chunk;
    });
    response.on('end', () => {
      try {
        const result = JSON.parse(data);
        if (result.has_update) {
          dialog.showMessageBox({
            type: 'info',
            title: '发现新版本',
            message: `当前版本：${version}\n发现新版本：${result.version}\n\n更新内容：\n${result.update_log || '无'}`,
            buttons: ['立即更新', '稍后提醒']
          }).then((res) => {
            if (res.response === 0) {
              startUpdate(result.download_url, result.package_hash);
            }
          });
        } else if (manual) {
          dialog.showMessageBox({
            type: 'info',
            title: '检查更新',
            message: `当前已是最新版本 (${version})。`,
            buttons: ['确定']
          });
        }
      } catch (e) {
        console.error('Failed to parse update response', e);
        if (manual) {
          dialog.showErrorBox('检查失败', '无法解析服务器响应。');
        }
      }
    });
  });
  request.on('error', (error) => {
    console.error('Update check failed', error);
    if (manual) {
      dialog.showErrorBox('检查失败', '无法连接到更新服务器，请检查网络连接。');
    }
  });
  request.end();
}

ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.on('check-for-update', () => {
  checkForUpdates(true);
});

app.whenReady().then(() => {
  createWindow();
  
  // 仅在打包环境下检查更新，或者在开发环境也可以测试（但updater路径需要调整）
  // 这里我们假设只在打包后检查，或者如果 updater 存在就检查
  if (app.isPackaged) {
    checkForUpdates();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
