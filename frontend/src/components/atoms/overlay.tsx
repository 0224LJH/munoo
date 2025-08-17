import React from "react";

interface OverlayProps {
  isOpen?: boolean;
  onClick?: () => void;
  className?: string;
}

const Overlay: React.FC<OverlayProps> = ({
  isOpen = false,
  onClick,
  className,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 bg-black/50 z-50 ${className || ""}`}
      style={{
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100vw",
        height: "100vh",
      }}
      onClick={onClick}
    />
  );
};

export default Overlay;
