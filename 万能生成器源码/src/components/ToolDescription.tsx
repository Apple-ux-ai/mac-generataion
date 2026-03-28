import React from 'react';
import { InfoCircleFilled } from '@ant-design/icons';

interface ToolDescriptionProps {
  title: string;
  description: string[];
}

const ToolDescription: React.FC<ToolDescriptionProps> = ({ title, description }) => {
  return (
    <div className="info-panel">
      <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <InfoCircleFilled style={{ color: 'var(--el-color-primary)' }} />
        <span>关于 {title} 介绍:</span>
      </h4>
      <ul style={{ paddingLeft: '20px', margin: 0 }}>
        {description.map((item, index) => (
          <li key={index} style={{ marginBottom: '8px', color: '#606266', fontSize: '14px', lineHeight: '1.6' }}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ToolDescription;
