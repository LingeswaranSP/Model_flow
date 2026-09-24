import React from 'react';

export const Skeleton: React.FC<{
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: 'xs' | 'sm' | 'md' | 'lg' | 'full';
}> = ({ className = '', width, height, rounded = 'sm' }) => {
  const roundedClasses = {
    xs: 'rounded-xs',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    full: 'rounded-full',
  };

  const style: React.CSSProperties = {};
  if (width !== undefined) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height !== undefined) style.height = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      style={style}
      className={`bg-[var(--surface-active)] animate-shimmer ${roundedClasses[rounded]} ${className}`}
    />
  );
};

export const SidebarSkeleton: React.FC = () => {
  return (
    <div className="space-y-2 p-2">
      <Skeleton height={28} className="w-full mb-3" />
      <Skeleton height={20} className="w-3/4" />
      <Skeleton height={20} className="w-5/6" />
      <Skeleton height={20} className="w-2/3" />
      <Skeleton height={20} className="w-4/5" />
    </div>
  );
};

export const MessageSkeleton: React.FC = () => {
  return (
    <div className="space-y-4 py-4 animate-in fade-in duration-150">
      {/* User message skeleton */}
      <div className="flex justify-end">
        <div className="w-1/2 p-3.5 rounded-md bg-[var(--surface-secondary)] border border-[var(--border-subtle)] space-y-2">
          <Skeleton height={14} className="w-full" />
          <Skeleton height={14} className="w-3/4" />
        </div>
      </div>

      {/* Assistant message skeleton */}
      <div className="flex gap-3 max-w-[760px]">
        <Skeleton width={28} height={28} rounded="md" className="shrink-0 mt-1" />
        <div className="flex-1 space-y-2.5">
          <Skeleton height={16} className="w-1/4" />
          <Skeleton height={14} className="w-full" />
          <Skeleton height={14} className="w-5/6" />
          <Skeleton height={14} className="w-4/6" />
        </div>
      </div>
    </div>
  );
};
