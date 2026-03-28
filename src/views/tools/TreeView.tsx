import React, { useState, useRef } from 'react';
import { Card, Button, Input, Space, Divider, message, Progress, Modal } from 'antd';
import { FolderOpenOutlined, InboxOutlined, CopyOutlined, DeleteOutlined, DownloadOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { historyService } from '../../services/historyService';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const TreeView: React.FC = () => {
  const { t } = useTranslation();
  const [output, setOutput] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [rootFolderName, setRootFolderName] = useState('');
  const [parsing, setParsing] = useState(false);
  const [progress, setProgress] = useState(0);
  const cancelRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const warningTimerRef = useRef<any>(null);
  const maxFiles = 5000;
  const maxTotalSize = 10 * 1024 * 1024 * 1024; // 10GB in bytes

  const resetParsingState = () => {
    if (fileInputRef.current) {
      fileInputRef.current.dataset.parsing = 'false';
    }
    setTimeout(() => {
      setParsing(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }, 300);
  };

  const triggerUpload = () => {
    if (parsing) {
      message.info(t('common:toolsPages.tree.parsing'));
      return;
    }
    
    // 监听窗口获得焦点，用于检测取消选择文件夹的情况
    const handleFocus = () => {
      window.removeEventListener('focus', handleFocus);
      
      // 清除旧的计时器
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);

      // 延迟检查，给 handleFileChange 留出触发时间
      warningTimerRef.current = setTimeout(() => {
        // 使用一个标志位来判断是否已经进入了 processFiles 流程
        const input = fileInputRef.current;
        const hasFiles = input && input.files && input.files.length > 0;
        
        // 如果已经开始解析（dataset.parsing === 'true'），则绝对不提示
        const currentParsing = fileInputRef.current?.dataset.parsing === 'true';
        
        if (!hasFiles && !currentParsing && !parsing) {
          message.destroy();
          message.warning(t('common:toolsPages.tree.noFiles'));
        }
        warningTimerRef.current = null;
      }, 800); // 增加到 800ms，确保文件系统响应时间充足
    };
    window.removeEventListener('focus', handleFocus);
    window.addEventListener('focus', handleFocus);
    
    fileInputRef.current?.click();
  };

  const renderTree = (node: any, prefix = ''): string => {
    let result = '';
    const keys = Object.keys(node || {});
    keys.forEach((key, index) => {
      const isLast = index === keys.length - 1;
      const marker = isLast ? '└── ' : '├── ';
      result += prefix + marker + key + '\n';
      
      if (node[key] !== null) {
        const childPrefix = prefix + (isLast ? '    ' : '│   ');
        result += renderTree(node[key], childPrefix);
      }
    });
    return result;
  };

  const generateTreeFromPaths = (paths: string[]): string => {
    const root: any = {};
    paths.forEach(path => {
      const parts = path.split('/').filter(Boolean);
      let current = root;
      parts.forEach((part, index) => {
        if (!current[part]) {
          current[part] = index === parts.length - 1 ? null : {};
        }
        current = current[part];
      });
    });
    return renderTree(root);
  };

  const processFiles = async (fileList: FileList) => {
    if (fileList.length === 0) return;
    
    // 关键：一旦确认有文件，立即杀掉那个警告计时器
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }

    // 正常解析开始，销毁所有可能存在的警告提示
    message.destroy();

    // 在 input 上标记正在解析，防止 focus 兜底逻辑误报
    if (fileInputRef.current) {
      fileInputRef.current.dataset.parsing = 'true';
    }

    setParsing(true);
    setProgress(0);
    setOutput('');
    cancelRef.current = false;

    // 先让加载 UI 渲染出来，再进行后续同步计算，避免用户感觉“无响应”
    await new Promise(resolve => setTimeout(resolve, 0));

    const files = Array.from(fileList);

    if (files.length > maxFiles) {
      Modal.error({
        title: t('common:toolsPages.tree.parseStopTitle'),
        content: t('common:toolsPages.tree.parseStopTooMany', { count: files.length, max: maxFiles }),
        icon: <CloseCircleOutlined />,
        okText: t('common:toolsPages.tree.ok')
      });
      resetParsingState();
      return;
    }

    let totalSize = 0;
    for (let i = 0; i < files.length; i++) {
      totalSize += files[i].size;
      if (totalSize > maxTotalSize) {
        Modal.error({
          title: t('common:toolsPages.tree.parseStopTitle'),
          content: t('common:toolsPages.tree.parseStopTooLarge'),
          icon: <CloseCircleOutlined />,
          okText: t('common:toolsPages.tree.ok')
        });
        resetParsingState();
        return;
      }
    }

    try {
      const CHUNK_SIZE = 50;
      const paths: string[] = [];
      
      const firstFile = files[0] as any;
      if (firstFile.webkitRelativePath) {
        setRootFolderName(firstFile.webkitRelativePath.split('/')[0]);
      } else {
        setRootFolderName('tree-export');
      }

      for (let i = 0; i < files.length; i += CHUNK_SIZE) {
        if (cancelRef.current) {
          message.warning(t('common:toolsPages.tree.parseCanceled'));
          setParsing(false);
          return;
        }

        const chunk = files.slice(i, i + CHUNK_SIZE);
        chunk.forEach((file: any) => {
          if (file.webkitRelativePath) {
            paths.push(file.webkitRelativePath);
          } else {
            paths.push(file.name);
          }
        });

        const currentProgress = Math.min(Math.round(((i + CHUNK_SIZE) / files.length) * 100), 100);
        setProgress(currentProgress);
        
        await new Promise(resolve => setTimeout(resolve, 0));
      }

      const treeResult = generateTreeFromPaths(paths);
      setOutput(treeResult);
      historyService.add('tree', treeResult);
      message.success(t('common:toolsPages.tree.parseSuccess', { count: files.length }));
    } catch (error) {
      console.error('Parsing failed:', error);
      message.error(t('common:toolsPages.tree.parseError'));
    } finally {
      resetParsingState();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (parsing) {
      message.info(t('common:toolsPages.tree.parsing'));
      event.target.value = '';
      return;
    }
    if (event.target.files) {
      processFiles(event.target.files);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    if (parsing) {
      message.info(t('common:toolsPages.tree.parsing'));
      return;
    }
    if (event.dataTransfer?.files) {
      processFiles(event.dataTransfer.files);
    }
  };

  const clearData = () => {
    setOutput('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const copyResult = async () => {
    if (output) {
      const success = await copyToClipboard(output);
      if (success) {
        message.success(t('common:toolsPages.tree.copySuccess'));
      } else {
        message.error(t('common:toolsPages.tree.copyFail'));
      }
    }
  };

  const downloadResult = () => {
    if (!output) return;
    
    setDownloading(true);
    setTimeout(() => {
      try {
        const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        const fileName = rootFolderName || 'tree-export';
        link.href = url;
        link.download = `${fileName}.txt`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        message.success(t('common:toolsPages.tree.downloadReady'));
      } catch (error) {
        console.error('Download failed:', error);
        message.error(t('common:toolsPages.tree.downloadFail'));
      } finally {
        setDownloading(false);
      }
    }, 500);
  };

  return (
    <div className="tool-view">
      <div className="tool-card-container">
        <Card 
          title={
            <Space>
              <FolderOpenOutlined style={{ color: 'var(--el-color-primary)' }} />
              <span>{t('common:toolsPages.tree.title')}</span>
            </Space>
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content">
            <div 
              style={{ 
                border: '2px dashed var(--border-color)', 
                borderRadius: '12px', 
                padding: '40px 20px', 
                textAlign: 'center', 
                cursor: 'pointer',
                background: 'var(--bg-container)',
                transition: 'all 0.3s',
                position: 'relative',
                color: 'var(--text-color)'
              }}
              onClick={triggerUpload}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="upload-area-hover"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  triggerUpload();
                }
              }}
              aria-label="点击或拖拽文件夹到此处上传"
            >
              {parsing ? (
                <div style={{ padding: '20px 0' }}>
                  <Progress 
                    type="circle" 
                    percent={progress} 
                    strokeColor={{
                      '0%': '#108ee9',
                      '100%': '#87d068',
                    }}
                  />
                  <div style={{ marginTop: '16px', fontSize: '16px', color: 'var(--text-color)' }}>{t('common:toolsPages.tree.parsingTitle')}</div>
                  <div style={{ marginTop: '8px', fontSize: '14px', color: 'var(--text-color-secondary)' }}>{t('common:toolsPages.tree.parsingHint')}</div>
                  <div style={{ marginTop: '12px' }}>
                    <Button 
                      danger 
                      onClick={(e) => {
                        e.stopPropagation();
                        cancelRef.current = true;
                      }}
                    >
                      {t('common:toolsPages.tree.cancelParse')}
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <InboxOutlined style={{ fontSize: '48px', color: 'var(--primary-color)', marginBottom: '16px' }} />
                  <div style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-color)' }}>{t('common:toolsPages.tree.clickOrDrag')}</div>
                  <div style={{ fontSize: '14px', color: 'var(--text-color-secondary)', marginTop: '8px' }}>{t('common:toolsPages.tree.limitHint')}</div>
                </>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }}
                {...{ webkitdirectory: "", directory: "" } as any}
                multiple 
                onChange={handleFileChange} 
                aria-hidden="true"
              />
            </div>

            {output && (
              <div style={{ marginTop: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '24px' }}>
                  <Button icon={<DeleteOutlined />} onClick={clearData} aria-label="清空数据">{t('common:toolsPages.tree.clearData')}</Button>
                  <Button type="primary" icon={<CopyOutlined />} onClick={copyResult} aria-label="复制结果">{t('common:toolsPages.tree.copyResult')}</Button>
                  <Button type="primary" style={{ background: '#67c23a', borderColor: '#67c23a' }} icon={<DownloadOutlined />} onClick={downloadResult} loading={downloading} aria-label="下载文本">{t('common:toolsPages.tree.downloadText')}</Button>
                </div>

                <div style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                    <h4 style={{ margin: 0 }}>{t('common:toolsPages.tree.preview')}</h4>
                  </div>
                  <Input.TextArea 
                    value={output} 
                    rows={15} 
                    readOnly 
                    style={{ resize: 'none', fontFamily: 'monospace', borderRadius: '8px', padding: '16px', background: '#f5f7fa' }}
                    aria-label={t('common:toolsPages.tree.preview')}
                  />
                  <div style={{ position: 'absolute', right: '16px', bottom: '16px' }}>
                    <Button type="primary" shape="circle" icon={<CopyOutlined />} onClick={copyResult} aria-label="快速复制" />
                  </div>
                </div>
              </div>
            )}

            <Divider />

            <ToolDescription 
              title={t('common:toolsPages.tree.aboutTitle')}
              description={[
                t('common:toolsPages.tree.desc1'),
                t('common:toolsPages.tree.desc2'),
                t('common:toolsPages.tree.desc3'),
                t('common:toolsPages.tree.desc4')
              ]}
            />
          </div>
        </Card>
      </div>
      <style>{`
        .upload-area-hover:hover {
          border-color: var(--el-color-primary) !important;
          background: rgba(var(--el-color-primary-rgb), 0.05) !important;
        }
      `}</style>
    </div>
  );
};

export default TreeView;
