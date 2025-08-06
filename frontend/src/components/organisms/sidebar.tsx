"use client";

import React from "react";
import Overlay from "@/components/atoms/overlay";
import Panel from "@/components/atoms/panel";

interface SidebarProps {
  children: React.ReactNode;
  isOpen?: boolean;
  onClose?: () => void;
  position?: 'left' | 'right';
  width?: 'sm' | 'md' | 'lg' | 'xl' | string;
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  children, 
  isOpen = false, 
  onClose,
  position = 'right',
  width = 'md',
  className 
}) => {
  return (
    <>
      <Overlay isOpen={isOpen} onClick={onClose} />
      <Panel 
        isOpen={isOpen} 
        position={position}
        width={width}
        className={className}
      >
        {children}
      </Panel>
    </>
  );
};

export default Sidebar; 