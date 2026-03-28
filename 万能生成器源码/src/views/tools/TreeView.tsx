import React, { useState, useRef } from 'react';
import { Card, Button, Input, Space, Divider, message, Progress, Modal } from 'antd';
import { FolderOpenOutlined, InboxOutlined, CopyOutlined, DeleteOutlined, DownloadOutlined, CloseCircleOutlined } from '@ant-design/icons';
import ToolDescription from '../../components/ToolDescription';
import { copyToClipboard } from '../../utils/copyUtils';

const TreeView: React.FC = () => {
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
      message.info('正在解析文件目录，请稍候完成后再上传');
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
          message.warning('未检测到可解析的文件。如果是空文件夹，由于浏览器安全限制无法直接读取，请确保文件夹内包含文件。');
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
        title: '解析终止',
        content: `文件数过多（当前 ${files.length} 个），最多支持 ${maxFiles} 个文件。`,
        icon: <CloseCircleOutlined />,
        okText: '知道了'
      });
      resetParsingState();
      return;
    }

    let totalSize = 0;
    for (let i = 0; i < files.length; i++) {
      totalSize += files[i].size;
      if (totalSize > maxTotalSize) {
        Modal.error({
          title: '解析终止',
          content: `文件总体积过大（超过10GB），解析已终止。`,
          icon: <CloseCircleOutlined />,
          okText: '知道了'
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
          message.warning('解析已取消');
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
      message.success(`目录树生成成功，共解析 ${files.length} 个文件`);
    } catch (error) {
      console.error('Parsing failed:', error);
      message.error('解析过程中出现错误');
    } finally {
      resetParsingState();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (parsing) {
      message.info('正在解析文件目录，请稍候完成后再上传');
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
      message.info('正在解析文件目录，请稍候完成后再上传');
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
        message.success('复制成功');
      } else {
        message.error('复制失败，请手动选择复制');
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
        
        message.success('文件准备下载');
      } catch (error) {
        console.error('Download failed:', error);
        message.error('下载失败，请重试');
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
              <span>文件目录树生成</span>
            </Space>
          }
          className="tool-card shadow-sm"
          style={{ borderRadius: '12px' }}
        >
          <div className="tool-content">
            <div 
              style={{ 
                border: '2px dashed var(--el-border-color)', 
                borderRadius: '12px', 
                padding: '40px 20px', 
                textAlign: 'center', 
                cursor: 'pointer',
                background: '#f5f7fa',
                transition: 'all 0.3s',
                position: 'relative'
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
                  <div style={{ marginTop: '16px', fontSize: '16px', color: '#303133' }}>正在解析文件目录结构...</div>
                  <div style={{ marginTop: '8px', fontSize: '14px', color: '#606266' }}>大文件夹解析可能需要一定时间，请耐心等待并避免重复上传。</div>
                  <div style={{ marginTop: '12px' }}>
                    <Button 
                      danger 
                      onClick={(e) => {
                        e.stopPropagation();
                        cancelRef.current = true;
                      }}
                    >
                      取消解析
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <InboxOutlined style={{ fontSize: '48px', color: 'var(--el-color-primary)', marginBottom: '16px' }} />
                  <div style={{ fontSize: '16px', fontWeight: 500, color: '#303133' }}>点击或拖拽文件夹到此处</div>
                  <div style={{ fontSize: '14px', color: '#909399', marginTop: '8px' }}>支持上传整个项目目录 (上限 5000 文件 / 10GB)</div>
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
                  <Button icon={<DeleteOutlined />} onClick={clearData} aria-label="清空数据">清空数据</Button>
                  <Button type="primary" icon={<CopyOutlined />} onClick={copyResult} aria-label="复制结果">复制结果</Button>
                  <Button type="primary" style={{ background: '#67c23a', borderColor: '#67c23a' }} icon={<DownloadOutlined />} onClick={downloadResult} loading={downloading} aria-label="下载文本">下载文本</Button>
                </div>

                <div style={{ position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <div style={{ width: '6px', height: '6px', background: 'var(--el-color-primary)', borderRadius: '50%' }}></div>
                    <h4 style={{ margin: 0 }}>目录结构预览</h4>
                  </div>
                  <Input.TextArea 
                    value={output} 
                    rows={15} 
                    readOnly 
                    style={{ resize: 'none', fontFamily: 'monospace', borderRadius: '8px', padding: '16px', background: '#f5f7fa' }}
                    aria-label="目录结构预览结果"
                  />
                  <div style={{ position: 'absolute', right: '16px', bottom: '16px' }}>
                    <Button type="primary" shape="circle" icon={<CopyOutlined />} onClick={copyResult} aria-label="快速复制" />
                  </div>
                </div>
              </div>
            )}

            <Divider />

            <ToolDescription 
              title="关于目录树工具"
              description={[
                '目录树是以树状结构表示文件系统目录的视图，方便查看文件夹层次结构。',
                '本工具支持在浏览器端解析本地文件夹，并生成标准的 ASCII 目录树结构。',
                '解析过程完全在本地浏览器中进行，不会上传任何文件内容，确保您的隐私安全。',
                '生成的目录树支持一键复制或导出为 .txt 文件，方便在文档或代码库中使用。'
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
