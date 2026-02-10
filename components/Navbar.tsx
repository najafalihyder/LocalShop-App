
import React from 'react';

interface NavbarProps {
  title: string;
  subtitle?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onLeftClick?: () => void;
  onRightClick?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ title, subtitle, leftIcon, rightIcon, onLeftClick, onRightClick }) => {
  return (
    <div className="whatsapp-teal text-white p-4 flex items-center justify-between sticky top-0 z-50 shadow-md">
      <div className="flex items-center gap-3">
        {leftIcon && (
          <button onClick={onLeftClick} className="text-xl">
            {leftIcon}
          </button>
        )}
        <div>
          <h1 className="font-bold text-lg leading-tight">{title}</h1>
          {subtitle && <p className="text-xs opacity-80">{subtitle}</p>}
        </div>
      </div>
      {rightIcon && (
        <button onClick={onRightClick} className="text-xl p-2">
          {rightIcon}
        </button>
      )}
    </div>
  );
};

export default Navbar;
