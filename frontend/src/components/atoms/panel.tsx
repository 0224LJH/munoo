import React from "react";

interface PanelProps {
  children: React.ReactNode;
  isOpen?: boolean;
  position?: 'left' | 'right';
  width?: 'sm' | 'md' | 'lg' | 'xl' | string;
  className?: string;
}

const Panel: React.FC<PanelProps> = ({ 
  children, 
  isOpen = false, 
  position = 'right',
  className 
}) => {
  const positionClass = position === 'left' ? 'left-0' : 'right-0';
  
  // 뷰포트의 25% 너비 사용
  const widthStyle = { width: '25vw' };
  
  const transformClass = position === 'left' 
    ? (isOpen ? 'translate-x-0' : '-translate-x-full')
    : (isOpen ? 'translate-x-0' : 'translate-x-full');

  return (
    <aside 
      className={`fixed top-0 ${positionClass} h-full bg-white shadow-lg z-50 transform transition-transform duration-300 ease-in-out ${transformClass} ${className || ""}`}
      style={widthStyle}
    >
      <div className="p-6 h-full overflow-y-auto">
        {children}
      </div>
    </aside>
  );
};

export default Panel; 