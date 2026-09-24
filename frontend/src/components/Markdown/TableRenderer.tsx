import React from 'react';

export const TableRenderer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="my-3 overflow-x-auto rounded-sm border border-[var(--border-subtle)]">
      <table className="w-full text-left text-[13.5px] border-collapse">
        {children}
      </table>
    </div>
  );
};
