/**
 * 兼容性复制到剪贴板工具
 * 优先使用 navigator.clipboard，如果不可用（如非安全上下文），则降级使用 document.execCommand('copy')
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  // 1. 尝试使用现代 Clipboard API
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.error('Modern clipboard copy failed, falling back...', err);
    }
  }

  // 2. 降级方案：使用 document.execCommand('copy')
  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    
    // 确保 textarea 不可见但仍能被选中
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    textArea.style.top = '0';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    
    textArea.focus();
    textArea.select();
    
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    
    return successful;
  } catch (err) {
    console.error('Fallback copy failed: ', err);
    return false;
  }
};
