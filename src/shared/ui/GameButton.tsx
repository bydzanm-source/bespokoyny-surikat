// GameButton — кнопка с состояниями обычного, нажатого, недоступного, выполняемого (§16.3)

import React from 'react';

interface GameButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
}

export const GameButton: React.FC<GameButtonProps> = ({
  children,
  variant = 'primary',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full font-semibold transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed';
  const variantStyles = {
    primary: 'bg-purple-600 text-white shadow-[0_3px_0_#5b3a6e] active:translate-y-[2px] active:shadow-[0_1px_0_#5b3a6e]',
    secondary: 'bg-gray-200 text-purple-700 shadow-[0_3px_0_#a39ab3] active:translate-y-[2px] active:shadow-[0_1px_0_#a39ab3]',
    danger: 'bg-red-600 text-white shadow-[0_3px_0_#7a1f1f] active:translate-y-[2px] active:shadow-[0_1px_0_#7a1f1f]',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? '…' : children}
    </button>
  );
};
