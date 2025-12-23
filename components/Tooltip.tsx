
import React, { ReactNode } from 'react';

interface TooltipProps {
  label: string;
  children: ReactNode;
  className?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

// Fixed: Explicitly using React.FC ensures the compiler correctly recognizes nested elements as children
export const Tooltip: React.FC<TooltipProps> = ({ label, children, className = "", position = 'top' }) => {
  const positionStyles = {
    top: "bottom-full left-1/2 transform -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 transform -translate-x-1/2 mt-2",
    left: "right-full top-1/2 transform -translate-y-1/2 mr-2",
    right: "left-full top-1/2 transform -translate-y-1/2 ml-2",
  };

  const arrowStyles = {
    top: "top-full left-1/2 transform -translate-x-1/2 -mt-1 border-t-gray-900",
    bottom: "bottom-full left-1/2 transform -translate-x-1/2 -mb-1 border-b-gray-900",
    left: "left-full top-1/2 transform -translate-y-1/2 -ml-1 border-l-gray-900",
    right: "right-full top-1/2 transform -translate-y-1/2 -mr-1 border-r-gray-900",
  };

  return (
    <div className={`relative group ${className}`}>
      {children}
      <div className={`absolute ${positionStyles[position]} px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50`}>
        {label}
        {/* Simple CSS arrow using borders */}
        <div className={`absolute border-4 border-transparent ${arrowStyles[position]}`}></div>
      </div>
    </div>
  );
};
