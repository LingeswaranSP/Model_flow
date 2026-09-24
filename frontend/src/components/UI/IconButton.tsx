import React from 'react';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'ghost' | 'secondary' | 'outline' | 'primary';
  tooltip?: string;
  isActive?: boolean;
}

export const IconButton: React.FC<IconButtonProps> = ({
  children,
  size = 'md',
  variant = 'ghost',
  tooltip,
  isActive = false,
  className = '',
  title,
  ...props
}) => {
  const sizeClasses = {
    sm: 'w-7 h-7 p-1 text-xs',
    md: 'w-8 h-8 p-1.5 text-sm',
    lg: 'w-9 h-9 p-2 text-base',
  };

  const variantClasses = {
    ghost: isActive
      ? 'bg-[var(--surface-active)] text-[var(--text-primary)]'
      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] active:bg-[var(--surface-active)]',
    secondary:
      'bg-[var(--surface-primary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] shadow-subtle',
    outline:
      'bg-transparent border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]',
    primary:
      'bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-hover)] shadow-sm',
  };

  return (
    <button
      className={`inline-flex items-center justify-center rounded-sm transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-40 disabled:cursor-not-allowed select-none ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      title={tooltip || title}
      aria-label={tooltip || title}
      {...props}
    >
      {children}
    </button>
  );
};
